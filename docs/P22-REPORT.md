# P22 向量高阶方法与常量报告

## 1. 范围

继续推进 `docs/STDLIB-SCOPE.md` 中数学值类型的高阶方法与常量候选，新增 1 条 golden：

| 批次 | 内容 | golden |
| --- | --- | --- |
| P22a | 向量常量（`Vector2` / `Vector2i` / `Vector3` / `Vector3i` / `Vector4` / `Vector4i` 的 `ZERO`、`ONE`、`INF`、`MIN`、`MAX`、`LEFT`、`RIGHT`、`UP`、`DOWN`、`FORWARD`、`BACK`、`MODEL_*`、`AXIS_*`）与浮点向量高阶方法（`dot`、`cross`、`normalized`、`is_normalized`、`is_equal_approx`、`is_finite`、`is_zero_approx`、`lerp`、`clampf`、`maxf`、`minf`、`snappedf`） | `p22_vector_methods` |

## 2. Godot 语义依据

常量表与签名来自 Godot 4.6.3 `--doctool` 导出的 `Vector2/2i/3/3i/4/4i.xml`；方法实现核对 `core/math/vector2.cpp`、`vector3.h/.cpp`、`vector4.h/.cpp` 与 `core/math/math_funcs.h`，并与 golden 实测一致：

- 常量：`ZERO` / `ONE` / `INF`（浮点向量）、`MIN` / `MAX`（整数向量，int32 极值）、方向常量（`LEFT` / `RIGHT` / `UP` / `DOWN`，3D 另有 `FORWARD` / `BACK` 与 `MODEL_*`）；`AXIS_X/Y/Z/W` 为整数下标。`INF` 打印为 `(inf, …)`。
- `dot`：float32 乘加（2D 为 `x*x+y*y`，3D/4D 依次累加），仅浮点向量。
- `cross`：`Vector2.cross(Vector2) -> float`（`x*oy - y*ox`），`Vector3.cross(Vector3) -> Vector3`（右分量交叉公式）；仅 2D / 3D 浮点向量。
- `normalized`：零向量返回零向量；否则各分量除以 float32 `sqrt(length_squared)`（直接除法而非乘倒数）。
- `is_normalized`：`is_equal_approx(length_squared, 1, UNIT_EPSILON=0.00001)`；`is_equal_approx` 逐分量 `Math::is_equal_approx`（容差 `CMP_EPSILON * |a|`，下限 `CMP_EPSILON`）；`is_zero_approx` 逐分量 `|v| < CMP_EPSILON`；`is_finite` 逐分量 `Number.isFinite`。
- `lerp(to, weight)`：逐分量 `from + (to - from) * weight`，每一步 float32 舍入（weight 先按 `real_t` 转 float32）。
- `clampf(min, max)`：逐分量 `CLAMP(x, min, max)`；`maxf` / `minf`：逐分量与标量比较；`snappedf(step)`：逐分量 `gdSnappedf`。

## 3. 实现要点

- **运行层**：`GdVector2` / `GdVector3` / `GdVector4` 增加上述方法与内部辅助 `gdVector4Dot`、`gdFloatLerp`；复用既有 `gdVec3Dot` / `gdVec3Cross` / `gdEqualApproxFloat` / `gdEqualApproxTolerance`。
- **编译层**：IR 新增向量常量表 `VECTOR_AXIS_VALUES` / `VECTOR_CONSTANT_VALUES`，`memberRef` 将 `Vector2.ZERO` 等降为合成的内置构造调用、`AXIS_*` 降为 int 字面量；成员方法校验区分浮点/整数向量与 Vector2/Vector3/Vector4 特例（`dot`、`cross`、`normalized`、近似判断、`lerp`、`clampf`/`maxf`/`minf`/`snappedf` 均拒绝整数向量）；analyze 白名单与 emit 方法名映射同步。

## 4. 可复现命令与结果

| 命令 | 结果 |
| --- | --- |
| `pnpm golden:generate` | exit 0；86 条 golden |
| `pnpm golden:check` | exit 0；86/86 |
| `pnpm typecheck` | exit 0 |
| `pnpm --dir ../gds2js-stdlib typecheck` | exit 0 |
| `pnpm test` | exit 0；321/321 |
| `pnpm --dir ../gds2js-stdlib test` | exit 0；81/81 |
| `pnpm forms:check` | exit 0；86/86 三形态一致 |
| `pnpm ledger:generate` | 86 行台账，dynamic tier 449，blocker 0 |
| `pnpm ci:fast` | exit 0 |
| `pnpm verify` | 阶段 P22，缺口 0，静默错误 0 |

## 5. 越界拒绝

主仓 `tests/compiler.test.ts` 新增 P22 用例：

- 整数向量调用高阶方法：`Vector2i.dot`、`Vector3i.normalized`、`Vector2i.clampf`
- `Vector4.cross` 不支持、`Vector2.cross(Vector3)` 类型不匹配
- `Vector2.normalized(1)`、`Vector2.is_equal_approx(Vector3)`、`Vector2.lerp(v, "x")`、`Vector2.clampf(0.0, "x")`、`Vector2.maxf("x")`
- 未知常量：`Vector2.NOPE`、`Vector3.AXIS_W`、`Vector2i.INF`

标准库 `tests/stdlib.test.ts` 新增 P22 契约：2D/3D/4D 向量的 `dot`、`cross`、`normalized`、`isNormalized`、`isEqualApprox`、`isFinite`、`isZeroApprox`、`lerp`、`clampf`、`maxf` / `minf`、`snappedf`。

## 6. 已知差异（台账）

| 项 | 差异 | 处理 |
| --- | --- | --- |
| 其余向量方法 | `angle` / `angle_to` / `rotated` / `slerp` / `reflect` / `bounce` / `slide` / `project` / `limit_length` / `move_toward` / `posmod` / `posmodv` / `floor` / `ceil` / `round` / `direction_to` / `bezier_*` / `cubic_*` / `aspect` 等未纳入 | `UnsupportedError`；留后续批次 |
| 整数向量高阶方法 | Godot 的 `Vector2i` / `Vector3i` / `Vector4i` 本身没有 `dot` / `normalized` 等（XML 仅列既有方法） | 无遗留 |
| `Plane` / `Quaternion` 常量与剩余方法 | 未纳入（P17 已登记） | 留后续批次 |

## 7. 结论

P22 完成：六类向量的常量与浮点向量高阶方法通过 Godot 4.6.3 golden 逐字节对账，三种交付形态一致，越界调用全部 `UnsupportedError`。`STDLIB-SCOPE.md` 中 Variant 序列化、`rand_from_seed`、`JSON.get_error_*`、字符串大小写转换与剩余数学方法等仍留后续批次。
