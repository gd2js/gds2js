# P16 Vector4 / Vector4i 核心报告

## 1. 范围

继续推进 `docs/STDLIB-SCOPE.md` 的 Tier 2 数学值类型候选，纳入 `Vector4` 与 `Vector4i` 核心（与 P13d/P13e 的 `Vector3` / `Vector3i` 口径一致）。新增 2 条 golden：

| 批次 | 内容 | golden |
| --- | --- | --- |
| P16a | `Vector4`：构造（0 / 4 数值 / `Vector4` / `Vector4i`）、`x`/`y`/`z`/`w` 字段读写、`+` / `-` / `*` / `/`（同型与 int/float 标量）、一元 `-`、`==` / `!=` / `<` / `<=` / `>` / `>=`（字典序）、`abs`、`clamp`、`distance_squared_to`、`distance_to`、`length`、`length_squared`、`max`、`max_axis_index`、`min`、`min_axis_index`、`sign`、`snapped`、`typeof`（12）、`str` / `print`、值拷贝语义 | `p16_vector4_core` |
| P16b | `Vector4i`：构造（0 / 4 数值 / `Vector4` / `Vector4i`，浮点截断）、`x`/`y`/`z`/`w` 字段读写、`+` / `-` / `*` / `/`（同型、int 标量、float 标量转 `Vector4`）、一元 `-`、`==` / `!=` / `<` / `<=` / `>` / `>=`、`abs`、`clamp`、`clampi`、`distance_squared_to`、`distance_to`、`length`、`length_squared`、`max`、`maxi`、`max_axis_index`、`min`、`mini`、`min_axis_index`、`sign`、`snapped`、`snappedi`、`typeof`（13）、`str` / `print` | `p16_vector4i_core` |

## 2. Godot 语义依据

签名来自 Godot 4.6.3 `--doctool` 导出的 `Vector4.xml`、`Vector4i.xml`；公式与打印格式核对 Godot 4.6 源码 `core/math/vector4.cpp`、`vector4i.cpp`、`core/string/ustring.cpp`，并用探针与 golden 实测：

- 打印：`Vector4` 用 `String::num_real(float, true)`（即 `gdFormatFloat32`，整数补 `.0`）；`Vector4i` 用 `itos`；`typeof` 分别为 12 / 13。
- `length_squared`：float32 逐步舍入 `((x² + y²) + z²) + w²`；`length` / `distance_to` 取 float32 `sqrt`；`distance_squared_to` 先对分量差做 float32 舍入。
- `max_axis_index`：从 x 开始严格大于才更新（并列取最小索引）；`min_axis_index`：用 `<=` 更新（并列取最大索引）。实测 `(1,1,1,1)` 的 `max`/`min` 为 0/3，`(1,2,3,1)` 的 `max` 为 2，`(1,1,3,2)` 的 `min` 为 1。
- `Vector4i` 的 `*` 与 int 标量按 int32 回绕（`gdInt32Mul`），`/` 向零截断，除零抛 `RangeError`；`Vector4i * float`、`Vector4i / float` 返回 `Vector4`（真除法）；`length_squared` / `distance_squared_to` 为 int64 语义，超出 JS 安全整数范围时抛 `RangeError`；`abs` 对 `-2147483648` 回绕。
- 排序比较按字典序 x → y → z → w；`Vector4` 的构造函数、字段与值拷贝语义与既有向量一致。

## 3. 实现要点

