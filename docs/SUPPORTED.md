# 支持面白名单

本表是 gd2js 当前支持面的单一来源。**下方“白名单”表中的每一项都有 golden 逐字节证据**；宿主能力位属于宿主实现契约，越界行为属于拒绝台账，二者单列，不计入白名单。后续候选与准入规则见 `docs/STDLIB-SCOPE.md`。

## 语言核心

| 特性 | 状态 | golden 证据 |
| --- | --- | --- |
| 字面量：int / float / String / bool / null | 支持 | `p1_literals` |
| 算术、比较、短路与三元 | 支持 | `p1_operators`、`p1_short_circuit` |
| `if` / `elif` / `else`、`while`、`for`、`break`、`continue`、`pass` | 支持 | `p1_control` |
| 函数、参数、默认值、返回 | 支持 | `p1_functions` |
| `var` / `const`、类型推断、赋值 | 支持 | `p1_vars_const` |
| `assert` | 支持 | `p1_assert` |
| 安全整数边界 | 支持 | `p2_int_safe` |
| `Array[T]` / `Dictionary[K,V]` / `Variant` | 支持 | `p2_array`、`p2_dict`、`p2_typed_array`、`p2_variant` |
| `PackedStringArray` / `PackedInt32Array` / `PackedFloat32Array` / `PackedByteArray` 类型标注与构造 | 支持 | `p13_packed_string`、`p13_packed_int32`、`p13_packed_float32` |
| 用户类、`class_name`、用户 `extends` 链 | 支持 | `p5_inner_class`、`p5_cross_file` |
| 类字段、方法、override、`new()` | 支持 | `p5_inner_class`、`p5_cross_file` |
| `enum` | 支持 | `p5_enum` |
| `is` / `as` | 支持 | `p5_is_as`、`p5_cross_file` |
| 单行 lambda → Callable、`Callable.call` | 支持 | `p5_lambda` |
| 跨文件静态依赖 | 支持 | `p5_cross_file` |

## 全局内建函数

| 函数 | 状态 | golden 证据 |
| --- | --- | --- |
| `print` | 支持 | `p0_hello` 及全部 golden |
| `printerr` | 支持 | `p11_printerr` |
| `printraw` | 支持 | `p11_print_family` |
| `prints` / `printt` | 支持 | `p11_print_family` |
| `assert` | 支持 | `p1_assert` |
| `range` | 支持 | `p3_range` |
| `str` | 支持 | `p3_format_strings`、`p3_format_numbers` |
| `int` / `float` | 支持 | `p3_int`、`p3_float` |
| `typeof` | 支持 | `p3_typeof` |
| `abs` / `sign` | 支持 | `p7_numeric` |
| `floor` / `ceil` / `round` | 支持 | `p7_numeric` |
| `clamp` / `min` / `max` | 支持 | `p7_numeric` |
| `pow` / `sqrt` / `lerp` / `snapped` | 支持 | `p7_numeric` |
| `deg_to_rad` / `rad_to_deg` | 支持 | `p7_numeric` |
| `is_nan` / `is_inf` | 支持 | `p7_numeric_special` |
| `seed` / `randomize` | 支持 | `p8_random` |
| `randi` / `randf` | 支持 | `p8_random` |
| `randi_range` / `randf_range` | 支持 | `p8_random` |
| `PI` / `TAU` / `INF` / `NAN` | 支持 | `p10_constants` |
| `absf` / `absi` / `ceilf` / `ceili` / `floorf` / `floori` / `roundf` / `roundi` / `signf` / `signi` / `clampf` / `clampi` / `minf` / `mini` / `maxf` / `maxi` / `snappedf` / `snappedi` | 支持 | `p10_scalar_variants` |
| `posmod` / `fposmod` / `wrap` / `wrapf` / `wrapi` / `nearest_po2` / `step_decimals` | 支持 | `p10_modular` |
| `sin` / `cos` / `tan` / `asin` / `acos` / `atan` / `atan2` / `sinh` / `cosh` / `tanh` / `asinh` / `acosh` / `atanh` | 支持 | `p10_trig` |
| `exp` / `log` / `lerpf` / `inverse_lerp` / `smoothstep` / `move_toward` / `remap` / `pingpong` / `ease` / Bezier / Catmull-Rom 插值 | 支持 | `p10_exp_interp` |
| `is_finite` / `is_equal_approx` / `is_zero_approx` | 支持 | `p10_approx` |
| `randfn` | 支持 | `p10_random_extra` |

注：`wrap` 当前仅开放 Godot Variant 重载中的三参数整数路径；浮点路径使用 `wrapf`，整数路径使用 `wrapi`。

## String / Array / Dictionary 方法

| 类型 | 方法 | 状态 | golden 证据 |
| --- | --- | --- | --- |
| String | `length`、`to_upper`、`to_lower`、`substr`、`replace`、`find`、`contains`、`split` | 支持 | `p3_string_methods` |
| String | `begins_with`、`ends_with`、`count`、`countn`、`rfind`、`rfindn`、`get_slice`、`get_slice_count` | 支持 | `p11_string_query` |
| String | `left`、`right`、`lpad`、`rpad`、`strip_edges`、`lstrip`、`rstrip`、`repeat`、`reverse`、`trim_prefix`、`trim_suffix` | 支持 | `p11_string_transform` |
| String | `to_int`、`to_float`、`is_empty`、`pad_decimals`、`pad_zeros` | 支持 | `p11_string_convert` |
| Array | `append`、`size`、`clear`、`has`、`front`、`back`、`erase`、`sort`、`pop_back` | 支持 | `p3_array_methods` |
| Array | `push_front`、`pop_front`、`insert`、`remove_at`、`fill`、`resize`、`count`、`rfind`、`slice`、`duplicate`、`append_array`、`is_empty`、`min`、`max` | 支持 | `p12_array_basic` |
| Array | `all`、`any`、`filter`、`map`、`reduce` | 支持 | `p12_array_callable` |
| Dictionary | `keys`、`has`、`values`、`size`、`get`、`erase`、`is_empty` | 支持 | `p3_dict_methods` |
| Dictionary | `merge`、`has_all`、`find_key`、`duplicate`、`clear`、`get` 默认值 | 支持 | `p12_dict_ext` |

