# P17 Plane / Quaternion 核心报告

## 1. 范围

继续推进 `docs/STDLIB-SCOPE.md` 的 Tier 2 数学值类型候选，纳入 `Plane` 与 `Quaternion` 核心。新增 2 条 golden：

| 批次 | 内容 | golden |
| --- | --- | --- |
| P17a | `Plane`：构造（0 / 4 数值 / `Plane` / `(Vector3, float)` / `(Vector3, Vector3)` / 3 个 `Vector3` 点）、`normal` / `d` / `x` / `y` / `z` 字段读写、`distance_to`、`get_center`、`has_point`（可选 tolerance）、`is_equal_approx`、`is_finite`、`is_point_over`、`normalized`、`project`、`==` / `!=` / 一元 `-`、`typeof`（14）、`str` / `print`、值拷贝语义 | `p17_plane_core` |
| P17b | `Quaternion`：构造（0 / 4 数值 / `Quaternion` / `(Vector3 axis, float angle)` / `(Vector3 arc_from, Vector3 arc_to)`）、`x` / `y` / `z` / `w` 字段读写、`+` / `-` / `*` / `/`、一元 `-`、`==` / `!=`、`Quaternion * Vector3` / `Vector3 * Quaternion`、`angle_to`、`dot`、`inverse`、`length`、`length_squared`、`normalized`、`is_normalized`、`is_equal_approx`、`is_finite`、`get_angle`、`get_axis`、`slerp`、`typeof`（15）、`str` / `print`、值拷贝语义 | `p17_quaternion_core` |

## 2. Godot 语义依据

签名与运算符来自 Godot 4.6.3 `--doctool` 导出的 `Plane.xml`、`Quaternion.xml`、`Vector3.xml`；公式与精度核对 Godot 4.6 源码 `core/math/plane.h/.cpp`、`quaternion.h/.cpp`、`vector3.h/.cpp`、`core/string/ustring.cpp`、`core/math/math_funcs.h`，并用探针与 golden 实测：

- **打印**：`Plane` 使用 `[N: <Vector3>, D: <num_real(float, false)>]`，`Quaternion` 使用 `(num_real(float, false), …)`；即分母/四分量为整数时不带 `.0`、非整数最多 6 位小数并去尾零（新增运行时 `gdFormatFloat32Trim`）。`Vector3` 仍用 `gdFormatFloat32`（整数带 `.0`）。
- **Plane 公式**：`distance_to = normal.dot(point) - d`；`is_point_over = normal.dot(point) > d`；`has_point = abs(distance) <= tolerance`（默认 `CMP_EPSILON = 0.00001`）；`get_center = normal * d`；`project = point - normal * distance_to(point)`；`normalized` 对法线与 `d` 同除 `length`（零法线返回全零平面）；三点点构造为 `normal = (p1 - p3).cross(p1 - p2).normalized(); d = normal.dot(p1)`；`Plane(normal, point)` 的 `d = normal.dot(point)`。所有计算按 float32 逐步舍入。
- **Quaternion 公式**：`angle_to` 为 `Math::acos(d * d * 2 - 1)`（float32 中间步骤、acos 钳制）；`dot` 为 x/y/z/w 依次 float32 乘加；`length_squared = dot(self, self)`；`normalized` 走 `*this / length()`，即 `1/length` 先做 float32 再逐分量相乘；`is_normalized` 用 `is_equal_approx(length_squared, 1, UNIT_EPSILON)`；`get_angle = 2 * acos(w)`；`get_axis` 在 `|w| > 1 - CMP_EPSILON` 时返回 `(x, y, z)`，否则 `r = 1 / sqrt(1 - w*w)`；`Quaternion(axis, angle)` 先按轴长归一化，`sin/cos` 作用于 `angle * 0.5f` 并做 float32 舍入；`Quaternion(arc_from, arc_to)` 按最短弧公式并在末尾归一化；`slerp` 按源码分支（`1 - cosom > CMP_EPSILON` 用球面插值，否则线性混合）且保留源码中双精度中间步骤；`Quaternion * Vector3` 使用 `xform` 公式，`Vector3 * Quaternion` 使用逆旋转（`inverse().xform`）。实测 `rotY(1) * (1,0,0) = (0.540302, 0, -0.841471)`，而 `(1,0,0) * rotY(1) = (0.540302, 0, +0.841471)`，golden 分别覆盖。
- **运算符**：`Plane` 仅 `==` / `!=` / 一元 `-`；`Quaternion` 支持 `+` / `-` / 标量乘除、`Quaternion * Quaternion`、双向 Quaternion–Vector3 旋转与 `==` / `!=`；排序比较与 `Plane` 算术被拒绝。

## 3. 实现要点

