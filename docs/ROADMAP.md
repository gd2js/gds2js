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
| P7 | 数值内建扩展 | 确定性数学内建函数白名单 | 新增 golden 逐字节通过；三形态一致 |
| P8 | 随机 API 扩展 | Godot 兼容 PCG32 随机 API | 固定 seed 逐字节通过；`randomize()` 结果不进 golden |
| P9 | 发布工程化 | 包元数据、许可、CI badge、pack 演练、CLI bin | 双仓 `release:check` 全绿；不自动 publish |
| P10 | 标量数学与常量扩展 | Tier 0 标量数学、常量与随机补充 | 每个函数 golden 逐字节通过；三形态一致 |
| P11 | 输出函数族与 String 扩展 | `printerr` / `printraw` / `prints` / `printt` 与 String 纯方法 | stdout / stderr 分别逐字节通过 |
| P12 | 容器与 JSON 扩展 | Array / Dictionary 扩展、Callable 高阶方法、JSON 编解码 | 容器与 JSON golden 逐字节通过 |
| P13 | Packed 数组与数学值类型 | Packed 数组、`PackedByteArray` 编解码、`Vector` / `Rect` / `Color` | 每类值类型可构造、打印、核心运算；golden 逐字节通过 |
| P14 | 宿主 API 扩展 | `FileAccess` / `DirAccess` / `OS` / `Time` 扩展与 `HostConfig` 注入 | 注入值 golden；三适配器一致；关闭能力位错误可见 |
| P15 | 遗留补齐 | `PackedInt64Array` / `PackedFloat64Array`、String / Array / Dictionary 遗留方法 | 逐字节 golden；RNG 固定 seed；白名单外 `UnsupportedError` |
| P16 | 数学值类型补齐 | `Vector4` / `Vector4i` 核心 | 逐字节 golden；值拷贝；白名单外 `UnsupportedError` |
| P17 | 数学值类型补齐 | `Plane` / `Quaternion` 核心 | 逐字节 golden；float32 精度；白名单外 `UnsupportedError` |
| P18 | Packed 数组补齐 | `PackedVector2Array` / `PackedVector3Array` / `PackedVector4Array` / `PackedColorArray` | 逐字节 golden；元素值语义；白名单外 `UnsupportedError` |
| P19 | 哈希 | String MD5/SHA1/SHA256 与 FileAccess 哈希 | 已知向量与宿主文件字节 golden；三形态一致 |
| P20 | 字符串格式化 | `String.format` | 占位符矩阵 golden；类型化容器；越界 `UnsupportedError` |
| P21 | String 编码与转换补充 | `hash` / 编码缓冲 / 整数解析 / 十六进制校验 | 已知向量与字节 golden；越界 `UnsupportedError` |
| P22 | 向量高阶方法与常量 | `dot`/`cross`/`normalized`/近似判断/`lerp`/标量变体与常量 | 浮点精度与常量表 golden；越界 `UnsupportedError` |
| P23 | String 大小写转换与校验 | `to_*_case` / `capitalize` / `is_valid_*` / `to_wchar_buffer` | 大小写边界 golden；越界 `UnsupportedError` |
| P24 | 向量几何与方向方法 | 取整/角度/方向/投影反射/`limit_length`/`move_toward`/`posmod`/`inverse` | 浮点精度 golden；越界 `UnsupportedError` |
| P25 | Plane 常量与 Quaternion 补充 | `exp`/`log`/`slerpni`/`from_euler` 与常量 | float32 精度 golden；越界 `UnsupportedError` |
| P26 | 向量插值族与 Vector3.rotated | slerp/cubic/bezier/旋转/from_angle | float32 精度 golden；越界 `UnsupportedError` |
| P27 | Plane 交集与 Vector3 八面体编码 | Variant 结果、Variant 打印/typeof、octahedron 编码解码 | golden；越界 `UnsupportedError` |
| P28 | Variant 文本序列化 | `var_to_str` / `str_to_var`（标量 + 类型化容器） | 格式与解析 golden；越界 `UnsupportedError` |
| P29 | Variant 二进制序列化 | `var_to_bytes` / `bytes_to_var`（标量 + 类型化容器） | 逐字节编码/解码 golden；越界 `UnsupportedError` |
| P30 | 全局 `hash()` | 基础值/数学值/Array/Dictionary/Packed 哈希 | 各类型哈希 golden；越界 `UnsupportedError` |
| P31 | `Quaternion.get_euler` 与 `EULER_ORDER_*` 常量 | 6 种欧拉序与奇异分支 | 欧拉角 golden；越界 `UnsupportedError` |
| P32 | `Quaternion` 球面三次插值 | `spherical_cubic_interpolate` / `_in_time` | 样条与时间参数 golden；越界 `UnsupportedError` |
| P33 | String 转义、查找替换与字符编辑补充 | 转义/实体/大小写无关查找/`rsplit`/编辑/`String.chr` | 逐字节 golden；越界 `UnsupportedError` |
| P34 | String 数字格式化、通配匹配与文本辅助 | `num*`/`match(n)`/`bigrams`/`dedent`/`indent`/`humanize_size`/`similarity` | 逐字节 golden；越界 `UnsupportedError` |
| P35 | String 路径、文件名与校验方法 | 路径族/`validate_*`/`is_valid_*`/URI 解码 | 逐字节 golden；越界 `UnsupportedError` |
| P36 | String 比较与 Unicode/IP 校验 | `casecmp_to`/`natural*`/`file*`/标识符/IP 校验 | 逐字节 golden；越界 `UnsupportedError` |
| P37 | Color HSV/rgbe 与 32-64 位打包 | `from_hsv`/`from_rgbe9995`/`to_*32`/`to_*64`/`html_is_valid`/`is_equal_approx` | 逐字节 golden；越界 `UnsupportedError` |
| P38 | `hash(Variant)` | JSON/bytes/str Variant 递归哈希 | 逐字节 golden；越界 `UnsupportedError` |
| P39 | `Color.from_ok_hsl` | Okhsl→sRGB gamut 映射 | 逐字节 golden；越界 `UnsupportedError` |
| P40 | 数学值 Variant 文本与二进制形式 | 数学值 `var_to_str`/`var_to_bytes` 与解码 | 逐字节 golden；越界 `UnsupportedError` |
| P41 | Packed 数组 Variant 文本与二进制形式 | 10 类 Packed `var_to_str`/`var_to_bytes` 与解码 | 逐字节 golden；越界 `UnsupportedError` |
| P42 | 顶层 Variant `var_to_str`/`var_to_bytes` | Variant 构造文本与二进制编码 | 逐字节 golden；越界 `UnsupportedError` |
| P43 | PackedByteArray 剩余编解码与转换 | float/double/half/s64/u64、bswap、字符串、to_*_array | 逐字节 golden；越界 `UnsupportedError` |
| P44 | PackedByteArray Variant 嵌入方法 | `encode_var`/`decode_var`/`decode_var_size`/`has_encoded_var` | 逐字节 golden；越界 `UnsupportedError` |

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
- 跨文件引用限定为静态 import；`preload` / `load` 明确拒绝（决策见第 5 节）。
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

