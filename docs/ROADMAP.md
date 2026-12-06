# 后续开发路线图

> 配套 [技术设计](DESIGN.md)。每个阶段都有退出门；没过门不进下一阶段。
> 所有语言特性先落 golden 用例，再写实现；没有 golden 的改动不算完成。

## 0. 总原则

- 先窄后宽：L0 闭环优先于覆盖面。
- 报错优于静默降级：不支持的特性抛 `UnsupportedError`，不能跑出近似结果。
- 度量分层：状态层与内容层分开报；缺口分「应能跑通」与「其他」。
- 每个阶段结束都要有可复现的命令与读数，不靠印象判断。

## 1. 阶段总览

| 阶段 | 目标 | 主要产出 | 退出门 |
| --- | --- | --- | --- |
| P0 | 基线可跑通 | 仓库骨架、Godot 版本钉子、golden 工具、端到端最小切片、scriptc 探针 | 最小 case 逐字节通过；`tsc --strict` 通过；scriptc 探针有明确结论 |
| P1 | L0 语言核心 | lexer / parser / IR / emit-ts 的 L0 路径 | L0 用例状态层与内容层全通过 |
| P2 | 类型与容器 | 类型标注、Variant 判别联合、`GdArray` / `GdDict`、int 边界实测 | 产物无裸 `any`；容器语义 golden 通过 |
| P3 | 内建函数与字符串 | `print` / `assert` / `range` 等白名单、String / Array / Dictionary 方法白名单、数值格式化 | 逐字节通过；格式化差异有明确台账 |
| P4 | 宿主 API | `Host` 接口与 node / web / scriptc 三个适配器、`FileAccess` / `OS` 白名单 | 每个 API 一条 golden；浏览器与 Node 输出一致 |
| P5 | 类与用户模块 | 用户类、`class_name`、`extends`、内部类、`enum`、`is` / `as`、lambda | 跨文件 golden 通过；引擎继承被明确拒绝 |
| P6 | 交付与 CI | CLI、web bundle 模板、原生打包门、CI 分层 | `scriptc coverage --fail-on=blockers` 零 blocker；三形态输出逐字节一致 |

## 2. 各阶段任务

### P0 基线可跑通

- 建 pnpm workspace、TypeScript project references、Vitest 配置、最小 `.gitignore`。
- `tools/pin.ts`：唯一 `GODOT_PIN` 字面量；所有落读数工具写盘前校验。
- `tools/golden.ts`：生成与逐字节对账；缺 `GODOT_BIN` 时明确 skip 并说明缺什么，不假装通过。
- 端到端切片：`print("hello")` 从 `.gd` → CST → IR → `.ts` → `tsc --strict` → 执行 → 对 golden。
- scriptc 探针：最小 TS 程序跑 `scriptc coverage --fail-on=blockers` 与 `scriptc build`；确认本机 `SCRIPTC_BIN` 落点。
- 退出：切片 golden 通过；coverage 报告归档，blocker 数为 0 或逐条有改写方案。

### P1 L0 语言核心

- 缩进敏感 lexer 与 CST；诊断带行列。
- lower 产出 IR（表达式、语句、函数、变量槽）。
- 表达式优先级、短路求值、赋值语义、控制流、函数参数默认值与返回。
- emit-ts：输出 strict 可编译的 TS，不引入裸 `any`。
- golden 覆盖：字面量、运算符、优先级、分支循环、函数返回、默认参数。
- 退出：L0 用例状态层与内容层全绿；越界语法明确抛 `UnsupportedError`。

### P2 类型与容器

- 类型标注 / 推断；`Variant` 判别联合与装箱路径。
- int 边界实测：由 golden 决定安全范围，越界常量编译期报错、动态值运行时抛错；不提前假设 64 位实现形态。
- `GdArray<T>` / `GdDict<K,V>`：负索引、按引用、类型化约束、迭代顺序。
- 双轨值表示一致性测试：同一语义在静态轨与 Variant 轨输出一致。
- 退出：`tsc --strict` 通过；产物中无裸 `any` / `unknown` 值；容器 golden 通过。

