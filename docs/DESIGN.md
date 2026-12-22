# gds2js 技术设计

> 基线稿 v1（2026-12-06）。旧仓库历史与旧实现已清零，本文是后续开发的架构依据。
> 凡本文写「待实测」的断言，一律不许直接写进实现，必须先有 golden 用例。

## 1. 范围

### 1.1 目标

- 输入：GDScript 4.x 源文件，限定在基础语法子集（第 4 节）。
- 输出：TypeScript ESM，必须通过 `tsc --strict --noEmit`。
- 运行形态：浏览器中作为 ESM 运行；在任意 JS 运行时中运行；经 Scriptc 产出原生二进制 / WebAssembly。
- 附带：宿主无关的 TypeScript 运行时，以及明确列出的通用 API（`FileAccess`、`OS` 等）。

### 1.2 非目标

- 引擎模块 API：着色器、`Node`、场景树、mesh、物理、渲染服务器等一切引擎侧能力。
- 编辑器集成、GDExtension、C# 互操作。
- 任何未列入白名单的内建类、全局函数与注解。

「不做」必须是可见错误：越界输入抛 `UnsupportedError`，绝不静默近似、绝不猜语义。

## 2. 架构

```
*.gd
  │
  ├─ lexer / parser ──► CST + 诊断（缩进敏感，GDScript 4.x 语法）
  ├─ lower          ──► IR（规范化 AST，显式类型槽）
  ├─ analyze        ──► 作用域 / 类型 / 白名单检查（拒绝在这里发生）
  └─ emit-ts        ──► *.ts（ESM，strict，无裸 any，无 node:*）
                          │
                          ├─ tsc --strict --noEmit ──► 类型门
                          ├─ Vite / esbuild ────────► 浏览器 ESM
                          └─ scriptc build ─────────► 原生二进制（WASM 尚未验证）

runtime（宿主无关 TS）：值表示 / 双轨运算 / 容器 / 内建函数白名单 / Host 接口
adapters：host-node | host-web | host-scriptc
```

关键分层原则：**产物只依赖 runtime 的公开类型面，不依赖任何具体宿主**。宿主在程序入口注入，浏览器与原生走同一份产物。

## 3. 仓库结构

| 路径 | 职责 |
| --- | --- |
| `packages/lexer` | 词法、缩进处理、token 与位置信息 |
| `packages/parser` | 递归下降 → CST、语法诊断 |
| `packages/ir` | IR 类型定义、lower（CST → IR） |
| `packages/analyze` | 作用域、类型推断、支持面白名单校验 |
| `packages/emit-ts` | IR → TypeScript 源码 |
| `gds2js-stdlib/packages/runtime` | 值表示、`Variant`、双轨运算、内建函数、字符串 / 哈希 / 随机辅助、`Host` 接口与端口 |
| `gds2js-stdlib/packages/containers` | `GdArray` / `GdDict`、Packed 数组、`Vector` / `Rect` / `Color`、JSON 与 Time 辅助函数、Godot 格式化 |
| `gds2js-stdlib/packages/host-node` | Node 适配器（fs / os / process 白名单子集） |
| `gds2js-stdlib/packages/host-web` | 浏览器适配器（内存 FS 或嵌入方注入的 OPFS） |
| `gds2js-stdlib/packages/host-scriptc` | scriptc 静态可编译子集适配器 |
| `packages/cli` | `compileGd` API 与 `gds2js` bin：`check` / `build` / `run` / `export` |
| `cases/<id>/` | `input.gd` + `golden.txt` + 可选 `meta.json` |
| `tools/pin.ts` | Godot 版本钉子，全仓唯一来源 |
| `tools/golden.ts` | golden 生成与逐字节对账 |
| `tools/verify.ts` | 汇总结论：状态层 / 内容层 / 缺口分类 |
| `docs/` | 本设计与路线图 |

