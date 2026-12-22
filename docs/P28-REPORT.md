# P28 Variant 文本序列化（var_to_str / str_to_var）报告

## 1. 范围

推进 `docs/STDLIB-SCOPE.md` 中 Tier 2 的 Variant 序列化候选（文本部分），新增 1 条 golden：

| 批次 | 内容 | golden |
| --- | --- | --- |
| P28a | `var_to_str(value)`（int / float / String / bool / null / 类型化 Array / 类型化 Dictionary）、`str_to_var(text)`（标量、数组、字典、类型化前缀）；Variant 新增 `array` / `dict` 种类（打印与 `typeof` 28 / 27） | `p28_variant_text` |

## 2. Godot 语义依据

实现核对 Godot 4.6 `core/variant/variant_parser.cpp`（`VariantWriter::write`、`c_escape_multiline`、`rtos_fix`）、`core/string/ustring.cpp` 与探针/golden 实测：

- 标量：`null`、`true`/`false`、int 十进制、float 按 grisu2 最短表示（`0.1`、`2.0`、`0.3333333333333333`、`1e+20`、`1e-07`、`123456789012345.0`、`1.234567890123456e+15`）；整数结果补 `.0`；`0.0` 统一为 `0.0`；`INF` → `inf`、`-INF` → `inf_neg`、`NAN` → `nan`。
- String：`"` 包裹，仅转义 `\` 与 `"`（`c_escape_multiline`，换行等保持字面量）。
- Array：`Array[<类型名>]([a, b])`（空为 `[]`，元素类型名取自元素类型）；Dictionary：`Dictionary[<键类型>, <值类型>]({\n键: 值,\n...\n})`（空为 `{}`），字符串键按键字典序、int 键按数值升序，每项 `键: 值`、项间 `,\n`。
- 浮点格式化按 `String::num_scientific`（grisu2 最短往返）实现：JS `Number.toString` 给出最短数字串后按 Godot 规则重排（十进制指数 `< -4` 或 `>= 15` 用科学计数法，指数带符号并至少两位，如 `e-05`、`e+15`；其余定点表示）。
- `str_to_var`：解析 `null`/`true`/`false`/整数/浮点/字符串（支持 `\n` `\t` `\"` `\\` 等转义）、`[...]`、`{...}` 及 `Array[...](...)`/`Dictionary[..., ...](...)` 前缀；解析失败返回 `null`；顶层首个值之后的多余文本被忽略（如 `"42 extra"` → 42）。
- Variant 的 `array` / `dict` 打印结果与 Godot `print` 一致（`[1, 2]`、`{ "a": 1, "b": [true, <null>] }`），`typeof` 为 28 / 27。

## 3. 实现要点

- **运行层**：`containers` 新增 `gdVarToStr(value, kindSpec)`（`kindSpec` 为 `"int"`/`"float"`/`"String"`/`"bool"`/`"null"`/`"array:<元素类型>"`/`"dict:<键类型>:<值类型>"`）、`gdVariantFloatText`、`gdEscapeMultiline` 与解析器 `GdVarParser` / `gdStrToVar`；`Variant` 联合新增 `array` / `dict` 种类，`variantToPrint`、`variantTypeCode`、`gdJsonWrite` 同步。
- **编译层**：IR/analyze 新增 `var_to_str`、`str_to_var` 内建校验（`var_to_str` 接受标量、Array、Dictionary；`str_to_var` 接受 String）；emit 按表达式类型生成 `gdVarToStr(value, "<kindSpec>")` 与 `gdStrToVar(text)`，收集容器 helper；Variant 结果的打印/`typeof` 继续走 `variantToPrint`/`variantTypeCode`。

## 4. 可复现命令与结果

| 命令 | 结果 |
| --- | --- |
| `pnpm golden:generate` | exit 0；92 条 golden |
| `pnpm golden:check` | exit 0；92/92 |
| `pnpm typecheck` | exit 0 |
| `pnpm --dir ../gds2js-stdlib typecheck` | exit 0 |
| `pnpm test` | exit 0；389/389 |
| `pnpm --dir ../gds2js-stdlib test` | exit 0；89/89 |
| `pnpm forms:check` | exit 0；92/92 三形态一致 |
| `pnpm ledger:generate` | 92 行台账，dynamic tier 480，blocker 0 |
| `pnpm ci:fast` | exit 0 |
| `pnpm verify` | 阶段 P28，缺口 0，静默错误 0 |

## 5. 越界拒绝

主仓 `tests/compiler.test.ts` 新增 P28 用例：`var_to_str()` 缺参/多参/数学值参数（`Vector2`）/Packed 参数；`str_to_var()` 缺参/非 String 参数。

标准库 `tests/stdlib.test.ts` 新增 P28 契约：全部标量序列化、浮点格式边界（`1e+20`、`1e-07`、`0.0001`、大整数 float）、转义字符串、类型化空/非空数组与字典、字典键排序、Variant 解析与打印/`typeof`。

## 6. 已知差异（台账）

| 项 | 差异 | 处理 |
| --- | --- | --- |
| 数学值 / Packed 数组的 `var_to_str` | Godot 支持 `Vector2(...)` 等文本形式；P28 仅支持标量、Array、Dictionary | `UnsupportedError`；留后续批次 |
| `var_to_bytes` / `bytes_to_var` | 二进制序列化格式（含类型头、对齐与编码细节）留 P29 | 尚未纳入 |
| Variant `array` / `dict` 的其他操作 | 当前仅支持 `print` 与 `typeof`，不支持下标/迭代/相等比较 | 不声称完整 Variant 功能；差异登记 |
| `str_to_var` 不支持的类型文本 | 如 `Vector2(...)`、`PackedByteArray(...)`、`&"name"` 等解析返回 `null`（Godot 可解析） | 差异登记 |
| `str_to_var` 超出安全整数范围 | 抛 `RangeError`（Godot int64 可表示） | 与既有 int 策略一致 |
| 浮点 `var_to_str` 非有限值 | `-INF` 输出 `inf_neg`（`p_compat` 分支与 Godot 全局 `var_to_str` 一致）；`NAN` 输出 `nan` | 已写入 golden |

## 7. 结论

P28 完成：`var_to_str` / `str_to_var` 对标量、类型化 `Array` / `Dictionary` 的文本序列化与解析通过 Godot 4.6.3 golden 逐字节对账，三种交付形态一致，参数越界全部 `UnsupportedError`。`STDLIB-SCOPE.md` 中 `var_to_bytes` / `bytes_to_var`、`rand_from_seed`、`JSON.get_error_*`、`Vector3.outer`、`Quaternion.get_euler` 等仍留后续批次。