## 5. 决策记录（原未决问题，已拍板）

1. **Godot pin 版本**：已由本地二进制确认并固定在 `tools/pin.ts` 的 `GODOT_PIN`；所有写盘/复核工具都做版本校验。`GODOT_BIN` 由环境提供。
2. **`int` 64 位**：不开 `bigint` 通道。只支持 `Number.MAX_SAFE_INTEGER` 内的整数；越界字面量在编译期拒绝，动态越界由运行时抛 `RangeError`。证据：`p2_int_safe`、标准库契约测试。
3. **`signal` / `await` / `preload`**：不纳入基础语法；`preload` / `load` 明确抛 `UnsupportedError`。跨文件引用改为编译期静态文件列表，证据：`p5_cross_file` 与越界测试。
4. **浏览器文件系统策略**：默认内存 FS，OPFS 由嵌入方注入；宿主能力位关闭时抛 `HostCapabilityError`，不静默降级。证据：`p4_file_*`、`p4_os_*`、标准库契约测试。
5. **scriptc 可用性**：已在本机 PATH 中定位；`pnpm scriptc:probe` 与 P6 native 门均 exit 0，coverage 无 blocker。CI 全层要求 runner 提供 scriptc，缺失时按环境缺口报告而非通过。

## 6. 完成定义

整个项目完成需同时满足：

- 白名单内每个语言特性与 API 都有对应 golden，且逐字节通过。
- 产物通过 `tsc --strict --noEmit`，无裸 `any`。
- `scriptc coverage --fail-on=blockers` 零 blocker；动态层与 dynamic slots 有逐项台账。
- 浏览器、Node、原生三种形态的运行输出逐字节一致。
- 白名单外的输入全部抛 `UnsupportedError`，无静默降级。

## 7. 完成状态

P0–P6 全部完成并逐阶段过门：

| 阶段 | 提交 | 报告 |
| --- | --- | --- |
| P0–P3 | `44e1bb5` | `docs/P0-REPORT.md` 至 `docs/P3-REPORT.md` |
| P4 | `3beb04e` | `docs/P4-REPORT.md` |
| 标准库拆仓 | `73be924`（主仓）/ `d9132cd`（标准库仓库） | `docs/DESIGN.md` |
| P5 | `7e168c7` | `docs/P5-REPORT.md` |
| P6 | `0b563bc` | `docs/P6-REPORT.md`、`docs/SUPPORTED.md` |

扩展阶段：

| 阶段 | 提交 | 报告 |
| --- | --- | --- |
| P7 | `4dcea4e`（主仓）/ `60cf7a4`（标准库） | `docs/P7-REPORT.md` |
| P8 | `615da41`（主仓）/ `8828488`（标准库） | `docs/P8-REPORT.md` |
| P9 | `8fcaa6c` → `000871a`（主仓）/ `1bd58fb`（标准库） | `docs/P9-REPORT.md` |
| P10 | `d176511`（主仓）/ `bbe8df0`（标准库） | `docs/P10-REPORT.md` |
| P11 | `d5022c4`（主仓）/ `184f382`（标准库） | `docs/P11-REPORT.md` |
| P12 | `94639e4`、`89f7be7`、`ba898c1`、`33acd6f`（主仓）/ `b121686`、`17aeea4`、`45b84e6`、`44c7471`（标准库） | `docs/P12-ARRAY-REPORT.md`、`docs/P12-DICT-REPORT.md`、`docs/P12-ARRAY-CALLABLE-REPORT.md`、`docs/P12-JSON-REPORT.md` |
| P13 | `87ea5f5`、`6d89678`（主仓）/ `2612034`、`771e5d3`（标准库） | `docs/P13-REPORT.md` |
| P14 | `06a677d`（主仓）/ `8e48b84`（标准库） | `docs/P14-REPORT.md` |
| P15 | `ed88750`（主仓）/ `3fe0b5b`（标准库） | `docs/P15-REPORT.md` |
| P16 | `d4f2352`（主仓）/ `bff1fb5`（标准库） | `docs/P16-REPORT.md` |
| P17 | `07ad1f7`（主仓）/ `a59ff7b`（标准库） | `docs/P17-REPORT.md` |
| P18 | `df0b5c6`（主仓）/ `5b4650b`（标准库） | `docs/P18-REPORT.md` |
| P19 | `1223691`（主仓）/ `ead5198`（标准库） | `docs/P19-REPORT.md` |
| P20 | `6b9d761`（主仓）/ `c4b63ab`（标准库） | `docs/P20-REPORT.md` |
| P21 | `a32c0d5`（主仓）/ `de0895b`（标准库） | `docs/P21-REPORT.md` |
| P22 | `eff82b6`（主仓）/ `fd546f8`（标准库） | `docs/P22-REPORT.md` |
| P23 | `1123bb8`（主仓）/ `ac659a6`（标准库） | `docs/P23-REPORT.md` |
| P24 | `ebf29e2`（主仓）/ `d86c598`（标准库） | `docs/P24-REPORT.md` |
| P25 | `e2b87fe`（主仓）/ `3661e64`（标准库） | `docs/P25-REPORT.md` |
| P26 | `aeaedb6`（主仓）/ `683c17e`（标准库） | `docs/P26-REPORT.md` |
| P27 | `2dc7d8e`（主仓）/ `d96d7c8`（标准库） | `docs/P27-REPORT.md` |
| P28 | `ff48209`（主仓）/ `373e8d7`（标准库） | `docs/P28-REPORT.md` |
| P29 | `709540c`（主仓）/ `269cd9f`（标准库） | `docs/P29-REPORT.md` |
| P30 | `9dfcdd5`（主仓）/ `9630227`（标准库） | `docs/P30-REPORT.md` |
| P31 | `9e48b94`（主仓）/ `abf4fdf`（标准库） | `docs/P31-REPORT.md` |
| P32 | `77a4bb0`（主仓）/ `2f72643`（标准库） | `docs/P32-REPORT.md` |
| P33 | `06db4d1`（主仓）/ `14d9ea1`（标准库） | `docs/P33-REPORT.md` |
| P34 | `912206d`（主仓）/ `9b7e1bb`（标准库） | `docs/P34-REPORT.md` |
| P35 | `87063f1`（主仓）/ `b85eaa6`（标准库） | `docs/P35-REPORT.md` |
| P36 | `ac384e1`（主仓）/ `7bdf969`（标准库） | `docs/P36-REPORT.md` |
| P37 | `ea3cda4`（主仓）/ `b8846ca`（标准库） | `docs/P37-REPORT.md` |
| P38 | `0a88305`（主仓）/ `0005fa1`（标准库） | `docs/P38-REPORT.md` |
| P39 | `12b0f4f`（主仓）/ `2e3cee5`（标准库） | `docs/P39-REPORT.md` |
| P40 | `bbd122c`（主仓）/ `b75e7a3`（标准库） | `docs/P40-REPORT.md` |
| P41 | `736cc49`（主仓）/ `e375994`（标准库） | `docs/P41-REPORT.md` |
| P42 | `dc8d5df`（主仓）/ `5756795`（标准库） | `docs/P42-REPORT.md` |
| P43 | `3bb7bf1`（主仓）/ `0fd850c`（标准库） | `docs/P43-REPORT.md` |
| P44 | `8c0787d`（主仓）/ `afd0fbc`（标准库） | `docs/P44-REPORT.md` |