构建用 pnpm workspace + TypeScript project references + Vitest。标准库在 sibling 仓库 `gds2js-stdlib`，主仓 workspace 同时包含 `packages/*` 与 `../gds2js-stdlib/packages/*`，包名保持 `@gds2js/*` 不变。先不引入 Turbo；构建确实变慢再评估。

## 4. 语言子集

| 层 | 内容 | 说明 |
| --- | --- | --- |
| L0 | 字面量（`int` 含 `0x` 十六进制 / `float` / `String` / `bool` / `null`）、`var` / `const`、算术 / 比较 / 逻辑 / 三元、`if` / `elif` / `else`、`for` / `while`、`break` / `continue` / `pass`、`return`、函数（默认参数、`->` 返回类型）、`print` / `assert` | 第一闭环目标 |
| L1 | 类型标注与推断、`Array[T]` / `Dictionary[K,V]`、`match`、String / Array / Dictionary 方法白名单、`enum` | 容器语义必须先有 golden |
| L2 | 用户脚本类、`class_name`、`extends`（仅限用户脚本继承链）、内部类、`is` / `as`、lambda → `Callable` | 不做引擎基类 |
| 拒绝 | `signal`、`await` / 协程、`preload` / `load`、`@export` / `@onready` 等注解、引擎类与场景 API | 与引擎或资源系统耦合；纳入需重新拍板 |

Godot 的 `Array` 是按下标 0 开始、支持负索引、按引用传递，且 `Array[T]` 有元素类型约束（依据：Godot `class_array` 文档）。这些语义不能用 JS 原生数组直接代替，必须由运行时容器实现并逐项 golden 校准。Godot 静态类型文档还明确嵌套类型化数组不受支持（`Array[Array[int]]` 不允许），本编译器同样拒绝。

Packed 数组与内置值类型的语义同样由钉死版本 golden 实测决定（见 `docs/P13-REPORT.md`）：Packed 数组按引用赋值/传参，`Vector` / `Rect` / `Color` 为值类型（赋值、传参、返回均拷贝）；嵌套进 `Array` / `Dictionary` / `Variant` 与 `for` 遍历一律拒绝。

## 5. 类型映射

| GDScript | 输出 TypeScript | 运行时表示 | 备注 |
| --- | --- | --- | --- |
| `int` | `number` | 原生 number | 已拍板不开 `bigint`：限定在安全整数范围；越界常量编译期报错、动态值运行时抛错（D6） |
| `float` | `number` | 原生 number | 格式化与打印逐字节校准 |
| `bool` | `boolean` | 原生 boolean | |
| `String` | `string` | 原生 string | Godot 内部 UTF-32 与 JS UTF-16 的差异（索引、`length`、截断）必须 golden 校准；超 BMP 用例先标未支持 |
| `Array` / `Array[T]` | `GdArray<T>` | 运行时类 | 负索引、按引用、类型化约束 |
| `Dictionary` | `GdDict<K,V>` | 运行时类 | 保持 Godot 的键与迭代语义 |
| `PackedStringArray` / `PackedInt32Array` / `PackedInt64Array` / `PackedFloat32Array` / `PackedFloat64Array` / `PackedByteArray` / `PackedVector2Array` / `PackedVector3Array` / `PackedVector4Array` / `PackedColorArray` | `GdPacked*Array` | 运行时类 | 元素类型封闭、float32 / float64 定宽、`to_byte_array` 逐字节校准；赋值与传参按引用（4.6.3 实测）；int64 受安全整数范围约束；数学值元素存储与读取拷贝；支持由数学值字面量数组构造（内部 `mathList`） |
| `Vector2` / `Vector2i` / `Vector3` / `Vector3i` / `Vector4` / `Vector4i` / `Rect2` / `Rect2i` / `Color` / `Plane` / `Quaternion` | `GdVector*` / `GdRect*` / `GdColor` / `GdPlane` / `GdQuaternion` | 运行时类 | 值类型（赋值/传参拷贝）；分量按 float32（`Math.fround`）运算与打印（Color 4 位小数，向量 6 位基数） |
| `Variant` | `Variant`（判别联合） | 装箱标签值 | **禁止**用 `any` / `unknown` 顶替 |
| `FileAccess` / `DirAccess` | `GdFileHandle \| null` / `GdDirHandle \| null` | 数值句柄 | 句柄经宿主端口解析；不可打印、不可装入容器 |
| 用户脚本类 | TS `class` | TS 原生类 | `extends` 仅限用户脚本链 |
| 引擎类 | — | — | `UnsupportedError` |

