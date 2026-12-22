# P29 Variant 二进制序列化（var_to_bytes / bytes_to_var）报告

## 1. 范围

完成 `docs/STDLIB-SCOPE.md` 中 Tier 2 的 Variant 序列化候选（二进制部分），新增 1 条 golden：

| 批次 | 内容 | golden |
| --- | --- | --- |
| P29a | `var_to_bytes(value)`（int / float / String / bool / null / 类型化 Array / 类型化 Dictionary）、`bytes_to_var(bytes)`（解码为 Variant，支持标量、数组、字典、类型化容器头） | `p29_variant_bytes` |

## 2. Godot 语义依据

实现核对 Godot 4.6 `core/io/marshalls.cpp`（`encode_variant` / `decode_variant`、`_encode_string`、`_encode_container_type`、头部标志）与探针/golden 实测：

- 头部 4 字节小端：`type`（0=null、1=bool、2=int、3=float、4=String、27=Dictionary、28=Array）加标志位：
  - int：超出 int32 范围时置 `0x10000` 并用 8 字节 int64（小端补码），否则 4 字节 int32。
  - float：`(double)(float)d != d` 时置 `0x10000` 并用 8 字节 double，否则 4 字节 float32（如 `1.5` 4 字节、`0.1` 8 字节）。
  - 类型化 Array：`bits16-17 = 1 (BUILTIN)`，随后写 4 字节元素类型码（bool 1 / int 2 / float 3 / String 4），再写 count（4 字节）与元素。
  - 类型化 Dictionary：`bits16-17 = 1`（键）、`bits18-19 = 1`（值），随后写键类型码、值类型码、count，再按键值对递归编码（保持插入顺序）。
- String：4 字节 UTF-8 字节数、UTF-8 字节、零填充至 4 字节对齐（`"hé"` 为 3 字节 + 1 填充）。
- Array / Dictionary：每个元素/键/值都是完整的递归 Variant 编码；解码后 `typeof` 为 28 / 27，打印与 Godot 一致。
- `bytes_to_var` 忽略尾部多余字节（`var_to_bytes(42) + PackedByteArray([1,2,3,4])` → 42）；短/非法输入返回 `null`；4 字节 float 头后零字节得到 `0.0`。

## 3. 实现要点

- **运行层**：`containers` 新增 `gdVarToBytes(value, kindSpec)`（复用既有 `gdFloat32ToBytes`、`gdStringToUtf8Buffer`；新增 `gdDoubleToBytes` / `gdDoubleFromBytes` / `gdFloat32FromBytes` / `gdUtf8DecodeBytes` / `GdVarBinaryReader`）与 `gdBytesToVar(data)`；解码结果使用既有 Variant `array` / `dict` 种类，数组元素以 Variant 包装以保留 int/float 区分；不支持的 Variant（如 vector3）在 `var_to_bytes` 抛 `RangeError`、解码返回 `null`。
- **编译层**：IR/analyze 新增 `var_to_bytes` / `bytes_to_var` 校验（前者同 `var_to_str` 的类型面、返回 PackedByteArray；后者仅接受 PackedByteArray、返回 Variant）；emit 生成 `new GdPackedByteArray(gdVarToBytes(value, "<kindSpec>"))` 与 `gdBytesToVar(...)`，收集 `GdPackedByteArray` 与 helper；Variant 结果的打印/`typeof` 复用既有路径。

## 4. 可复现命令与结果

| 命令 | 结果 |
| --- | --- |
| `pnpm golden:generate` | exit 0；93 条 golden |
| `pnpm golden:check` | exit 0；93/93 |
| `pnpm typecheck` | exit 0 |
| `pnpm --dir ../gds2js-stdlib typecheck` | exit 0 |
| `pnpm test` | exit 0；397/397 |
| `pnpm --dir ../gds2js-stdlib test` | exit 0；91/91 |
| `pnpm forms:check` | exit 0；93/93 三形态一致 |
| `pnpm ledger:generate` | 93 行台账，dynamic tier 485，blocker 0 |
| `pnpm ci:fast` | exit 0 |
| `pnpm verify` | 阶段 P29，缺口 0，静默错误 0 |

## 5. 越界拒绝

主仓 `tests/compiler.test.ts` 新增 P29 用例：`var_to_bytes` 缺参/多参/数学值/Packed 参数；`bytes_to_var` 缺参/非 Packed/非 byte Packed 参数。

标准库 `tests/stdlib.test.ts` 新增 P29 契约：null/bool/int（32 位与 64 位边界）/float（32 位与 64 位）/String（UTF-8 与填充）/类型化数组与字典的逐字节编码；解码回读、类型码、尾部忽略、非法输入返回 `null`、4 字节 float 零值解码。

## 6. 已知差异（台账）

| 项 | 差异 | 处理 |
| --- | --- | --- |
| `var_to_bytes` 数学值 / Packed 数组 | Godot 支持 Vector2/3/4/Packed 等二进制形式；P29 仅支持标量、类型化 Array、Dictionary | `UnsupportedError`；留后续批次 |
| `bytes_to_var` 非支持类型（如 Vector3、Packed 数组、Object） | 解析返回 `null`（Godot 可解码） | 差异登记 |
| 非法/过短字节输入 | 本项目返回 `null` 且不打印 Godot `ERROR` 日志 | golden 不覆盖错误输入；差异登记 |
| 解码得到 64 位整数 | 超出安全整数范围抛 `RangeError` | 与既有 int 策略一致 |
| Variant `array` / `dict` 运算 | 仍仅支持打印、`typeof` 与（解码得到的）二进制文本往返 | 不声称完整 Variant 功能 |
| `var_to_bytes` 解码后类型化容器信息 | 解码数组/字典统一使用 Variant 包装元素，类型化头校验后不保留元素/值类型约束 | 打印/`typeof` 一致；差异登记 |

## 7. 结论

P29 完成：`var_to_bytes` / `bytes_to_var` 对全部标量与类型化 `Array` / `Dictionary` 的二进制编码、解码通过 Godot 4.6.3 golden 逐字节对账，三种交付形态一致，越界调用全部 `UnsupportedError`。`STDLIB-SCOPE.md` 中 `rand_from_seed`、`JSON.get_error_*`、`Vector3.outer`、`Quaternion.get_euler` 与球面样条、`to_multibyte_char_buffer`、全局 `hash()` 等仍留后续批次。
