# P43 PackedByteArray 剩余编解码与转换方法报告

## 1. 范围

补齐 `docs/STDLIB-SCOPE.md` 中 P13c 延后的 PackedByteArray 方法（除压缩与 Variant 嵌入外），新增 1 条 golden：

| 批次 | 内容 | golden |
| --- | --- | --- |
| P43a | `encode_float`/`decode_float`、`encode_double`/`decode_double`、`encode_half`/`decode_half`、`encode_s64`/`decode_s64`、`encode_u64`/`decode_u64`；`bswap16`/`bswap32`/`bswap64`；`get_string_from_ascii`/`utf16`/`utf32`/`wchar`；`to_int64_array`/`to_float64_array`/`to_vector2_array`/`to_vector3_array`/`to_vector4_array`/`to_color_array` | `p43_packed_byte` |

## 2. Godot 语义依据

实现核对 Godot 4.6 `core/variant/variant_call.cpp` 与 `core/math/math_funcs.h`（`make_half_float`/`half_to_float`），并经探针/golden 验证：

- **浮点编解码**：`encode_float` 写 4 字节 IEEE float32 小端、`encode_double` 写 8 字节 IEEE float64 小端；`decode_float`/`decode_double` 读回。`encode_half` 使用 `Math::make_half_float` 语义（float→half：NaN 保留为 `0x7fff`、溢出转 ±Inf、指数 ≤ -15 的非规格化数转 0、尾数直接截断）；`decode_half` 对应 `half_to_float`（`0x3c00`→1.5、`0x2e66`→0.0999755859375、`0xc000`→-2.0）。
- **64 位整数**：`encode_s64`/`encode_u64` 写 8 字节二补码小端；`decode_s64`/`decode_u64` 均按 int64 符号解释返回（全 `0xFF` 解码为 `-1`）。
- **字节序交换**：`bswap16(offset=0, count=-1)` / `bswap32` / `bswap64` 原地按 2/4/8 字节元素翻转字节序；`count=-1` 表示到数组末尾的全部完整元素；`count` 为元素个数（字节数为 `count * size`）。
- **字符串解码**：`get_string_from_ascii` 按字节（Latin-1 码点）解码并在首个 NUL 停止；`get_string_from_utf16` 按 UTF-16 LE 码元（含代理对）解码并在 0 码元停止，末尾不完整字节丢弃；`get_string_from_utf32` 按 4 字节小端码点解码并在 0 码点停止；`get_string_from_wchar` 与本平台（Windows）一致按 UTF-16 LE（与既有 `to_wchar_buffer` 固定 UTF-16 LE 策略一致）。
- **数组转换**：`to_int64_array` 每 8 字节小端有符号 int64；`to_float64_array` 每 8 字节 double；`to_vector2_array`/`to_vector3_array`/`to_vector4_array`/`to_color_array` 分别按 8/12/16/16 字节读取若干 float32 分量组装；长度非整倍数在 Godot 记录错误/返回空，本项目抛 `RangeError`（golden 使用合法长度）。

## 3. 实现要点

- **运行时**：`containers` 的 `GdPackedByteArray` 新增 `gdFloat32ToBits`/`gdHalfBitsToFloatBits`/`gdFloatToHalfBits`/`gdCodePointToText` 辅助与全部实例方法：`encodeFloat`/`encodeDouble`/`encodeHalf`/`encodeS64`/`encodeU64`、`decodeFloat`/`decodeDouble`/`decodeHalf`/`decodeS64`/`decodeU64`、`swapElements`/`bswap16`/`bswap32`/`bswap64`、`getStringFromAscii`/`getStringFromUtf16`/`getStringFromUtf32`/`getStringFromWchar`、`toInt64Array`/`toFloat64Array`/`toVector2Array`/`toVector3Array`/`toVector4Array`/`toColorArray`。64 位读写用 BigInt（`writeBigLittle`/`readBigLittle`/`readSignedBig`/`bigToSafeInt`），超出 ±(2^53−1) 抛 `RangeError`。
- **编译层**：IR packed 分支新增参数校验与返回类型（浮点编码接受 int/float，整数编码要求 int；bswap 0–2 个 int 可选参数；decode 浮点返回 float、整数返回 int；to_* 返回对应 Packed 类型）；analyze 白名单与 emit 方法名映射同步。