- **编译层**：`IrMathKind` 增加 `plane` / `quaternion`；`MATH_TYPE_NAMES`、`GLOBAL_BUILTINS`、`mathFields`（`Plane` 的 `normal` / `d` / `x` / `y` / `z`，`Quaternion` 的 `x` / `y` / `z` / `w`）、类型解析与构造校验同步；`typeof` 码 14 / 15；`inferBinary` 增加 `Plane` 算术拒绝、`Quaternion / Quaternion` 拒绝与 `Quaternion`–`Vector3` 乘法特例；成员方法白名单（IR 与 analyze）与 emitted 方法名映射同步。
- **运行层**：`containers/src/math.ts` 新增 `GdPlane`、`GdQuaternion` 及 float32 辅助函数（`gdEqualApproxFloat`、`gdEqualApproxTolerance`、`gdFloatAcos`、`gdVec3Dot`、`gdVec3Cross`、`gdVec3Normalized`、`gdVec3AnyPerpendicular`、`gdQuatDot`）。`GdPlane.normal` 使用 getter/setter 拷贝，保证值语义；`GdQuaternion` 的 `mulVector` / `mulVectorInverse` 实现双向旋转。
- **运行时格式**：`runtime` 新增 `gdFormatFloat32Trim`（`String::num_real(float, false)`），供 `Plane` / `Quaternion` 打印使用。
- **值语义**：`valueCopy` 对 `Plane` / `Quaternion` 同样生效（变量赋值、传参、返回、字段赋值均复制）。

## 4. 可复现命令与结果

| 命令 | 结果 |
| --- | --- |
| `pnpm golden:generate` | exit 0；79 条 golden |
| `pnpm golden:check` | exit 0；79/79 |
| `pnpm typecheck` | exit 0 |
| `pnpm --dir ../gds2js-stdlib typecheck` | exit 0 |
| `pnpm test` | exit 0；271/271 |
| `pnpm --dir ../gds2js-stdlib test` | exit 0；74/74 |
| `pnpm forms:check` | exit 0；79/79 三形态一致 |
| `pnpm ledger:generate` | 79 行台账，dynamic tier 416，blocker 0 |
| `pnpm ci:fast` | exit 0 |
| `pnpm verify` | 阶段 P17，缺口 0，静默错误 0 |

## 5. 越界拒绝

主仓 `tests/compiler.test.ts` 新增 P17 用例：

- `Plane` 构造参数错误（单个数值、单个 `Vector2`、`(Vector3, Vector2)`、三参非全向量、四参混入字符串）
- `Plane` 参与 `+` / `*` / `/` / 排序比较、未纳入方法（`intersect_3`）、字段赋值类型错误
- `Quaternion` 构造参数错误（单个数值、`Vector2`、轴角第二参非数值、三参、五参）
- `Quaternion / Quaternion`、`Quaternion` 排序比较、`Quaternion + Vector3`、未纳入方法（`exp`）、`slerp` 权重非数值

标准库 `tests/stdlib.test.ts` 新增 P17 契约：`gdFormatFloat32Trim`、`Plane` 各构造形式 / 方法 / 值语义、`Quaternion` 各构造形式 / 运算 / 旋转 / slerp / 归一化 / `is_normalized` / `is_finite`。

## 6. 已知差异（台账）

| 项 | 差异 | 处理 |
| --- | --- | --- |
| MATH_CHECKS 错误路径 | Godot 编辑器构建对未归一化四元数的 `inverse` / `slerp` / `xform`、零轴 `Quaternion(axis, angle)`、零向量弧构造会打印 `ERROR` 并返回默认值；本项目不打印日志，按公式计算 | golden 只覆盖合法（归一化轴/四元数）路径；差异登记 |
| `Plane` 交点方法 | `intersect_3`、`intersects_ray`、`intersects_segment` 返回 Variant/可空 Vector3，P17 未纳入 | `UnsupportedError`；留后续批次 |
| `Quaternion` 其余方法 | `exp`、`log`、`get_euler`、`from_euler`、`slerpni`、球面三次插值等未纳入 | `UnsupportedError`；留后续批次 |
| `Plane` 其余成员/运算 | `is_equal_approx_any_side`、`get_any_perpendicular_normal`、`* Transform3D` 等未纳入 | `UnsupportedError` |
| `Plane` / `Quaternion` 常量 | `PLANE_YZ` 等 `Plane` 常量与 `IDENTITY` 等 `Quaternion` 常量未开放 | 留后续小批 |

## 7. 结论

P17 完成：`Plane` / `Quaternion` 核心（含 float32 精度、值语义与打印格式）通过 Godot 4.6.3 golden 逐字节对账，三种交付形态一致，白名单外输入全部 `UnsupportedError`。`STDLIB-SCOPE.md` 中其余候选（`Vector4` float 标量变体与高阶方法、其余 Packed 类型、Variant 序列化、哈希、`String.format` 等）留待后续批次。
