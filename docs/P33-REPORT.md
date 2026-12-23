# P33 String 转义、大小写无关查找与编辑方法报告

## 1. 范围

继续推进 `docs/STDLIB-SCOPE.md` 中 String 剩余纯方法（转义、大小写无关查找/替换、切片与字符编辑），新增 1 条 golden：

| 批次 | 内容 | golden |
| --- | --- | --- |
| P33a | `c_escape`、`c_unescape`、`json_escape`、`xml_escape(escape_quotes=false)`、`xml_unescape`、`strip_escapes`、`containsn`、`findn(what, from=0)`、`replacen`、`rsplit(delimiter="", allow_empty=true, maxsplit=0)`、`get_slicec`、`erase(position, chars=1)`、`insert`、`remove_char`、`remove_chars`、`replace_char`、`replace_chars`、`unicode_at`、静态 `String.chr(code)` | `p33_string_extra` |

## 2. Godot 语义依据

实现核对 Godot 4.6 `core/string/ustring.cpp` 与探针/golden 实测：

- `c_escape`：按 C++ 源码顺序（先 `\`，再 `\a \b \f \n \r \t \v \' \"`）逐个替换；`c_unescape` 按源码顺序逆向替换（先 `\a` … 最后 `\\`）。
- `json_escape`：转义 `\`、`\b`、`\f`、`\n`、`\r`、`\t`、`\v`、`"`（不转义 `'`）。
- `xml_escape`：`&` → `&amp;`、`<` → `&lt;`、`>` → `&gt;`，`escape_quotes=true` 时再转 `'` → `&apos;`、`"` → `&quot;`；`xml_unescape` 按 `_xml_unescape` 解析命名实体与 `&#十进制;` / `&#x十六进制;` 数值实体，`&#0;`、`&#;`、`&#x;` 与未知实体保持原样（非法时仅消费 `&`）。
- `strip_escapes`：移除码点 `< 32` 的控制字符。
- `containsn` / `findn`：大小写无关查找（`strings_equal_lower` 语义）；`findn` 负 `from` 按 `len - needle_len + from + 1` 归一，越界或空 needle 返回 -1；`replacen` 大小写无关、非重叠全量替换，空 key 返回原串。
- `rsplit`：从右向左切分（`delimiter=""` 按字符切分；`allow_empty=false` 丢弃空片段；`maxsplit>0` 限制片段数后剩余部分保留），返回 `PackedStringArray`。
- `get_slicec`：按分隔字符码点切片；空串、负索引、越界索引返回 `""`。
- `erase(pos, chars=1)`：删除区间；`pos` 超过长度时左侧取整串（不越界）；`insert(pos, what)` 负位置/空串返回原串、位置超长夹到末尾。
- `remove_char` / `remove_chars` / `replace_char` / `replace_chars`：按 Unicode 码点删除或替换；空字符集或 NUL 目标返回原串。
- `String.chr(code)`（静态）：生成对应码点字符（非 BMP 生成代理对）；`chr(0)` 在 Godot 中输出替换字符 `U+FFFD` 并打印 Unicode 警告（stderr），本项目返回 `U+FFFD` 且不打印日志。
- `unicode_at(index)`：返回码点值；越界在 Godot 记录 `ERROR` 并返回 0，本项目抛 `RangeError`。

## 3. 实现要点

- **运行时**：`runtime` 新增 `gdStringCEscape`、`gdStringCUnescape`、`gdStringJsonEscape`、`gdStringXmlEscape`、`gdStringXmlUnescape`、`gdStringStripEscapes`、`gdStringContainsN`、`gdStringFindN`、`gdStringReplaceN`、`gdStringRsplit`、`gdStringGetSliceC`、`gdStringErase`、`gdStringInsert`、`gdStringRemoveChar`、`gdStringRemoveChars`、`gdStringReplaceChar`、`gdStringReplaceChars`、`gdStringChr`、`gdStringUnicodeAt`（内部 `gdStringCodePoints` / `gdCodePointToString` 处理码点与代理对）。
- **编译层**：String 白名单与 IR 分支新增 19 个成员方法（参数个数/类型校验、`rsplit` 返回 `PackedStringArray`）；静态 `String.chr` 通过 `memberCall` 的对象标识符分支降为内置调用；analyze 校验与 emit 映射（含默认参数 `false` / `0` / `""` / `true` / `1`）同步；`rsplit` 收集 `GdPackedStringArray` 导入。

