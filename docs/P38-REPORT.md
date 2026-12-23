# P38 hash(Variant) 报告

## 1. 范围

补齐 `docs/STDLIB-SCOPE.md` 中全局 `hash(variable)` 的 Variant 分支，新增 1 条 golden：

| 批次 | 内容 | golden |
| --- | --- | --- |
| P38a | `hash(Variant)`：对 `JSON.parse_string`（json 变体）、`bytes_to_var`（array/dict-of-Variant 变体）、`str_to_var` 返回的 Variant 递归哈希 | `p38_hash_variant` |

## 2. Godot 语义依据

- `hash(Variant)` 按值的实际 Variant 类型分派：null→0、bool→0/1、int→`hash_one_uint64`、float→`hash_one_double`、String→String hash、Vector3→`gdHashArithmetic`、Array→seed `murmur3(28)` 逐元素哈希前置、Dictionary→seed `murmur3(27)` 按键插入序哈希键/值（字符串键按 String、整数键按 int）。
- `JSON.parse_string` 在 Godot 中返回实际 Variant 结构：JSON 数字为 float（`12` 解析为 12.0，按 double 位哈希），对象为 Dictionary、数组为 Array、字符串/bool/null 为对应类型。
- `bytes_to_var` / `str_to_var` 解码出的类型化容器返回 Variant 数组/字典，元素为 Variant（保留 int/float/String/bool/null 等原始类型）。
- golden 覆盖 JSON 标量/嵌套对象/数组、bytes 解码标量与类型化容器、`str_to_var` 数组/字典，以及显式 `var v: Variant` 变量的哈希。

## 3. 实现要点

- **Variant 模型**：Variant 的 `json` 种类新增 `rawValue` 字段保存 `gdJsonRead` 的原始解析结构（打印/序列化字段保持不变），供哈希递归读取。
- **哈希实现**：`containers` 新增 `gdHashVariantRaw`——对 Variant 对象分派到 `gdHashElement(..., "Variant")`，对 GdArray/GdDict 递归（seed 28/27，键按 number→int、string→String 分派），对字符串/布尔/null 原始值按对应类型哈希；`gdHashElement` 的 `Variant` 分支改为对 array/dict/json 均走该递归（加原始值兜底：字符串/布尔/数字/GdArray/GdDict/GdVector3）。
- **编译层**：IR 与 analyze 的 `hash` 参数白名单新增 `variant`；emit `hashKindSpec` 支持 `variant` → `"Variant"`。原“hash variant 拒绝”测试替换为 `hash()` 缺参与多参拒绝用例。

## 4. 可复现命令与结果

| 命令 | 结果 |
| --- | --- |
| `pnpm golden:generate` | exit 0；102 条 golden |
| `pnpm golden:check` | exit 0；102/102 |
| `pnpm typecheck` | exit 0 |
| `pnpm --dir ../gds2js-stdlib typecheck` | exit 0 |
| `pnpm test` | exit 0；505/505 |
| `pnpm --dir ../gds2js-stdlib test` | exit 0；100/100 |
| `pnpm forms:check` | exit 0；102/102 三形态一致 |
| `pnpm ledger:generate` | 102 行台账，dynamic tier 557，blocker 0 |
| `pnpm ci:fast` | exit 0 |
| `pnpm verify` | 阶段 P38，缺口 0，静默错误 0 |

## 5. 越界拒绝

主仓 `tests/compiler.test.ts`：`hash()` 无参、`hash(1, 2)` 多参拒绝；新的 P38 切片验证 `hash(JSON.parse_string(...))`、`hash(bytes_to_var(...))`、`hash(str_to_var(...))` 分别发出 `gdHashValue(<值>, "Variant")`。

标准库 `tests/stdlib.test.ts` 新增 P38 契约：JSON 标量/数组/对象/空容器哈希、bytes 解码的 int/float/String/array/dict 哈希、`str_to_var` 数组/字典哈希与嵌套 JSON 变体哈希。

## 6. 已知差异（台账）

| 项 | 差异 | 处理 |
| --- | --- | --- |
| 原始 JS 数字进入 Variant 哈希 | 对没有 Variant 包装的裸数字，按“整数→int、非整数→float”兜底；Godot 能区分 int/float Variant，本项目正常路径（JSON/bytes/str 解析）均保留包装 | 兜底仅用于极少数混合容器；差异登记 |
| Variant 对象类型（Object/资源等） | 不纳入（引擎对象不在范围） | 拒绝 |
| 数学值/Packed 的 Variant 文本与二进制形式 | P28/P29 仅覆盖标量 + 类型化 Array/Dictionary；数学值/Packed 形式未纳入 | 见 `docs/STDLIB-SCOPE.md` 后续候选 |

## 7. 结论

P38 完成：`hash(Variant)` 对 JSON/bytes/str 产生的 Variant 值（含嵌套数组/字典）通过 Godot 4.6.3 golden 逐字节对账，三种交付形态一致；`hash(Variant)` 条目从 `docs/STDLIB-SCOPE.md` 移入已覆盖。`Vector3.outer`、`rand_from_seed`、`JSON.get_error_*`、`to_multibyte_char_buffer`（平台相关）、数学值/Packed 的 Variant 形式、`Color.from_ok_hsl` 等仍留后续批次。
