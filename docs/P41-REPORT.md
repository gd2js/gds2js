# P41 Packed 数组的 Variant 文本与二进制形式报告

## 1. 范围

补齐 `docs/STDLIB-SCOPE.md` 中 Packed 数组的 Variant 序列化候选，新增 1 条 golden：

| 批次 | 内容 | golden |
| --- | --- | --- |
| P41a | 10 类 Packed 数组的 `var_to_str` / `str_to_var`、`var_to_bytes` / `bytes_to_var`；Packed Variant 的 `typeof`/`print`/`hash` | `p41_variant_packed` |

对象：`PackedByteArray`、`PackedInt32Array`、`PackedInt64Array`、`PackedFloat32Array`、`PackedFloat64Array`、`PackedStringArray`、`PackedVector2Array`、`PackedVector3Array`、`PackedVector4Array`、`PackedColorArray`。

## 2. Godot 语义依据

实现核对 Godot 4.6 `variant_parser.cpp`（`VariantWriter`、`rtos_fix`）与 `variant.cpp` / `marshalls`（Variant 二进制编码）并经探针/golden 实测：

- **文本**：
  - 数值数组：`PackedByteArray(1, 2, 255)`、`PackedInt32Array(-1, 0, 42)`、`PackedInt64Array(-5, 123456)`、`PackedFloat32Array(1.5, 0.12345679, -2)`（float32 最短十进制）、`PackedFloat64Array(0.1, 2.5, 3)`（double 最短十进制，整数不补 `.0`）；
  - 字符串数组：`PackedStringArray("a", "b c", "q\"x")`（仅转义 `\` 与 `"`，按 `c_escape_multiline` 语义）；
  - 向量/颜色数组按分量展平输出：`PackedVector2Array(1.5, -2.25, 3, 4)`、`PackedVector3Array(1, 2, 3.5)`、`PackedVector4Array(1, 2, 3, 4.5)`、`PackedColorArray(0.25, 0.5, 0.75, 1)`（float32 最短格式）；
  - 空数组输出 `PackedXArray()`。
  - `str_to_var` 识别 10 个构造器（数值参数为 int/float，字符串数组要求字符串参数；向量/颜色数组分量个数必须为 2/3/4 的整数倍；参数类型不符返回 `null`）。
- **二进制**：4 字节头 + 4 字节元素个数 + 负载（小端）：
  - 类型码：byte=29、int32=30、int64=31、float32=32、float64=33、string=34、vector2=35、vector3=36、color=37、vector4=38；
  - byte：每元素 1 字节，整体负载按 4 字节对齐补零（空数组不补）；
  - int32/int64：4/8 字节有符号小端（int64 二补码，超安全整数范围 RangeError）；
  - float32/float64：4/8 字节 IEEE 小端；
  - string：每个字符串写 `len+1`（含结尾 NUL）的 u32、UTF-8 字节、1 字节 NUL，整体按 4 字节对齐补零；
  - vector2/vector3/vector4/color：元素个数为向量/颜色个数，每元素写 2/3/4/4 个 float32。
- **Variant 打印与 typeof**：`bytes_to_var`/`str_to_var` 解码后打印使用各 Packed 类既有 `toPrintString`（`[1, 2, 255]`、`["a", ...]`、`[(1.5, -2.25), ...]`、`[(0.25, 0.5, 0.75, 1.0)]` 等）；`typeof` 返回类型码 29–38；`hash(Variant)` 复用 P30 的 Packed 哈希（byte/int32/int64 走 `murmur3_buffer` 等）。

## 3. 实现要点

