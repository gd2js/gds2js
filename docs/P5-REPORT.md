# P5 验收报告

> Godot 版本字面量只在 `tools/pin.ts` 的 `GODOT_PIN` 中维护，本文不复制。

## 1. 阶段读数

```text
阶段 P5
状态层：编译成功 35/35，运行成功 35/35，三适配器一致 35/35，按预期拒绝 35/35（vitest；golden 层 0/0）
内容层：golden 逐字节一致 35/35（Godot 复核 35/35）
缺口：应能跑通 0，其他 0
静默错误：0
```

`verify` 输出的「按预期拒绝 0/0」只统计 `cases/reject_*` 目录；P5 的越界拒绝集中在 vitest，故分两层列出。

## 2. golden 覆盖

P5 新增 5 条 golden，P0–P4 的 30 条全部回归通过。

| 用例 | 覆盖 |
| --- | --- |
| `p5_inner_class` | 内部类、字段、方法、`new()`、用户 `extends` 链与 override |
| `p5_cross_file` | `class_name`、sibling 依赖文件、跨文件静态类引用、`is` |
| `p5_enum` | `enum` 声明与枚举成员访问 |
| `p5_is_as` | `is` / `as`、继承字段访问 |
| `p5_lambda` | 单行 lambda、Callable `.call` |

跨文件用例在 `cases/p5_cross_file/deps/` 中放 `class_name` 文件。golden 工具把这些文件转成 Godot 内部类以适配 `--script` 的 class_name 注册限制；编译器侧保留真正的 `class_name` / `extends` 语义。

## 3. 可复现命令与结果

| 命令 | 结果 |
| --- | --- |
| `pnpm golden:generate` | exit 0；35 条 golden 均从钉死版本 Godot 生成 |
| `pnpm golden:check` | exit 0；35/35 `allPass` |
| `pnpm typecheck` | exit 0 |
| `pnpm test` | exit 0；47/47 通过（12 条编译断言 + 35 条越界拒绝） |
| `pnpm verify` | exit 0；分层读数见第 1 节 |
| `pnpm scriptc:probe` | exit 0；p0_hello 150/150 fully static |
| `SCRIPTC_PROBE_CASE=p5_cross_file pnpm scriptc:probe` | exit 0；158/158 fully static |
| `SCRIPTC_PROBE_CASE=p5_enum pnpm scriptc:probe` | exit 0；151/151 fully static |
| `SCRIPTC_PROBE_CASE=p5_lambda pnpm scriptc:probe` | exit 0；152/152 fully static |
| `SCRIPTC_PROBE_CASE=p5_inner_class pnpm scriptc:probe` | exit 0；157/157 fully static |

## 4. 关键实现说明

- parser 新增 `class_name`、`extends`、`class`、`enum`、lambda、`is` / `as` 节点；`parseSources` 支持多文件输入，`compileGd(source, deps)` 接受静态依赖。
- IR 新增 class / enum / callable 类型槽；class 信息含字段、方法、继承链与枚举；方法体把类字段绑定为 `this.field`。
- emit-ts 输出 TS class、override 修饰符和 lambda 箭头函数；类方法仍以 `host` 作为首参并由调用点注入。
- enum 输出为 `as const` 对象，成员访问输出为 `Shade.RED`。这避免了 Node 类型剥离不支持 TS `enum` 的限制，也让 scriptc 看到真实引用而非未使用声明。
- 类字段引用输出为 `this.field`；`is` 输出 `instanceof`，`as` 输出类型断言。
- 引擎基类、`preload` / `load`、未知类类型、未知枚举成员、错误 lambda 调用、未知类方法和不受支持的类成员全部抛 `UnsupportedError`。

## 5. 格式化与语义台账

| 项目 | Godot 结果 | 本实现 | 证据 |
| --- | --- | --- | --- |
| 用户类构造 | `Animal.new()` | `new Animal()` | `p5_inner_class` |
| 继承字段 | 子类可读基类 `nickname` | 类字段绑定为 `this.nickname`，沿 extends 链查找 | `p5_is_as` |
| 方法 override | 子类方法优先 | TS `override` 方法与动态分派 | `p5_inner_class` |
| 枚举值 | `RED/GREEN/BLUE` 打印 `0/1/2` | 顺序编号，`as const` 对象 | `p5_enum` |
| `is` | 子类实例对基类为真 | `instanceof` | `p5_cross_file`、`p5_is_as` |
| `as` | 转换后仍保留动态分派 | TS 类型断言，不改运行时对象 | `p5_is_as` |
| lambda | `f.call(2)` 打印 `3` | 箭头函数，`Callable.call` 直接调用 | `p5_lambda` |

## 6. 必要假设

1. lambda 只支持单行 `return` 形式，不支持多行 lambda 块。
2. enum 只支持顺序整数值，不支持显式赋值。
3. 跨文件依赖是静态文件列表，不做运行时 `load` / `preload`。
4. 类成员仅支持 `var` / `func` / `enum`；嵌套类与 `const` 类成员显式拒绝。
5. `extends` 只允许指向同一输入集内的用户类；`Node`、`RefCounted` 等引擎基类一律拒绝。
6. 不实现 `super` 调用；继承只用于字段与方法查找。

## 7. 遗留问题与下一步

- P6：CLI、web bundle、原生 `scriptc build` 入口、三形态逐字节一致性与 CI 分层。
- P5 证明 class/enum/lambda 产物可在三个宿主端口下逐字节一致；原生 scriptc 入口与 web bundle 已在 P6 三形态对账中覆盖，真实浏览器 OPFS 仍由嵌入方注入。
- P5 已提交为 `7e168c7 feat: complete P5 class and module layer`。
