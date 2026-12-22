# P31 Quaternion.get_euler 与 EulerOrder 常量报告

## 1. 范围

推进 `docs/STDLIB-SCOPE.md` 中 `Quaternion` 剩余方法（欧拉角分解），新增 1 条 golden：

| 批次 | 内容 | golden |
| --- | --- | --- |
| P31a | `Quaternion.get_euler(order = 2)`（全部 6 种欧拉序）；全局常量 `EULER_ORDER_XYZ` / `XZY` / `YXZ` / `YZX` / `ZXY` / `ZYX`（0–5） | `p31_quaternion_euler` |

## 2. Godot 语义依据

实现核对 Godot 4.6 `core/math/quaternion.h` / `basis.cpp`（`Basis::set_quaternion`、`Basis::get_euler` 六个分支）与探针/golden 实测：

- `Basis` 由四元数构造（`set_quaternion`）：`d = length_squared`、`s = 2/d`，按 float32 逐步计算 `xs/ys/zs`、`wx/wy/wz`、`xx/xy/xz/yy/yz/zz`，填入旋转矩阵：
  `(1-(yy+zz), xy-wz, xz+wy; xy+wz, 1-(xx+zz), yz-wx; xz-wy, yz+wx, 1-(xx+yy))`。
- `get_euler(order)` 按欧拉序分支（YXZ 为默认，order=2）：每支先用 `limit = 1 - 0.00000025` 判断奇异区间，非奇异区间取 `atan2`/`asin`，奇异区间返回常量角；XYZ 与 YXZ 分支包含纯 Y / 纯 X 旋转的矩阵精确匹配捷径。
- 角度转换使用 float32 `Math::atan2` / `Math::asin`，返回 `Vector3`（float32）。
- 常量枚举值与 `@GlobalScope`：`EULER_ORDER_XYZ=0`、`XZY=1`、`YXZ=2`、`YZX=3`、`ZXY=4`、`ZYX=5`。

## 3. 实现要点

- **运行层**：新增内部函数 `gdQuatGetEuler(q, order)`（含 `Basis::set_quaternion` 矩阵展开与六个 order 分支，所有乘加/三角按 float32 舍入）；`GdQuaternion` 新增 `getEuler(order = 2)`。
- **编译层**：IR 新增 `GLOBAL_INT_CONSTANTS` 表（`EULER_ORDER_*` 作为 int 字面量）；`Quaternion` 方法校验新增 `get_euler`（0–1 个 int 参数，返回 `Vector3`）；analyze 白名单与 emit 方法名映射（`getEuler`）同步。

## 4. 可复现命令与结果

| 命令 | 结果 |
| --- | --- |
| `pnpm golden:generate` | exit 0；95 条 golden |
| `pnpm golden:check` | exit 0；95/95 |
| `pnpm typecheck` | exit 0 |
| `pnpm --dir ../gds2js-stdlib typecheck` | exit 0 |
| `pnpm test` | exit 0；406/406 |
| `pnpm --dir ../gds2js-stdlib test` | exit 0；93/93 |
| `pnpm forms:check` | exit 0；95/95 三形态一致 |
| `pnpm ledger:generate` | 95 行台账，dynamic tier 518，blocker 0 |
| `pnpm ci:fast` | exit 0 |
| `pnpm verify` | 阶段 P31，缺口 0，静默错误 0 |

## 5. 越界拒绝

主仓 `tests/compiler.test.ts` 新增 P31 用例：`get_euler("x")` 非 int、`get_euler(1.5)` float、`get_euler(1, 2)` 参数过多、未知常量 `EULER_ORDER_NOPE`。

标准库 `tests/stdlib.test.ts` 新增 P31 契约：`Quaternion.from_euler(0.3, 0.5, 0.7)` 默认与 6 种 order、单位四元数、纯 X/Y/Z 轴旋转、一般轴角旋转与接近 ±π/2 的奇异区间输出。

## 6. 已知差异（台账）

| 项 | 差异 | 处理 |
| --- | --- | --- |
| 非归一化四元数 `get_euler` | Godot `MATH_CHECKS` 记录错误并返回 `(0,0,0)`；本项目按 `set_quaternion` 公式计算且不打印日志 | golden 使用归一化四元数；差异登记 |
| 非法 `order` 值（非 0–5） | 本项目运行时返回 `(0,0,0)` 且不打印日志；编译期类型仍须为 int | 差异登记 |
| `Quaternion.spherical_cubic_interpolate*` | 依赖 Basis `orthonormalized` / `get_quaternion` 路径，P31 未纳入 | `UnsupportedError`；留后续批次 |
| `Vector3.outer`（返回 Basis） | 本项目无 Basis 类型 | `UnsupportedError`；留后续批次 |

## 7. 结论

P31 完成：`Quaternion.get_euler` 全部 6 种欧拉序与 `EULER_ORDER_*` 常量通过 Godot 4.6.3 golden 逐字节对账，三种交付形态一致，越界参数 `UnsupportedError`。`STDLIB-SCOPE.md` 中 `rand_from_seed`、`JSON.get_error_*`、`Vector3.outer`、`Quaternion` 球面样条、`to_multibyte_char_buffer`（平台相关）、数学值/Packed 的 Variant 形式等仍留后续批次。
