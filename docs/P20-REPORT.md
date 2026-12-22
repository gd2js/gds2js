# P20 String.format 报告

## 1. 范围

继续推进 `docs/STDLIB-SCOPE.md` 中 P11 延后评估的 `String.format`（占位符模板替换），新增 1 条 golden：

| 批次 | 内容 | golden |
| --- | --- | --- |
| P20a | `String.format(values, placeholder = "{_}")`：`Array` 按索引 / 顺序替换、`Dictionary` 按键替换、默认与自定义占位符、重复替换、`str` 值格式化 | `p20_string_format` |

## 2. Godot 语义依据

实现直接核对 Godot 4.6 源码 `core/string/ustring.cpp` 的 `String::format`，并用探针与 golden 实测：

- `values` 为 `Array`：依次处理每个元素；若占位符**包含 `_`**，把占位符中所有 `_` 替换为当前元素下标（十进制字符串），在模板中**全部**替换；若占位符不含 `_`，按顺序**只替换第一次出现**的占位符。
- `values` 为 `Dictionary`：按键的插入顺序遍历，把占位符中所有 `_` 替换为键的字符串表示，并在模板中全部替换为对应值（同一键可出现多次）。
- 值转字符串按 Godot 的 Variant→String 规则：`String` 原样、`int` 十进制、`float` 用 `gdFormatFloat` 规则（`2.0` 打印 `2.0`，`0.1` 打印 `0.1`，`1000000.0` 打印 `1000000.0`）、`bool` 为 `true`/`false`、`null` 为 `<null>`。
- 自定义占位符同样遵循上述规则，例如数组 + `"[{_}]"` 生成 `"[0]"`、`"[1]"` 等；字典 + `"[{_}]"` 生成 `"[key]"`。
- 无匹配占位符时原样返回。

golden 覆盖：`Array[String]` / `Array[int]` / `Array[float]` / `Array[bool]`、`Dictionary[String, String]` / `Dictionary[String, int]` / `Dictionary[String, float]` / `Dictionary[int, String]`、默认与自定义占位符、重复键、缺失键、无占位符。

## 3. 实现要点

- **运行时/容器**：`containers` 新增 `gdStringFormat(template, values, placeholder = "{_}")`：接受 `GdArray`（按 `elementKind` 决定数字格式）或 `GdDict`（按 `valueKind`），实现占位符展开与全量/首次替换；字符串转换复用既有格式化函数，模板替换复用 `gdStringReplace`。
- **编译层**：IR 校验 `String.format` 为 1–2 个参数，第一个参数必须是 `Array` 或 `Dictionary`，第二个可选参数必须是 `String`；analyze 白名单与 emit（`gdStringFormat(...)`）同步；emitted 侧收集 `gdStringFormat` 容器导入。
- **类型化取舍**：本项目没有 `Variant` 容器装箱，`String.format` 的第一个参数直接接受我们支持的类型化 `Array[T]` 或 `Dictionary[K, V]`；Godot 允许的非 Array/Dictionary 值（会打印 `ERROR` 并返回原串）在编译期直接 `UnsupportedError`。

## 4. 可复现命令与结果

| 命令 | 结果 |
| --- | --- |
| `pnpm golden:generate` | exit 0；84 条 golden |
| `pnpm golden:check` | exit 0；84/84 |
| `pnpm typecheck` | exit 0 |
| `pnpm --dir ../gds2js-stdlib typecheck` | exit 0 |
| `pnpm test` | exit 0；300/300 |
| `pnpm --dir ../gds2js-stdlib test` | exit 0；79/79 |
| `pnpm forms:check` | exit 0；84/84 三形态一致 |
| `pnpm ledger:generate` | 84 行台账，dynamic tier 437，blocker 0 |
| `pnpm ci:fast` | exit 0 |
| `pnpm verify` | 阶段 P20，缺口 0，静默错误 0 |

## 5. 越界拒绝

主仓 `tests/compiler.test.ts` 新增 P20 用例：

- `String.format` 无参数
- 第一个参数为标量（`int` / `String`）而非 `Array` / `Dictionary`
- 占位符参数非 `String`
- 参数个数超过 2

标准库 `tests/stdlib.test.ts` 新增 P20 契约：数组各元素类型、字典各键/值类型、自定义占位符、重复替换、缺失键、无占位符。

## 6. 已知差异（台账）

| 项 | 差异 | 处理 |
| --- | --- | --- |
| `values` 为标量 / Object | Godot 打印 `ERROR` 并返回原串；本项目编译期直接拒绝 | `UnsupportedError`（显式失败） |
| 数组中的嵌套键值对 `[["name", "RobotGuy"], …]` | Godot 支持 array-in-array 形式；本项目语言层拒绝嵌套数组，无法构造该输入 | 当前不支持，登记为后续候选 |
| 字典/数组元素为 Variant 混合类型 | 本项目类型化容器要求统一元素/值类型，不支持 `Variant` 容器 | 用对应类型化容器表达；`Variant` 容器未纳入 |

## 7. 结论

P20 完成：`String.format` 在类型化 `Array` / `Dictionary` 上的占位符替换、值格式化与模板语义通过 Godot 4.6.3 golden 逐字节对账，三种交付形态一致，参数越界全部 `UnsupportedError`。`STDLIB-SCOPE.md` 中 Variant 序列化、`rand_from_seed`、`String.hash()` 等仍留后续批次。
