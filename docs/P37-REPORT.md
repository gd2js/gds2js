# P37 Color 剩余方法（HSV/rgbe/32-64 位打包）报告

## 1. 范围

继续推进 `docs/STDLIB-SCOPE.md` 中 `Color` 剩余纯方法，新增 1 条 golden：

| 批次 | 内容 | golden |
| --- | --- | --- |
| P37a | 静态 `Color.html_is_valid(String)`、`Color.from_hsv(h, s, v, alpha=1.0)`、`Color.from_rgbe9995(rgbe)`；实例 `to_rgba32`、`to_argb32`、`to_abgr32`、`to_rgba64`、`to_argb64`、`to_abgr64`、`is_equal_approx` | `p37_color` |

## 2. Godot 语义依据

实现核对 Godot 4.6 `core/math/color.cpp` 与探针/golden 实测：

- `Color.html_is_valid`：与 `Color::html_is_valid` 一致——可选 `#` 前缀，后接 3/4/6/8 位十六进制数字（大小写均可）。
- `Color.from_hsv`（`set_hsv`）：`s == 0` 时灰阶 `(v,v,v)`；`h *= 6`、`fmod(h,6)` 取 `floor` 为扇区、小数部分 `f`；按 `p = v*(1-s)`、`q = v*(1-s*f)`、`t = v*(1-s*(1-f))` 生成 0–5 扇区（负角度落入默认分支，与源码 switch default 一致）；全部 float32 运算。
- `Color.from_rgbe9995`：从 `rgbe` 整数取 9 位 r/g/b 与 5 位指数 `e`，`m = 2^(e-15-9)`，返回 `(r*m, g*m, b*m, 1)`；参数按 uint32 处理（负数先归一到 32 位）。
- `to_rgba32` / `to_argb32` / `to_abgr32`：通道 `round(c*255)`（float32，取整半离零）后按 R/G/B/A、A/R/G/B、A/B/G/R 顺序拼成 32 位无符号整数（按 uint8 截断，不 clamp，与源码一致）。
- `to_rgba64` / `to_argb64` / `to_abgr64`：通道 `round(c*65535)` 后按对应顺序拼成 64 位值；Godot 绑定返回 int64（uint64 按二补码转换），例如 `Color(1,0.5,0.2,1).to_rgba64()` = `-140736629309441`。
- `is_equal_approx`：四个分量逐个 `Math::is_equal_approx`（`CMP_EPSILON` 相对容差，等于直接相等）。

## 3. 实现要点

- **运行层**：`GdColor` 新增 `htmlIsValid`、`fromHsv`、`fromRgbe9995` 静态方法；`isEqualApprox`、`toRgba32`/`toArgb32`/`toAbgr32`、`toRgba64`/`toArgb64`/`toAbgr64` 实例方法；新增内部 `gdColorChannelByte`、`gdColorChannelWord`、`gdColorSafeInt64`（BigInt 拼装 64 位、二补码转 signed、超出安全整数范围抛 `RangeError`）。
- **编译层**：IR `mathStaticResult` 增加 3 个 Color 静态方法校验；Color 实例分支增加 `is_equal_approx` 与 6 个打包方法；analyze 白名单与内建校验、emit 内建调用/方法映射/`GdColor` 收集同步。

## 4. 可复现命令与结果

| 命令 | 结果 |
| --- | --- |
| `pnpm golden:generate` | exit 0；101 条 golden |
| `pnpm golden:check` | exit 0；101/101 |
| `pnpm typecheck` | exit 0 |
| `pnpm --dir ../gds2js-stdlib typecheck` | exit 0 |
| `pnpm test` | exit 0；503/503 |
| `pnpm --dir ../gds2js-stdlib test` | exit 0；99/99 |
| `pnpm forms:check` | exit 0；101/101 三形态一致 |
| `pnpm ledger:generate` | 101 行台账，dynamic tier 542，blocker 0 |
| `pnpm ci:fast` | exit 0 |
| `pnpm verify` | 阶段 P37，缺口 0，静默错误 0 |

## 5. 越界拒绝

主仓 `tests/compiler.test.ts` 新增 P37 用例：`Color.html_is_valid` 缺参/非 String；`Color.from_hsv` 参数过少/过多/非数值；`Color.from_rgbe9995` 缺参/非 int；6 个打包方法带参；`is_equal_approx` 缺参/非 Color。

标准库 `tests/stdlib.test.ts` 新增 P37 契约：`to_*32` 三序输出、`to_*64`（含小分量安全值、全零、负二补码值）、越界 64 位抛 `RangeError`、`from_hsv` 8 组（含负角度/alpha）、`from_rgbe9995` 6 组、`is_equal_approx` 与 `html_is_valid`。

## 6. 已知差异（台账）

| 项 | 差异 | 处理 |
| --- | --- | --- |
| `to_*64` 超出安全整数范围 | Godot 返回 64 位二补码整数；本项目在结果超出 ±(2^53−1) 时抛 `RangeError` | 与既有 int64 安全策略一致；标准库契约覆盖 |
| `Color.from_ok_hsl` | 依赖第三方 `ok_color` 全链路（Oklab/Oklch/gamut 求交）；P37 未纳入 | `UnsupportedError`；留后续批次 |
| `Color/html` 命名颜色表 | 已有 `Color.from_string` 命名颜色支持，本批未新增 | 既有差异不变 |

## 7. 结论

P37 完成：Color 的 HSV、rgbe9995、HTML 校验、32/64 位打包与近似相等通过 Godot 4.6.3 golden 逐字节对账，三种交付形态一致，越界参数 `UnsupportedError`。`Color` XML 方法仅剩 `from_ok_hsl` 未纳入；`STDLIB-SCOPE.md` 中 `Vector3.outer`、`rand_from_seed`、`JSON.get_error_*`、`to_multibyte_char_buffer`（平台相关）、数学值/Packed 的 Variant 形式、`hash(Variant)` 等仍留后续批次。
