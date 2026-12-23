# P34 String 数字格式化、通配匹配与文本辅助报告

## 1. 范围

继续推进 `docs/STDLIB-SCOPE.md` 中 String 剩余纯方法（数字格式化、通配符匹配、缩进与文本相似度），新增 1 条 golden：

| 批次 | 内容 | golden |
| --- | --- | --- |
| P34a | 静态 `String.num(number, decimals=-1)`、`String.num_int64(number, base=10, capitalize_hex=false)`、`String.num_uint64(...)`、`String.num_scientific(number)`、`String.humanize_size(size)`；实例 `match`、`matchn`、`bigrams`、`dedent`、`indent`、`is_subsequence_of`、`is_subsequence_ofn`、`similarity` | `p34_string_num_match` |

## 2. Godot 语义依据

实现核对 Godot 4.6 `core/string/ustring.cpp` 与探针/golden 实测：

- `String.num`：默认 `decimals<0` 时 `14 - floor(log10(|x|))`（`|x|>10` 时）；`decimals>32` 夹到 32；调整后仍为负时使用 `%lf` 默认 6 位。输出定点小数后去除尾随零但保留小数点后至少一位（`2.0`、`100.0`、`1.0`）；NaN → `nan`、±inf → `inf`/`-inf`。
- `String.num_int64` / `num_uint64`：按 2–36 进制输出；负数加 `-`；`capitalize_hex=true` 时 10 以上数字用大写字母；`num_uint64` 按 uint64 处理（`BigInt.asUintN`）；非法 base 抛 `RangeError`（Godot 记录错误并返回空串）。
- `String.num_scientific`：grisu2 最短表示（与 `var_to_str` 浮点相同的重排规则：十进制指数 `< -4` 或 `>= 15` 用科学计数法、指数至少两位）；不追加 `.0`（`2.0` → `2`、`0.0` → `0`）；`inf`/`-inf`/`nan`。
- `match` / `matchn`：空 pattern 或空字符串直接返回 `false`；`*` 匹配任意序列、`?` 匹配任意单字符但**不匹配 `.`**，其余按字面比较；`matchn` 不区分大小写（按 `_find_upper` 折叠）。
- `bigrams`：返回所有相邻两字符片段（`PackedStringArray`），长度 ≤ 1 返回空。
- `dedent`：移除所有非空行共同的最小前导空白；`indent(prefix)`：对非空行加前缀，空行保持为空，末尾换行后不再添加前缀。
- `String.humanize_size`：按 1024 进制在 B / KiB / MiB / GiB / TiB / PiB / EiB 间换算（`size > div*1024` 严格大于才升级），小数位数按整数部分 `<100` → 2、`<1024` → 1、否则 0，并通过 `String::num` + `pad_decimals` 输出（如 `1025` → `1.00 KiB`、`1536` → `1.50 KiB`、`1048576` → `1024 KiB`）。
- `is_subsequence_of(n)`：标准子序列扫描；空字符串是任意串的子序列；`n` 版本大小写无关。
- `similarity`：两串相等返回 `1.0`；任一长度 < 2 返回 `0.0`；否则 Sorensen-Dice 系数 `2*共享 bigram 数 / (两者 bigram 总数)`（float32 计算）。

## 3. 实现要点

- **运行时**：`runtime` 新增 `gdPlainGrisuText` / `gdStringNumScientific`、`gdStringNum`、`gdIntegerToString` / `gdStringNumInt64` / `gdStringNumUint64`、`gdStringMatch`、`gdStringBigrams`、`gdStringDedent`、`gdStringIndent`、`gdStringHumanizeSize`、`gdStringSimilarity`、`gdStringIsSubsequenceOf`。
- **编译层**：IR 的 `memberCall` 对象标识符 `String` 分支扩展为全部静态方法（`chr`/`num`/`num_int64`/`num_uint64`/`num_scientific`/`humanize_size`）并逐个校验参数；实例方法 `match`/`matchn`/`bigrams`/`dedent`/`indent`/`is_subsequence_of`/`is_subsequence_ofn`/`similarity` 加入 String 白名单与 IR 分支；analyze 静态内建校验、emit 映射/默认参数与 helper 收集同步（`bigrams` 收集 `GdPackedStringArray`）。