- **编译层**：`IrMathKind` 增加 `vector4` / `vector4i`；`MATH_TYPE_NAMES`、`GLOBAL_BUILTINS`、类型解析、`mathFields`、`isIntegerMathKind`、`isVectorMathKind`、`mathBinaryResult`（`vector4i` 与 float 标量运算返回 `vector4`）、构造校验（analyze 与 IR 双重）同步；`typeof` 码 12 / 13。
- **运行层**：`containers/src/math.ts` 新增 `GdVector4`、`GdVector4i` 与 `GdVector4Like`；实现 `gdVector4LengthSquared`，按 Godot 顺序逐步 `Math.fround`。
- **发射层**：`MATH_CLASS_NAMES` / `MATH_TYPE_CODES` 增加映射；数学构造与成员调用复用既有通用分支；标量运算区分 `vector4i` 的 int 标量（`scaleInt`/`divInt`）与 float 标量（`scaleFloat`/`divFloat`）。

## 4. 可复现命令与结果

| 命令 | 结果 |
| --- | --- |
| `pnpm golden:generate` | exit 0；77 条 golden |
| `pnpm golden:check` | exit 0；77/77 |
| `pnpm typecheck` | exit 0 |
| `pnpm --dir ../gds2js-stdlib typecheck` | exit 0 |
| `pnpm test` | exit 0；247/247 |
| `pnpm --dir ../gds2js-stdlib test` | exit 0；72/72 |
| `pnpm forms:check` | exit 0；77/77 三形态一致 |
| `pnpm ledger:generate` | 77 行台账，dynamic tier 408，blocker 0 |
| `pnpm ci:fast` | exit 0 |
| `pnpm verify` | 阶段 P16，缺口 0，静默错误 0 |

## 5. 越界拒绝

主仓 `tests/compiler.test.ts` 新增 P16 用例：

- `Vector4` 构造参数个数与类型错误（2 个数值、单个 `Vector2`、字符串分量）
- `Vector4i` 单个 `Vector2i` 参数错误
- `Vector4` 与 `Vector4i` 混合 `+` / `*` 运算错误
- `Vector4i.clampi` 传 float 参数错误
- `Vector4` / `Vector4i` 未纳入方法（`ceil`、`Vector4i.distance_to("x")` 等）
- `Vector4` 字段赋值类型不匹配

标准库 `tests/stdlib.test.ts` 新增 P16 契约：`Vector4` / `Vector4i` 运算、打印、构造函数互转、轴索引并列规则、`Vector4i` 安全整数检查抛 `RangeError`、除零抛 `RangeError`。

## 6. 已知差异（台账）

| 项 | 差异 | 处理 |
| --- | --- | --- |
| `Vector4` 的 `clampf` / `maxf` / `minf` / `snappedf` | Godot 4.6 提供 float 标量变体；P16 沿用 P13 的向量核心集合（`clamp` / `max` / `min` / `snapped` + 整型 `clampi` / `maxi` / `mini` / `snappedi`），未纳入四个 float 标量变体 | 访问抛 `UnsupportedError`；留作后续小批 |
| `Vector4` / `Vector4i` 其余方法 | `normalized` / `dot` / `lerp` / `cubic_interpolate*` / `direction_to` / `floor` / `ceil` / `round` / `is_equal_approx` / `posmod` 等未纳入 | 与 P13 向量核心口径一致；留作后续小批 |
| `Vector4i %` | XML 暴露取模运算符，P16 未纳入（与 `Vector3i` 一致） | `UnsupportedError` |
| `Vector4i` 平方和 | Godot 为 int64；本项目受安全整数范围约束，越界抛 `RangeError` | 与既有 int 策略一致；golden 使用安全值 |
| `Vector4i` 与 float 标量运算 | float 标量先 `Math.fround` 再按 float32 运算（与 Godot `real_t` 参数一致） | 已验证 golden |

## 7. 结论

P16 完成：`Vector4` / `Vector4i` 核心与 P13 数学值类型框架一致，Godot 4.6.3 golden 逐字节通过，三种交付形态一致，越界输入全部 `UnsupportedError`。`STDLIB-SCOPE.md` 中同属 Tier 2 的 `Plane`、`Quaternion` 以及其余候选（`PackedVector*Array` / `PackedColorArray`、Variant 序列化、哈希、`String.format` 等）留待后续批次。
