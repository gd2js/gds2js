# P13 Packed 数组与数学值类型报告

## 1. 范围

P13 按 `docs/STDLIB-SCOPE.md` 分成 P13a–P13g 七批，**已全部完成**。第 1–6 节记录 P13a 的基础闭环与 packed 数组通用语义，第 7 节续报 P13b–P13g，第 8 节为结论。

P13 共新增 12 条 golden：

```text
p13_packed_string / p13_packed_int32 / p13_packed_float32   （P13a）
p13_packed_byte_basic / p13_packed_byte_codec               （P13b / P13c）
p13_vector2_core / p13_vector2i_core                        （P13d）
p13_vector3_core / p13_vector3i_core                        （P13e）
p13_rect2_core / p13_rect2i_core                            （P13f）
p13_color_core                                              （P13g）
```

P13a 覆盖：

```text
PackedStringArray / PackedInt32Array / PackedFloat32Array 的
append / append_array / bsearch / clear / count / duplicate / erase / fill /
find / get / has / insert / is_empty / push_back / remove_at / resize / reverse /
rfind / set / size / slice / sort / to_byte_array
下标读写（含负索引）、== / != / +、typeof、str / print
```

## 2. Godot 语义依据

签名来自钉死版本 Godot 4.6.3 `--doctool` 导出的 `PackedStringArray.xml`、`PackedInt32Array.xml`、`PackedFloat32Array.xml`、`PackedByteArray.xml`；行为用同一二进制的探针逐项实测，golden 再由同一二进制生成。

关键读数（实测，与部分公开文档不一致的地方以此为准）：

| 项目 | 实测行为 |
| --- | --- |
| 赋值/参数/容器元素 | **按引用**：`var b := a; b.append(3)` 后 `a` 也变成 `[1, 2, 3]`；函数内 `append` 同样影响调用方。与 `Array` 同构，按引用实现 |
| 打印 | `[` + `, ` 连接 + `]`；`String` 元素带引号；`float32` 元素按 float32 精度打印 |
| float32 存储 | 存值经 `Math.fround`；`0.1` 打印为 `0.10000000149012`，`1.0/3.0` 打印为 `0.33333334326744` |
| int32 存储 | 截断小数并回绕：`[1.9, -2.9]` → `[1, -2]`；`2147483648` → `-2147483648` |
| `append` / `push_back` | 返回 `bool`，但 Godot 把 `Error(OK)` 转成 `false`，即成功时也是 `false` |
| `insert` / `resize` | 返回 `int`（`0` 成功，`31` 参数非法）；越界 `insert` 与负数 `resize` 不修改数组 |
| `bsearch` | 返回下标或插入点（正数）；`before=true` 取第一个相等项，`false` 取其后的位置 |
| `find` / `rfind` | `from` 允许负偏移；越界 `from` 返回 `-1`（与 `Array` 的夹取规则不同） |
| 下标 | 支持负索引读写；越界时 Godot 记录 `ERROR` 后返回默认值 |
| `to_byte_array` | `String`：UTF-8 后追加 `0`（`"a"` → `[97, 0]`）；`int32`：LE 4 字节；`float32`：LE IEEE754；NaN 固定 `[0, 0, 192, 127]` |
| `typeof` | `PackedByteArray` 29、`PackedInt32Array` 30、`PackedFloat32Array` 32、`PackedStringArray` 34 |

## 3. 实现要点

- IR 新增 `packed` 类型与 `container.packedKind`；`ResolvedType` 贯通返回值容器，使返回值类型校验能区分 packed 种类。
- 构造：`PackedXArray()`、`PackedXArray(Array[T])`、`PackedXArray(同类型)`；`int32`/`byte` 接受 `int` 与 `float`（截断），`float32` 接受 `int` 与 `float`，`String` 数组只接受 `String`。其它来源一律 `UnsupportedError`。
- 值类型固定在两端：`float32` 用 `Math.fround`，`int32` 用 `Math.trunc(v) | 0`，`byte` 用 `Math.trunc(v) & 0xff`。
- 打印走运行时类 `toPrintString()`；`str()` / `print` 复用同一条路径。
- `float32` 打印依赖 `gdFormatFloat`，本阶段把运行时格式化改成 Godot `String::num_real(double, trailing=true)` 的规则：整数值输出 `<整数>.0`；否则小数位为 `14 - floor(log10(|v|))`（`|v| > 10` 时逐级减少，负值按 `%lf` 取 6 位），再去尾零并保留至少一位小数。
- 越界下标（`get`/`set`/`remove_at`）在运行时抛 `RangeError`，与既有 `GdArray` 决策一致；Godot 只打印 `ERROR` 并返回默认值，这条差异在 `docs/SUPPORTED.md` 的越界行为台账中登记。
- P13a 里程碑读数：57 条 golden / 106 主仓测试 / 42 标准库测试；P13 全部完成时读数见第 4 节。
- scriptc：新增类全部是普通类 + 手写插入排序 + 手写 UTF-8/IEEE754 编码，未引入 `Array.sort`、`TextEncoder`、`DataView` 等外部依赖；`coverage --fail-on=blockers` 仍为 0，三形态逐字节一致。