P0–P6 完成时读数：35/35 golden 逐字节通过，47/47 测试通过，Node / web bundle / native 三形态逐字节一致 35/35，`tsc --strict` 与 `scriptc coverage --fail-on=blockers` 均为 exit 0。

当前读数（P0–P44 全部完成）：108/108 golden 逐字节通过，540/540 主仓测试通过，106/106 标准库测试通过，三形态一致 108/108，`pnpm verify` 报阶段 P44，dynamic ledger 108 行 / dynamic tier 1201 / blocker 0。白名单证据见 `docs/SUPPORTED.md`，dynamic layer / dynamic slots 逐项台账见 `docs/DYNAMIC-LEDGER.md`。

## 8. P7 扩展：确定性数值内建函数

P0–P6 关闭后新增的扩展阶段，不改变原完成定义。

| 项 | 内容 |
| --- | --- |
| 目标 | 扩大 GDScript 内建函数白名单，先做确定性数值函数 |
| 新增 golden | `p7_numeric`、`p7_numeric_special` |
| 新增白名单 | `abs`、`sign`、`floor`、`ceil`、`round`、`clamp`、`min`、`max`、`pow`、`sqrt`、`lerp`、`deg_to_rad`、`rad_to_deg`、`snapped`、`is_nan`、`is_inf` |
| 明确不纳入 | `randomize` / `randi` / `randf` 等非确定性函数；时间/引擎相关内建 |
| 标准库提交 | `60cf7a4`（标准库仓库）：`gdFloatRound` 与特殊浮点打印 |
| 退出 | 两条新 golden 逐字节通过；三形态一致；越界输入抛 `UnsupportedError`；台账与白名单更新 |

报告见 `docs/P7-REPORT.md`。

## 9. P8 扩展：随机 API

| 项 | 内容 |
| --- | --- |
| 目标 | 在保持确定性验收的前提下纳入 Godot 随机 API |
| 新增 golden | `p8_random` |
| 新增白名单 | `seed`、`randomize`、`randi`、`randf`、`randi_range`、`randf_range` |
| 实现 | Godot 4.6.3 的 PCG32 播种与输出；`randf` 走 `Math::randf` 契约，`randf_range` 走 `RandomPCG::randd` 契约 |
| 明确不纳入 | Node / mesh / shader 等引擎 API；场景树与引擎生命周期 |
| 标准库提交 | `8828488`（标准库仓库）：Godot 兼容 PCG32 与随机 helper |
| 退出 | 固定 seed 输出逐字节一致；`randomize()` 只作为状态重置调用，golden 不依赖其随机结果 |

报告见 `docs/P8-REPORT.md`。

## 10. P9 发布工程化

| 项 | 内容 |
| --- | --- |
| 目标 | 补齐组织仓库的发布元数据、许可、CI  badge 与 pack 演练 |
| 版本 | `0.1.0`，npm scope `@gds2js/*` |
| 仓库 | 主仓 `gd2js/gds2js`，标准库 `gd2js/gds2js-stdlib` |
| 范围 | 不自动发布到 npm，不自动创建 GitHub Release；发布命令见 `docs/RELEASING.md` |
| 退出 | 双仓 `release:check` 全绿，README/CI/元数据一致，双仓推送完成 |

报告见 `docs/P9-REPORT.md`。

## 11. P10 标量数学与常量扩展

| 项 | 内容 |
| --- | --- |
| 目标 | 按 `docs/STDLIB-SCOPE.md` 的 Tier 0 路线纳入 Godot 标量数学、常量与确定性随机补充 |
| 新增 golden | `p10_constants`、`p10_scalar_variants`、`p10_modular`、`p10_trig`、`p10_exp_interp`、`p10_approx`、`p10_random_extra` |
| 新增白名单 | `PI` / `TAU` / `INF` / `NAN`、标量取整/符号/clamp 变体、取模与 wrap、三角/双曲、插值、近似判断、`randfn` |
| 明确不纳入 | Godot 4.6.3 GDScript 中不存在的 `log2`；返回 `PackedInt64Array` 的 `rand_from_seed`（P13 未纳入 `PackedInt64Array`，仍拒绝） |
| 退出 | 45/45 golden 逐字节通过；68/68 主仓测试；20/20 标准库测试；三形态 45/45；blocker 0 |

报告见 `docs/P10-REPORT.md`。

## 12. P11 输出函数族与 String 扩展

| 项 | 内容 |
| --- | --- |
| 目标 | 纳入确定性输出函数族与不依赖编码/区域设置的 String 纯方法 |
| 新增 golden | `p11_print_family`、`p11_printerr`、`p11_string_query`、`p11_string_transform`、`p11_string_convert` |
| 新增白名单 | `prints` / `printt` / `printraw` / `printerr`，String 查询、变换与转换方法 |
| Host 接口 | 新增 `write(text)` 与 `HostSinks.write`，用于 `printraw` 的无换行写入 |
| 明确不纳入 | `print_verbose` / `print_rich`；`join` / `split_floats`（依赖 Packed 数组；P13 未纳入，仍留后续候选）；编码、哈希与区域敏感方法 |
| 退出 | 50/50 golden 逐字节通过；74/74 主仓测试；24/24 标准库测试；stdout / stderr 分别比对 |