## 4. 可复现命令与结果

| 命令 | 结果 |
| --- | --- |
| `pnpm golden:generate` | exit 0；98 条 golden |
| `pnpm golden:check` | exit 0；98/98 |
| `pnpm typecheck` | exit 0 |
| `pnpm --dir ../gds2js-stdlib typecheck` | exit 0 |
| `pnpm test` | exit 0；461/461 |
| `pnpm --dir ../gds2js-stdlib test` | exit 0；96/96 |
| `pnpm forms:check` | exit 0；98/98 三形态一致 |
| `pnpm ledger:generate` | 98 行台账，dynamic tier 530，blocker 0 |
| `pnpm ci:fast` | exit 0 |
| `pnpm verify` | 阶段 P34，缺口 0，静默错误 0 |

## 5. 越界拒绝

主仓 `tests/compiler.test.ts` 新增 P34 用例：`String.num` 缺参/非数值/非 int decimals/多参；`String.num_int64` 缺参/非 int/非 int base/非 bool capitalize；`String.num_uint64` 非 int；`String.num_scientific` 缺参/非数值；`String.humanize_size` 缺参/非 int；`match`/`matchn`/`indent`/`is_subsequence_of`/`similarity` 缺参或非 String；`bigrams`/`dedent` 带参。

标准库 `tests/stdlib.test.ts` 新增 P34 契约：`num` 的默认精度/小数位/尾零裁剪/半数舍入/NaN 与 Inf、整数进制转换（含大写、负号、base36、非法 base 抛 `RangeError`）、`num_scientific` 格式、通配匹配（`?` 不匹配 `.`、大小写敏感/无关、空串）、`bigrams`、`dedent`/`indent`、`humanize_size` 各量级、子序列与相似度。

## 6. 已知差异（台账）

| 项 | 差异 | 处理 |
| --- | --- | --- |
| `String.num` 极端数值/精度 | `toFixed` 仅支持 0–100 位并对 ≥1e21 的值输出指数形式；Godot `snprintf` 全定点。本实现 decimals 夹到 32（同 Godot `MAX_DECIMALS`），超大绝对值未逐字节覆盖 | 黄金覆盖常规/界值；差异登记 |
| `String.num_int64` / `num_uint64` 非法 base | Godot 记录 `ERROR` 返回 `""`；本项目抛 `RangeError` | 与显式失败策略一致 |
| `String.match` 非 ASCII 大小写折叠 | `matchn` 使用 JS `toUpperCase` 逐字符比较；Godot 用 `_find_upper` 单码点映射，个别字符可能不同 | golden 覆盖 ASCII/典型 Unicode；差异登记 |
| `String.humanize_size` 超大 size（> 2^53） | 本实现以 JS number 计算，超出安全整数范围会失真；golden 覆盖常规量级 | 差异登记 |
| 其余未纳入 String 方法（`to_multibyte_char_buffer`、路径方法、`is_valid_identifier` 等） | 未纳入 | 见 `docs/STDLIB-SCOPE.md` 后续候选 |

## 7. 结论

P34 完成：String 数字格式化、通配匹配、`bigrams`/`dedent`/`indent`、`humanize_size`、子序列与相似度通过 Godot 4.6.3 golden 逐字节对账，三种交付形态一致，越界参数 `UnsupportedError`。`STDLIB-SCOPE.md` 中 `Vector3.outer`、`rand_from_seed`、`JSON.get_error_*`、`to_multibyte_char_buffer`（平台相关）、数学值/Packed 的 Variant 形式、`hash(Variant)` 与剩余 String 校验/路径方法等仍留后续批次。