## 4. 可复现命令与结果

以下为 P13 全部完成（P13a–P13g）时的读数：

| 命令 | 结果 |
| --- | --- |
| `pnpm golden:generate` | exit 0；66 条 golden（含 P0–P12） |
| `pnpm golden:check` | exit 0；66/66 |
| `pnpm typecheck` | exit 0 |
| `pnpm --dir ../gds2js-stdlib typecheck` | exit 0 |
| `pnpm test` | exit 0；174/174 |
| `pnpm --dir ../gds2js-stdlib test` | exit 0；60/60 |
| `pnpm forms:check` | exit 0；66/66 三形态一致 |
| `pnpm ledger:generate` | 66 行台账，dynamic tier 153，blocker 0 |
| `pnpm ci:fast` | exit 0 |
| `pnpm verify` | 阶段 P13，缺口 0，静默错误 0 |

## 5. 越界拒绝

新增 vitest 覆盖（主仓 `tests/compiler.test.ts`），按最终状态列出：

- 未知 packed 方法（如 `pop_back`）、`PackedByteArray.to_byte_array`、非 byte 数组调用 byte 编解码方法
- 元素类型或参数类型不匹配（`append`、`encode_*` 等）
- 构造函数参数个数或来源不匹配（含 `PackedStringArray` 非 `String`、`Rect2(Vector2i, Vector2)`、向量/颜色参数组合错误）
- packed 装入 `Variant` / `Array` / `Dictionary`
- `for` 遍历 packed
- packed 的 `<` 等排序比较、不同种类 packed 的 `==` 或传参
- 数学值类型未知方法/成员/静态方法、跨类型运算、`v + 标量`、标量除以向量
- 数学值类型字段赋错类型、装入容器/Variant、下标访问、`for` 遍历
- Rect2/Rect2i 算术与排序比较、Rect2i `intersects` 传 `include_borders`、成员写入类型不匹配
- Color 排序比较、未列成员（`r8`/`h` 等）、未知静态方法、构造参数不合法
- 类实例字段赋值（仅数学值类型支持成员赋值）
- 十六进制字面量越界或缺少数字（`0x20000000000000`、`0x`）
- 函数实参 packed 类型不匹配

## 6. 已知差异（台账）

| 项 | 差异 | 处理 |
| --- | --- | --- |
| 越界下标 | Godot 记录 `ERROR` 并返回默认值；本项目抛 `RangeError` | 显式失败优先；正确路径不受影响 |
| 非法 `insert` / 负数 `resize` | 保留 Godot 的错误码返回值（`31`），但 Godot 同时向 stderr 打印 `ERROR` | golden 只覆盖合法返回值；stderr 差异不在 golden 内 |
| `|v| ≥ 1e21` 的浮点打印 | `Number.prototype.toFixed` 在 `1e21` 以上返回指数形式，Godot 输出十进制展开 | 登记为已知缺口；该区间不纳入 golden |
| `String` 元素的 `to_byte_array` | 只覆盖 UTF-8 + `0` 终止；孤立代理项未定义 | 不做近似，遇到编码歧义不纳入 |
| `PackedByteArray` 方法面 | P13b 补齐公共方法、P13c 补齐编解码（见第 7 节） | 已由 `p13_packed_byte_basic`、`p13_packed_byte_codec` 覆盖 |
| 数学值类型差异 | 负尺寸 Rect 的 ERROR 日志、Color 未列成员、向量高阶运算等 | 见第 7 节各批次台账与 `docs/SUPPORTED.md` 拒绝台账 |

## 7. P13b–P13g 续报

### P13b：PackedByteArray 公共方法（`p13_packed_byte_basic`）

- `PackedByteArray` 开放与 P13a 三类相同的公共方法面（去掉 `to_byte_array`）：`append` / `append_array` / `bsearch` / `clear` / `count` / `duplicate` / `erase` / `fill` / `find` / `get` / `has` / `insert` / `is_empty` / `push_back` / `remove_at` / `resize` / `reverse` / `rfind` / `set` / `size` / `slice` / `sort`，以及 `+`、`==` / `!=`、下标读写。
- 元素按低 8 位截断（`PackedByteArray([256, -1, 255])` → `[0, 255, 255]`；`-2.9` → `254`）；`sort` 数值升序；负索引与 `find` / `rfind` / `bsearch` 规则与 P13a 一致。

