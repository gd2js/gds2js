# P7 验收报告

> Godot 版本字面量只在 `tools/pin.ts` 的 `GODOT_PIN` 中维护，本文不复制。

## 1. 阶段目标

P0–P6 已关闭。P7 是白名单扩展阶段，先纳入**确定性的数值/数学内建函数**，不碰随机、时间和引擎相关能力。

新增 golden：

| 用例 | 覆盖 |
| --- | --- |
| `p7_numeric` | `abs`、`sign`、`floor`、`ceil`、`round`、`clamp`、`min`、`max`、`pow`、`sqrt`、`lerp`、`deg_to_rad`、`rad_to_deg`、`snapped`，含 int/float 返回类型 |
| `p7_numeric_special` | `NaN` / `±Inf` 的打印、`is_nan`、`is_inf` |

## 2. Godot 语义读数

探针在钉死版本 Godot 上运行，关键读数：

```text
abs_i=7 abs_f=7.5
sign_i=-1,0,1 sign_f=-1.0,0.0,1.0
floor=2.0,-3.0 ceil=3.0,-2.0 round=3.0,-3.0
clamp_i=10,0 clamp_f=10.0,0.0
min_i=3 max_i=7 min_f=3.5 max_f=7.5
pow=1024.0 sqrt=3.0 lerp=2.5
deg=3.14159265358979 rad=180.0
snapped=2.5,-2.5
nan=nan inf=inf neg_inf=-inf
is_nan=true,false is_inf=true,true,false
types=2,3,3,3
```

其中 `round(-2.5) = -3.0` 与 JS `Math.round` 不同，必须走 Godot 的“半值远离零”语义。

## 3. 实现要点

- IR 把 16 个函数加入 `GLOBAL_BUILTINS`，并做参数个数、类型和同型约束；float-only 函数接受 int 并显式插入 `float()` 转换。
- emit-ts 映射到 `Math.abs` / `Math.sign` / `Math.floor` / `Math.ceil` / `Math.sqrt` / `Math.pow` / `Math.min` / `Math.max` / `Math.PI` / `Number.isNaN` / `Number.isFinite`。
- 新增标准库 helper `gdFloatRound`，实现 half-away-from-zero；`round` 与 `snapped` 共用。
- `gdFormatFloat` 增加 `nan` / `inf` / `-inf` 分支，与 Godot 打印一致。
- `clamp` / `min` / `max` 要求所有参数同型；混合 int/float 显式拒绝。
- `randomize` / `randi` / `randf` 等非确定性函数继续拒绝，避免跨宿主不可复现。

## 4. 可复现命令与结果

| 命令 | 结果 |
| --- | --- |
| `pnpm golden:generate` | exit 0；37 条 golden |
| `pnpm golden:check` | exit 0；37/37 |
| `pnpm typecheck` | exit 0 |
| `pnpm test` | exit 0；55/55 |
| `pnpm --dir ../gds2js-stdlib test` | exit 0；15/15 |
| `pnpm forms:check` | exit 0；37/37 三形态一致 |
| `pnpm ledger:generate` | 37 行台账，dynamic tier 32，blocker 0 |
| `pnpm ci:fast` | exit 0 |
| `node tools/verify-p7.ts` | 阶段 P7，缺口 0，静默错误 0；当前 P0 探针读数 365/365（P11 String helper 加入后） |

## 5. 越界拒绝

新增 vitest 覆盖：

- `abs` 接受 String
- `clamp` 混合 int/float
- `lerp` 参数个数错误
- `pow` 接受 String
- `sign` 参数个数错误
- `is_nan` 接受 String

所有越界输入均抛 `UnsupportedError`，无静默降级。

## 6. 必要假设

1. 只纳入确定性数值函数；非确定性函数需要独立的可复现策略后再评估。
2. int 继续使用安全整数通道，不开 bigint；`pow` / `sqrt` / `lerp` 等返回 float。
3. `NaN` / `Inf` 只能由浮点运算产生；整数字面量除零继续拒绝。
4. float 打印继续沿用 Godot 14 位小数契约，并补充特殊值分支。

## 7. 结论

P7-A 完成：白名单扩大 16 个确定性数值内建函数，两条 golden 覆盖常规值与特殊值，三形态逐字节一致。白名单与 dynamic slots 台账已同步更新。
