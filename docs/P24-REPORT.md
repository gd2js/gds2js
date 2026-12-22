# P24 向量几何与方向方法报告

## 1. 范围

继续推进 `docs/STDLIB-SCOPE.md` 中浮点向量剩余几何/方向方法，新增 1 条 golden：

| 批次 | 内容 | golden |
| --- | --- | --- |
| P24a | Vector2：`floor`、`ceil`、`round`、`direction_to`、`angle`、`angle_to`、`angle_to_point`、`aspect`、`orthogonal`、`rotated`、`reflect`、`project`、`slide`、`bounce`、`limit_length`、`move_toward`、`posmod`、`posmodv`；Vector3：`floor`、`ceil`、`round`、`direction_to`、`angle_to`、`signed_angle_to`、`inverse`、`reflect`、`project`、`slide`、`bounce`、`limit_length`、`move_toward`、`posmod`、`posmodv`；Vector4：`floor`、`ceil`、`round`、`direction_to`、`inverse`、`posmod`、`posmodv` | `p24_vector_geometry` |

## 2. Godot 语义依据

方法实现核对 Godot 4.6 `core/math/vector2.h/.cpp`、`vector3.h/.cpp`、`vector4.h/.cpp` 与 `core/math/math_funcs.h`，并用 golden 实测：

- 取整：`floor`/`ceil` 用 `Math::floor`/`Math::ceil`；`round` 用 C++ `std::round` 语义（负半数远离零，`-2.5` → `-3.0`，实现复用 `gdFloatRound`）。
- `direction_to(to)`：差向量后 `normalize()`（零差向量归一化为零向量）。
- 2D 角：`angle()` = `atan2(y, x)`；`angle_to` = `atan2(cross, dot)`；`angle_to_point` = `(to - this).angle()`；`rotated(angle)` 用 float32 `sin/cos` 按 `(x*cos − y*sin, x*sin + y*cos)` 计算。
- 3D 角：`angle_to` = `atan2(cross(to).length(), dot(to))`；`signed_angle_to(to, axis)` 同上，符号由 `cross(to).dot(axis) < 0` 决定。
- `aspect`（仅 Vector2）：`x / y`；`orthogonal`（仅 Vector2）：`(y, -x)`。
- `reflect` / `slide` / `bounce`：按 `2.0f * normal * dot(normal) - this`、`this - normal * dot(normal)` 与 `-reflect`（Vector2/Vector3）；`project(to)`：`to * (dot(to) / to.length_squared())`。
- `limit_length(len = 1.0)`：长度大于限制时先除以当前长度再乘限制；未超限返回自身拷贝。
- `move_toward(to, delta)`：差向量长度 ≤ delta 或小于 `CMP_EPSILON` 时返回目标拷贝，否则沿差方向前进 `delta`。
- `posmod` / `posmodv`：逐分量 float32 `fposmod`（先 `fmod` 再按符号补模，结果按 float32 舍入）；`inverse`（Vector3/Vector4）：逐分量 `1.0f / x`。

## 3. 实现要点

- **运行层**：`GdVector2` / `GdVector3` / `GdVector4` 增加全部方法；新增 `gdFposmodF32`（float32 语义，模为 0 返回 NaN）；复用既有 `gdFloatRound`、向量算术与 `normalized` / `dot` / `cross`。
- **编译层**：IR 分支按向量种类与参数类型逐一校验（整数向量拒绝；`angle`/`aspect`/`orthogonal`/`angle_to_point` 仅 Vector2；`signed_angle_to`/`inverse` 仅 Vector3/4 相应支持；`reflect`/`slide`/`bounce`/`project`/`limit_length`/`move_toward` 仅 Vector2/3）；`limit_length` 支持 0–1 个可选参数；analyze 白名单与 emit 方法名映射同步。

## 4. 可复现命令与结果

| 命令 | 结果 |
| --- | --- |
| `pnpm golden:generate` | exit 0；88 条 golden |
| `pnpm golden:check` | exit 0；88/88 |
| `pnpm typecheck` | exit 0 |
| `pnpm --dir ../gds2js-stdlib typecheck` | exit 0 |
| `pnpm test` | exit 0；346/346 |
| `pnpm --dir ../gds2js-stdlib test` | exit 0；84/84 |
| `pnpm forms:check` | exit 0；88/88 三形态一致 |
| `pnpm ledger:generate` | 88 行台账，dynamic tier 459，blocker 0 |
| `pnpm ci:fast` | exit 0 |
| `pnpm verify` | 阶段 P24，缺口 0，静默错误 0 |

## 5. 越界拒绝

主仓 `tests/compiler.test.ts` 新增 P24 用例：整数向量调用 `floor` / `direction_to` / `posmod`；`Vector2.inverse`、`Vector4.angle_to`、`Vector2.signed_angle_to`、`Vector3.rotated`、`Vector4.reflect` 不支持；`Vector2.angle_to(Vector3)`、`Vector2.project(Vector3)`、`Vector2.posmodv(Vector3)` 类型不匹配；`rotated("x")`、`limit_length("x")`、`posmod("x")`、`move_toward(v, "x")` 非数值。

标准库 `tests/stdlib.test.ts` 新增 P24 契约：2D/3D/4D 取整、方向、角度、投影/反射/滑动/弹跳、长度限制、移动趋近、正模与倒数等。

## 6. 已知差异（台账）

| 项 | 差异 | 处理 |
| --- | --- | --- |
| `reflect` / `slide` / `bounce` 的 `MATH_CHECKS` | Godot 在普通单位法线外（未归一化）记录错误；本项目按公式计算且不打印日志 | golden 使用归一化法线；差异登记 |
| `Vector3.rotated(axis, angle)` | 需围绕任意轴旋转，P24 未纳入 | `UnsupportedError`；留后续批次 |
| `Vector2/3` 插值族 | `slerp`、`cubic_interpolate*`、`bezier_interpolate` / `bezier_derivative`、`bounce` 以外的 `from_angle`、`get_any_perpendicular`、`octahedron_*`、`outer` 等未纳入 | `UnsupportedError`；留后续批次 |
| `posmod` 模为 0 | 返回 NaN（与 Godot `fmod(x, 0)` 路径一致） | 无特殊错误打印 |

## 7. 结论

P24 完成：浮点向量几何与方向方法通过 Godot 4.6.3 golden 逐字节对账，三种交付形态一致，越界调用全部 `UnsupportedError`。`STDLIB-SCOPE.md` 中 Variant 序列化、`rand_from_seed`、`JSON.get_error_*`、插值方法族、`Plane`/`Quaternion` 剩余方法与常量等仍留后续批次。