### P13c：PackedByteArray 编解码（`p13_packed_byte_codec`）

- 新增 `hex_encode`（小写无分隔）、`get_string_from_utf8`、`encode_u8`/`u16`/`u32`、`encode_s8`/`s16`/`s32`（写值与字节 offset 均 int，按低 N 位小端写入）、`decode_u8`/`u16`/`u32`、`decode_s8`/`s16`/`s32`（小端，`u32` 以 0–4294967295 返回）、`to_int32_array`、`to_float32_array`。
- 实测：小端；写入值按位宽取模（`encode_u16(0, -1)` → `[255, 255]`，`encode_u32(0, 4294967296)` → 全 0）；`decode_u32(0, -3)` → `4294967293`；`to_int32_array` / `to_float32_array` 要求长度为 4 的倍数。
- 错误路径：Godot 对越界 offset、非 4 倍数转换记录 `ERROR` 并返回 `0` / 空数组；本项目在运行时抛 `RangeError`（显式失败），合法路径 golden 逐字节一致。
- 运行时手写 UTF-8 解码与 IEEE754 位解码，未使用 `TextDecoder` / `DataView`，scriptc coverage 仍无 blocker。

### P13d：Vector2 / Vector2i 核心（`p13_vector2_core`、`p13_vector2i_core`）

实测与文档差异及关键语义：

| 项目 | 实测行为 |
| --- | --- |
| `Vector2` 存储与算术 | 32 位浮点：每步运算后 `Math.fround`；`length_squared` 先逐分量 fround 乘积再 fround 求和（`(0.1, 0.2)` → `0.05000000447035`），`length` 再 fround 开方（`0.22360680997372`） |
| `Vector2` 打印 | 按 Godot `num_real(float, trailing=true)`：整数打印 `<int>.0`；其余小数位 = `6 - floor(log10f(|v|))`（`log10f` 取 float32 舍入：`999999.875` → `1000000`），去尾零保留一位小数 |
| `Vector2i` 存储与运算 | int32 回绕（乘法用 16 位分拆精确回绕：`2147483647 * 2` → `-2`）；除法向零截断；`length_squared` / `distance_squared_to` 返回不截断整数，超安全整数范围抛 `RangeError` |
| `Vector2i` 转换 | `Vector2i(1.9, -2.9)` → `(1, -2)`（向零截断）；`Vector2i(Vector2(1.9, -1.9))` 同规则；`Vector2i` 与 float 标量运算返回 `Vector2` |
| 值语义 | 数学值类型是值类型：赋值、函数传参、返回、字段初始化均整数拷贝（与 packed 数组的按引用不同，已由 golden 验证：`var b := a; b.x = 5.0` 不改 `a`） |
| 运算 | `+` / `-` / `*` / `/`（同型、int / float 标量；标量左乘合法）、一元 `-`；比较 `==` / `!=` 与字典序 `<` / `<=` / `>` / `>=`（先 x 后 y） |
| `clamp` | 逐分量 Godot `CLAMP`（`v < min ? min : (v > max ? max : v)`，min/max 反序时结果按实测） |
| `snapped` / `snappedi` | `floor(v / step + 0.5) * step`（半值向 +∞ 取整）；step 为 0 时保留原值 |
| `typeof` | `Vector2` = 5，`Vector2i` = 6 |
| 越界行为 | `Vector2` 浮点除法除零得 `inf`/`nan`（与 Godot 一致）；`Vector2i` 整数除法除零在运行时抛 `RangeError`（Godot 变量除零为运行时错误） |

### P13e：Vector3 / Vector3i 核心（`p13_vector3_core`、`p13_vector3i_core`）

- 与 P13d 同型的方法与运算符集合（三个分量、`Vector3(x, y, z)` / `Vector3(Vector3i)` / `Vector3(Vector3)` 构造、`x`/`y`/`z` 字段读写、`typeof` 9/10）。
- 额外实测：`Vector3` `max_axis_index` 为 `x < y ? (y < z ? 2 : 1) : (x < z ? 2 : 0)`，`min_axis_index` 为 `x < y ? (x < z ? 0 : 2) : (y < z ? 1 : 2)`（全等时 max=0、min=2）；比较为字典序 x→y→z；`float32` 长度按 `((xx+yy)+zz)` 逐步 fround。
- `Vector3i` 与 float 标量乘除返回 `Vector3`；平方长度超安全整数范围抛 `RangeError`。

### P13f：Rect2 / Rect2i 核心（`p13_rect2_core`、`p13_rect2i_core`）