报告见 `docs/P11-REPORT.md`。

## 13. P12 容器扩展（完成）

| 项 | 内容 |
| --- | --- |
| P12a | Array 基础扩展：`push_front`、`pop_front`、`insert`、`remove_at`、`fill`、`resize`、`count`、`rfind`、`slice`、`duplicate`、`append_array`、`is_empty`、`min`、`max` |
| P12b | Dictionary 扩展：`merge`、`has_all`、`find_key`、`duplicate`、`clear`、`get` 默认值 |
| P12c | Array Callable 高阶方法：`all`、`any`、`filter`、`map`、`reduce` |
| P12d | JSON 编解码：`JSON.stringify`、`JSON.parse_string` |
| 新增 golden | `p12_array_basic`、`p12_dict_ext`、`p12_array_callable`、`p12_json` |
| 未纳入 | Array `bsearch` / `sort_custom` / `pick_random` / `shuffle` |
| 完成时读数 | 54/54 golden；93/93 主仓测试；35/35 标准库测试；三形态 54/54；blocker 0 |

报告见 `docs/P12-ARRAY-REPORT.md`、`docs/P12-DICT-REPORT.md`、`docs/P12-ARRAY-CALLABLE-REPORT.md` 与 `docs/P12-JSON-REPORT.md`。P12 完成。

## 14. P13 扩展：Packed 数组与数学值类型（完成）

`docs/STDLIB-SCOPE.md` 第 10 节给出 P13a–P13g 的完整 API 清单与 golden 计划。按批次推进，每批都要先落 golden 再写实现。

| 批次 | 内容 | 状态 | golden |
| --- | --- | --- | --- |
| P13a | `PackedStringArray` / `PackedInt32Array` / `PackedFloat32Array` 方法面；`PackedByteArray` 构造与打印 | 完成 | `p13_packed_string`、`p13_packed_int32`、`p13_packed_float32` |
| P13b | `PackedByteArray` 公共方法面（去掉 `to_byte_array`） | 完成 | `p13_packed_byte_basic` |
| P13c | `PackedByteArray` 编解码（hex / UTF-8 / encode / decode / to_*_array） | 完成 | `p13_packed_byte_codec` |
| P13d | `Vector2` / `Vector2i` 核心 | 完成 | `p13_vector2_core`、`p13_vector2i_core` |
| P13e | `Vector3` / `Vector3i` 核心 | 完成 | `p13_vector3_core`、`p13_vector3i_core` |
| P13f | `Rect2` / `Rect2i` | 完成 | `p13_rect2_core`、`p13_rect2i_core` |
| P13g | `Color` 核心 | 完成 | `p13_color_core` |

P13 报告见 `docs/P13-REPORT.md`。**P13 全部完成**（P13a–P13g，共 12 条 golden）；未纳入后续小批：`Color` 的 `r8`/`g8`/`b8`/`a8`/`h`/`s`/`v`/`ok_hsl_*` 成员、向量 `cross`/`dot`/`normalized`/`rotated` 等、`PackedFloat64Array` / `PackedInt64Array` 等其余 Packed 类型。P13 退出条件与批次清单以 `docs/STDLIB-SCOPE.md` 为准：每类值类型都能构造、打印、做核心运算，且不引入场景/节点语义。

## 15. P14 宿主 API 扩展（完成）

按 `docs/STDLIB-SCOPE.md` 第 10 节的 P14 清单推进，全部完成：

| 批次 | 内容 | 状态 | golden |
| --- | --- | --- | --- |
| P14a | `FileAccess` 扩展（`get_size`、`get_length`、`eof_reached`、`seek`、`seek_end`、`get_position`、`flush`、`get_error`、`is_open`、`get_path`、`get_path_absolute`、`store_line`、`get_csv_line`、`store_csv_line`） | 完成 | `p14_file_ext` |
| P14b | `DirAccess` 实例句柄（`open`、`get_open_error`、`dir_exists`、`file_exists`、`make_dir`、`make_dir_recursive`、`remove`、`rename`、`get_files`、`get_directories`、`get_current_dir`、`current_is_dir`） | 完成 | `p14_dir_ext` |
| P14c | `OS` 信息查询与 `SYSTEM_DIR_*` 常量（全部由 `HostConfig` 注入） | 完成 | `p14_os_info` |
| P14d | `Time` 纯转换 | 完成 | `p14_time_convert` |
| P14e | `Time` 系统时钟（注入 now / ticks / timezone） | 完成 | `p14_time_system` |

P14 报告见 `docs/P14-REPORT.md`。P14 退出条件与批次清单以 `docs/STDLIB-SCOPE.md` 为准：宿主相关 golden 全部使用注入值；三适配器一致；关闭能力位时错误可见。**P0–P14 全部阶段完成。**

## 16. P15 遗留补齐（完成）

按 `docs/STDLIB-SCOPE.md` 第 10 节的 P15 清单推进，全部完成：

| 批次 | 内容 | 状态 | golden |
| --- | --- | --- | --- |
| P15a | `PackedInt64Array` / `PackedFloat64Array` 全方法面（含 `to_byte_array`） | 完成 | `p15_packed64` |
| P15b | String `join`、`split_floats`、`hex_decode`、`to_utf8_buffer`、`uri_encode`、`uri_decode` | 完成 | `p15_string_ext` |
| P15c | Array `bsearch`、`bsearch_custom`、`sort_custom`、`pick_random`、`shuffle` | 完成 | `p15_array_ext` |
| P15d | Dictionary `get_or_add`、`merged`、`recursive_equal`、`duplicate_deep` | 完成 | `p15_dict_ext` |

P15 报告见 `docs/P15-REPORT.md`。**P0–P15 全部阶段完成**；后续候选（`Vector4`/`Plane`/`Quaternion`、Variant 序列化、哈希、`String.format`、`rand_from_seed` 等）仍登记在 `docs/STDLIB-SCOPE.md`。

## 17. P16 Vector4 / Vector4i 核心（完成）

按 `docs/STDLIB-SCOPE.md` 第 10 节的 P16 清单推进，全部完成：

