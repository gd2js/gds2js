# P32 Quaternion 球面三次插值报告

## 1. 范围

完成 `docs/STDLIB-SCOPE.md` 中 `Quaternion` 最后两个方法，新增 1 条 golden：

| 批次 | 内容 | golden |
| --- | --- | --- |
| P32a | `Quaternion.spherical_cubic_interpolate(b, pre_a, post_b, weight)`、`Quaternion.spherical_cubic_interpolate_in_time(b, pre_a, post_b, weight, b_t, pre_a_t, post_b_t)` | `p32_quaternion_spline` |

## 2. Godot 语义依据

实现核对 Godot 4.6 `core/math/quaternion.cpp`（两个球面样条方法）与 `core/math/basis.cpp`（`set_quaternion`、`orthonormalize`、`determinant`、`scale`、`get_quaternion`），并与 golden 实测一致：

- 相位对齐：四个四元数先经 `Basis(q).get_rotation_quaternion()` 转为旋转四元数——即 `set_quaternion` 展开 float32 矩阵 → Gram-Schmidt 正交归一化（列向量 `x` 归一、`y` 去投影归一、`z` 去双投影归一）→ 行列式 < 0 时整体取负 → `get_quaternion()`（trace 分支或最大对角分支）。
- 翻转：`flip1 = signbit(from_q.dot(pre_q))`、`flip2 = signbit(from_q.dot(to_q))`、`flip3 = flip2 ? to_q.dot(post_q) <= 0 : signbit(to_q.dot(post_q))`，按需取负对应四元数。
- 两个 Expmap 三次插值：分别在 `from_q` 空间与 `to_q` 空间把四元数变换到切空间（`from_q.inverse() * x`，取 `.log()`），对 x/y/z 分量做 `Math::cubic_interpolate`（或 `_in_time` 的 Barry-Goldman 版本），再 `ln.exp()` 乘回原空间得到 `q1`/`q2`，最后 `q1.slerp(q2, weight)` 混合。
- 所有四元数乘除、`log`/`exp`/`slerp` 与三次插值均按 float32 逐步舍入。

## 3. 实现要点

- **运行层**：新增内部函数 `gdBasisFromQuaternionRows`、`gdBasisColumn`、`gdBasisSignbit`、`gdQuatRotationQuaternion`、`gdQuaternionSphericalCubic`；`GdQuaternion` 新增 `sphericalCubicInterpolate` 与 `sphericalCubicInterpolateInTime`（复用既有 `inverse`/`mul`/`log`/`exp`/`slerp` 与 `gdFloatCubicInterpolate*`）。
- **编译层**：IR `Quaternion` 方法校验新增强制 4 参数（3 个 Quaternion + 数值权重）与 7 参数（3 个 Quaternion + 4 个数值）分支；analyze 白名单与 emit 方法名映射（`sphericalCubicInterpolate` / `sphericalCubicInterpolateInTime`）同步。

## 4. 可复现命令与结果

| 命令 | 结果 |
| --- | --- |
| `pnpm golden:generate` | exit 0；96 条 golden |
| `pnpm golden:check` | exit 0；96/96 |
| `pnpm typecheck` | exit 0 |
| `pnpm --dir ../gds2js-stdlib typecheck` | exit 0 |
| `pnpm test` | exit 0；412/412 |
| `pnpm --dir ../gds2js-stdlib test` | exit 0；94/94 |
| `pnpm forms:check` | exit 0；96/96 三形态一致 |
| `pnpm ledger:generate` | 96 行台账，dynamic tier 522，blocker 0 |
| `pnpm ci:fast` | exit 0 |
| `pnpm verify` | 阶段 P32，缺口 0，静默错误 0 |

## 5. 越界拒绝

主仓 `tests/compiler.test.ts` 新增 P32 用例：`spherical_cubic_interpolate` 参数不足、权重非数值、目标类型非 Quaternion；`spherical_cubic_interpolate_in_time` 参数不足、时间参数非数值。

标准库 `tests/stdlib.test.ts` 新增 P32 契约：多组 `spherical_cubic_interpolate`（含 0/0.25/0.5/1.0 权重、负四元数翻转分支）与 `_in_time`、由 Euler 生成的随机姿态四元数样条结果。

## 6. 已知差异（台账）

| 项 | 差异 | 处理 |
| --- | --- | --- |
| 非归一化四元数输入 | Godot `MATH_CHECKS` 记录错误；本项目按公式计算且不打印日志 | golden 使用归一化四元数；差异登记 |
| `Basis` 类型 | 仅内部用于旋转四元数转换，不向语言暴露 `Basis` | `Vector3.outer` 仍拒绝；留后续批次 |
| `Vector3.outer` / `rand_from_seed` / `JSON.get_error_*` / `to_multibyte_char_buffer` / 数学值与 Packed 的 Variant 文本/二进制形式 / `hash(Variant)` | 未纳入 | 见 `docs/STDLIB-SCOPE.md` 后续候选 |

## 7. 结论

P32 完成：`Quaternion` 的最后两个方法（球面三次插值与时间参数版本）通过 Godot 4.6.3 golden 逐字节对账，三种交付形态一致，越界调用全部 `UnsupportedError`。至此 `Quaternion` 在 4.6 XML 中的全部方法均已纳入。`STDLIB-SCOPE.md` 中 `Vector3.outer`、`rand_from_seed`、`JSON.get_error_*`、`to_multibyte_char_buffer`（平台相关）、数学值/Packed 的 Variant 形式与 `hash(Variant)` 等仍留后续批次。
