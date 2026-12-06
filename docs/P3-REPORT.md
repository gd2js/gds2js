# P3 验收报告

> Godot 版本字面量只在 `tools/pin.ts` 的 `GODOT_PIN` 中维护，本文不复制。

## 1. 阶段读数

```text
阶段 P3
状态层：编译成功 23/23，运行成功 23/23，按预期拒绝 23/23（vitest；golden 层 0/0）
内容层：golden 逐字节一致 23/23（Godot 复核 23/23）
缺口：应能跑通 0，其他 0
静默错误：0
```

`verify` 输出的「按预期拒绝 0/0」只统计 `cases/reject_*` 目录；P3 的越界拒绝集中在 vitest，故本报告把两层分开列出。

## 2. golden 覆盖

P3 新增 10 条 golden，P0/P1/P2 的 13 条全部回归通过。

| 用例 | 覆盖 |
| --- | --- |
| `p3_range` | `range(n)` / `range(a,b)` / `range(a,b,step)` / 负步长 |
| `p3_str` | 标量、多参数拼接、数组与字典的 `str` 格式化 |
| `p3_int` | 字符串、浮点截断、bool、`int("abc") -> 0`、空白修剪 |
| `p3_float` | 字符串、int 提升、bool、`float("abc") -> 0.0` |
| `p3_typeof` | null/bool/int/float/String/Dictionary/Array/Variant 类型码 |
| `p3_string_methods` | `length` / `to_upper` / `to_lower` / `substr` / `replace` / `find` / `contains` / `split` |
| `p3_array_methods` | `size` / `has` / `front` / `back` / `append` / `erase` / `sort` / `pop_back` / `clear` |
| `p3_dict_methods` | `size` / `has` / `is_empty` / `get` / `values` / `keys` / `erase` |
| `p3_format_numbers` | 14 位小数、整数 `.0` 后缀、负零、大整数浮点 |
| `p3_format_strings` | Tab / 引号转义、字符串数组引号、字符串拼接与换行 |

每个白名单函数/方法在对应用例中都有独立 golden 行；白名单外的调用单独由 vitest 断言 `UnsupportedError`。

## 3. 可复现命令与结果

| 命令 | 结果 |
| --- | --- |
| `pnpm golden:generate` | exit 0；23 条 golden 均从钉死版本 Godot 生成 |
| `pnpm golden:check` | exit 0；23/23 `allPass` |
| `pnpm typecheck` | exit 0 |
| `pnpm test` | exit 0；39/39 通过（7 条编译断言 + 23 条越界拒绝 + 9 条运行时契约） |
| `pnpm verify` | exit 0；分层读数见第 1 节 |
| `pnpm scriptc:probe` | exit 0；p0_hello 40/40 fully static |
| `SCRIPTC_PROBE_CASE=p3_range pnpm scriptc:probe` | exit 0；191/191 fully static |
| `SCRIPTC_PROBE_CASE=p3_string_methods pnpm scriptc:probe` | exit 0；197/197 fully static |
| `SCRIPTC_PROBE_CASE=p3_dict_methods pnpm scriptc:probe` | exit 0；194/194 fully static |
| `SCRIPTC_PROBE_CASE=p3_format_numbers pnpm scriptc:probe` | exit 0；44/44 fully static |

## 4. 格式化差异台账

| 项目 | Godot 逐字节结果 | 本实现 | 证据 |
| --- | --- | --- | --- |
| 浮点小数 | `0.1 + 0.2` → `0.3`；`1.0 / 3.0` → `0.33333333333333` | `toFixed(14)` 后修剪尾部零；整数走 `.0` 后缀 | `p3_format_numbers` |
| 负零 | `-0.0` → `0.0` | `Number.isInteger(-0)` 分支输出 `0.0` | `p3_format_numbers` |
| 标量字符串 | `str("x")` → `x` | 原样输出，不加引号 | `p3_str` |
| 容器字符串 | `["a", "b"]`、`{ "a": "b" }` | `GdArray` / `GdDict` 渲染时用 `JSON.stringify` | `p3_format_strings`、`p3_dict_methods` |
| `str(null)` | `<null>` | `gdFormatNull()` | `p3_str` |
| `typeof` 类型码 | null 0、bool 1、int 2、float 3、String 4、Dictionary 27、Array 28 | 静态类型直接发常量；Variant 走 `variantTypeCode` | `p3_typeof` |
| 非法数值字符串 | `int("abc")` → `0`；`float("abc")` → `0.0` | 解析为 `NaN` 时回退 0 | `p3_int`、`p3_float` |
| 浮点转 int | `int(3.9)` → `3` | `Math.trunc` | `p3_int` |

上述都进入 golden 或 runtime 契约测试，没有静默近似。

## 5. 关键实现说明

- IR 把 `P2_BUILTINS` 扩展为 `GLOBAL_BUILTINS`，并为每个内建函数保留返回类型与容器类型信息；`range` 返回 `array[int]`，`typeof` 返回 `int`。
- `lower` 统一推断 String / Array / Dictionary 方法返回值；`analyze` 再做白名单与签名二次校验，越界抛 `UnsupportedError`。
- `void` 表达式不能用作值（如 `var x = d.erase("a")`），在 lower 阶段显式拒绝，避免落到 TypeScript 类型错误。
- runtime 新增转换、String 方法与 Godot 14 位浮点格式化；containers 新增 `gdRange`、数组/字典方法、`variantTypeCode`，并修正容器内字符串引号。
- emit-ts 仅在真正出现类型标识符时导入 `GdArray` / `GdDict` / `Variant`，修复 `p3_range` 首次探针里的 SC0001 未使用导入 blocker。
- 产物仍是 `strict` 可编译 TypeScript，无裸 `any` / `unknown`，不直接 import `node:*`。

## 6. 必要假设

1. `String.split` 用 JS `split` 实现，白名单要求非空分隔符。
2. `Array.sort` 仅支持 `int` / `float` / `String`；其他元素类型显式抛错。
3. `Dictionary.get` / `erase` 只覆盖键存在的语义与返回忽略语义；缺失键不以静态类型返回 null。
4. `range` 参数必须在 JS 安全整数范围内；越界抛 `RangeError`，不启用 bigint。
5. `typeof` 只覆盖白名单内类型；引擎类型与 Callable 等不在 P3 范围。

## 7. 遗留问题与下一步

- P4：`Host` 能力位、node / web / scriptc 三个适配器、`FileAccess` / `OS` 白名单与跨宿主 golden。
- P5：用户类、`class_name`、`extends`、内部类、`enum`、`is` / `as`、lambda。
- P6：CLI、web bundle、三形态逐字节一致性与 CI 分层。
- P3 已随 `44e1bb5 feat: implement compiler stages P0 through P3` 提交。
