# P1 验收报告

> Godot 版本字面量只在 `tools/pin.ts` 的 `GODOT_PIN` 中维护，本文不复制。

## 1. 阶段读数

```text
阶段 P1
状态层：编译成功 8/8，运行成功 8/8，按预期拒绝 10/10（vitest；golden 层 0/0）
内容层：golden 逐字节一致 8/8（Godot 复核 8/8）
缺口：应能跑通 0，其他 0
静默错误：0
```

## 2. golden 覆盖

| 用例 | 覆盖 |
| --- | --- |
| `p0_hello` | 最小 `print` 闭环（P0 回归） |
| `p1_literals` | int / float / String / bool / null、转义、内嵌换行 |
| `p1_operators` | 算术、整数除法、取模、比较、逻辑、三元、优先级 |
| `p1_control` | var、if/elif/else、while、for、break、continue、pass |
| `p1_functions` | func、参数、默认参数、返回类型、void、用户调用 |
| `p1_short_circuit` | and/or 短路与副作用顺序 |
| `p1_vars_const` | 赋值、const |
| `p1_assert` | assert(true) |

## 3. 可复现命令与结果

| 命令 | 结果 |
| --- | --- |
| `pnpm typecheck` | exit 0 |
| `pnpm test` | exit 0；12/12 通过（2 条编译断言 + 10 条越界拒绝） |
| `pnpm golden:generate` | exit 0；8 条 golden 均从钉死版本 Godot 生成 |
| `pnpm golden:check` | exit 0；8/8 `allPass` |
| `pnpm verify` | exit 0；分层读数见第 1 节 |

## 4. 关键实现说明

- golden 包装器把输入中的 `func` 提升到 `SceneTree` 类作用域，其余语句放入 `_initialize()`，使顶层函数与顶层语句都能被 Godot 执行。
- lexer 输出 `indent` / `dedent` / `newline`，跳过空行与注释行；诊断带行列。
- IR 为每个变量、常量、循环变量与参数分配唯一 slot，并为每个表达式标注显式类型槽。
- `analyze` 执行 print/assert 白名单、函数签名与 arity 检查；越界输入抛 `UnsupportedError`。
- runtime 提供 Godot 值格式化：`2.0` → `2.0`、bool → `true/false`、null → `<null>`、多参数 print 直接拼接；内嵌 `\n` 归一化为 CRLF。
- emit-ts 只导入实际使用的 runtime helper，避免 scriptc 的 `SC0001` 未使用导入错误；用户函数统一接收注入的 `host`。

## 5. 必要假设

1. 缩进只接受 Tab；空格缩进明确拒绝。P1 golden 输入均使用 Tab。
2. P1 的 for 仅支持整数迭代；`range()` 属于 P3 白名单，当前拒绝。
3. 类型检查保持严格一致：`var x = 1` 后再 `x = "s"` 被拒绝，`Variant` 装箱留给 P2。
4. `assert` 只覆盖成功路径；失败路径的 stderr 含 Godot 栈信息，未纳入 golden。
5. 整数字面量限定在 JS 安全整数范围内；64 位边界实测留给 P2。

## 6. 遗留问题与下一步

- P2：类型标注补全、`Variant` 判别联合、`GdArray` / `GdDict`、int 边界 golden。
- P3：`range` / `str` / `int` / `float` 等全局函数白名单，以及 String / Array / Dictionary 方法。
- P4/P5/P6 按路线图依赖顺序推进；浏览器与原生形态的一致性在 P6 验收。
- 已随 `44e1bb5 feat: implement compiler stages P0 through P3` 提交。
