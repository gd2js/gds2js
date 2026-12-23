# 支持面白名单

本表是 gd2js 当前支持面的单一来源。**下方“白名单”表中的每一项都有 golden 逐字节证据**；宿主能力位属于宿主实现契约，越界行为属于拒绝台账，二者单列，不计入白名单。后续候选与准入规则见 `docs/STDLIB-SCOPE.md`。

## 语言核心

| 特性 | 状态 | golden 证据 |
| --- | --- | --- |
| 字面量：int（含 `0x` 十六进制）/ float / String / bool / null | 支持 | `p1_literals`、`p13_color_core` |
| 算术、比较、短路与三元 | 支持 | `p1_operators`、`p1_short_circuit` |
| `if` / `elif` / `else`、`while`、`for`、`break`、`continue`、`pass` | 支持 | `p1_control` |
| 函数、参数、默认值、返回 | 支持 | `p1_functions` |
| `var` / `const`、类型推断、赋值 | 支持 | `p1_vars_const` |
| `assert` | 支持 | `p1_assert` |
| 安全整数边界 | 支持 | `p2_int_safe` |
| `Array[T]` / `Dictionary[K,V]` / `Variant` | 支持 | `p2_array`、`p2_dict`、`p2_typed_array`、`p2_variant` |
| `PackedStringArray` / `PackedInt32Array` / `PackedFloat32Array` / `PackedByteArray` / `PackedInt64Array` / `PackedFloat64Array` / `PackedVector2Array` / `PackedVector3Array` / `PackedVector4Array` / `PackedColorArray` 类型标注与构造（数学值数组支持字面量数组构造） | 支持 | `p13_packed_string`、`p13_packed_int32`、`p13_packed_float32`、`p13_packed_byte_basic`、`p15_packed64`、`p18_packed_vec`、`p18_packed_vec4_color` |
| `Vector2` / `Vector2i` 类型标注、构造、`x`/`y` 字段读写、值赋值拷贝 | 支持 | `p13_vector2_core`、`p13_vector2i_core` |
| `Vector3` / `Vector3i` 类型标注、构造、`x`/`y`/`z` 字段读写、值赋值拷贝 | 支持 | `p13_vector3_core`、`p13_vector3i_core` |
| `Vector4` / `Vector4i` 类型标注、构造（含互转）、`x`/`y`/`z`/`w` 字段读写、值赋值拷贝 | 支持 | `p16_vector4_core`、`p16_vector4i_core` |
| `Plane` / `Quaternion` 类型标注、构造、字段读写、值赋值拷贝 | 支持 | `p17_plane_core`、`p17_quaternion_core` |
| `Rect2` / `Rect2i` 类型标注、构造、`position`/`size`/`end`（及分量）读写、值赋值拷贝 | 支持 | `p13_rect2_core`、`p13_rect2i_core` |
| `Color` 类型标注、构造、`r`/`g`/`b`/`a` 字段读写、值赋值拷贝 | 支持 | `p13_color_core` |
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
| `var_to_str` / `str_to_var` | 支持（标量、类型化 Array / Dictionary；`str_to_var` 返回 Variant，array/dict 仅支持打印与 `typeof`） | `p28_variant_text` |
| 数学值 Variant 形式 | `var_to_str`/`str_to_var` 与 `var_to_bytes`/`bytes_to_var` 支持 11 种数学值（构造器文本 / float32 最短格式；类型码 + float32/int32 小端负载）；数学 Variant `typeof`/`print`/`hash` | `p40_variant_math` |
| Packed 数组 Variant 形式 | `var_to_str`/`str_to_var` 与 `var_to_bytes`/`bytes_to_var` 支持 10 类 Packed 数组（构造器文本 / float32·float64 最短格式 / 展平向量分量；类型码 29–38 + 计数 + 对齐负载）；Packed Variant `typeof`/`print`/`hash` | `p41_variant_packed` |
| 顶层 Variant 序列化 | `var_to_str(Variant)` / `var_to_bytes(Variant)`：按实际类型分派构造文本（JSON 对象多行/数组单行/浮点 `.0`；数学/Packed 构造器）与二进制编码（JSON 无类型结构、数组/字典、数学值、Packed、标量） | `p42_variant_top` |
| PackedByteArray 扩展 | `encode_float`/`decode_float`、`encode_double`/`decode_double`、`encode_half`/`decode_half`、`encode_s64`/`decode_s64`、`encode_u64`/`decode_u64`、`bswap16`/`bswap32`/`bswap64`、`get_string_from_ascii`/`utf16`/`utf32`/`wchar`、`to_int64_array`/`to_float64_array`/`to_vector2_array`/`to_vector3_array`/`to_vector4_array`/`to_color_array` | `p43_packed_byte` |
| PackedByteArray Variant 嵌入 | `encode_var`、`decode_var`、`decode_var_size`、`has_encoded_var`（写入 `var_to_bytes` 格式字节，容量不足 -1，失败返回 null/0/false，`allow_objects` 接受但忽略） | `p44_packed_var` |
| `var_to_bytes` / `bytes_to_var` | 支持（标量、类型化 Array / Dictionary；`bytes_to_var` 返回 Variant，支持打印、`typeof` 与二进制往返；数学值形式见下） | `p29_variant_bytes` |
| `hash` | 支持（null / bool / int / float / String / 数学值 / 类型化 Array / Dictionary / 全部 Packed 数组；返回 uint32 正整数） | `p30_hash` |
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
| String | `join`、`split_floats`、`hex_decode`、`to_utf8_buffer`、`uri_encode`、`uri_decode` | 支持 | `p15_string_ext` |
| String | `md5_buffer`、`md5_text`、`sha1_buffer`、`sha1_text`、`sha256_buffer`、`sha256_text` | 支持 | `p19_string_hash` |
| String | `format`（类型化 `Array[T]` / `Dictionary[K, V]`，可选自定义 placeholder；值按 Godot str 规则格式化） | 支持 | `p20_string_format` |
| String | `hash`、`to_ascii_buffer`、`to_utf16_buffer`、`to_utf32_buffer`、`hex_to_int`、`bin_to_int`、`is_valid_hex_number` | 支持 | `p21_string_encoding` |
| String | `to_camel_case`、`to_pascal_case`、`to_snake_case`、`to_kebab_case`、`capitalize`、`is_valid_int`、`is_valid_float`、`to_wchar_buffer` | 支持 | `p23_string_case` |
| String | `c_escape`、`c_unescape`、`json_escape`、`xml_escape`、`xml_unescape`、`strip_escapes`、`containsn`、`findn`、`replacen`、`rsplit`（返回 `PackedStringArray`）、`get_slicec`、`erase`、`insert`、`remove_char`、`remove_chars`、`replace_char`、`replace_chars`、`unicode_at`、静态 `String.chr` | 支持 | `p33_string_extra` |
| String | 静态 `String.num`、`String.num_int64`、`String.num_uint64`、`String.num_scientific`、`String.humanize_size`；实例 `match`、`matchn`、`bigrams`、`dedent`、`indent`、`is_subsequence_of`、`is_subsequence_ofn`、`similarity` | 支持 | `p34_string_num_match` |
| String | `get_base_dir`、`get_basename`、`get_extension`、`get_file`、`path_join`、`simplify_path`、`is_absolute_path`、`is_relative_path`、`validate_node_name`、`validate_filename`、`is_valid_filename`、`is_valid_ascii_identifier`、`is_valid_identifier`、`is_valid_html_color`、`uri_file_decode` | 支持 | `p35_string_path` |
| String | `casecmp_to`、`nocasecmp_to`、`naturalcasecmp_to`、`naturalnocasecmp_to`、`filecasecmp_to`、`filenocasecmp_to`、`is_valid_unicode_identifier`、`is_valid_ip_address` | 支持 | `p36_string_compare` |
| Array | `append`、`size`、`clear`、`has`、`front`、`back`、`erase`、`sort`、`pop_back` | 支持 | `p3_array_methods` |
| Array | `push_front`、`pop_front`、`insert`、`remove_at`、`fill`、`resize`、`count`、`rfind`、`slice`、`duplicate`、`append_array`、`is_empty`、`min`、`max` | 支持 | `p12_array_basic` |
| Array | `all`、`any`、`filter`、`map`、`reduce` | 支持 | `p12_array_callable` |
| Array | `bsearch`、`bsearch_custom`、`sort_custom`、`pick_random`、`shuffle` | 支持 | `p15_array_ext` |
| Dictionary | `keys`、`has`、`values`、`size`、`get`、`erase`、`is_empty` | 支持 | `p3_dict_methods` |
| Dictionary | `merge`、`has_all`、`find_key`、`duplicate`、`clear`、`get` 默认值 | 支持 | `p12_dict_ext` |
| Dictionary | `get_or_add`、`merged`、`recursive_equal`、`duplicate_deep` | 支持 | `p15_dict_ext` |

