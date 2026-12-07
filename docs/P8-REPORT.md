# P8 验收报告

> Godot 版本字面量只在 `tools/pin.ts` 的 `GODOT_PIN` 中维护，本文不复制。

## 1. 范围

经拍板，P8 **只扩大随机 API 白名单**；Node / mesh / shader 等引擎 API 继续排除，项目边界不变。

新增 golden：`p8_random`。覆盖 `seed`、`randomize`、`randi`、`randf`、`randi_range`、`randf_range`，包括 seed `1`、`42`、`0`、`-1` 和 `9007199254740991`。

## 2. Godot 语义依据

从钉死版本的 Godot 源码核对：

- `thirdparty/misc/pcg.cpp`：PCG32 状态转移、输出函数和 `pcg32_srandom_r` 两次预热。
- `core/math/random_pcg.h`：默认 inc 为 `PCG_DEFAULT_INC_64`，`random()` 使用成员 `randd()`。
- `core/math/math_funcs.h`：`randf()` 是 `(float)rand() / UINT32_MAX`，不是成员 `randf()`。
- `core/variant/variant_utility.cpp`：`randf_range()` 走 `Math::random(double,double)`，进而使用成员 `randd()`。

关键读数：

```text
seed1_i=1811587497,683407368,2033395789
seed1_f=0.55318969488144,0.66899681091309
seed1_ri=4,4
seed1_rf=0.1398450724678,-0.90509278936746
seed42_i=492690617,1919685028
seed0_i=881477183,1327520283
seedneg_i=3188254867,2145477612
seedmax_i=3871828285,1630924650
types=2,3,2,3
```

## 3. 实现要点

- 标准库新增 Godot 兼容 PCG32：BigInt 保存 64 位 state/inc，`seed()` 复刻两次预热与 64 位加法。
- `randi()` 输出 32 位无符号整数；`randi_range()` 使用 PCG bounded rand，避免取模偏差。
- `randf()` 按 Godot `Math::randf()` 契约：`rand() / UINT32_MAX` 并转 float32。
- `randf_range()` 按 Godot `Math::random(double,double)` 契约：使用成员 `randd()` 的 CLZ 算法。
- `randomize()` 使用宿主进程的随机源重置状态；golden 只在其后检查返回类型，不依赖其随机值。
- 引擎 API 仍按 `UnsupportedError` 拒绝，未引入节点、场景或渲染状态。

## 4. 可复现命令与结果

| 命令 | 结果 |
| --- | --- |
| `pnpm golden:generate` | exit 0；38 条 golden |
| `pnpm golden:check` | exit 0；38/38 |
| `pnpm typecheck` | exit 0 |
| `pnpm --dir ../gds2js-stdlib typecheck` | exit 0 |
| `pnpm test` | exit 0；61/61 |
| `pnpm --dir ../gds2js-stdlib test` | exit 0；16/16 |
| `pnpm forms:check` | exit 0；38/38 三形态一致 |
| `pnpm ledger:generate` | 38 行台账，dynamic tier 33，blocker 0 |
| `pnpm ci:fast` | exit 0；scriptc P0 探针 365/365 fully static（P11 String helper 加入后） |
| `pnpm verify:p8` | 阶段 P8，缺口 0，静默错误 0 |

## 5. 越界拒绝

新增 vitest 覆盖：

- `seed` 接受 float
- `randi` 带参数
- `randi_range` 接受 float
- `randf_range` 接受 String
- `randomize` 带参数

所有越界输入均抛 `UnsupportedError`。

## 6. 必要假设

1. 仅支持 Godot 4.6.3 的 PCG32 序列；换 Godot pin 需要重新核对。
2. `seed` 参数是安全整数；Godot 内部 uint64 转换由 BigInt 兼容。
3. `randomize()` 的结果不做 golden 比对，因为宿主随机源不可复现；调用本身与返回类型可验证。
4. 引擎 API 不在本阶段范围，保持原项目边界。

## 7. 结论

P8 完成：随机 API 在固定 seed 下与 Godot 逐字节一致，并且 Node / web / native 三形态一致。白名单、越界台账和 dynamic slots 台账均已同步。