## Packed 数组方法（P13a）

| 类型 | 方法 | 状态 | golden 证据 |
| --- | --- | --- | --- |
| PackedStringArray / PackedInt32Array / PackedFloat32Array | `append`、`append_array`、`bsearch`、`clear`、`count`、`duplicate`、`erase`、`fill`、`find`、`get`、`has`、`insert`、`is_empty`、`push_back`、`remove_at`、`resize`、`reverse`、`rfind`、`set`、`size`、`slice`、`sort`、`to_byte_array` | 支持 | `p13_packed_string`、`p13_packed_int32`、`p13_packed_float32` |
| PackedStringArray / PackedInt32Array / PackedFloat32Array | 下标读写（含负索引）、`==` / `!=`、`+`、`typeof`、`str` / `print` | 支持 | `p13_packed_string`、`p13_packed_int32`、`p13_packed_float32` |
| PackedByteArray | 构造、打印、下标读写、`==` / `!=`；方法面留到 P13b | 部分支持 | `p13_packed_*`（`to_byte_array` 输出） |

## 宿主 API

| API | 状态 | golden 证据 |
| --- | --- | --- |
| `FileAccess.open` / `READ` / `WRITE` / `READ_WRITE` | 支持 | `p4_file_read`、`p4_file_write` |
| `FileAccess.get_as_text` / `get_line` / `store_string` / `close` | 支持 | `p4_file_read`、`p4_file_lines`、`p4_file_write` |
| `FileAccess.file_exists` | 支持 | `p4_file_read`、`p4_file_write` |
| `DirAccess.get_files_at` | 支持 | `p4_dir_list` |
| `OS.get_name` | 支持 | `p4_os_name` |
| `OS.get_environment` / `has_environment` | 支持 | `p4_os_env` |
| `Time.get_ticks_msec` / `get_unix_time_from_system` | 支持 | `p4_time_clock` |
| `JSON.stringify` / `parse_string` | 支持 | `p12_json` |

## 宿主能力位（非 GDScript 白名单）

这些是宿主端口的实现契约，不通过 Godot golden 判定。

| 能力 | 状态 | 证据 |
| --- | --- | --- |
| `capabilities.filesystem` | 支持 | 标准库仓库 `tests/stdlib.test.ts`；关闭时抛 `HostCapabilityError` |
| `capabilities.environment` | 支持 | 标准库仓库 `tests/stdlib.test.ts` |
| `capabilities.clock` | 支持 | 标准库仓库 `tests/stdlib.test.ts` |

## 越界行为台账（非白名单）

白名单外的输入必须明确拒绝，不静默降级。以下行为由 vitest 或设计文档覆盖。

| 输入 | 行为 | 证据 |
| --- | --- | --- |
| 引擎基类（Node / RefCounted 等） | `UnsupportedError` | vitest `rejects engine base class` |
| `preload` / `load` | `UnsupportedError` | vitest `rejects preload` / `rejects load` |
| 未知类类型、未知枚举成员 | `UnsupportedError` | vitest |
| 多行 lambda、显式 enum 赋值、嵌套类、const 类成员 | `UnsupportedError` | vitest 与 P5 报告 |
| `super` 调用、signal、await | 不支持 | 路线图与 P5 报告 |
| 引擎 API（着色器、Node、mesh 等） | 不支持 | `docs/DESIGN.md` 范围约束 |
| `PackedByteArray` 方法调用 | `UnsupportedError`（P13b 才开放） | vitest `rejects PackedByteArray method` |
| Packed 数组装入 `Array` / `Dictionary` / `Variant` | `UnsupportedError` | vitest `rejects packed array stored in Array` / `... boxing into Variant` |
| `for` 遍历 Packed 数组 | `UnsupportedError` | vitest `rejects packed array iteration` |
| Packed 数组 `<` / `<=` / `>` / `>=` | `UnsupportedError` | vitest `rejects packed array ordering comparison` |
| 不同种类 Packed 数组比较或传参 | `UnsupportedError` | vitest `rejects mixed packed array comparison` / `... parameter mismatch` |
| Packed 数组越界下标 | 运行时 `RangeError`（Godot 记录 `ERROR` 后返回默认值） | `docs/P13-REPORT.md` 第 6 节台账 |

## 交付形态

| 形态 | 命令 | 证据 |
| --- | --- | --- |
| Node | `pnpm gds2js run <input.gd> --host node` | `tools/forms-check.ts` node 列 |
| Web bundle | `pnpm gds2js export <input.gd> --format web` | `tools/forms-check.ts` web 列、导出目录 `index.html` |
| Native scriptc | `pnpm gds2js export <input.gd> --format native` | `tools/forms-check.ts` native 列、`coverage.txt` / `build.txt` |
| 三形态逐字节一致 | `pnpm forms:check` | 57/57 |
| dynamic layer / dynamic slots | `pnpm ledger:generate` | `docs/DYNAMIC-LEDGER.md`：57 条用例，dynamic tier 60，blocker 0 |