## Packed 数组方法（P13–P18）

| 类型 | 方法 | 状态 | golden 证据 |
| --- | --- | --- | --- |
| PackedStringArray / PackedInt32Array / PackedFloat32Array | `append`、`append_array`、`bsearch`、`clear`、`count`、`duplicate`、`erase`、`fill`、`find`、`get`、`has`、`insert`、`is_empty`、`push_back`、`remove_at`、`resize`、`reverse`、`rfind`、`set`、`size`、`slice`、`sort`、`to_byte_array` | 支持 | `p13_packed_string`、`p13_packed_int32`、`p13_packed_float32` |
| PackedStringArray / PackedInt32Array / PackedFloat32Array | 下标读写（含负索引）、`==` / `!=`、`+`、`typeof`、`str` / `print` | 支持 | `p13_packed_string`、`p13_packed_int32`、`p13_packed_float32` |
| PackedByteArray | `append`、`append_array`、`bsearch`、`clear`、`count`、`duplicate`、`erase`、`fill`、`find`、`get`、`has`、`insert`、`is_empty`、`push_back`、`remove_at`、`resize`、`reverse`、`rfind`、`set`、`size`、`slice`、`sort`；下标读写、`==` / `!=` / `+`、`typeof`、`str` / `print` | 支持 | `p13_packed_byte_basic` |
| PackedByteArray | `hex_encode`、`get_string_from_utf8`、`encode_u8` / `u16` / `u32`、`encode_s8` / `s16` / `s32`、`decode_u8` / `u16` / `u32`、`decode_s8` / `s16` / `s32`、`to_int32_array`、`to_float32_array` | 支持 | `p13_packed_byte_codec` |
| PackedInt64Array / PackedFloat64Array | 同 P13a 方法面（含 `to_byte_array`：int64 小端 8 字节，float64 小端 IEEE754 8 字节）；下标读写、`+`、`==` / `!=`、`typeof`（31 / 33）、`str` / `print` | 支持 | `p15_packed64` |
| PackedVector2Array / PackedVector3Array | 标准 packed 方法面（含 `to_byte_array`：各分量小端 float32）；下标读写、`+`、`==` / `!=`、`typeof`（35 / 36）、`str` / `print`；排序/二分按分量字典序；元素值语义 | 支持 | `p18_packed_vec` |
| PackedVector4Array / PackedColorArray | 同上方法面与语义；`typeof`（38 / 37）；Color 按 r/g/b/a 字典序排序，默认填充 `(0, 0, 0, 1)` | 支持 | `p18_packed_vec4_color` |