## 4. 可复现命令与结果

| 命令 | 结果 |
| --- | --- |
| `pnpm golden:generate` | exit 0；97 条 golden |
| `pnpm golden:check` | exit 0；97/97 |
| `pnpm typecheck` | exit 0 |
| `pnpm --dir ../gds2js-stdlib typecheck` | exit 0 |
| `pnpm test` | exit 0；436/436 |
| `pnpm --dir ../gds2js-stdlib test` | exit 0；95/95 |
| `pnpm forms:check` | exit 0；97/97 三形态一致 |
| `pnpm ledger:generate` | 97 行台账，dynamic tier 526，blocker 0 |
| `pnpm ci:fast` | exit 0 |
| `pnpm verify` | 阶段 P33，缺口 0，静默错误 0 |

## 5. 越界拒绝

主仓 `tests/compiler.test.ts` 新增 P33 用例：各新方法参数个数/类型错误（如 `xml_escape` 非 bool、`findn` 非 int `from`、`rsplit` 非 string/bool/int 参数、`get_slicec` 缺参、`erase`/`insert`/`remove_char(s)`/`replace_char(s)`/`unicode_at` 参数错误、`String.chr` 缺参/非 int、未知静态方法 `String.from_nope()`）。

标准库 `tests/stdlib.test.ts` 新增 P33 契约：转义/反转义、XML 命名与数值实体（含非法实体保留原样）、`strip_escapes`、大小写无关查找/替换（含负 `from`）、`rsplit`/`get_slicec`、`erase`/`insert`/`remove_*`/`replace_*`、`chr` 与 `unicode_at`（含范围错误抛 `RangeError`）。

## 6. 已知差异（台账）

| 项 | 差异 | 处理 |
| --- | --- | --- |
| `String.chr(0)` | Godot 输出 `U+FFFD` 并打印 Unicode 解析警告到 stderr；本项目返回 `U+FFFD` 不打印日志 | 差异登记 |
| `unicode_at` 越界与 `erase` 负参数 | Godot 记录 `ERROR`（`unicode_at` 返回 0、`erase` 返回空串）；本项目抛 `RangeError` | 与既有显式失败策略一致 |
| 非 BMP 字符索引 | 与其它 String 方法一致，索引按 JS UTF-16 码元计数；本次 golden 仅覆盖 BMP 与码点 0 处非 BMP 字符 | 既有全局限制 |
| `replace_char` / `replace_chars` 目标为 NUL（`with=0`） | Godot 记录错误并返回原串；本项目返回原串且不打印日志 | 差异登记 |
| `containsn` / `findn` / `replacen` 非 ASCII 大小写折叠 | 使用 JS `toLowerCase` 做简单大小写折叠；Godot 使用自身 Unicode 表，极端特殊映射可能不同 | golden 覆盖 ASCII；差异登记 |

## 7. 结论

P33 完成：String 转义/反转义、大小写无关查找/替换、`rsplit`/`get_slicec`、字符编辑与 `String.chr`/`unicode_at` 通过 Godot 4.6.3 golden 逐字节对账，三种交付形态一致，越界参数全部 `UnsupportedError`。`STDLIB-SCOPE.md` 中 `Vector3.outer`、`rand_from_seed`、`JSON.get_error_*`、`to_multibyte_char_buffer`（平台相关）、数学值/Packed 的 Variant 形式、`hash(Variant)` 与其余 String 纯方法（`is_valid_identifier`、`num*`、`match`、路径方法等）仍留后续批次。