理由：scriptc 把 `any` / 未类型化值归入 dynamic tier，产生 `SC6101` / `SC6104`，`--strict` 会直接失败；输出里保留精确 TS 类型是原生交付的前提（依据：scriptc coverage / limitations 文档，见第 11 节）。

## 6. 运行时与宿主

- **双轨值表示**：编译期类型确定 → TS 原生直译快路径；`Variant` 或类型不确定 → 装箱慢路径。两条路径的行为必须 golden 一致，不允许「快路径近似」。
- **宿主接口**（示意）：

```ts
export interface Host {
  readonly capabilities: { filesystem: boolean; environment: boolean; clock: boolean };
  print(line: string): void;
  write(text: string): void;
  eprint(line: string): void;
  fs: FileSystemPort; // 文件随机读写/CSV/目录句柄
  os: OsPort;         // 环境、时钟（ticksMsec/ticksUsec/unixTime）、OS 信息与时区
}
```

- 适配器：`host-node`（Node 的 fs / os / process 子集）、`host-web`（内存 FS 或嵌入方注入的 OPFS，能力位显式声明）、`host-scriptc`（scriptc 静态可编译子集适配器，使用内存宿主）。
- `FileSystemPort` 覆盖随机读写（字节偏移）、CSV、文件大小/错误码与目录句柄（`GdDirHandle`）；`OsPort` 覆盖环境变量、时钟（`unixTime` / `ticksMsec` / `ticksUsec`）与 `HostConfig` 注入的 OS 信息、时区；所有宿主相关能力通过 `HostConfig` 字段（`files` / `env` / `osVersion` / `locale` / `systemDirs` / `features` / `timeZoneBias` 等）固定，golden 不读取真实机器值。
- `FileAccess` 与 `OS` 的方法面必须逐项列出并逐项 golden；未列出即不支持。浏览器没有文件系统时不是「降级」，而是由宿主能力位决定可用集合，越界调用抛错。
- 产物中禁止出现 `import "node:*"`；宿主注入只在入口处完成。
- scriptc 的模块图在构建期固定、运行时不加载模块（依据：scriptc limitations），因此 `preload` / `load` 不在 v1 范围；未来只能转成静态 import，不能动态求值。

## 7. 工具链与交付

1. `tsc --strict --noEmit` 是产物类型门——scriptc 本身使用真实 TypeScript 编译器做类型检查。
2. `scriptc coverage` 的门要分层设置：
   - 必过：`--fail-on=blockers`（blocker 会使 `scriptc build` 失败）。
   - 目标门：`--fail-on=dynamic-slots`。
   - 终态：`--strict`（把 `SC6101` / `SC6104` / `SC6107` / `SC8001` 等性能与 Node-island 提示变 error）。
   - 注意：coverage 默认只要类型检查通过就返回 0，不能把默认退出码当通过判据。
3. 浏览器交付：Vite / esbuild 打包为 ESM，不依赖 Node polyfill。
4. 原生交付：`scriptc build`；WASM 作为后续形态。
5. scriptc 处于实验阶段，任何 blocker 都视为设计缺陷并早期暴露，不留到出货阶段。

## 8. 语义验证