## 数学值类型（P13d–P13g、P16、P17）

| 类型 | 方法 / 运算 | 状态 | golden 证据 |
| --- | --- | --- | --- |
| Vector2 | `abs`、`clamp`、`distance_squared_to`、`distance_to`、`length`、`length_squared`、`max`、`max_axis_index`、`min`、`min_axis_index`、`sign`、`snapped` | 支持 | `p13_vector2_core` |
| Vector2 | `+` / `-` / `*` / `/`、一元 `-`、`==` / `!=` / `<` / `<=` / `>` / `>=`、`Vector2(x, y)` / `Vector2(Vector2)` / `Vector2(Vector2i)`、`x`/`y` 读写、`typeof`（5）、`str` / `print` | 支持 | `p13_vector2_core` |
| Vector2i | `abs`、`clamp`、`clampi`、`distance_squared_to`、`distance_to`、`length`、`length_squared`、`max`、`maxi`、`max_axis_index`、`min`、`mini`、`min_axis_index`、`sign`、`snapped`、`snappedi` | 支持 | `p13_vector2i_core` |
| Vector2i | `+` / `-` / `*` / `/`（同型、int 标量、float 标量转 Vector2）、一元 `-`、`==` / `!=` / `<` / `<=` / `>` / `>=`、`Vector2i(x, y)` / `Vector2i(Vector2i)` / `Vector2i(Vector2)`、`x`/`y` 读写、`typeof`（6）、`str` / `print` | 支持 | `p13_vector2i_core` |
| Vector3 | `abs`、`clamp`、`distance_squared_to`、`distance_to`、`length`、`length_squared`、`max`、`max_axis_index`、`min`、`min_axis_index`、`sign`、`snapped` | 支持 | `p13_vector3_core` |
| Vector3 | `+` / `-` / `*` / `/`、一元 `-`、`==` / `!=` / `<` / `<=` / `>` / `>=`、`Vector3(x, y, z)` / `Vector3(Vector3)` / `Vector3(Vector3i)`、`x`/`y`/`z` 读写、`typeof`（9）、`str` / `print` | 支持 | `p13_vector3_core` |
| Vector3i | `abs`、`clamp`、`clampi`、`distance_squared_to`、`distance_to`、`length`、`length_squared`、`max`、`maxi`、`max_axis_index`、`min`、`mini`、`min_axis_index`、`sign`、`snapped`、`snappedi` | 支持 | `p13_vector3i_core` |
| Vector3i | `+` / `-` / `*` / `/`（同型、int 标量、float 标量转 Vector3）、一元 `-`、`==` / `!=` / `<` / `<=` / `>` / `>=`、`Vector3i(x, y, z)` / `Vector3i(Vector3i)` / `Vector3i(Vector3)`、`x`/`y`/`z` 读写、`typeof`（10）、`str` / `print` | 支持 | `p13_vector3i_core` |
| Vector4 | `abs`、`clamp`、`distance_squared_to`、`distance_to`、`length`、`length_squared`、`max`、`max_axis_index`、`min`、`min_axis_index`、`sign`、`snapped` | 支持 | `p16_vector4_core` |
| Vector4 | `+` / `-` / `*` / `/`、一元 `-`、`==` / `!=` / `<` / `<=` / `>` / `>=`、`Vector4(x, y, z, w)` / `Vector4(Vector4)` / `Vector4(Vector4i)`、`x`/`y`/`z`/`w` 读写、`typeof`（12）、`str` / `print` | 支持 | `p16_vector4_core` |
| Vector4i | `abs`、`clamp`、`clampi`、`distance_squared_to`、`distance_to`、`length`、`length_squared`、`max`、`maxi`、`max_axis_index`、`min`、`mini`、`min_axis_index`、`sign`、`snapped`、`snappedi` | 支持 | `p16_vector4i_core` |
| Vector4i | `+` / `-` / `*` / `/`（同型、int 标量、float 标量转 Vector4）、一元 `-`、`==` / `!=` / `<` / `<=` / `>` / `>=`、`Vector4i(x, y, z, w)` / `Vector4i(Vector4i)` / `Vector4i(Vector4)`、`x`/`y`/`z`/`w` 读写、`typeof`（13）、`str` / `print` | 支持 | `p16_vector4i_core` |
| Vector2 / Vector3 / Vector4（常量） | `ZERO`、`ONE`、`INF`、`LEFT`、`RIGHT`、`UP`、`DOWN`（3D 另有 `FORWARD`、`BACK`、`MODEL_*`）、`AXIS_X` / `AXIS_Y` / `AXIS_Z` / `AXIS_W` | 支持 | `p22_vector_methods` |
| Vector2i / Vector3i / Vector4i（常量） | `ZERO`、`ONE`、`MIN`、`MAX`、`LEFT` / `RIGHT` / `UP` / `DOWN`（3D 另有 `FORWARD` / `BACK`）、`AXIS_*` | 支持 | `p22_vector_methods` |
| Vector2 / Vector3 / Vector4（高阶方法） | `dot`、`normalized`、`is_normalized`、`is_equal_approx`、`is_finite`、`is_zero_approx`、`lerp`、`clampf`、`maxf`、`minf`、`snappedf`；`Vector2.cross(Vector2) -> float`、`Vector3.cross(Vector3) -> Vector3` | 支持 | `p22_vector_methods` |
| Vector2 / Vector3 / Vector4（几何与方向方法） | `floor`、`ceil`、`round`、`direction_to`、`angle` / `angle_to` / `angle_to_point` / `signed_angle_to`、`aspect`、`orthogonal`、`rotated`（Vector2 角度 / Vector3 轴角）、`reflect`、`project`、`slide`、`bounce`、`limit_length`、`move_toward`、`posmod`、`posmodv`、`inverse`（Vector3/4） | 支持 | `p24_vector_geometry`、`p26_vector_interp` |
| Vector2 / Vector3 / Vector4（插值族） | `Vector2.from_angle`；Vector2/3 `slerp`；Vector2/3/4 `cubic_interpolate`、`cubic_interpolate_in_time`；Vector2/3 `bezier_interpolate`、`bezier_derivative` | 支持 | `p26_vector_interp` |
| Vector3（八面体编码） | `octahedron_encode`、静态 `octahedron_decode` | 支持 | `p27_plane_intersect` |
| Rect2 | `abs`、`encloses`、`expand`、`get_area`、`get_center`、`grow`、`grow_individual`、`grow_side`、`has_area`、`has_point`、`intersection`、`intersects`、`merge` | 支持 | `p13_rect2_core` |
| Rect2 | `Rect2()` / `Rect2(x, y, w, h)` / `Rect2(position, size)` / `Rect2(Rect2i)` / `Rect2(Rect2)`、`==` / `!=`、`position`/`size`/`end` 读写与链式分量读写、`typeof`（7）、`str` / `print` | 支持 | `p13_rect2_core` |
| Rect2i | 同 Rect2 方法集合（`intersects` 仅单参数）；`Rect2i(x, y, w, h)` 接受数值截断、`get_area` 为 int32 回绕 | 支持 | `p13_rect2i_core` |
| Rect2i | `Rect2i()` / `Rect2i(Rect2)` / `Rect2i(Rect2i)` / `Rect2i(position, size)`、`==` / `!=`、`position`/`size`/`end` 读写与链式分量读写、`typeof`（8）、`str` / `print` | 支持 | `p13_rect2i_core` |
| Color | `blend`、`clamp`（0/1/2 参数）、`darkened`、`get_luminance`、`inverted`、`lerp`、`lightened`、`linear_to_srgb`、`srgb_to_linear`、`to_html` | 支持 | `p13_color_core` |
| Color | `html_is_valid`、`from_hsv`、`from_rgbe9995`、`to_rgba32`/`to_argb32`/`to_abgr32`、`to_rgba64`/`to_argb64`/`to_abgr64`、`is_equal_approx` | 支持 | `p37_color` |
| Color | `from_ok_hsl`（Okhsl→sRGB，gamut 映射 + clamp） | 支持 | `p39_color_okhsl` |
| Color（静态） | `Color.from_rgba8`、`Color.from_string`、`Color.hex`、`Color.hex64`、`Color.html` | 支持 | `p13_color_core` |
| Color | `Color(...)` 0–4 参数（r,g,b[,a]；Color/String[, alpha]）、`r`/`g`/`b`/`a` 读写、`+` / `-` / `*` / `/`（Color 与标量）、一元 `-`、`==` / `!=`、`typeof`（20）、`str` / `print` | 支持 | `p13_color_core` |
| Plane | `distance_to`、`get_center`、`has_point`（可选 tolerance）、`is_equal_approx`、`is_finite`、`is_point_over`、`normalized`、`project` | 支持 | `p17_plane_core` |
| Plane | `intersect_3`、`intersects_ray`、`intersects_segment`（返回 `Vector3` 或 `null` 的 Variant；支持打印与 `typeof` 9 / 0） | 支持 | `p27_plane_intersect` |
| Plane | `Plane()` / `Plane(a, b, c, d)` / `Plane(Plane)` / `Plane(Vector3, float)` / `Plane(Vector3, Vector3)` / `Plane(p1, p2, p3)`、`normal`/`d`/`x`/`y`/`z` 读写、`==` / `!=`、一元 `-`、`typeof`（14）、`str` / `print` | 支持 | `p17_plane_core` |
| Quaternion | `angle_to`、`dot`、`inverse`、`length`、`length_squared`、`normalized`、`is_normalized`、`is_equal_approx`、`is_finite`、`get_angle`、`get_axis`、`slerp` | 支持 | `p17_quaternion_core` |
| Quaternion | `IDENTITY` 常量、`log`、`exp`、`slerpni`、静态 `from_euler` | 支持 | `p25_quaternion_misc` |
| Quaternion | `get_euler(order = 2)`（6 种欧拉序）与全局 `EULER_ORDER_*` 常量 | 支持 | `p31_quaternion_euler` |
| Quaternion | `spherical_cubic_interpolate`、`spherical_cubic_interpolate_in_time` | 支持 | `p32_quaternion_spline` |
| Plane | `PLANE_YZ`、`PLANE_XZ`、`PLANE_XY` 常量 | 支持 | `p25_quaternion_misc` |
| Quaternion | `Quaternion()` / `Quaternion(x, y, z, w)` / `Quaternion(Quaternion)` / `Quaternion(Vector3, float)` / `Quaternion(Vector3, Vector3)`、`x`/`y`/`z`/`w` 读写、`+` / `-` / `*` / `/`（四元数、四元数*四元数、双向 Quaternion–Vector3、标量）、一元 `-`、`==` / `!=`、`typeof`（15）、`str` / `print` | 支持 | `p17_quaternion_core` |