- **Variant 模型**：新增 `{ kind: "packed", packedKind, value }` 种类（value 覆盖 10 类 Packed）；`variantToPrint` 调用 `value.toPrintString()`；`variantTypeCode` 映射 29–38；`gdJsonWrite` 对 packed（及数学）Variant 抛 `RangeError`；`gdHashElement` 的 `Variant` 分支分发 `packed:<kind>`。
- **文本**：`gdDoubleSciText`（double 最短格式去掉 `.0`）；`gdVarFormatPacked` 生成 10 类构造器文本；`gdVarFormatByKind` 识别 `packed:<kind>`；`GdVarParser` 新增 10 个 Packed 构造器解析（含空 `()`）及分量计数校验；`gdPackedConstruct` 组装对应 GdPacked 类。
- **二进制**：`gdBinaryEncodeVariant` 新增 `packed:<kind>` 分支（头、计数、负载、对齐；int64 用 BigInt 二补码拆分；字符串含 NUL 与对齐）；`GdVarBinaryReader.decode` 新增类型码 29–38 解码（含 `readFloat64`、字符串 NUL 处理与对齐读取）。`Variant` 分发新增 packed 递归。
- **编译层**：IR/analyze 的 `var_to_str`/`var_to_bytes` 白名单加入 `packed`；emit `varToStrKind` 对 packed 返回 `packed:<kind>`。

## 4. 可复现命令与结果

| 命令 | 结果 |
| --- | --- |
| `pnpm golden:generate` | exit 0；105 条 golden |
| `pnpm golden:check` | exit 0；105/105 |
| `pnpm typecheck` | exit 0 |
| `pnpm --dir ../gds2js-stdlib typecheck` | exit 0 |
| `pnpm test` | exit 0；512/512 |
| `pnpm --dir ../gds2js-stdlib test` | exit 0；103/103 |
| `pnpm forms:check` | exit 0；105/105 三形态一致 |
| `pnpm ledger:generate` | 105 行台账，dynamic tier 973，blocker 0 |
| `pnpm ci:fast` | exit 0 |
| `pnpm verify` | 阶段 P41，缺口 0，静默错误 0 |

## 5. 越界拒绝

主仓 `tests/compiler.test.ts`：原 Packed 参数拒绝用例改为“参数过多”拒绝（`var_to_str(1, 2)`、`var_to_bytes(1, 2)`）；新增 P41 切片验证 packed kind spec 输出。

标准库 `tests/stdlib.test.ts` 新增 P41 契约：10 类 Packed 的 `gdVarToStr` 文本、`gdVarToBytes` 逐字节布局（含空数组/对齐/字符串 NUL）、`gdStrToVar` 构造器解析与 `toPrintString`/`variantTypeCode`、`gdBytesToVar` 二进制往返、`gdHashValue` 一致性与 `variantTypeCode` 29–38。

## 6. 已知差异（台账）

| 项 | 差异 | 处理 |
| --- | --- | --- |
| 含数学值/Packed 的类型化容器（`Array[Vector2]`、`Array[PackedByteArray]` 等）的 `var_to_str`/`var_to_bytes` | 容器 kindSpec 仅支持基础元素类型；P40/P41 覆盖顶层数学值与 Packed | `UnsupportedError`；留后续批次 |
| `var_to_str(Variant)` / `var_to_bytes(Variant)` 顶层 | 未纳入（可经 `hash(Variant)` 与 `str_to_var`/`bytes_to_var` 解码后打印，但顶层 Variant 编码仍需类型分派） | `UnsupportedError` |
| `var_to_str` 中 Packed 字符串含控制字符/非 BMP | 文本按 `c_escape_multiline` 只转义 `\\` 与 `"`，与 Godot 一致；非 BMP 代理对往返依赖既有 String 模型 | 既有差异 |
| 空/非法 `Packed*Array(...)` 文本参数 | 参数类型不符或向量/颜色分量数非整除返回 `null`（`str_to_var` 语义） | 标准库契约覆盖 |

## 7. 结论

P41 完成：10 类 Packed 数组的 Variant 文本/二进制形式（编码与解码）通过 Godot 4.6.3 golden 逐字节对账，三种交付形态一致，越界参数 `UnsupportedError`。`STDLIB-SCOPE.md` 中 Variant 序列化已覆盖标量、类型化容器、数学值与 Packed 数组；仍留 `Vector3.outer`、`rand_from_seed`、`JSON.get_error_*`、`to_multibyte_char_buffer`（平台相关）、含数学值/Packed 的容器与顶层 Variant 编码等。