### P3 内建函数与字符串

- 全局函数白名单：`print` / `assert` / `range` / `str` / `int` / `float` / `typeof` 等，逐项 golden。
- 方法白名单：String / Array / Dictionary，每个方法一条用例。
- 数值与字符串格式化：与 Godot 输出逐字节对齐；差异记入台账，不静默近似。
- 退出：白名单内用例逐字节通过；白名单外的方法抛 `UnsupportedError`。

### P4 宿主 API

- `Host` 接口 + `capabilities` 能力位；三个适配器。
- `FileAccess`：打开 / 读 / 写 / 关闭 / 存在性 / 列举的白名单子集。
- `OS`：白名单成员（时间、名称、环境等），浏览器不可用的成员显式报错。
- host-web：内存 FS 为默认，OPFS 由嵌入方注入；能力位驱动。
- 退出：每个 API 方法都有 golden；同一脚本在 Node 与浏览器适配层下输出一致。

### P5 类与用户模块

- 用户脚本类、`class_name`、`extends`（仅用户脚本链）、内部类。
- `enum`、`is` / `as`、lambda → `Callable`。
- 跨文件引用限定为静态 import；`preload` / `load` 明确拒绝或转为静态 import（决策点，见第 5 节）。
- 引擎基类、场景 / 节点继承一律 `UnsupportedError`。
- 退出：跨文件 golden 通过；继承链越界有明确错误。

### P6 交付与 CI

- CLI：`check` / `build` / `run` / `export`。
- 浏览器 bundle 模板与最小可运行页面。
- 原生门：`scriptc coverage --fail-on=blockers` → `scriptc build` → 逐字节对 golden。
- CI 分层：无 Godot 时跑快层（解析 / IR / 类型 / 仓库不变量）；有 Godot 时跑全层。
- 产出白名单表：支持的语言特性、内建函数、API 方法，逐项标注状态与证据用例。
- 退出：浏览器、Node、原生三形态输出逐字节一致；覆盖率报告无 blocker。

## 3. 依赖顺序

```
P0 ──► P1 ──► P2 ──► P3 ──┐
              └──► P4 ─────┼──► P6
                    P5 ────┘
```

P3 与 P4 可并行；P5 依赖 P2 的类型系统；P6 依赖全部语义层。

## 4. 报告格式

每个阶段结束时按下面格式报数，不合并成一个笼统通过率：

```
阶段 P{n}
状态层：编译成功 {a}/{A}，运行成功 {b}/{B}，按预期拒绝 {c}/{C}
内容层：golden 逐字节一致 {d}/{D}
缺口：应能跑通 {x}（支持面内却红），其他 {y}（未支持 / 环境缺工具）
静默错误：{0 或逐条列出}
```

## 5. 未决问题（需要拍板）

1. **Godot pin 版本**：默认以 4.6.3 为起点，但必须由本地可用二进制确认后写进 `tools/pin.ts`。
2. **`int` 64 位**：安全范围之外是否开 `bigint` 通道，等 P2 golden 读数再定。
3. **`signal` / `await` / `preload` 是否算「基础语法」**：当前设计把它们列为拒绝项；若纳入，需重新定义与引擎边界的关系。
4. **浏览器文件系统策略**：默认内存 FS 还是要求嵌入方注入 OPFS；影响 `FileAccess` 的跨宿主一致性口径。
5. **scriptc 可用性**：本机是否已有 `SCRIPTC_BIN`；没有则 P0 探针记录为环境缺口，不阻塞 P1–P5，但阻塞 P6 退出。

## 6. 完成定义

整个项目完成需同时满足：

- 白名单内每个语言特性与 API 都有对应 golden，且逐字节通过。
- 产物通过 `tsc --strict --noEmit`，无裸 `any`。
- `scriptc coverage --fail-on=blockers` 零 blocker；动态层与 dynamic slots 有逐项台账。
- 浏览器、Node、原生三种形态的运行输出逐字节一致。
- 白名单外的输入全部抛 `UnsupportedError`，无静默降级。