## 宿主 API

| API | 状态 | golden 证据 |
| --- | --- | --- |
| `FileAccess.open` / `READ` / `WRITE` / `READ_WRITE` | 支持 | `p4_file_read`、`p4_file_write` |
| `FileAccess.get_as_text` / `get_line` / `store_string` / `close` | 支持 | `p4_file_read`、`p4_file_lines`、`p4_file_write` |
| `FileAccess.file_exists` | 支持 | `p4_file_read`、`p4_file_write` |
| `DirAccess.get_files_at` | 支持 | `p4_dir_list` |
| `OS.get_name` | 支持 | `p4_os_name` |
| `OS.get_environment` / `has_environment` | 支持 | `p4_os_env` |
| `Time.get_ticks_msec` / `get_unix_time_from_system` | 支持 | `p4_time_clock`、`p14_time_system` |
| `JSON.stringify` / `parse_string` | 支持 | `p12_json` |
| `FileAccess.get_size`（静态）、`get_length` / `eof_reached` / `seek` / `seek_end` / `get_position` / `flush` / `get_error` / `is_open` / `get_path` / `get_path_absolute` / `store_line` / `get_csv_line` / `store_csv_line` | 支持 | `p14_file_ext` |
| `FileAccess.get_md5` / `get_sha256`（静态） | 支持 | `p19_file_hash` |
| `DirAccess.open` / `get_open_error`；实例 `dir_exists` / `file_exists` / `make_dir` / `make_dir_recursive` / `remove` / `rename` / `get_files` / `get_directories` / `get_current_dir` / `current_is_dir` | 支持 | `p14_dir_ext` |
| `OS.get_version` / `get_version_alias` / `is_debug_build` / `get_processor_count` / `get_locale` / `get_locale_language` / `get_temp_dir` / `get_user_data_dir` / `get_cache_dir` / `get_config_dir` / `get_system_dir` / `has_feature` / `SYSTEM_DIR_*` | 支持 | `p14_os_info` |
| `Time.get_unix_time_from_datetime_dict` / `get_datetime_dict_from_unix_time` / `get_date_dict_from_unix_time` / `get_time_dict_from_unix_time` / `get_date_string_from_unix_time` / `get_time_string_from_unix_time` / `get_datetime_string_from_unix_time` | 支持 | `p14_time_convert` |
| `Time.get_date_dict_from_system` / `get_time_dict_from_system` / `get_datetime_dict_from_system` / `get_date_string_from_system` / `get_time_string_from_system` / `get_datetime_string_from_system` / `get_time_zone_from_system` / `get_ticks_usec` | 支持 | `p14_time_system` |

