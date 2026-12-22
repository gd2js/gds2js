# P23 String 大小写转换与校验报告

## 1. 范围

继续推进 `docs/STDLIB-SCOPE.md` 中未纳入的 String 大小写转换、校验与宽字符缓冲方法，新增 1 条 golden：

| 批次 | 内容 | golden |
| --- | --- | --- |
| P23a | `String.to_camel_case()`、`to_pascal_case()`、`to_snake_case()`、`to_kebab_case()`、`capitalize()`、`is_valid_int()`、`is_valid_float()`、`to_wchar_buffer()` | `p23_string_case` |

## 2. Godot 语义依据

实现核对 Godot 4.6 源码 `core/string/ustring.cpp` 的 `_separate_compound_words`、`to_*_case`、`capitalize`、`is_valid_int`、`is_valid_float`，并用探针与 golden 实测：

- 复合词拆分：按字符大小写/数字边界插入空格（`aA`、`AAa`、`2Aa`、`2aa`、`A2`、`a2` 等规则），再把空白、`_`、`-` 统一为空格并转小写。
- `to_snake_case` / `to_kebab_case`：把拆分结果中的空格替换为 `_` / `-`（不裁剪首尾）；`to_camel_case` / `to_pascal_case` / `capitalize`：先 `strip_edges` 再按空格切片，跳过空片段，首字母按下标大小写（`capitalize` 每个词首字母大写并以单个空格连接）。
- 实测：`"HTTPServer2Test"` → `http_server_2_test` / `HttpServer2Test`；`"XMLHttpRequest"` → `xml_http_request` / `xmlHttpRequest`；`"  spaced  out  "` → `__spaced__out__` / `spacedOut` / `SpacedOut` / `Spaced Out`；空串输出空串。
- `is_valid_int`：可带单个 `+`/`-`（长度不为 1 时），其余必须全为 ASCII 数字；空串、单独符号、`1.2` 等为 `false`。
- `is_valid_float`：按源码状态机（可选符号、数字、`e`/`E` 指数、至多一个 `.`、指数中的符号仅一个）；与 Godot 一致，`".5"`、`"5."`、`"1e"` 为 `true`，`"."`、`"e3"`、`"1.2.3"`、`"1e1.5"` 为 `false`。
- `to_wchar_buffer`：Windows 下 `wchar_t` 为 2 字节，输出 UTF-16 小端字节（与 `to_utf16_buffer` 一致）：`"abc"` → `[97,0,98,0,99,0]`，`"😀"` → `[61,216,0,222]`，空串 `[]`。

## 3. 实现要点

- **运行时**：新增 `gdStringToCamelCase` / `gdStringToPascalCase` / `gdStringToSnakeCase` / `gdStringToKebabCase` / `gdStringCapitalize`、`gdStringIsValidInt` / `gdStringIsValidFloat`、`gdStringToWcharBuffer`；内部实现 `gdSeparateCompoundWords`（按 Unicode 码点，使用大小写映射判定 upper/lower，数字为 ASCII 0-9，空白含空格与常见空白字符）。
- **编译层**：IR String 分支补齐返回类型与无参校验；analyze 白名单、emit 映射、helper 导入与 `GdPackedByteArray` 收集同步。

## 4. 可复现命令与结果

| 命令 | 结果 |
| --- | --- |
| `pnpm golden:generate` | exit 0；87 条 golden |
| `pnpm golden:check` | exit 0；87/87 |
| `pnpm typecheck` | exit 0 |
| `pnpm --dir ../gds2js-stdlib typecheck` | exit 0 |
| `pnpm test` | exit 0；330/330 |
| `pnpm --dir ../gds2js-stdlib test` | exit 0；83/83 |
| `pnpm forms:check` | exit 0；87/87 三形态一致 |
| `pnpm ledger:generate` | 87 行台账，dynamic tier 453，blocker 0 |
| `pnpm ci:fast` | exit 0 |
| `pnpm verify` | 阶段 P23，缺口 0，静默错误 0 |

## 5. 越界拒绝

主仓 `tests/compiler.test.ts` 新增 P23 用例：`to_camel_case` / `to_pascal_case` / `to_snake_case` / `to_kebab_case` / `capitalize` / `is_valid_int` / `is_valid_float` / `to_wchar_buffer` 带参数均 `UnsupportedError`。

标准库 `tests/stdlib.test.ts` 新增 P23 契约：复合词边界、首尾空白、空串、整数/浮点校验边界、wchar 字节序列。

## 6. 已知差异（台账）

| 项 | 差异 | 处理 |
| --- | --- | --- |
| 非 ASCII 大小写映射 | 大小写首字母变换与 upper/lower 判定使用 JS 的 Unicode 大小写映射；Godot 使用自身 Unicode 表（个别字符如 `ß`、特殊大小写映射可能不同） | golden 覆盖 ASCII；非 ASCII 仅作为普通字符保留，差异登记 |
| `to_wchar_buffer` 字节序/宽度 | Godot 使用平台 `wchar_t`（Windows 2 字节小端）；本项目固定 UTF-16 小端 | 与 Windows golden 一致；其它平台差异登记 |
| `to_multibyte_char_buffer` | 依赖系统编码转换，未纳入 | `UnsupportedError` |

## 7. 结论

P23 完成：String 大小写转换、整数/浮点合法性判断与宽字符缓冲通过 Godot 4.6.3 golden 逐字节对账，三种交付形态一致，参数越界全部 `UnsupportedError`。`STDLIB-SCOPE.md` 中 Variant 序列化、`rand_from_seed`、`JSON.get_error_*`、剩余向量/数学方法与常量等仍留后续批次。