| 批次 | 内容 | 状态 | golden |
| --- | --- | --- | --- |
| P16a | `Vector4` 核心（构造、字段、算术、比较、`abs`/`clamp`/`max`/`min`/`sign`/`snapped`/长度/距离/轴索引） | 完成 | `p16_vector4_core` |
| P16b | `Vector4i` 核心（同上 + `clampi`/`maxi`/`mini`/`snappedi`；float 标量运算返回 `Vector4`） | 完成 | `p16_vector4i_core` |

P16 报告见 `docs/P16-REPORT.md`。**P0–P16 全部阶段完成**；后续候选（`Plane`/`Quaternion`、`Vector4` 的 float 标量变体与高阶方法、其余 Packed 类型、Variant 序列化、哈希、`String.format`、`rand_from_seed` 等）仍登记在 `docs/STDLIB-SCOPE.md`。

## 18. P17 Plane / Quaternion 核心（完成）

按 `docs/STDLIB-SCOPE.md` 第 10 节的 P17 清单推进，全部完成：

| 批次 | 内容 | 状态 | golden |
| --- | --- | --- | --- |
| P17a | `Plane` 核心（构造、`normal`/`d`/`x`/`y`/`z`、`distance_to`/`get_center`/`has_point`/`is_equal_approx`/`is_finite`/`is_point_over`/`normalized`/`project`） | 完成 | `p17_plane_core` |
| P17b | `Quaternion` 核心（构造、字段、四则/比较、双向向量旋转、`angle_to`/`dot`/`inverse`/长度/归一化/`slerp`） | 完成 | `p17_quaternion_core` |

P17 报告见 `docs/P17-REPORT.md`。**P0–P17 全部阶段完成**；后续候选（`Vector4` float 标量变体与高阶方法、`Plane`/`Quaternion` 其余方法与常量、其余 Packed 类型、Variant 序列化、哈希、`String.format`、`rand_from_seed` 等）仍登记在 `docs/STDLIB-SCOPE.md`。

## 19. P18 PackedVector / PackedColor 数组（完成）

按 `docs/STDLIB-SCOPE.md` 第 10 节的 P18 清单推进，全部完成：

| 批次 | 内容 | 状态 | golden |
| --- | --- | --- | --- |
| P18a | `PackedVector2Array` / `PackedVector3Array` 全方法面（标准 packed 方法 + `to_byte_array`） | 完成 | `p18_packed_vec` |
| P18b | `PackedVector4Array` / `PackedColorArray` 全方法面 | 完成 | `p18_packed_vec4_color` |

P18 报告见 `docs/P18-REPORT.md`。**P0–P18 全部阶段完成**；Godot 的 10 个 Packed 数组类型已全部纳入。后续候选（`Vector4` float 标量变体与高阶方法、`Plane`/`Quaternion` 其余方法与常量、Variant 序列化、哈希、`String.format`、`rand_from_seed`、`JSON.get_error_*` 等）仍登记在 `docs/STDLIB-SCOPE.md`。

## 20. P19 String / FileAccess 哈希（完成）

按 `docs/STDLIB-SCOPE.md` 第 10 节的 P19 清单推进，全部完成：

| 批次 | 内容 | 状态 | golden |
| --- | --- | --- | --- |
| P19a | String `md5_buffer` / `md5_text` / `sha1_buffer` / `sha1_text` / `sha256_buffer` / `sha256_text` | 完成 | `p19_string_hash` |
| P19b | `FileAccess.get_md5` / `FileAccess.get_sha256` | 完成 | `p19_file_hash` |

P19 报告见 `docs/P19-REPORT.md`。**P0–P19 全部阶段完成**；后续候选（Variant 序列化、`String.format`、`rand_from_seed`、`String.hash()`、`Vector4`/`Plane`/`Quaternion` 剩余方法、`JSON.get_error_*` 等）仍登记在 `docs/STDLIB-SCOPE.md`。

## 21. P20 String.format（完成）

按 `docs/STDLIB-SCOPE.md` 第 10 节的 P20 清单推进，全部完成：

| 批次 | 内容 | 状态 | golden |
| --- | --- | --- | --- |
| P20a | `String.format(values, placeholder)`：Array / Dictionary 占位符替换与值格式化 | 完成 | `p20_string_format` |

P20 报告见 `docs/P20-REPORT.md`。**P0–P20 全部阶段完成**；后续候选（Variant 序列化、`rand_from_seed`、`String.hash()`、`to_utf16_buffer` / `to_utf32_buffer`、数学高阶方法、`JSON.get_error_*` 等）仍登记在 `docs/STDLIB-SCOPE.md`。

## 22. P21 String 编码与转换补充（完成）

按 `docs/STDLIB-SCOPE.md` 第 10 节的 P21 清单推进，全部完成：

| 批次 | 内容 | 状态 | golden |
| --- | --- | --- | --- |
| P21a | `String.hash`、`to_ascii_buffer`、`to_utf16_buffer`、`to_utf32_buffer`、`hex_to_int`、`bin_to_int`、`is_valid_hex_number` | 完成 | `p21_string_encoding` |

P21 报告见 `docs/P21-REPORT.md`。**P0–P21 全部阶段完成**；后续候选（Variant 序列化、`rand_from_seed`、数学高阶方法与常量、`JSON.get_error_*`、`to_wchar_buffer` / `to_multibyte_char_buffer`、字符串大小写转换等）仍登记在 `docs/STDLIB-SCOPE.md`。

## 23. P22 向量高阶方法与常量（完成）

按 `docs/STDLIB-SCOPE.md` 第 10 节的 P22 清单推进，全部完成：

| 批次 | 内容 | 状态 | golden |
| --- | --- | --- | --- |
| P22a | 六类向量常量与浮点向量 `dot` / `cross` / `normalized` / 近似判断 / `lerp` / `clampf` / `maxf` / `minf` / `snappedf` | 完成 | `p22_vector_methods` |

P22 报告见 `docs/P22-REPORT.md`。**P0–P22 全部阶段完成**；后续候选（Variant 序列化、`rand_from_seed`、`JSON.get_error_*`、字符串大小写转换与 `to_wchar_buffer`、其余向量旋转/插值方法、`Plane`/`Quaternion` 剩余方法等）仍登记在 `docs/STDLIB-SCOPE.md`。

## 24. P23 String 大小写转换与校验（完成）

按 `docs/STDLIB-SCOPE.md` 第 10 节的 P23 清单推进，全部完成：