注：`get_datetime_dict_from_system` / `get_datetime_dict_from_system(true)` 的返回字典包含 `dst` 键（Godot 为 bool）；静态字典值类型按 int 槽位处理，差异见 `docs/P14-REPORT.md` 台账。`get_time_zone_from_system` 返回 `{ "bias": int, "name": String }`（Variant 值槽位）。

## 宿主能力位（非 GDScript 白名单）

这些是宿主端口的实现契约，不通过 Godot golden 判定。

| 能力 | 状态 | 证据 |
| --- | --- | --- |
| `capabilities.filesystem` | 支持 | 标准库仓库 `tests/stdlib.test.ts`；关闭时抛 `HostCapabilityError` |
| `capabilities.environment` | 支持 | 标准库仓库 `tests/stdlib.test.ts` |
| `capabilities.clock` | 支持 | 标准库仓库 `tests/stdlib.test.ts` |
| `HostConfig` 注入：`osVersion` / `osVersionAlias` / `osDebugBuild` / `processorCount` / `locale` / `localeLanguage` / `tempDir` / `userDataDir` / `cacheDir` / `configDir` / `systemDirs` / `features` / `timeZoneBias` / `timeZoneName` / `ticksUsec` / `unixTime`（连同 P4 的 `files` / `env` / `osName` / `ticksMsec`） | 支持 | `p14_os_info`、`p14_time_system`、标准库契约测试 |
| `FileSystemPort` / `OsPort` 扩展（随机读写、CSV、目录句柄 `GdDirHandle`、OS 信息与时区；Node 与内存宿主同实现契约） | 支持 | 标准库契约测试（`tests/stdlib.test.ts`） |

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
| `PackedByteArray` 的 `to_byte_array` | `UnsupportedError` | vitest `rejects PackedByteArray to_byte_array` |
| 非 byte packed 数组调用 byte 编解码方法、`PackedByteArray` 调 `to_byte_array` | `UnsupportedError` | vitest `rejects byte codec on PackedInt32Array` |
| `encode_u*` / `encode_s*` 非 int 值 | `UnsupportedError` | vitest `rejects byte encode float value` |
| Packed 编解码越界 offset、非 4 倍数 `to_int32_array` / `to_float32_array` | 运行时 `RangeError`（Godot 记录 `ERROR` 返回 0 / 空数组） | `docs/P13-REPORT.md` 台账、stdlib 契约测试 |
| 未知 Vector2/Vector2i/Vector3/Vector3i 方法或字段 | `UnsupportedError` | vitest `rejects unknown Vector2 method` / `unknown Vector2 member` / `unknown Vector3i member` |
| 向量构造参数个数或来源不匹配（如 `Vector3(Vector2)`、`Vector3(1.0, 2.0)`、`Vector2(Vector3)`） | `UnsupportedError` | vitest |
| 不同数学值类型混合运算、`v + 标量`、标量除以向量 | `UnsupportedError` | vitest |
| 数学值类型字段赋错类型、构造参数类型错误 | `UnsupportedError` | vitest |
| 数学值类型装入 `Array` / `Dictionary` / `Variant`、`for` 遍历、下标访问 | `UnsupportedError` | vitest |
| Rect2 / Rect2i 算术与排序比较、Rect2i `intersects` 传 `include_borders` | `UnsupportedError` | vitest |
| Rect2 构造参数个数或向量种类不匹配（如 `Rect2(Vector2i, Vector2)`、`Rect2(Vector2)`、三参数） | `UnsupportedError` | vitest |
| 数学值类型方法用在错误类型上（如 `Vector2.merge`） | `UnsupportedError` | vitest |
| Rect2 成员写入类型不匹配（`r.end.x = 1` 赋 int） | `UnsupportedError` | vitest |
| Color 排序比较（`<` 等）、未知方法/成员/静态方法、`r8`/`h` 等未列成员 | `UnsupportedError` | vitest |
| Color 构造参数组合不合法（2 个数字、5 参数等）、静态方法参数类型错误 | `UnsupportedError` | vitest |
| Color / 数学值类型装入 `Array` / `Variant` | `UnsupportedError` | vitest |
| 十六进制字面量越界或缺少数字（`0x20000000000000`、`0x`） | `UnsupportedError` | vitest |
| `FileAccess` / `DirAccess` / `OS` / `Time` 扩展方法的未知方法或错误参数类型 | `UnsupportedError` | vitest P14 用例 |
| `store_csv_line` 传入非 packed string 数组 | `UnsupportedError` | vitest |
| 文件句柄调用目录方法、目录句柄调用文件方法 | `UnsupportedError` | vitest |
| `OS` 未知静态方法或未知常量 | `UnsupportedError` | vitest |
| CSV 分隔符非单字符或为 `"` | 运行时 `RangeError` | 标准库契约测试 |
| 宿主能力位关闭时调用对应端口 | `HostCapabilityError` | 标准库契约测试 |
| `DirAccess.open` 失败返回 `null`、`get_open_error` 返回 31 | 运行时值 | `p14_dir_ext` |
| `DirAccess` 迭代与切换目录（`list_dir_begin` / `get_next` / `list_dir_end` / `change_dir` 等）、`FileAccess.get_open_error`、压缩/加密/权限 API | 未纳入白名单，`UnsupportedError` | `docs/P14-REPORT.md`、`docs/STDLIB-SCOPE.md` |
| `OS.get_system_dir` 未知目录 / `FileAccess.get_size` 缺失文件 | 分别返回 `""` / `-1`，不打印 Godot 的 `ERROR` 日志 | `docs/P14-REPORT.md` 第 6 节 |
| `String.join` 非 `PackedStringArray`、`split_floats` 非 bool 标志、`hex_decode` / `uri_encode` 带参、未纳入的 `String.format` | `UnsupportedError` | vitest P15 用例 |
| `Array` 搜索/排序/RNG 方法的参数或 Callable 签名错误 | `UnsupportedError` | vitest P15 用例 |
| `Dictionary.get_or_add` 缺少默认值或类型不匹配、`merged` / `recursive_equal` / `duplicate_deep` 参数错误 | `UnsupportedError` | vitest P15 用例 |
| `String.split_floats` 空分隔符、`PackedInt64Array` 超出安全整数、空数组 `Array.pick_random` | 运行时 `RangeError` | 标准库契约测试 |
| `String.hex_decode` 非法字符或奇数长度 | 返回 `[]`，不打印 Godot `ERROR` 日志 | `docs/P15-REPORT.md` 第 6 节 |
| `String` 哈希方法带参数、未纳入的 `String.hash()`、`FileAccess.get_md5` / `get_sha256` 参数错误 | `UnsupportedError` | vitest P19 用例 |
| `FileAccess.get_md5` / `get_sha256` 缺失文件 | 返回空串且不打印日志 | `docs/P19-REPORT.md` 第 6 节 |
| `String.format` 标量 / Object 值、嵌套键值对数组形式、`Variant` 容器、参数个数/占位符类型错误 | 编译期 `UnsupportedError`（标量值 Godot 侧打印 `ERROR` 返回原串） | vitest P20 用例、`docs/P20-REPORT.md` 第 6 节 |
| `String.hash` / 编码缓冲 / 整数解析方法带参数、`is_valid_hex_number` 参数非 bool | `UnsupportedError` | vitest P21 用例 |
| `to_ascii_buffer` 非 ASCII 字符、`hex_to_int` / `bin_to_int` 非法字符 | 分别以空格替换 / 返回 0，不打印 Godot 错误日志 | `docs/P21-REPORT.md` 第 6 节 |
| `hex_to_int` / `bin_to_int` 超出安全整数 | 运行时 `RangeError` | 标准库契约测试 |
| String 大小写/校验/宽字符方法带参数 | `UnsupportedError` | vitest P23 用例 |
| String 转义/查找/编辑方法参数错误、`String.chr` 参数错误/未知静态方法 | `UnsupportedError` | vitest P33 用例 |
| String 数字/匹配/缩进/相似度方法参数错误、`String.num*`/`humanize_size` 参数错误 | `UnsupportedError` | vitest P34 用例 |
| String 路径/校验/URI 方法参数错误 | `UnsupportedError` | vitest P35 用例 |
| String 比较/Unicode 标识符/IP 校验方法参数错误 | `UnsupportedError` | vitest P36 用例 |
| Color HSV/rgbe/打包/近似相等参数错误 | `UnsupportedError` | vitest P37 用例 |
| `Color.to_*64` 超出安全整数范围 | 运行时 `RangeError`（Godot 返回 64 位二补码） | 标准库契约 |
| `Color.from_ok_hsl` 参数个数/类型错误 | `UnsupportedError` | vitest P39 用例 |
| `to_multibyte_char_buffer` | 未纳入（平台相关，`UnsupportedError`） | 见 `docs/P36-REPORT.md` 第 6 节 |
| `num_int64`/`num_uint64` 非法 base | 运行时 `RangeError`（Godot 记录错误返回空串） | 标准库契约 |
| `String.chr(0)`、`replace_char(s)` NUL 目标 | 返回 `U+FFFD` / 原串且不打印 Godot 错误日志 | `docs/P33-REPORT.md` 第 6 节 |
| `unicode_at` 越界、`erase` 负参数 | 运行时 `RangeError`（Godot 记录 `ERROR`） | 标准库契约 |
| 非 ASCII 大小写映射与 `to_wchar_buffer` 平台差异 | JS Unicode 大小写映射；宽字符固定 UTF-16 小端（Windows 与 Godot 一致） | `docs/P23-REPORT.md` 第 6 节 |
| `Vector4` / `Vector4i` 未纳入方法（`clampf`/`maxf`/`minf`/`snappedf`、`normalized`/`dot`、`ceil` 等）与构造/混合运算/字段类型错误 | `UnsupportedError` | vitest P16 用例、`docs/P16-REPORT.md` 第 6 节 |
| `Vector4i` 平方和超出安全整数、除零 | 运行时 `RangeError` | 标准库契约测试 |
| `Vector3.outer`（返回 Basis）、`Quaternion.get_euler` 与球面样条等未纳入成员与构造/运算/字段类型错误 | `UnsupportedError` | vitest P17/P25 用例、`docs/P25-REPORT.md` 第 6 节 |
| Plane 交集方法参数错误、`Vector3.octahedron_encode`/`octahedron_decode` 种类或参数错误 | `UnsupportedError` | vitest P27 用例、`docs/P27-REPORT.md` 第 6 节 |
| `JSON.stringify` 遇到 vector3 Variant | 运行时 `RangeError` | `docs/P27-REPORT.md` 第 6 节 |
| `var_to_str` void 参数、`str_to_var` 非 String 参数、`var_to_str` 参数个数错误 | `UnsupportedError` | vitest P28/P40/P41/P42 用例 |
| `str_to_var` 不支持的类型文本（`Vector2(...)` 等） | 解析结果返回 `null` | `docs/P28-REPORT.md` 第 6 节 |
| `str_to_var` 超出安全整数范围 | 运行时 `RangeError` | 标准库契约 |
| `var_to_bytes` void 参数、参数个数错误、`bytes_to_var` 非 byte Packed 参数 | `UnsupportedError` | vitest P29/P40/P41/P42 用例 |
| `bytes_to_var` 非法/过短字节输入、非支持类型 | 返回 `null`（Godot 记录 `ERROR` 日志） | `docs/P29-REPORT.md` 第 6 节 |
| `bytes_to_var` 超出安全整数范围 | 运行时 `RangeError` | 标准库契约 |
| `hash` 参数个数错误 | `UnsupportedError` | vitest P30/P38 用例 |
| `hash(Variant)`（JSON/bytes/str 返回的 Variant，含嵌套 Array/Dictionary） | 支持 | `p38_hash_variant` |
| Variant 裸数字兜底哈希（整数→int、非整数→float） | 正常解析路径均保留 Variant 包装；兜底仅限混合容器 | `docs/P38-REPORT.md` 第 6 节 |
| Plane/Quaternion 未知常量、`Quaternion.from_euler` 参数错误、`log`/`exp` 带参、`slerpni` 参数类型错误 | `UnsupportedError` | vitest P25 用例 |
| `Quaternion.get_euler` 非 int/参数过多、未知 `EULER_ORDER_*` 常量 | `UnsupportedError` | vitest P31 用例 |
| 非归一化四元数/非法 order 的 `get_euler` | 按矩阵公式计算并返回 `(0,0,0)`（不打印 Godot `MATH_CHECKS` 日志） | `docs/P31-REPORT.md` 第 6 节 |
| Quaternion 球面样条参数个数/类型错误 | `UnsupportedError` | vitest P32 用例 |
| 非归一化四元数传入 `spherical_cubic_interpolate*` | 按公式计算且不打印 Godot `MATH_CHECKS` 日志 | `docs/P32-REPORT.md` 第 6 节 |
| 未归一化四元数触发 Godot `MATH_CHECKS` 错误路径（`inverse` / `slerp` / 旋转 / 零轴构造） | 本项目不打印日志，按公式计算 | golden 只覆盖合法路径；见 P17 报告台账 |
| `PackedVector*Array` / `PackedColorArray` 元素错误（跨 math 种类、混合字面量、非数学数组来源）、不同 packed 种类 `+`、byte 专属方法误用 | `UnsupportedError` | vitest P18 用例 |
| Packed 数学数组越界 / 负索引 `get` | 运行时 `RangeError`（Godot 记录 `ERROR` 并返回默认元素） | 与既有 packed 数组策略一致 |
| 整数向量调用 `dot`/`cross`/`normalized`/`is_*`/`lerp`/`clampf`/`maxf`/`minf`/`snappedf`、`Vector4.cross`、未知向量常量、高阶方法参数类型错误 | `UnsupportedError` | vitest P22 用例、`docs/P22-REPORT.md` 第 6 节 |
| 整数向量调用几何方法、`Vector2.inverse`、`Vector4.angle_to`、`Vector4.reflect`、几何方法参数类型/种类不匹配 | `UnsupportedError` | vitest P24 用例、`docs/P24-REPORT.md` 第 6 节 |
| 向量插值/旋转参数错误、整数向量或 Vector4 的 `slerp`/`bezier_*`、`Vector2.from_angle` 参数错误 | `UnsupportedError` | vitest P26 用例、`docs/P26-REPORT.md` 第 6 节 |
| `Vector3.rotated` 非单位轴 | 按给定轴计算且不打印 Godot `MATH_CHECKS` 日志 | golden 使用单位轴；差异登记 |
| `reflect` / `slide` / `bounce` 未归一化法线 | 按公式计算且不打印 Godot `MATH_CHECKS` 日志 | golden 使用归一化法线；差异登记 |
| 类实例字段赋值（`obj.field = x`） | `UnsupportedError`（仅数学值类型支持成员赋值） | vitest `rejects class field member assignment` |
| `Vector2i` 除法除数为 0、平方长度超过安全整数范围 | 运行时 `RangeError` | stdlib 契约测试 |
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
| 三形态逐字节一致 | `pnpm forms:check` | 108/108 |
| dynamic layer / dynamic slots | `pnpm ledger:generate` | `docs/DYNAMIC-LEDGER.md`：108 条用例，dynamic tier 1201，blocker 0 |
