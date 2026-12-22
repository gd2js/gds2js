# P25 Quaternion 补充与 Plane 常量报告

## 1. 范围

继续推进 `docs/STDLIB-SCOPE.md` 中数学值类型的剩余方法与常量（`Plane` / `Quaternion`），新增 1 条 golden：

| 批次 | 内容 | golden |
| --- | --- | --- |
| P25a | `Plane.PLANE_YZ` / `PLANE_XZ` / `PLANE_XY`、`Quaternion.IDENTITY`、`Quaternion.log()` / `exp()` / `slerpni(to, weight)`、静态 `Quaternion.from_euler(euler)` | `p25_quaternion_misc` |

## 2. Godot 语义依据

签名来自 Godot 4.6.3 `--doctool` 导出的 `Plane.xml`、`Quaternion.xml`；实现核对 `core/math/quaternion.h/.cpp`，并与 golden 实测一致：

- `Plane.PLANE_YZ` = `Plane(1, 0, 0, 0)`、`PLANE_XZ` = `Plane(0, 1, 0, 0)`、`PLANE_XY` = `Plane(0, 0, 1, 0)`；`Quaternion.IDENTITY` = `Quaternion(0, 0, 0, 1)`（打印为 `(0, 0, 0, 1)`）。
- `Quaternion.log()`：取 `get_axis() * get_angle()` 作为向量部分，`w = 0` 构造四元数；`"q = Quaternion(1,2,3,4).normalized()"` → `(0.401982, 0.803965, 1.205947, 0)`。
- `Quaternion.exp()`：向量部分 `v = (x, y, z)`，`theta = v.length()`，归一化 `v`；若 `theta < CMP_EPSILON` 或归一化失败返回单位四元数；否则按 `(axis, theta)` 轴角构造。
- `Quaternion.slerpni(to, weight)`：`dot` 绝对值 > 0.9999 时返回自身拷贝；否则按 `theta = acos(dot)`、`sinT = 1/sin(theta)` 与 `sin(weight*theta)` / `sin((1-weight)*theta)` 线性混合（所有运算按 float32 逐步舍入）。
- `Quaternion.from_euler(euler)`（静态）：`R = Y(a1)·X(a2)·Z(a3)` 约定，`a1=y/2, a2=x/2, a3=z/2`，按标准半角公式生成四元数；`Quaternion.from_euler(Vector3.ZERO)` 为单位四元数。

## 3. 实现要点

- **运行层**：`GdQuaternion` 新增 `log`、`exp`、`slerpni`；新增导出函数 `gdQuaternionFromEuler(euler)`（经 `containers` 重导出）。
- **编译层**：`memberRef` 扩展数学常量表（`Plane.PLANE_*` 合成 `Plane(...)` 构造、`Quaternion.IDENTITY` 合成 `Quaternion(0,0,0,1)`）；`memberCall` 增加静态 `Quaternion.from_euler` 校验与降级；IR/analyze 补充 `log`/`exp`/`slerpni` 校验；emit 增加 `gdQuaternionFromEuler` 映射与容器 helper 收集。

## 4. 可复现命令与结果

| 命令 | 结果 |
| --- | --- |
| `pnpm golden:generate` | exit 0；89 条 golden |
| `pnpm golden:check` | exit 0；89/89 |
| `pnpm typecheck` | exit 0 |
| `pnpm --dir ../gds2js-stdlib typecheck` | exit 0 |
| `pnpm test` | exit 0；356/356 |
| `pnpm --dir ../gds2js-stdlib test` | exit 0；85/85 |
| `pnpm forms:check` | exit 0；89/89 三形态一致 |
| `pnpm ledger:generate` | 89 行台账，dynamic tier 463，blocker 0 |
| `pnpm ci:fast` | exit 0 |
| `pnpm verify` | 阶段 P25，缺口 0，静默错误 0 |

## 5. 越界拒绝

主仓 `tests/compiler.test.ts` 新增 P25 用例：`Plane.NOPE`、`Quaternion.NOPE` 未知常量；`Quaternion.from_euler()` 缺参/参数非 Vector3；`Quaternion.from_axis_angle` 未知静态方法；`q.log(1)`、`q.exp(1)` 带参；`q.slerpni(q, "x")` 非数值权重与目标类型错误。

标准库 `tests/stdlib.test.ts` 新增 P25 契约：`log`/`exp`（含零向量与单位返回）、`slerpni`（含同向、反向分支）、`gdQuaternionFromEuler` 三组输入。

## 6. 已知差异（台账）

| 项 | 差异 | 处理 |
| --- | --- | --- |
| `Plane.intersect_3` / `intersects_ray` / `intersects_segment` | 返回 `Variant`（`Vector3` 或 `null`），需要可空 Variant 数学值模型；P25 未纳入 | `UnsupportedError`；留后续批次 |
| `Quaternion.get_euler(order = 2)` | 需要 Basis 欧拉角分解与 EulerOrder 枚举；P25 未纳入 | `UnsupportedError`；留后续批次 |
| `Quaternion.spherical_cubic_interpolate*` | 内部依赖 Basis 旋转四元数相位对齐；P25 未纳入 | `UnsupportedError`；留后续批次 |
| `Quaternion.inverse` 等 `MATH_CHECKS` | 未归一化四元数的 Godot 错误日志不打印（沿用 P17 差异） | golden 只用归一化四元数 |

## 7. 结论

P25 完成：`Plane` 常量、`Quaternion` 常量与 `exp`/`log`/`slerpni`/`from_euler` 通过 Godot 4.6.3 golden 逐字节对账，三种交付形态一致，越界调用全部 `UnsupportedError`。`STDLIB-SCOPE.md` 中 Variant 序列化、`rand_from_seed`、`JSON.get_error_*`、`Plane` 交集方法、`Quaternion.get_euler` / 球面样条等仍留后续批次。
