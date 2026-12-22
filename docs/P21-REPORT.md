# P21 String 编码与转换补充报告

## 1. 范围

继续推进 `docs/STDLIB-SCOPE.md` 中 §5.2 / §6 尚未纳入的 String 编码与转换候选，新增 1 条 golden：

| 批次 | 内容 | golden |
| --- | --- | --- |
| P21a | `String.hash()`、`String.to_ascii_buffer()`、`String.to_utf16_buffer()`、`String.to_utf32_buffer()`、`String.hex_to_int()`、`String.bin_to_int()`、`String.is_valid_hex_number(with_prefix = false)` | `p21_string_encoding` |

## 2. Godot 语义依据

实现核对 Godot 4.6 源码 `core/string/ustring.cpp`，并用探针与 golden 实测：

- `String.hash()`：按 Unicode 码点迭代的 djb2（初值 5381，`hash = hash * 33 + codepoint`）并截为 uint32；`"abc"` → `193485963`，`"hello world"` → `894552257`，`"héllo 中文"` → `2315938545`，`"😀"` → `306085`（按码点 0x1F600 一次参与）。
- `to_ascii_buffer()`：码点 ≤ 0x7F 直接输出字节，否则输出 `0x20`（空格）；空串输出空数组（Godot 对非 ASCII 记录 `Unicode parsing error` 到 stderr，本项目不打印日志）。
- `to_utf16_buffer()`：本机小端序 UTF-16 字节（BMP 2 字节，非 BMP 生成代理对 4 字节），空串 `[]`。
- `to_utf32_buffer()`：小端序 UTF-32 字节（每码点 4 字节），空串 `[]`。
- `hex_to_int()` / `bin_to_int()`：可选前导 `-`；`"0x"` / `"0X"`（hex，长度 > 2 时）或 `"0b"` / `"0B"`（bin，长度 > 2 时）前缀被跳过；其余按十六进制/二进制解析，非法字符返回 0（Godot 侧记录 `ERROR`，本项目不打印）；结果超出安全整数范围抛 `RangeError`。
- `is_valid_hex_number(with_prefix=false)`：可接受单个 `+`/`-` 号（字符串长度不为 1 时），`with_prefix=true` 时要求小写 `0x` 前缀且至少 3 字符；十六进制数字大小写均可；空串、单独符号、非法字符返回 `false`。

## 3. 实现要点

- **运行时**：`runtime` 新增 `gdStringHash`、`gdStringToAsciiBuffer`、`gdStringToUtf16Buffer`、`gdStringToUtf32Buffer`、`gdStringHexToInt`、`gdStringBinToInt`、`gdStringIsValidHexNumber`；按 Unicode 码点遍历（`codePointAt`），正确处理非 BMP 字符。
- **编译层**：IR String 分支补齐返回类型（`hash` / `hex_to_int` / `bin_to_int` → int；四个 buffer 方法 → packed byte；`is_valid_hex_number` → bool 及可选 bool 参数）；analyze 白名单与 emit 映射、helper 导入收集同步；`to_ascii_buffer` / `to_utf16_buffer` / `to_utf32_buffer` 包裹 `new GdPackedByteArray(...)`。

## 4. 可复现命令与结果

| 命令 | 结果 |
| --- | --- |
| `pnpm golden:generate` | exit 0；85 条 golden |
| `pnpm golden:check` | exit 0；85/85 |
| `pnpm typecheck` | exit 0 |
| `pnpm --dir ../gds2js-stdlib typecheck` | exit 0 |
| `pnpm test` | exit 0；307/307 |
| `pnpm --dir ../gds2js-stdlib test` | exit 0；80/80 |
| `pnpm forms:check` | exit 0；85/85 三形态一致 |
| `pnpm ledger:generate` | 85 行台账，dynamic tier 441，blocker 0 |
| `pnpm ci:fast` | exit 0 |
| `pnpm verify` | 阶段 P21，缺口 0，静默错误 0 |

## 5. 越界拒绝

主仓 `tests/compiler.test.ts` 新增 P21 用例：`String.hash` / `to_ascii_buffer` / `to_utf16_buffer` / `hex_to_int` / `bin_to_int` 带参数；`is_valid_hex_number` 非 bool 参数或超过一个参数。

标准库 `tests/stdlib.test.ts` 新增 P21 契约：`gdStringHash` 已知值（含 Unicode / emoji）、ASCII / UTF-16 / UTF-32 字节序列、`hex_to_int` / `bin_to_int` 合法与非法输入、`is_valid_hex_number` 边界（含大小写前缀与符号）。

## 6. 已知差异（台账）

| 项 | 差异 | 处理 |
| --- | --- | --- |
| `to_ascii_buffer` 对非 ASCII 字符 | Godot 记录 `Unicode parsing error` 到 stderr 并以空格替换；本项目以空格替换、不打印日志 | golden 仅覆盖 ASCII；非 ASCII 由标准库契约测试覆盖替换结果 |
| `hex_to_int` / `bin_to_int` 非法字符 | Godot 记录 `ERROR` 返回 0；本项目返回 0、不打印日志 | 显式返回 0；差异登记 |
| `hex_to_int` / `bin_to_int` 超出安全整数 | Godot 为 int64 运算；本项目受安全整数范围约束抛 `RangeError` | 与既有 int 策略一致 |
| UTF-16 / UTF-32 字节序 | Godot 输出本机字节序；本项目固定小端（x86/ARM 桌面与 JS 运行时一致） | 文档说明 |

## 7. 结论

P21 完成：`String.hash()`、ASCII / UTF-16 / UTF-32 缓冲、十六进制与二进制整数解析和合法性判断均通过 Godot 4.6.3 golden 逐字节对账，三种交付形态一致，参数越界全部 `UnsupportedError`。`STDLIB-SCOPE.md` 中 Variant 序列化、`rand_from_seed`、数学高阶方法、`JSON.get_error_*` 等仍留后续批次。