## 4. 可复现命令与结果

| 命令 | 结果 |
| --- | --- |
| `pnpm golden:generate` | exit 0；107 条 golden |
| `pnpm golden:check` | exit 0；107/107 |
| `pnpm typecheck` | exit 0 |
| `pnpm --dir ../gds2js-stdlib typecheck` | exit 0 |
| `pnpm test` | exit 0；528/528 |
| `pnpm --dir ../gds2js-stdlib test` | exit 0；105/105 |
| `pnpm forms:check` | exit 0；107/107 三形态一致 |
| `pnpm ledger:generate` | 107 行台账，dynamic tier 1135，blocker 0 |
| `pnpm ci:fast` | exit 0 |
| `pnpm verify` | 阶段 P43，缺口 0，静默错误 0 |

## 5. 越界拒绝

主仓 `tests/compiler.test.ts` 新增 P43 用例：`encode_float` 非 int 偏移/非数值；`encode_s64` 非 int 值；`encode_u64`/`decode_float`/`decode_half` 缺参；`decode_double`/`decode_s64` 非 int；`bswap16` 非 int、`bswap32` 参数过多；`get_string_from_ascii`/`utf32` 带参；非 byte Packed 调用 `to_int64_array`/`to_color_array` 拒绝；P43 切片断言全部方法生成对应 camelCase 调用。

标准库 `tests/stdlib.test.ts` 新增 P43 契约：浮点/半精度/64 位编解码（含 `0.1` 半精度、`-5`、`1234567890123`、全 `0xFF`→`-1`）、`bswap` 三种宽度与默认/偏移 count、NUL 截断的 ascii/utf16/utf32/wchar、全部 `to_*_array` 转换、越界与非法长度抛 `RangeError`。

## 6. 已知差异（台账）

| 项 | 差异 | 处理 |
| --- | --- | --- |
| `decode_s64`/`decode_u64`、`to_int64_array` 超出安全整数范围 | Godot 返回 64 位 int64；本项目超 ±(2^53−1) 抛 `RangeError` | 既有 int64 安全策略；golden 使用安全值 |
| 越界偏移 / `bswap` 越界 / `to_*_array` 长度非整倍数 | Godot 记录 `ERROR` 并返回 0/空（bswap 不修改）；本项目抛 `RangeError` | 标准库契约覆盖 |
| `get_string_from_wchar` | 按 Windows wchar 16 位（UTF-16 LE）处理，与既有 `to_wchar_buffer` 一致；非 Windows 平台 wchar 32 位语义不同 | 差异登记 |
| `encode_var`/`decode_var`/`decode_var_size`/`has_encoded_var` | P43 未纳入 | 留 P44 |
| `compress`/`decompress`/`decompress_dynamic`、`get_string_from_multibyte_char` | 依赖 zlib/gzip 与平台 ANSI 编码，不纳入 | 永久拒绝/平台相关 |
| 其余候选（含数学值/Packed 类型化容器、`Vector3.outer`、`rand_from_seed`、`JSON.get_error_*`、`to_multibyte_char_buffer`） | 未纳入 | 见 `docs/STDLIB-SCOPE.md` 后续候选 |

## 7. 结论

P43 完成：PackedByteArray 的浮点/半精度/64 位编解码、字节序交换、字符串解码与数组转换通过 Godot 4.6.3 golden 逐字节对账，三种交付形态一致，越界参数 `UnsupportedError`。`STDLIB-SCOPE.md` 中 PackedByteArray 仅剩 Variant 嵌入（P44）与压缩/平台编码（不纳入）。
