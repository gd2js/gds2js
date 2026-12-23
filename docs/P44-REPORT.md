# P44 PackedByteArray 的 Variant 嵌入方法报告

## 1. 范围

补齐 `PackedByteArray` 的 Variant 嵌入接口，新增 1 条 golden：

| 批次 | 内容 | golden |
| --- | --- | --- |
| P44a | `encode_var(byte_offset, value, allow_objects=false)`、`decode_var(byte_offset, allow_objects=false)`、`decode_var_size(byte_offset, allow_objects=false)`、`has_encoded_var(byte_offset, allow_objects=false)` | `p44_packed_var` |

## 2. Godot 语义依据

实现核对 Godot 4.6 `variant_call.cpp`（`func_PackedByteArray_encode_var` 等）并经探针/golden 验证：

- `encode_var(offset, value)`：先在偏移处编码 Variant 字节（与 `var_to_bytes` 相同的 `encode_variant` 格式），若 `offset < 0`、编码失败或 `offset + len > 数组长度` 返回 `-1`（不修改数组）；否则写入并返回写入字节数。数组长度需预先 `resize` 足够大（不自动扩容）。
- `decode_var(offset)`：从 `offset` 起按剩余字节解码第一个 Variant（忽略尾部多余字节）；失败返回 `null`；`offset < 0` 返回 `null`。
- `decode_var_size(offset)`：返回该位置已编码 Variant 的字节数；失败返回 0；`offset < 0` 返回 0。
- `has_encoded_var(offset)`：判断该位置是否存在可解码的完整 Variant；`offset < 0` 或解码失败返回 `false`。
- `allow_objects` 参数在 Godot 中控制是否允许编码引擎对象；本项目无对象模型，接受该 bool 参数但忽略（不编解码对象）。
- golden 覆盖：Vector2 与 String 连续写入（12 + 12 字节）、容量不足返回 -1、int（8 字节）、float（8 字节）、JSON 对象 Variant（28 字节，`decode_var` 打印 `{ "a": 1.0 }`）、`str_to_var` 数组 Variant（32 字节，打印 `[1, 2, 3]`）。

## 3. 实现要点

- **运行时**：`GdPackedByteArray` 新增：
  - `encodeVar(offset, value, kindSpec, allowObjects=false)`：调用 `gdVarToBytes(value, kindSpec)` 生成字节；偏移/容量检查后写回并返回长度或 -1；
  - `decodeVar`/`decodeVarSize`/`hasEncodedVar`：用 `GdVarBinaryReader` 对 `items.slice(offset)` 解码，分别返回 Variant（失败 `null`）、读取字节数 `reader.offset`（失败 0）、可解码布尔（异常捕获为 false）。
- **编译层**：IR 校验 `encode_var`（byte 专属，int 偏移 + 可序列化值 + 可选 bool，返回 int）与 `decode_var`（返回 variant）/`decode_var_size`（int）/`has_encoded_var`（bool）；analyze 白名单同步；emit 对 `encode_var` 特判——用 `varToStrKind` 推导值的 kindSpec 并生成 `obj.encodeVar(offset, value, "<kindSpec>"[, allow_objects])`，其余三个走方法映射（`decodeVar`/`decodeVarSize`/`hasEncodedVar`）。

## 4. 可复现命令与结果

| 命令 | 结果 |
| --- | --- |
| `pnpm golden:generate` | exit 0；108 条 golden |
| `pnpm golden:check` | exit 0；108/108 |
| `pnpm typecheck` | exit 0 |
| `pnpm --dir ../gds2js-stdlib typecheck` | exit 0 |
| `pnpm test` | exit 0；540/540 |
| `pnpm --dir ../gds2js-stdlib test` | exit 0；106/106 |
| `pnpm forms:check` | exit 0；108/108 三形态一致 |
| `pnpm ledger:generate` | 108 行台账，dynamic tier 1201，blocker 0 |
| `pnpm ci:fast` | exit 0 |
| `pnpm verify` | 阶段 P44，缺口 0，静默错误 0 |

## 5. 越界拒绝

主仓 `tests/compiler.test.ts`：`encode_var` 缺参/非 int 偏移/void 值/allow_objects 非 bool/非 byte 对象调用拒绝；`decode_var` 缺参/非 int/allow_objects 非 bool；`decode_var_size` 非 int；`has_encoded_var` 缺参；`PackedInt32Array` 调用 `encode_var`/`decode_var` 拒绝；P44 切片断言 `encodeVar` 的 kindSpec（`"vector2"`/`"String"`）与 `decodeVar`/`decodeVarSize`/`hasEncodedVar` 生成。

标准库 `tests/stdlib.test.ts` 新增 P44 契约：Vector2+String 连续编码/解码/尺寸/存在性、容量不足 -1、int/float 编码、JSON Variant 编码解码（28 字节）、`str_to_var` 数组 Variant 编码解码（32 字节）、尾部偏移 `hasEncodedVar(63)` 为 false。

## 6. 已知差异（台账）

| 项 | 差异 | 处理 |
| --- | --- | --- |
| `offset < 0` | Godot 对 encode_var/decode_var/decode_var_size 记录 `ERR_FAIL_COND` 日志；本项目直接返回 -1/null/0（`has_encoded_var` 返回 false）不打印日志 | 标准库契约/差异登记 |
| 解码失败/非法字节 | Godot `decode_variant` 失败返回 null/0/false；本项目同语义（超安全 int64 抛 `RangeError`） | 差异登记 |
| `allow_objects=true` | 本项目无对象模型，参数接受但忽略 | 差异登记 |
| `compress`/`decompress`/`decompress_dynamic`、`get_string_from_multibyte_char` | 依赖 zlib/gzip 与平台 ANSI 编码，不纳入 | 永久拒绝 |
| 含数学值/Packed 的类型化容器、`Vector3.outer`、`rand_from_seed`、`JSON.get_error_*`、`to_multibyte_char_buffer` | 受类型系统/安全整数/实例模型/平台语义限制，不纳入 | 永久拒绝/延后（见 `docs/STDLIB-SCOPE.md`） |

## 7. 结论

P44 完成：`PackedByteArray` 的 Variant 嵌入四方法通过 Godot 4.6.3 golden 逐字节对账，三种交付形态一致，越界参数 `UnsupportedError`。至此 `PackedByteArray` 4.6 XML 中除压缩（`compress`/`decompress*`）与平台编码（`get_string_from_multibyte_char`）外的全部方法均已纳入。
