# P27 Plane 交集与 Vector3 八面体编码报告

## 1. 范围

继续推进 `docs/STDLIB-SCOPE.md` 中 `Plane` 返回 Variant 的交集方法与 `Vector3` 八面体编码，新增 1 条 golden：

| 批次 | 内容 | golden |
| --- | --- | --- |
| P27a | `Plane.intersect_3(b, c)`、`Plane.intersects_ray(from, dir)`、`Plane.intersects_segment(begin, end)`（返回 `Vector3` 或 `null` 的 Variant）；`Variant` 数学值（`Vector3`）打印与 `typeof`；`Vector3.octahedron_encode()` 与静态 `Vector3.octahedron_decode(Vector2)` | `p27_plane_intersect` |

## 2. Godot 语义依据

实现核对 Godot 4.6 `core/math/plane.cpp`、`vector3.cpp` 与 `math_funcs.h`，并与 golden 实测一致：

- `intersect_3`：`denom = cross(n0, n1) · n2`；`|denom| < CMP_EPSILON` 返回 `null`；否则 `(cross(n1,n2)*d0 + cross(n2,n0)*d1 + cross(n0,n1)*d2) / denom`（float32 逐步舍入）。
- `intersects_ray`：`den = normal · dir`，零近似返回 `null`；`dist = (normal · from − d) / den`，`dist > CMP_EPSILON` 返回 `null`；否则返回 `from + dir * (−dist)`。
- `intersects_segment`：`segment = begin − end`；`den = normal · segment`；`dist = (normal · begin − d) / den`，落在 `[-CMP_EPSILON, 1 + CMP_EPSILON]` 外返回 `null`；否则返回 `begin + segment * (−dist)`。
- `Variant`：结果成功时 `typeof` 为 9（`TYPE_VECTOR3`）、打印按 `Vector3`；失败时 `null`，`typeof` 为 0、打印 `<null>`。
- `Vector3.octahedron_encode()`：先除以 `|x|+|y|+|z|`（float32），按 `z` 正负折叠到八面体平面后映射到 `[0,1]`，返回 `Vector2`。
- `Vector3.octahedron_decode(Vector2)`：`f = oct * 2 − 1`，`n = (f.x, f.y, 1−|f.x|−|f.y|)`，`t = clamp(−n.z, 0, 1)`，按分量符号调整后归一化。

## 3. 实现要点

- **运行层**：`containers` 的 `Variant` 联合新增 `{ kind: "vector3"; value: GdVector3 }`，`variantToPrint` / `variantTypeCode`（9）同步；`GdPlane` 新增 `intersect3` / `intersectsRay` / `intersectsSegment`（返回结构化的 `vector3`/`null` 结果）；`GdVector3` 新增 `octahedronEncode`，导出 `gdVector3OctahedronDecode`。
- **编译层**：IR `Plane` 分支校验三个交集方法并返回 `variant` 类型；`Vector3.octahedron_decode` 静态方法分支校验 `Vector2`；`octahedron_encode` 仅 Vector3；analyze 白名单/builtin 校验与 emit 方法名、helper 收集同步；Variant 结果的 `print` / `typeof` 通过既有 `variantToPrint` / `variantTypeCode` 路径工作。

## 4. 可复现命令与结果

| 命令 | 结果 |
| --- | --- |
| `pnpm golden:generate` | exit 0；91 条 golden |
| `pnpm golden:check` | exit 0；91/91 |
| `pnpm typecheck` | exit 0 |
| `pnpm --dir ../gds2js-stdlib typecheck` | exit 0 |
| `pnpm test` | exit 0；382/382 |
| `pnpm --dir ../gds2js-stdlib test` | exit 0；87/87 |
| `pnpm forms:check` | exit 0；91/91 三形态一致 |
| `pnpm ledger:generate` | 91 行台账，dynamic tier 475，blocker 0 |
| `pnpm ci:fast` | exit 0 |
| `pnpm verify` | 阶段 P27，缺口 0，静默错误 0 |

## 5. 越界拒绝

主仓 `tests/compiler.test.ts` 新增 P27 用例：`Plane.intersect_3` 缺参/错误类型、`intersects_ray` 非 Vector3、`intersects_segment` 缺参；`Vector3.octahedron_encode` 带参、`Vector2.octahedron_encode`、`Vector4.octahedron_decode`、`Vector3.octahedron_decode` 缺参/参数类型错误；旧 Plane 未知方法改测 `is_same`。

标准库 `tests/stdlib.test.ts` 新增 P27 契约：三个交集方法的成功/平行/离线结果与 Variant 打印/typeof、八面体编码与解码的 golden 输出。

## 6. 已知差异（台账）

| 项 | 差异 | 处理 |
| --- | --- | --- |
| Variant 数学值的其他操作 | P27 只为 Variant 数学值支持打印与 `typeof`（Vector3）；变体算术、反射、数组/字典装箱仍未纳入 | 不声称完整 Variant 功能；golden 只覆盖打印/typeof |
| Variant 中的 `Vector3` 写入 JSON | `JSON.stringify` 对 vector3 Variant 抛 `RangeError` | 未纳入 JSON 序列化模型；差异登记 |
| `Vector3.outer`（返回 Basis） | Basis 类型未纳入 | `UnsupportedError`；留后续批次 |
| `Quaternion.get_euler` / 球面样条、Variant 序列化、`rand_from_seed`、`JSON.get_error_*` | 未纳入 | 留后续批次 |

## 7. 结论

P27 完成：`Plane` 三个返回 Variant 的交集方法、Variant Vector3 的打印/`typeof` 与 `Vector3` 八面体编码/解码通过 Godot 4.6.3 golden 逐字节对账，三种交付形态一致，越界调用全部 `UnsupportedError`。`STDLIB-SCOPE.md` 中 Variant 序列化、`rand_from_seed`、`JSON.get_error_*`、`Quaternion.get_euler` 等仍留后续批次。