- 构造：无参、`(x, y, w, h)`（数值，int/float 均可；Rect2i 截断）、`(position, size)`、`Rect2(Rect2i)` / `Rect2i(Rect2)` / 同型拷贝。打印 `[P: (x, y), S: (w, h)]`，`typeof` 7/8。
- 成员：`position` / `size` / `end`（可读写；`end = v` 等价于 `size = v - position`），以及链式分量写入 `r.position.x = ...`、`r.size.y = ...`、`r.end.x = ...`（编译为运行时 setter，读 `r.position` 返回副本）。
- 方法：`abs`、`encloses`、`expand`、`get_area`、`get_center`、`grow`、`grow_individual`、`grow_side`（0=left, 1=top, 2=right, 3=bottom，其它不变）、`has_area`、`has_point`（右下边界排除）、`intersection`（不相交或仅边界接触返回零矩形）、`intersects`（Rect2 支持可选 `include_borders`，Rect2i 仅单参数）、`merge`。
- 运算符：仅 `==` / `!=`（算术与排序比较 `UnsupportedError`，一元 `-` 同样拒绝）。
- 实测细节：`get_center` Rect2i 用整数截断除法（`(3,5)/2=(1,2)`）；`get_area` Rect2 为 float32 乘积、Rect2i 为 int32 回绕（`100000×100000` → `1410065408`）；Rect2i 反向转换自 Rect2 向零截断（`1.9 → 1`，`-2.9 → -2`）。
- 台账：负尺寸矩形调用 `encloses` / `intersects` / `has_point` 时 Godot 记录 `ERROR` 日志但仍返回公式结果；本项目按公式计算、不打印该日志，golden 只覆盖非负尺寸。

### P13g：Color 核心（`p13_color_core`）

- 构造：`Color()`（默认 `(0,0,0,1)`）、`Color(r, g, b[, a])`、`Color(code: String[, alpha])`（hex 3/4/6/8 位或命名色）、`Color(Color[, alpha])`；字段 `r`/`g`/`b`/`a` 可读写；`typeof` = 20。
- 静态工厂：`Color.from_rgba8(r8, g8, b8[, a8])`（除以 255，不夹取）、`Color.from_string(str, default)`（合法 hex 直接解析，否则按 Godot 规则去空格/`-`/`_`/`'`/`.` 后大写查 146 个命名色表，未命中返回 default）、`Color.hex(int)`（32 位 `0xRRGGBBAA`）、`Color.hex64(int)`（16 位 × 4 的 `RRGGBBAA`）、`Color.html(str)`（3/4/6/8 位 hex，非法返回默认色，不打印 Godot 的 ERROR 日志）。
- 实例方法：`blend`（`sa = 1 - over.a`，`a = this.a*sa + over.a`，为零返回全 0，否则 RGB 预乘混合再除以 `a`）、`clamp`（0/1/2 参数，默认 min `(0,0,0,0)` max `(1,1,1,1)`）、`darkened`、`lightened`、`inverted`（保留 alpha）、`lerp`（不夹取 weight，线性外推）、`srgb_to_linear` / `linear_to_srgb`（含 0.04045 / 0.0031308 阈值分支与 float32 舍入）、`get_luminance`（`0.2126r + 0.7152g + 0.0722b` 的 float32 累加）、`to_html`（`round(v*255)` 夹取 0–255 转小写 hex，可选 alpha）。
- 运算：`+` / `-` / `*` / `/`（Color 与 Color 逐分量、Color 与 int/float 标量）、一元 `-`（1 减全部四分量）、`==` / `!=`；排序比较按 GDScript 实测拒绝（`UnsupportedError`）。
- 打印：Godot `String::num(v, 4)` 规则（4 位小数后去尾零并至少保留一位小数），如 `(0.5020→0.502)`、`(1.0)`。
- 新增语言支持：**十六进制整数字面量 `0x…`**（lexer 读取 `0x`/`0X` + 十六进制数字；越界仍按安全整数拒绝，缺数字报 `UnsupportedError`）。`r8`/`g8`/`b8`/`a8`/`h`/`s`/`v`/`ok_hsl_*` 成员未纳入，访问报 `UnsupportedError`。
- 测试读数：主仓 174/174，标准库 60/60；golden 66/66。

## 8. 结论

**P13 完成**（P13a–P13g）：三类 packed 数组、`PackedByteArray` 方法面与编解码、`Vector2` / `Vector2i` / `Vector3` / `Vector3i` / `Rect2` / `Rect2i` 核心与 `Color` 核心均在 Godot 4.6.3 golden 下逐字节一致，Node / web / native 三形态一致，白名单外输入全部 `UnsupportedError`。

未纳入（明确拒绝）：packed 数组装入容器或 `Variant`、`for` 遍历；向量 `cross`/`dot`/`normalized`/`rotated` 等；`Rect2` 负尺寸的 Godot ERROR 日志；`Color` 的 HSV/OKHSL 成员与 `r8` 等字节字段；`Color` 排序比较。后续进入 P14 宿主 API 扩展。
