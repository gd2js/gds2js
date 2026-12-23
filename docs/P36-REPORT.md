# P36 String 比较、Unicode 标识符与 IP 校验报告

## 1. 范围

继续推进 `docs/STDLIB-SCOPE.md` 中 String 剩余比较与校验方法，新增 1 条 golden：

| 批次 | 内容 | golden |
| --- | --- | --- |
| P36a | 比较：`casecmp_to`、`nocasecmp_to`、`naturalcasecmp_to`、`naturalnocasecmp_to`、`filecasecmp_to`、`filenocasecmp_to`；校验：`is_valid_unicode_identifier`、`is_valid_ip_address` | `p36_string_compare` |

## 2. Godot 语义依据

实现核对 Godot 4.6 `core/string/ustring.cpp` 与 `core/io/ip_address.cpp`，并与探针/golden 实测一致：

- `casecmp_to` / `nocasecmp_to`：逐字符（码点）比较返回 `-1/0/1`；`nocasecmp_to` 用 `_find_upper`（单码点大写折叠）比较，空串规则：双方空返回 0，左空返回 -1，右空返回 1。
- `naturalcasecmp_to` / `naturalnocasecmp_to`：
  - 开头连续 `.` 的特殊处理（只有双方同时为 `.` 才继续，否则按源码返回 ±1）；
  - 数字串按“忽略前导零后的长度、再字典序”比较，等值数字串（`a01` vs `a1`、`a.1` vs `a.01`）返回 0；
  - 其余字符按码点（或折叠大写）比较；一个串结束时较长者为大。
- `filecasecmp_to` / `filenocasecmp_to`：在自然比较之前先按 `_` 规则处理前缀——当双方之一当前字符为 `_` 时，`_` 排在除 `.` 外的一切字符之前（`_a` < `a`，而 `a.b` < `a`）；其余字符继续按自然比较（`a_b` 在 nocase 下因折叠大写 `_`(95) > `B`(66) 而大于 `ab`，与源码 `file_cmp_common` 仅处理 `_` 前缀一致）。
- `is_valid_unicode_identifier`：非空；首码点为 `_` 或 Unicode `ID_Start`，后续码点为 `_` 或 Unicode `ID_Continue`（`$a`/`1a`/`a-b`/emoji 返回 false，`_a`/`é`/`中`/带组合记号 `á` 返回 true）。
- `is_valid_ip_address`：完整移植 `IPAddress::_parse_ipv4` / `_parse_ipv6`/`is_valid_ip_address`：
  - 字符串长度 `< 40` 且含 `:` → IPv6，否则长度 `< 16` → IPv4；
  - IPv4 允许前导零（`01.2.3.4` 有效）、每段 0–255、恰好 4 段；
  - IPv6 支持 `::` 压缩（最多一次）、十六进制分组最多 4 位、总组数 8、IPv4-mapped（必须以 `0xFFFF` 分组结尾且此前全为 0 组，如 `::ffff:192.0.2.1`）、拒绝 zone（`%eth0`）与拼写错误。

## 3. 实现要点

- **运行时**：`runtime` 新增 `gdStringCaseCompareTo`、`gdStringNaturalCompare`（含内部 `GdPointCursor`、`gdNaturalCmpCommon`、`gdFileComparePrefix`、`gdNaturalComparePoints`）、`gdStringIsValidUnicodeIdentifier`（模块级 `/^\p{ID_Start}$/u` 与 `/^\p{ID_Continue}$/u` 正则，scriptc 已验证支持 Unicode 属性转义）、`gdStringIsValidIpAddress`（内部 `gdParseIpv4From`、`gdParseIpv6`）。
- **编译层**：String 白名单与 IR 分支新增 8 个方法（6 个比较返回 int，2 个校验返回 bool）；analyze 白名单与 emit 方法映射/helper 收集同步。

## 4. 可复现命令与结果

| 命令 | 结果 |
| --- | --- |
| `pnpm golden:generate` | exit 0；100 条 golden |
| `pnpm golden:check` | exit 0；100/100 |
| `pnpm typecheck` | exit 0 |
| `pnpm --dir ../gds2js-stdlib typecheck` | exit 0 |
| `pnpm test` | exit 0；487/487 |
| `pnpm --dir ../gds2js-stdlib test` | exit 0；98/98 |
| `pnpm forms:check` | exit 0；100/100 三形态一致 |
| `pnpm ledger:generate` | 100 行台账，dynamic tier 538，blocker 0 |
| `pnpm ci:fast` | exit 0（scriptc coverage/build 通过，static statements=2186） |
| `pnpm verify` | 阶段 P36，缺口 0，静默错误 0 |

## 5. 越界拒绝

主仓 `tests/compiler.test.ts` 新增 P36 用例：6 个比较方法缺参/非 String；`is_valid_unicode_identifier`、`is_valid_ip_address` 带参。

标准库 `tests/stdlib.test.ts` 新增 P36 契约：21 组比较对（大小写敏感/无关、自然数字、前导零、`.` 与 `_` 文件排序）、11 个 Unicode 标识符样例与 21 个 IPv4/IPv6 样例。

## 6. 已知差异（台账）

| 项 | 差异 | 处理 |
| --- | --- | --- |
| Unicode 标识符表 | 本项目用 JS Unicode 属性 `ID_Start`/`ID_Continue` 判定；Godot 使用内置生成表，个别非常用码点可能不同 | golden 覆盖 ASCII/Latin/中文/希腊/组合记号/emoji；差异登记 |
| 非 ASCII 大小写折叠 | `nocasecmp_to`/`naturalnocasecmp_to`/`file*` 用 JS 单码点 `toUpperCase` 首码点；Godot 使用自身 Unicode 表，极端映射（如 ß）可能不同 | golden 覆盖 ASCII；差异登记 |
| `to_multibyte_char_buffer` | 依赖平台系统编码（Windows ANSI 等），非确定 | 不纳入（平台相关） |
| `validate_ascii_identifier` / `validate_unicode_identifier` | 4.6 `String.xml` 未提供为绑定方法，不纳入 | 无需求 |
| 其余候选（`Vector3.outer`、`rand_from_seed`、`JSON.get_error_*`、数学值/Packed 的 Variant 形式、`hash(Variant)`） | 未纳入 | 见 `docs/STDLIB-SCOPE.md` 后续候选 |

## 7. 结论

P36 完成：String 6 个比较方法（含自然/文件排序）与 Unicode 标识符、IPv4/IPv6 校验通过 Godot 4.6.3 golden 逐字节对账，三种交付形态一致，越界参数 `UnsupportedError`。String 在 4.6 XML 中除平台相关的 `to_multibyte_char_buffer` 外，其余方法与 `randomize` 无关部分均已覆盖。`STDLIB-SCOPE.md` 中 `Vector3.outer`、`rand_from_seed`、`JSON.get_error_*`、数学值/Packed 的 Variant 形式、`hash(Variant)` 等仍留后续批次。