- **裁判**：钉死版本的 Godot 可执行文件；golden 逐字节比对 stdout / stderr / 退出码。
- **版本钉子**：全仓只允许一个字面量来源（如 `tools/pin.ts` 的 `GODOT_PIN`）；所有会落读数的工具在写盘前校验版本，不符则拒写。
- **用例格式**：`cases/<id>/input.gd` + `cases/<id>/golden.txt` + 可选 `meta.json`（声明覆盖的语言特性、是否预期拒绝）。没有 golden 的语法或 API 不许写进实现。
- **度量分层**：
  - 状态层：编译成功 / 运行成功 / 按预期拒绝。
  - 内容层：golden 逐字节一致。
  - 缺口分类：「应能跑通」（在支持面内却红）与「其他」（未支持、环境缺工具）。
- **优先级**：静默错误 > 状态层缺口 > 内容层缺口。

## 9. 决策记录

| 编号 | 决策 | 依据 |
| --- | --- | --- |
| D1 | 目标语言选 TypeScript 而不是 JavaScript | scriptc 用 tsc 类型选择原生表示；类型越精确静态层占比越高，`any` 会掉入 dynamic tier（scriptc coverage / limitations） |
| D2 | 宿主差异走适配层，产物不直接调 Node API | 浏览器目标 + scriptc 构建期固定模块图 |
| D3 | 未支持即 `UnsupportedError` | 静默错误比缺功能更危险 |
| D4 | Godot golden 作语义裁判，版本单一钉子 | 语义可追溯、可复现 |
| D5 | 先窄后宽：基础子集做到逐字节闭环再扩面 | 避免用「看起来能跑」掩盖语义偏差 |
| D6 | `int` 不开 `bigint`，只支持安全整数范围 | golden 边界用例已拍板；越界必须显式报错，不静默丢精度 |

## 10. 风险

| 风险 | 影响 | 早期探针 | 缓解 |
| --- | --- | --- | --- |
| scriptc 实验性，出现 blocker | 原生交付失败 | P0 最小 TS 程序 `coverage` + `build` | 按诊断码改写产物形态；必要时收窄 API 面，不静默加 `--dynamic` |
| GDScript `int` 64 位 vs JS `number` | 静默精度丢失 | golden 边界用例 | 不开 `bigint`；安全范围外一律报错 |
| Godot `String` UTF-32 vs JS UTF-16 | 索引 / 长度输出不一致 | 含非 BMP 字符的 golden | 先标未支持，运行时按 code point 实现 |
| 浏览器无文件系统 / 环境 API | 同一脚本跨宿主行为不同 | host-web 能力位用例 | 能力位显式声明，越界调用报错 |
| golden 版本漂移 | 对账结果不可信 | 单一 `GODOT_PIN` 校验 | 版本不符拒写、拒比对 |
| 产物出现裸 `any` | 掉入 dynamic tier，性能与严格门失败 | `tsc --strict` + `scriptc coverage --strict` | 用 `Variant` 判别联合替代 |

## 11. 证据来源

- Scriptc 介绍（三层模型、原生/WASM 输出、实验性、真实 tsc 类型检查）：<https://scriptc.dev/docs>
- Scriptc coverage（静态层 / 动态层 / blocker、`--fail-on`、`--strict`、诊断码）：<https://scriptc.dev/docs/coverage>
- Scriptc limitations（`any` / `unknown` 的 checked dynamic slot、固定模块图、动态加载限制）：<https://scriptc.dev/docs/limitations>
- Godot `Array` 类文档（0 基索引、负索引、按引用、类型化数组）：<https://docs.godotengine.org/en/stable/classes/class_array.html>
- Godot 静态类型文档（类型化数组约束、嵌套类型化数组不支持）：<https://docs.godotengine.org/en/stable/tutorials/scripting/gdscript/gdscript_static_typing.html>

> Godot 在线文档正文在本轮抓取中被站点导航截断，`int` 位宽等具体数值不作为设计前提，统一由钉死版本的 golden 实测决定。