| 批次 | 内容 | 状态 | golden |
| --- | --- | --- | --- |
| P23a | `String.to_camel_case` / `to_pascal_case` / `to_snake_case` / `to_kebab_case` / `capitalize`、`is_valid_int` / `is_valid_float`、`to_wchar_buffer` | 完成 | `p23_string_case` |

P23 报告见 `docs/P23-REPORT.md`。**P0–P23 全部阶段完成**；后续候选（Variant 序列化、`rand_from_seed`、`JSON.get_error_*`、其余向量旋转/插值方法、`Plane`/`Quaternion` 剩余方法等）仍登记在 `docs/STDLIB-SCOPE.md`。

## 25. P24 向量几何与方向方法（完成）

按 `docs/STDLIB-SCOPE.md` 第 10 节的 P24 清单推进，全部完成：

| 批次 | 内容 | 状态 | golden |
| --- | --- | --- | --- |
| P24a | 浮点向量 `floor`/`ceil`/`round`/`direction_to`/角度族/`aspect`/`orthogonal`/`rotated`/`reflect`/`project`/`slide`/`bounce`/`limit_length`/`move_toward`/`posmod`/`posmodv`/`inverse` | 完成 | `p24_vector_geometry` |

P24 报告见 `docs/P24-REPORT.md`。**P0–P24 全部阶段完成**；后续候选（Variant 序列化、`rand_from_seed`、`JSON.get_error_*`、向量插值族与 `Vector3.rotated`、`Plane`/`Quaternion` 剩余方法与常量等）仍登记在 `docs/STDLIB-SCOPE.md`。

## 26. P25 Plane 常量与 Quaternion 补充（完成）

按 `docs/STDLIB-SCOPE.md` 第 10 节的 P25 清单推进，全部完成：

| 批次 | 内容 | 状态 | golden |
| --- | --- | --- | --- |
| P25a | `Plane.PLANE_*` 常量、`Quaternion.IDENTITY`、`log`、`exp`、`slerpni`、静态 `from_euler` | 完成 | `p25_quaternion_misc` |

P25 报告见 `docs/P25-REPORT.md`。**P0–P25 全部阶段完成**；后续候选（Variant 序列化、`rand_from_seed`、`JSON.get_error_*`、向量插值族与 `Vector3.rotated`、`Plane` 交集方法、`Quaternion.get_euler` 与球面样条等）仍登记在 `docs/STDLIB-SCOPE.md`。

## 27. P26 向量插值族与 Vector3.rotated（完成）

按 `docs/STDLIB-SCOPE.md` 第 10 节的 P26 清单推进，全部完成：

| 批次 | 内容 | 状态 | golden |
| --- | --- | --- | --- |
| P26a | `Vector2.from_angle`、`slerp`、`Vector3.rotated(axis, angle)`、`cubic_interpolate`/`cubic_interpolate_in_time`、`bezier_interpolate`/`bezier_derivative` | 完成 | `p26_vector_interp` |

P26 报告见 `docs/P26-REPORT.md`。**P0–P26 全部阶段完成**；后续候选（Variant 序列化、`rand_from_seed`、`JSON.get_error_*`、`Vector3.outer`/`octahedron_*`/`get_any_perpendicular`、`Plane` 交集方法、`Quaternion.get_euler` 与球面样条等）仍登记在 `docs/STDLIB-SCOPE.md`。

## 28. P27 Plane 交集与 Vector3 八面体编码（完成）

按 `docs/STDLIB-SCOPE.md` 第 10 节的 P27 清单推进，全部完成：

| 批次 | 内容 | 状态 | golden |
| --- | --- | --- | --- |
| P27a | `Plane.intersect_3` / `intersects_ray` / `intersects_segment`（Variant Vector3/null）、Variant 数学值打印/typeof、`Vector3.octahedron_encode`/`octahedron_decode` | 完成 | `p27_plane_intersect` |

P27 报告见 `docs/P27-REPORT.md`。**P0–P27 全部阶段完成**；后续候选（Variant 序列化、`rand_from_seed`、`JSON.get_error_*`、`Vector3.outer`、`Quaternion.get_euler` 与球面样条等）仍登记在 `docs/STDLIB-SCOPE.md`。

## 29. P28 Variant 文本序列化（完成）

按 `docs/STDLIB-SCOPE.md` 第 10 节的 P28 清单推进，全部完成：

| 批次 | 内容 | 状态 | golden |
| --- | --- | --- | --- |
| P28a | `var_to_str` / `str_to_var`（标量、类型化 Array/Dictionary、Variant array/dict 打印与 `typeof`） | 完成 | `p28_variant_text` |

P28 报告见 `docs/P28-REPORT.md`。**P0–P28 全部阶段完成**；后续候选（`var_to_bytes` / `bytes_to_var`、`rand_from_seed`、`JSON.get_error_*`、`Vector3.outer`、`Quaternion.get_euler` 与球面样条、`to_multibyte_char_buffer` 等）仍登记在 `docs/STDLIB-SCOPE.md`。

## 30. P29 Variant 二进制序列化（完成）

按 `docs/STDLIB-SCOPE.md` 第 10 节的 P29 清单推进，全部完成：

| 批次 | 内容 | 状态 | golden |
| --- | --- | --- | --- |
| P29a | `var_to_bytes` / `bytes_to_var`（标量、类型化 Array/Dictionary 二进制编码与解码） | 完成 | `p29_variant_bytes` |

P29 报告见 `docs/P29-REPORT.md`。**P0–P29 全部阶段完成**；后续候选（`rand_from_seed`、`JSON.get_error_*`、`Vector3.outer`、`Quaternion.get_euler` 与球面样条、`to_multibyte_char_buffer`、全局 `hash()`、数学值/Packed 的 Variant 形式等）仍登记在 `docs/STDLIB-SCOPE.md`。

## 31. P30 全局 hash()（完成）

按 `docs/STDLIB-SCOPE.md` 第 10 节的 P30 清单推进，全部完成：

| 批次 | 内容 | 状态 | golden |
| --- | --- | --- | --- |
| P30a | 全局 `hash(variable)`（基础值、全部数学值、类型化 Array/Dictionary、10 类 Packed 数组） | 完成 | `p30_hash` |

P30 报告见 `docs/P30-REPORT.md`。**P0–P30 全部阶段完成**；后续候选（`rand_from_seed`、`JSON.get_error_*`、`Vector3.outer`、`Quaternion.get_euler` 与球面样条、`to_multibyte_char_buffer`（平台相关）、数学值/Packed 的 Variant 文本与二进制形式等）仍登记在 `docs/STDLIB-SCOPE.md`。

