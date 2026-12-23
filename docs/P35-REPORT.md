# P35 String 路径、标识符与校验方法报告

## 1. 范围

继续推进 `docs/STDLIB-SCOPE.md` 中 String 剩余路径与校验方法，新增 1 条 golden：

| 批次 | 内容 | golden |
| --- | --- | --- |
| P35a | 路径与文件名：`get_base_dir`、`get_basename`、`get_extension`、`get_file`、`path_join`、`simplify_path`、`is_absolute_path`、`is_relative_path`、`validate_node_name`、`validate_filename`、`is_valid_filename`；校验与 URI：`is_valid_ascii_identifier`、`is_valid_identifier`、`is_valid_html_color`、`uri_file_decode` | `p35_string_path` |

## 2. Godot 语义依据

实现核对 Godot 4.6 `core/string/ustring.cpp` 与探针/golden 实测：

- `get_base_dir`：识别协议前缀 `xxx://`、Windows 盘符 `X:/` `X:\`、UNC `//` `\\`、Unix 根 `/`；剩余部分取最后一个 `/`/`\` 为止（无分隔符返回 base）；`get_file` 同理取最后分隔符之后（无分隔符返回原串）。
- `get_extension` / `get_basename`：以最后一个 `.` 为准（`pos < 0` 或位于最后路径分隔符之前返回空/原串）；`.hidden` 的扩展名为 `hidden`、basename 为空。
- `path_join`：自身为空返回参数；自身末尾为 `/` 或参数以 `/` 开头直接拼接；否则插入 `/`。
- `simplify_path`：保留协议/盘符/UNC/根前缀，`\` 转 `/`，折叠重复 `/`，按非空路径段处理 `.` 与 `..`（绝对路径且非 `res://` 时移除开头的 `..`），用 `/` 重组。
- `validate_node_name`：把非法字符 `"` `%` `.` `/` `:` `@` 替换为 `_`（探针逐 ASCII 字符确认）。
- `validate_filename`：先 `strip_edges`，再把非法文件名字符 `:` `/` `\` `?` `*` `"` `|` `%` `<` `>` 替换为 `_`；`is_valid_filename`：首尾空白或空串或包含任一非法字符返回 false。
- `is_valid_ascii_identifier`：非空、首字符非数字、所有字符为 `[A-Za-z0-9_]`；`is_valid_identifier` 实测与 ASCII 版本一致。
- `is_valid_html_color`：可选 `#` 前缀，后接 3/4/6/8 个十六进制数字（大小写均可）。
- `uri_file_decode`：按 Godot 源码逐字节处理（仅 `%` 后两字符均为数字或大写字母时解码，否则保留/跳过 `%` 字符；`+` 不转空格），最后按 UTF-8 解码——例如 `"a%2fb"` → `"a2fb"`、`"a%20b%2Fc"` → `"a b/c"`。

## 3. 实现要点

- **运行时**：`runtime` 新增 `gdStringIsAbsolutePath`、`gdStringIsRelativePath`、`gdStringGetFile`、`gdStringGetExtension`、`gdStringGetBasename`、`gdStringGetBaseDir`、`gdStringPathJoin`、`gdStringSimplifyPath`、`gdStringValidateNodeName`、`gdStringValidateFilename`、`gdStringIsValidFilename`、`gdStringIsValidAsciiIdentifier`、`gdStringIsValidHtmlColor`、`gdStringUriFileDecode`。
- **编译层**：String 白名单与 IR 分支新增 15 个方法（路径/校验/URI，参数校验与返回类型）；analyze 白名单与 emit 方法映射/helper 收集同步（`is_valid_identifier` 映射到同一 ASCII 校验实现）。

## 4. 可复现命令与结果

| 命令 | 结果 |
| --- | --- |
| `pnpm golden:generate` | exit 0；99 条 golden |
| `pnpm golden:check` | exit 0；99/99 |
| `pnpm typecheck` | exit 0 |
| `pnpm --dir ../gds2js-stdlib typecheck` | exit 0 |
| `pnpm test` | exit 0；478/478 |
| `pnpm --dir ../gds2js-stdlib test` | exit 0；97/97 |
| `pnpm forms:check` | exit 0；99/99 三形态一致 |
| `pnpm ledger:generate` | 99 行台账，dynamic tier 534，blocker 0 |
| `pnpm ci:fast` | exit 0 |
| `pnpm verify` | 阶段 P35，缺口 0，静默错误 0 |

## 5. 越界拒绝

主仓 `tests/compiler.test.ts` 新增 P35 用例：`path_join` 缺参/非 String；`get_base_dir` / `get_basename` / `get_extension` / `get_file` / `simplify_path` / `validate_node_name` / `validate_filename` / `uri_file_decode` / `is_absolute_path` / `is_relative_path` / `is_valid_filename` / `is_valid_ascii_identifier` / `is_valid_identifier` / `is_valid_html_color` 带参数。

标准库 `tests/stdlib.test.ts` 新增 P35 契约：15 个场景路径（协议、盘符、UNC、相对/绝对、`.`/`..`、反斜杠、隐藏文件、空串）、`path_join`、`validate_node_name`/`validate_filename`、`is_valid_filename`、ASCII 标识符、HTML 颜色与 `uri_file_decode`（含大小写十六进制与 `+`）。

## 6. 已知差异（台账）

| 项 | 差异 | 处理 |
| --- | --- | --- |
| `is_valid_unicode_identifier` | 需要 Godot Unicode 标识符表；P35 未纳入 | `UnsupportedError`；留后续批次 |
| `is_valid_ip_address` | 需要 IPv4/IPv6 解析；P35 未纳入 | `UnsupportedError`；留后续批次 |
| `to_multibyte_char_buffer` | 依赖平台系统编码（Windows ANSI 等），非确定 | 不纳入（平台相关） |
| 路径方法分隔符 | 与 Godot 一致同时识别 `/` 与 `\`，输出以 `/` 拼接；不访问真实文件系统 | 无差异 |
| `is_valid_identifier` | 实测 Godot 4.6.3 与 ASCII 标识符校验一致（非 ASCII 返回 false），按同一实现映射 | 差异登记（如上游变更再评估） |

## 7. 结论

P35 完成：String 路径/文件名、节点名与文件名校验、ASCII 标识符、HTML 颜色与 URI 文件解码通过 Godot 4.6.3 golden 逐字节对账，三种交付形态一致，越界参数 `UnsupportedError`。`STDLIB-SCOPE.md` 中 `Vector3.outer`、`rand_from_seed`、`JSON.get_error_*`、`to_multibyte_char_buffer`（平台相关）、数学值/Packed 的 Variant 形式、`hash(Variant)`、`is_valid_unicode_identifier`/`is_valid_ip_address`、`natural*` 比较等仍留后续批次。
