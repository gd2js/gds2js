# P10 验收报告

> Godot 版本字面量只在 `tools/pin.ts` 的 `GODOT_PIN` 中维护，本文不复制。

## 1. 范围

按 `docs/STDLIB-SCOPE.md` 的 Tier 0 路线，纳入 Godot 标量数学、常量与确定性随机补充。

新增 7 条 golden：

```text
p10_constants
p10_scalar_variants
p10_modular
p10_trig
p10_exp_interp
p10_approx
p10_random_extra
```

## 2. Godot 语义依据

- `tools/pin.ts` 钉死的 Godot 4.6.3。
- Godot 4.6.3 `--doctool` 导出的 `@GlobalScope.xml` 用于核对函数存在性与签名。
- `core/math/math_funcs.h` / `math_funcs.cpp`：近似判断、step_decimals、ease、snapped、Bezier 与 Catmull-Rom 插值算法。
- `core/math/random_pcg.h`：`randfn` 的 Box-Muller 算法与 `randd()` 消耗序列。
- `core/math/math_defs.h`：`CMP_EPSILON = 0.00001`。

关键读数：

```text
pi=3.14159265358979
tau=6.28318530717959
snapped=2.25,5
mod=2,0.5
wrap=4,3.5,4
po2=32,3
basic=0.4794255386042,0.54030230586814,0.30933624960962
equal=true,false
zero=true,true,false
randfn=-0.72601215653536
next=3391941925
```

## 3. 实现要点

- IR 新增 `GLOBAL_CONSTANTS`：`PI` / `TAU` / `INF` / `NAN` 作为零参内置调用降低，保留严格类型。
- 新增内置函数白名单、参数数量与参数类型校验；整数/浮点变体不混用。
- `snappedi` 按 Godot 签名为「float 值 + int 步」；调用时先把整数值提升到 float。
- `wrap` 当前只开放 Godot Variant 重载中的三参数整数路径；浮点与整数路径分别用 `wrapf` / `wrapi`。
- `randfn` 复用 P8 PCG32 状态，按 Godot `RandomPCG::randfn` 消耗两次 `randd()`。
- 公共运行时新增 Godot 兼容 helper：posmod、wrap、step_decimals、snapped、approx、插值与 randfn。
- `log2` 在 Godot 4.6.3 GDScript 中不可用，明确拒绝；`rand_from_seed` 返回 `PackedInt64Array`，留给 Packed 数组阶段（后续 P13 未纳入 `PackedInt64Array`，`rand_from_seed` 至今仍拒绝）。

## 4. 可复现命令与结果

| 命令 | 结果 |
| --- | --- |
| `pnpm golden:generate` | exit 0；45 条 golden |
| `pnpm golden:check` | exit 0；45/45 |
| `pnpm typecheck` | exit 0 |
| `pnpm --dir ../gds2js-stdlib typecheck` | exit 0 |
| `pnpm test` | exit 0；68/68 |
| `pnpm --dir ../gds2js-stdlib test` | exit 0；20/20 |
| `pnpm forms:check` | exit 0；45/45 三形态一致 |
| `pnpm ledger:generate` | 45 行台账，dynamic tier 40，blocker 0 |
| `pnpm verify` | 阶段 P10，缺口 0，静默错误 0；scriptc P0 探针 365/365 fully static（P11 helper 加入后） |

## 5. 越界拒绝

新增 vitest 覆盖：

- `absf` 接受 String
- `posmod` 接受 float
- `snappedi` 的 step 接受 float
- `randfn` 接受 String
- `PI` 带参数调用

所有越界输入均抛 `UnsupportedError`。`gdPosmod` / `gdFposmod` 对零除数抛 `RangeError`。

## 6. 必要假设

1. 仅支持 Godot 4.6.3 的标量语义；换 Godot pin 需要重新 golden。
2. Godot 的 float 在输出层按项目既有 `gdFormatFloat` 格式化；没有引入新的精度显示规则。
3. 标准库不引入 `bigint`，整数仍受安全整数范围约束。
4. 三角/插值函数依赖 JS `Math`，逐字节一致性由 golden 验证；未来若目标平台 libm 差异导致漂移，应实现兼容算法或拒绝该平台。

## 7. 结论

P10 完成：Tier 0 标量数学与常量在 Godot 4.6.3 golden 下逐字节一致，并且 Node / web / native 三形态一致。白名单、越界台账和 dynamic slots 台账均已同步。
