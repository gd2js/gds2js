# P40 数学值的 Variant 文本与二进制形式报告

## 1. 范围

推进 `docs/STDLIB-SCOPE.md` 中 Variant 序列化候选（数学值部分），新增 1 条 golden：

| 批次 | 内容 | golden |
| --- | --- | --- |
| P40a | `Vector2`/`Vector2i`/`Vector3`/`Vector3i`/`Vector4`/`Vector4i`/`Rect2`/`Rect2i`/`Color`/`Plane`/`Quaternion` 的 `var_to_str` / `str_to_var`、`var_to_bytes` / `bytes_to_var`；Variant 数学值的 `print`/`typeof`/`hash` | `p40_variant_math` |

## 2. Godot 语义依据

实现核对 Godot 4.6 `core/variant/variant_parser.cpp`（`VariantWriter`、`rtos_fix`、Variant 文本解析）与 `core/variant/variant.cpp`（二进制序列化 `encode_variant`）并用探针/golden 验证：

- **文本**：构造器形式 `Vector2(x, y)`、`Vector2i(x, y)`、`Vector3(...)`、`Vector3i(...)`、`Vector4(...)`、`Vector4i(...)`、`Rect2(x, y, w, h)`、`Rect2i(...)`、`Color(r, g, b, a)`、`Plane(nx, ny, nz, d)`、`Quaternion(x, y, z, w)`；整数向量按整数输出；浮点用 `rtos_fix` 语义——`0` 写成 `0`（不写 `-0`）、`nan`/`inf`/`-inf`，其余取能回读同一 float32 的最短十进制（grisu2 float32），十进制指数 `< -4` 或 `≥ 15` 用科学计数法且指数至少两位（如 `0.12345679`、`0.33333334`、`1e-07`、`1e+15`），不追加 `.0`。
- **文本解析** `str_to_var`：识别上述构造器，参数可为 int/float（含符号、小数、科学计数），参数个数不符或类型错误返回 `null`；解析结果 Variant 的 `typeof` 为对应类型码（Vector2=5、Vector2i=6、Rect2=7、Rect2i=8、Vector3=9、Vector3i=10、Vector4=12、Vector4i=13、Plane=14、Quaternion=15、Color=20）。
- **二进制**：4 字节头为类型码（小端），数学值负载为其分量：浮点数学值为小端 float32（Vector2 8 字节、Vector3 12、Vector4 16、Rect2 16、Plane/Quaternion/Color 16）；整数数学值（Vector2i/3i/4i/Rect2i）为小端 int32 分量；`bytes_to_var` 依类型码解码为对应 Variant 数学类型。
- **Variant 打印**：`print(str_to_var(...))`/`print(bytes_to_var(...))` 使用数学类型的通常打印格式：向量 `(x, y[, z[, w]])`、Rect2 `[P: ..., S: ...]`、Plane `[N: ..., D: ...]`、Color `(r, g, b, a)`（4 位小数保留 `.0`）、Quaternion `(x, y, z, w)`。
- **hash(Variant)**：数学 Variant 复用 P30 的数学值哈希（向量/矩形/颜色/平面/四元数按 float32 分量或 int 分量混合）。

## 3. 实现要点

- **Variant 模型**：`containers` 的 `Variant` 联合新增 10 个数学种类（`vector2`/`vector2i`/`vector3i`/`vector4`/`vector4i`/`rect2`/`rect2i`/`color`/`plane`/`quaternion`，`vector3` 已有）；`variantToPrint`、`variantTypeCode` 补全；`gdJsonWrite` 对数学 Variant 抛 `RangeError`；`gdHashElement` 的 `Variant` 分支与 `gdHashVariantRaw` 支持数学种类。
- **文本编解码**：新增 `gdFloat32SciText`（float32 最短十进制 + Godot 阈值格式）；`gdVarFormatMath` 生成数学构造器文本，`gdVarFormatByKind`/`gdVarToStr` 接受数学 kindSpec（值为 `unknown` 以容纳数学对象）；`GdVarParser.parseValue` 新增构造器解析与参数个数校验。
- **二进制编解码**：`gdBinaryTypeCode`、`gdBinaryEncodeVariant` 新增 10 种数学类型的头与 float32/int32 小端负载（含 `Variant` 分发）；`GdVarBinaryReader.decode` 新增类型码 5/6/7/8/9/10/12/13/14/15/20 解码。
- **编译层**：IR/analyze 的 `var_to_str`/`var_to_bytes` 白名单加入 `math`；emit `varToStrKind` 支持数学 kind 名（`vector2` 等）。

## 4. 可复现命令与结果

| 命令 | 结果 |
| --- | --- |
| `pnpm golden:generate` | exit 0；104 条 golden |
| `pnpm golden:check` | exit 0；104/104 |
| `pnpm typecheck` | exit 0 |
| `pnpm --dir ../gds2js-stdlib typecheck` | exit 0 |
| `pnpm test` | exit 0；511/511 |
| `pnpm --dir ../gds2js-stdlib test` | exit 0；102/102 |
| `pnpm forms:check` | exit 0；104/104 三形态一致 |
| `pnpm ledger:generate` | 104 行台账，dynamic tier 816，blocker 0 |
| `pnpm ci:fast` | exit 0 |
| `pnpm verify` | 阶段 P40，缺口 0，静默错误 0 |

## 5. 越界拒绝

主仓 `tests/compiler.test.ts`：原“var_to_str/var_to_bytes 数学参数拒绝”用例改为 Variant 参数（`var v: Variant = JSON.parse_string("1"); var_to_str(v)` / `var_to_bytes(v)`）拒绝；新增 P40 切片断言 `gdVarToStr(v, "vector2")`、`gdVarToBytes(v, "vector2")` 与 `str_to_var`/`bytes_to_var` 的 `typeof` 结果。

标准库 `tests/stdlib.test.ts` 新增 P40 契约：11 种数学值的 `gdVarToStr` 文本（含 float32 最短格式与科学计数阈值）、`gdStrToVar` 的构造器解析/错误参数返回 null、`variantToPrint`/`variantTypeCode`、`gdVarToBytes` 字节布局与 `gdBytesToVar` 回读、`gdHashValue` 数学 Variant 哈希。

## 6. 已知差异（台账）

| 项 | 差异 | 处理 |
| --- | --- | --- |
| 含数学值的类型化容器（`Array[Vector2]` 的 `var_to_str`/`var_to_bytes`） | P40 仅支持顶层数学值；容器元素为数学类型时 `gdVarKindName` 尚未接受 math | `UnsupportedError`；留后续批次（与 Packed 形式一起推进） |
| Packed 数组（`PackedByteArray` 等 10 类）文本/二进制 Variant 形式 | 未纳入（P41） | `UnsupportedError`；见 `docs/STDLIB-SCOPE.md` 后续候选 |
| `var_to_str(Variant)`（Variant 顶层） | 未纳入（P38 仅支持 `hash(Variant)`） | `UnsupportedError` |
| `JSON.stringify` 数学 Variant | 与既有 `JSON.stringify` 数学值策略一致：抛 `RangeError`（Godot JSON 也不序列化数学值） | 差异登记 |

## 7. 结论

P40 完成：11 种数学值的 Variant 文本/二进制形式（编码与解码）通过 Godot 4.6.3 golden 逐字节对账，三种交付形态一致，越界参数 `UnsupportedError`。`STDLIB-SCOPE.md` 中 Packed 数组的 Variant 形式、`Vector3.outer`、`rand_from_seed`、`JSON.get_error_*`、`to_multibyte_char_buffer`（平台相关）等仍留后续批次。
