# P26 向量插值族与 Vector3.rotated 报告

## 1. 范围

继续推进 `docs/STDLIB-SCOPE.md` 中向量剩余插值/旋转方法，新增 1 条 golden：

| 批次 | 内容 | golden |
| --- | --- | --- |
| P26a | `Vector2.from_angle(angle)`；Vector2/Vector3 `slerp`；`Vector3.rotated(axis, angle)`；Vector2/3/4 `cubic_interpolate`、`cubic_interpolate_in_time`；Vector2/3 `bezier_interpolate`、`bezier_derivative` | `p26_vector_interp` |

## 2. Godot 语义依据

实现核对 Godot 4.6 `core/math/vector2.h`、`vector3.h/.cpp`、`vector4.cpp`、`math_funcs.h`（`Math::cubic_interpolate*` / `bezier_*`）与 `basis.cpp`（`set_axis_angle` + `xform`），并与 golden 实测一致：

- `Vector2.from_angle(angle)`：`(cos, sin)`（静态）。
- `slerp(to, weight)`：起点或终点长度平方为 0 时退化为 `lerp`；Vector3 共线（`cross` 长度平方为 0）也退化 `lerp`；否则 `result_length = lerp(start_len, end_len, w)`、`angle = angle_to(to)`，旋转（Vector2 用 `rotated(angle*w)`，Vector3 围绕归一化 `cross` 轴 `rotated(axis, angle*w)`）后乘 `result_length / start_len`。
- `Vector3.rotated(axis, angle)`：按 `Basis::set_axis_angle` 生成 float32 旋转矩阵，再按 `Basis::xform` 三个行点积变换；不归一化轴（Godot 的 `MATH_CHECKS` 归一化检查不打印日志）。
- `cubic_interpolate`：逐分量 `Math::cubic_interpolate(from, to, pre, post, weight)` 的三次 Hermite 公式，float32 逐步舍入；`cubic_interpolate_in_time`：Barry-Goldman 算法（`t = lerp(0, to_t, w)`，7 个参数含三个时间点，逐分量 float32）。
- `bezier_interpolate` / `bezier_derivative`：逐分量三次贝塞尔曲线与导数公式（`omt`/`omt2`/`omt3`/`t2`/`t3` float32）。

## 3. 实现要点

- **运行层**：新增 `gdFloatCubicInterpolate`、`gdFloatCubicInterpolateInTime`、`gdFloatBezierInterpolate`、`gdFloatBezierDerivative`、`gdVec3RotatedBasis`、导出 `gdVector2FromAngle`；`GdVector2` / `GdVector3` / `GdVector4` 增加对应方法与 Vector3 的 `rotated(axis, angle)`。
- **编译层**：IR 新增静态 `Vector2.from_angle` 分支，`rotated` 按 Vector2（1 数值）/Vector3（Vector3 + 数值）分派，`slerp`/`cubic_interpolate*`/`bezier_*` 按向量种类与参数类型校验；analyze 白名单与 builtin 参数校验、emit 方法名映射与 `gdVector2FromAngle` 收集同步。

## 4. 可复现命令与结果

| 命令 | 结果 |
| --- | --- |
| `pnpm golden:generate` | exit 0；90 条 golden |
| `pnpm golden:check` | exit 0；90/90 |
| `pnpm typecheck` | exit 0 |
| `pnpm --dir ../gds2js-stdlib typecheck` | exit 0 |
| `pnpm test` | exit 0；372/372 |
| `pnpm --dir ../gds2js-stdlib test` | exit 0；86/86 |
| `pnpm forms:check` | exit 0；90/90 三形态一致 |
| `pnpm ledger:generate` | 90 行台账，dynamic tier 469，blocker 0 |
| `pnpm ci:fast` | exit 0 |
| `pnpm verify` | 阶段 P26，缺口 0，静默错误 0 |

## 5. 越界拒绝

主仓 `tests/compiler.test.ts` 新增 P26 用例：`slerp` 目标类型错误/非数值权重、整数向量与 Vector4 的 `slerp`、Vector4 的 `bezier_interpolate`、`Vector2.rotated()` 缺参、`Vector3.rotated(0.5)` 参数数量、`Vector3.rotated(Vector2(), 0.5)` 轴类型错误、`cubic_interpolate` 参数数量/类型、`cubic_interpolate_in_time` 参数数量、`bezier_interpolate` 非数值 t、`Vector2.from_angle()` 缺参/非数值/未知静态方法。

标准库 `tests/stdlib.test.ts` 新增 P26 契约：`from_angle`、slerp（含零向量/共线退化）、`rotated`、cubic（含 `in_time`）、bezier 曲线与导数、Vector4 cubic 的 golden 输出。

## 6. 已知差异（台账）

| 项 | 差异 | 处理 |
| --- | --- | --- |
| `Vector3.rotated` / `slerp` 的轴归一化检查 | Godot `MATH_CHECKS` 对非单位轴/非归一化输入记录错误；本项目不打印日志并按给定轴计算 | golden 使用单位轴；差异登记 |
| `Vector2/3` `slerp` 非归一化四元数/向量 | 无 `MATH_CHECKS` 日志，按公式计算 | 与既有策略一致 |
| `Vector3.outer`（返回 Basis） | Basis 类型未纳入 | `UnsupportedError`；留后续批次 |
| `Vector3.octahedron_encode` / `octahedron_decode` / `get_any_perpendicular` | P26 未纳入 | `UnsupportedError`；留后续批次 |
| `Plane` 返回 Variant 的交集方法、`Quaternion.get_euler` / 球面样条 | 仍留后续 | 见 P25 报告 |

## 7. 结论

P26 完成：向量插值族（`slerp`、`cubic_interpolate*`、`bezier_*`）、`Vector3.rotated(axis, angle)` 与 `Vector2.from_angle` 通过 Godot 4.6.3 golden 逐字节对账，三种交付形态一致，越界调用全部 `UnsupportedError`。`STDLIB-SCOPE.md` 中 Variant 序列化、`rand_from_seed`、`JSON.get_error_*`、`Vector3.outer` 等仍留后续批次。