## 32. P31 Quaternion.get_euler 与 EulerOrder 常量（完成）

按 `docs/STDLIB-SCOPE.md` 第 10 节的 P31 清单推进，全部完成：

| 批次 | 内容 | 状态 | golden |
| --- | --- | --- | --- |
| P31a | `Quaternion.get_euler(order)`（6 种欧拉序）与全局 `EULER_ORDER_*` 常量 | 完成 | `p31_quaternion_euler` |

P31 报告见 `docs/P31-REPORT.md`。**P0–P31 全部阶段完成**；后续候选（`Quaternion` 球面样条、`Vector3.outer`、`rand_from_seed`、`JSON.get_error_*`、`to_multibyte_char_buffer`（平台相关）、数学值/Packed 的 Variant 文本与二进制形式等）仍登记在 `docs/STDLIB-SCOPE.md`。

## 33. P32 Quaternion 球面三次插值（完成）

按 `docs/STDLIB-SCOPE.md` 第 10 节的 P32 清单推进，全部完成：

| 批次 | 内容 | 状态 | golden |
| --- | --- | --- | --- |
| P32a | `Quaternion.spherical_cubic_interpolate` / `spherical_cubic_interpolate_in_time` | 完成 | `p32_quaternion_spline` |

P32 报告见 `docs/P32-REPORT.md`。**P0–P32 全部阶段完成**；`Quaternion` 的 4.6 XML 方法已全部纳入。后续候选（`Vector3.outer`、`rand_from_seed`、`JSON.get_error_*`、`to_multibyte_char_buffer`（平台相关）、数学值/Packed 的 Variant 文本与二进制形式、`hash(Variant)` 等）仍登记在 `docs/STDLIB-SCOPE.md`。

## 34. P33 String 转义、查找替换与字符编辑（完成）

按 `docs/STDLIB-SCOPE.md` 第 10 节的 P33 清单推进，全部完成：

| 批次 | 内容 | 状态 | golden |
| --- | --- | --- | --- |
| P33a | String 转义/反转义、`containsn`/`findn`/`replacen`、`rsplit`/`get_slicec`、字符编辑、`String.chr`/`unicode_at` | 完成 | `p33_string_extra` |

P33 报告见 `docs/P33-REPORT.md`。**P0–P33 全部阶段完成**；后续候选（`Vector3.outer`、`rand_from_seed`、`JSON.get_error_*`、`to_multibyte_char_buffer`（平台相关）、数学值/Packed 的 Variant 文本与二进制形式、`hash(Variant)`、String `is_valid_identifier`/`num*`/`match`/路径方法等）仍登记在 `docs/STDLIB-SCOPE.md`。

## 35. P34 String 数字格式化、通配匹配与文本辅助（完成）

按 `docs/STDLIB-SCOPE.md` 第 10 节的 P34 清单推进，全部完成：

| 批次 | 内容 | 状态 | golden |
| --- | --- | --- | --- |
| P34a | `String.num`/`num_int64`/`num_uint64`/`num_scientific`/`humanize_size`、`match`/`matchn`、`bigrams`/`dedent`/`indent`、`is_subsequence_of(n)`、`similarity` | 完成 | `p34_string_num_match` |

P34 报告见 `docs/P34-REPORT.md`。**P0–P34 全部阶段完成**；后续候选（`Vector3.outer`、`rand_from_seed`、`JSON.get_error_*`、`to_multibyte_char_buffer`（平台相关）、数学值/Packed 的 Variant 文本与二进制形式、`hash(Variant)`、String `is_valid_identifier`/路径方法等）仍登记在 `docs/STDLIB-SCOPE.md`。

## 36. P35 String 路径、文件名与校验方法（完成）

按 `docs/STDLIB-SCOPE.md` 第 10 节的 P35 清单推进，全部完成：

| 批次 | 内容 | 状态 | golden |
| --- | --- | --- | --- |
| P35a | String 路径/文件名族、`validate_node_name`/`validate_filename`/`is_valid_filename`、`is_valid_ascii_identifier`/`is_valid_identifier`、`is_valid_html_color`、`uri_file_decode` | 完成 | `p35_string_path` |

P35 报告见 `docs/P35-REPORT.md`。**P0–P35 全部阶段完成**；后续候选（`Vector3.outer`、`rand_from_seed`、`JSON.get_error_*`、`to_multibyte_char_buffer`（平台相关）、数学值/Packed 的 Variant 形式、`hash(Variant)`、`is_valid_unicode_identifier`/`is_valid_ip_address`、自然比较等）仍登记在 `docs/STDLIB-SCOPE.md`。

## 37. P36 String 比较、Unicode 标识符与 IP 校验（完成）

按 `docs/STDLIB-SCOPE.md` 第 10 节的 P36 清单推进，全部完成：

| 批次 | 内容 | 状态 | golden |
| --- | --- | --- | --- |
| P36a | `casecmp_to`/`nocasecmp_to`/`naturalcasecmp_to`/`naturalnocasecmp_to`/`filecasecmp_to`/`filenocasecmp_to`、`is_valid_unicode_identifier`、`is_valid_ip_address` | 完成 | `p36_string_compare` |

P36 报告见 `docs/P36-REPORT.md`。**P0–P36 全部阶段完成**；String 除平台相关的 `to_multibyte_char_buffer` 外已覆盖 4.6 XML 全部方法。后续候选（`Vector3.outer`、`rand_from_seed`、`JSON.get_error_*`、数学值/Packed 的 Variant 文本与二进制形式、`hash(Variant)` 等）仍登记在 `docs/STDLIB-SCOPE.md`。

## 38. P37 Color HSV/rgbe 与 32-64 位打包（完成）

按 `docs/STDLIB-SCOPE.md` 第 10 节的 P37 清单推进，全部完成：

| 批次 | 内容 | 状态 | golden |
| --- | --- | --- | --- |
| P37a | `Color.html_is_valid`、`from_hsv`、`from_rgbe9995`、`to_*32`/`to_*64`、`is_equal_approx` | 完成 | `p37_color` |

P37 报告见 `docs/P37-REPORT.md`。**P0–P37 全部阶段完成**；`Color` 仅剩 `from_ok_hsl` 未纳入。后续候选（`Vector3.outer`、`rand_from_seed`、`JSON.get_error_*`、`to_multibyte_char_buffer`（平台相关）、数学值/Packed 的 Variant 文本与二进制形式、`hash(Variant)` 等）仍登记在 `docs/STDLIB-SCOPE.md`。

