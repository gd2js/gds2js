# P39 Color.from_ok_hsl（ok_color 移植）报告

## 1. 范围

补齐 `Color` XML 中最后未纳入的方法，新增 1 条 golden：

| 批次 | 内容 | golden |
| --- | --- | --- |
| P39a | `Color.from_ok_hsl(h, s, l, alpha=1.0)`（Okhsl → sRGB，含 gamut 映射、toe 曲线、alpha 与 clamp） | `p39_color_okhsl` |

## 2. Godot 语义依据

实现核对 Godot 4.6 `core/math/color.cpp`（`set_ok_hsl`）与 `thirdparty/misc/ok_color.h`（`okhsl_to_srgb` 及其依赖），并用探针/golden 实测：

- `set_ok_hsl`：`ok_color::okhsl_to_srgb({h,s,l})` → `Color(rgb.r, rgb.g, rgb.b, alpha).clamp()`（各通道夹到 0–1）。
- Okhsl → sRGB 链路：
  - `l == 1` 返回 `(1,1,1)`，`l == 0` 返回 `(0,0,0)`；
  - `a_ = cos(2πh)`、`b_ = sin(2πh)`，`L = toe_inv(l)`（`k1=0.206, k2=0.03, k3=(1+k1)/(1+k2)`）；
  - `get_Cs(L, a_, b_)`：`find_cusp`（`compute_max_saturation` 的 Halley 迭代 + `oklab_to_linear_srgb` 求 cusp）、`find_gamut_intersection`（下半段线性求交、上半段三角求交 + 一次 Halley 迭代）、`get_ST_mid` 多项式、`C_0/C_mid/C_max` soft-min；
  - `s < 0.8` 与 `s >= 0.8` 两段插值求 chroma C；
  - `oklab_to_linear_srgb(L, C*a_, C*b_)`，再做 sRGB transfer（`0.0031308` 分段、`powf(a, 0.4166666667)`）。
- 所有算术使用 float32 舍入（`Math.fround`），与 Godot `float` 表达式逐步对齐；golden 输出为 Color 打印格式（4 位小数）。

## 3. 实现要点

- **运行层**：`math.ts` 新增内部 `gdOk*` 函数族：`gdOkSrgbTransfer`、`gdOkOklabToLinearSrgb`、`gdOkComputeMaxSaturation`、`gdOkFindCusp`、`gdOkFindGamutIntersection`、`gdOkToeInv`、`gdOkGetStMid`、`gdOkGetCs`、`gdOkHslToSrgb`；`GdColor.fromOkHsl` 对结果与 alpha 做 `clamp(0,1)` 后构造 Color。
- **编译层**：IR `mathStaticResult` / analyze 内建校验新增 `from_ok_hsl`（3–4 个数值参数）；emit 生成 `GdColor.fromOkHsl(...)` 并收集 `GdColor`。

## 4. 可复现命令与结果

| 命令 | 结果 |
| --- | --- |
| `pnpm golden:generate` | exit 0；103 条 golden |
| `pnpm golden:check` | exit 0；103/103 |
| `pnpm typecheck` | exit 0 |
| `pnpm --dir ../gds2js-stdlib typecheck` | exit 0 |
| `pnpm test` | exit 0；510/510 |
| `pnpm --dir ../gds2js-stdlib test` | exit 0；101/101 |
| `pnpm forms:check` | exit 0；103/103 三形态一致 |
| `pnpm ledger:generate` | 103 行台账，dynamic tier 561，blocker 0 |
| `pnpm ci:fast` | exit 0 |
| `pnpm verify` | 阶段 P39，缺口 0，静默错误 0 |

## 5. 越界拒绝

主仓 `tests/compiler.test.ts`：`Color.from_ok_hsl` 缺参、参数过少、参数过多、非数值参数均 `UnsupportedError`。

标准库 `tests/stdlib.test.ts`：P39 契约覆盖 `l=0/1`、灰阶、三主色、中间饱和度与 alpha、负/超 1 色相、`s>1`/`l<0` clamp、`s=0` 灰阶与两段插值边界。

## 6. 已知差异（台账）

| 项 | 差异 | 处理 |
| --- | --- | --- |
| Okhsl 输入极值（NaN/Inf） | 与 Godot 同样走公式后 clamp；golden 不覆盖极端非有限输入 | 差异登记 |
| `Color` 其余方法 | 4.6 XML 的 26 个方法现已全部纳入（原 P13 延后的 sRGB/OkHSL 相关方法在 P37/P39 补齐） | 无 |

## 7. 结论

P39 完成：`Color.from_ok_hsl` 完整移植 `ok_color` 的 Okhsl → sRGB 链路，通过 Godot 4.6.3 golden 逐字节对账，三种交付形态一致；`Color` XML 方法至此全部覆盖。`STDLIB-SCOPE.md` 中 `Vector3.outer`、`rand_from_seed`、`JSON.get_error_*`、`to_multibyte_char_buffer`（平台相关）、数学值/Packed 的 Variant 文本与二进制形式等仍留后续批次。