## 39. P38 hash(Variant)（完成）

按 `docs/STDLIB-SCOPE.md` 第 10 节的 P38 清单推进，全部完成：

| 批次 | 内容 | 状态 | golden |
| --- | --- | --- | --- |
| P38a | `hash(Variant)`：JSON/bytes/str 变体及其嵌套 Array/Dictionary 的递归哈希 | 完成 | `p38_hash_variant` |

P38 报告见 `docs/P38-REPORT.md`。**P0–P38 全部阶段完成**；后续候选（`Vector3.outer`、`rand_from_seed`、`JSON.get_error_*`、`to_multibyte_char_buffer`（平台相关）、数学值/Packed 的 Variant 文本与二进制形式、`Color.from_ok_hsl` 等）仍登记在 `docs/STDLIB-SCOPE.md`。

## 40. P39 Color.from_ok_hsl（完成）

按 `docs/STDLIB-SCOPE.md` 第 10 节的 P39 清单推进，全部完成：

| 批次 | 内容 | 状态 | golden |
| --- | --- | --- | --- |
| P39a | `Color.from_ok_hsl`（ok_color Okhsl→sRGB gamut 映射 + clamp） | 完成 | `p39_color_okhsl` |

P39 报告见 `docs/P39-REPORT.md`。**P0–P39 全部阶段完成**；`Color` 的 4.6 XML 方法已全部纳入。后续候选（`Vector3.outer`、`rand_from_seed`、`JSON.get_error_*`、`to_multibyte_char_buffer`（平台相关）、数学值/Packed 的 Variant 文本与二进制形式等）仍登记在 `docs/STDLIB-SCOPE.md`。

## 41. P40 数学值 Variant 文本与二进制形式（完成）

按 `docs/STDLIB-SCOPE.md` 第 10 节的 P40 清单推进，全部完成：

| 批次 | 内容 | 状态 | golden |
| --- | --- | --- | --- |
| P40a | 11 种数学值的 `var_to_str`/`str_to_var`、`var_to_bytes`/`bytes_to_var` 及 Variant `typeof`/`print`/`hash` | 完成 | `p40_variant_math` |

P40 报告见 `docs/P40-REPORT.md`。**P0–P40 全部阶段完成**；后续候选（Packed 数组的 Variant 形式、`Vector3.outer`、`rand_from_seed`、`JSON.get_error_*`、`to_multibyte_char_buffer`（平台相关）等）仍登记在 `docs/STDLIB-SCOPE.md`。

## 42. P41 Packed 数组 Variant 文本与二进制形式（完成）

按 `docs/STDLIB-SCOPE.md` 第 10 节的 P41 清单推进，全部完成：

| 批次 | 内容 | 状态 | golden |
| --- | --- | --- | --- |
| P41a | 10 类 Packed 的 `var_to_str`/`str_to_var`、`var_to_bytes`/`bytes_to_var` 及 Variant `typeof`/`print`/`hash` | 完成 | `p41_variant_packed` |

P41 报告见 `docs/P41-REPORT.md`。**P0–P41 全部阶段完成**；后续候选（含数学值/Packed 的类型化容器序列化、Variant 顶层 `var_to_str`/`var_to_bytes`、`Vector3.outer`、`rand_from_seed`、`JSON.get_error_*`、`to_multibyte_char_buffer`（平台相关）等）仍登记在 `docs/STDLIB-SCOPE.md`。

## 43. P42 顶层 Variant 的 var_to_str / var_to_bytes（完成）

按 `docs/STDLIB-SCOPE.md` 第 10 节的 P42 清单推进，全部完成：

| 批次 | 内容 | 状态 | golden |
| --- | --- | --- | --- |
| P42a | `var_to_str(Variant)` / `var_to_bytes(Variant)`：构造文本分派与二进制编码（JSON/数组/字典/数学/Packed/标量） | 完成 | `p42_variant_top` |

P42 报告见 `docs/P42-REPORT.md`。**P0–P42 全部阶段完成**；剩余候选（含数学值/Packed 的类型化容器序列化、`Vector3.outer`、`rand_from_seed`、`JSON.get_error_*`、`to_multibyte_char_buffer`（平台相关））仍登记在 `docs/STDLIB-SCOPE.md`。

## 44. P43 PackedByteArray 剩余编解码与转换（完成）

按 `docs/STDLIB-SCOPE.md` 第 10 节的 P43 清单推进，全部完成：

| 批次 | 内容 | 状态 | golden |
| --- | --- | --- | --- |
| P43a | PackedByteArray 的 float/double/half/s64/u64 编解码、bswap16/32/64、get_string_from_ascii/utf16/utf32/wchar、to_int64/float64/vector2/vector3/vector4/color_array | 完成 | `p43_packed_byte` |

P43 报告见 `docs/P43-REPORT.md`。**P0–P43 全部阶段完成**；剩余候选（`encode_var`/`decode_var`/`decode_var_size`/`has_encoded_var`、含数学值/Packed 类型化容器、`Vector3.outer`、`rand_from_seed`、`JSON.get_error_*`、`to_multibyte_char_buffer`、压缩与平台编码）仍登记在 `docs/STDLIB-SCOPE.md`。

## 45. P44 PackedByteArray Variant 嵌入方法（完成）

按 `docs/STDLIB-SCOPE.md` 第 10 节的 P44 清单推进，全部完成：

| 批次 | 内容 | 状态 | golden |
| --- | --- | --- | --- |
| P44a | `PackedByteArray.encode_var`/`decode_var`/`decode_var_size`/`has_encoded_var` | 完成 | `p44_packed_var` |

P44 报告见 `docs/P44-REPORT.md`。**P0–P44 全部阶段完成**；剩余候选均为已登记的不纳入项（压缩/decompress、`get_string_from_multibyte_char`、含数学值/Packed 类型化容器、`Vector3.outer`、`rand_from_seed`、`JSON.get_error_*`、`to_multibyte_char_buffer`）。

## 46. 后续标准库范围

Godot 标准库候选面、Tier 分层、准入检查单与 P10–P44 清单见 `docs/STDLIB-SCOPE.md`；其中 P10–P44 已全部完成。原则是先纯函数/纯值，再字符串与容器扩展，再宿主 API 扩展；引擎相关 API 继续永久拒绝。P44 之后剩余候选均为已登记的不纳入项（最终边界见 `docs/STDLIB-SCOPE.md` 第 11 节），标准库推进任务至此收尾。
