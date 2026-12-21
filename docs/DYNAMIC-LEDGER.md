# Dynamic slots 台账

> 本文件由 `pnpm ledger:generate` 从 `tmp/forms/*/coverage.txt` 生成；运行前需先执行 `pnpm forms:check`。
> `in dynamic tier` 是 scriptc 对“仅在运行时确定类型的值”的分类，不等于 blocker。每行 coverage 均以 `--fail-on=blockers` 运行且 exit 0，报告含 `fully static — all analyzed statements compile to native code`。

| 用例 | analyzed | statically | dynamic tier | blocker | 结论 |
| --- | ---: | ---: | ---: | ---: | --- |
| `p0_hello` | 883 | 883 | 4 | 0 | fully static |
| `p10_approx` | 886 | 886 | 4 | 0 | fully static |
| `p10_constants` | 888 | 888 | 4 | 0 | fully static |
| `p10_exp_interp` | 890 | 890 | 4 | 0 | fully static |
| `p10_modular` | 886 | 886 | 4 | 0 | fully static |
| `p10_random_extra` | 889 | 889 | 4 | 0 | fully static |
| `p10_scalar_variants` | 891 | 891 | 4 | 0 | fully static |
| `p10_trig` | 886 | 886 | 4 | 0 | fully static |
| `p11_print_family` | 886 | 886 | 4 | 0 | fully static |
| `p11_printerr` | 884 | 884 | 4 | 0 | fully static |
| `p11_string_convert` | 886 | 886 | 4 | 0 | fully static |
| `p11_string_query` | 888 | 888 | 4 | 0 | fully static |
| `p11_string_transform` | 888 | 888 | 4 | 0 | fully static |
| `p12_array_basic` | 3255 | 3255 | 5 | 0 | fully static |
| `p12_array_callable` | 3281 | 3281 | 5 | 0 | fully static |
| `p12_dict_ext` | 3247 | 3247 | 4 | 0 | fully static |
| `p12_json` | 3248 | 3248 | 9 | 0 | fully static |
| `p13_color_core` | 3287 | 3287 | 8 | 0 | fully static |
| `p13_packed_byte_basic` | 3278 | 3278 | 4 | 0 | fully static |
| `p13_packed_byte_codec` | 3280 | 3280 | 4 | 0 | fully static |
| `p13_packed_float32` | 3278 | 3278 | 4 | 0 | fully static |
| `p13_packed_int32` | 3282 | 3282 | 4 | 0 | fully static |
| `p13_packed_string` | 3286 | 3286 | 5 | 0 | fully static |
| `p13_rect2_core` | 3274 | 3274 | 34 | 0 | fully static |
| `p13_rect2i_core` | 3275 | 3275 | 34 | 0 | fully static |
| `p13_vector2_core` | 3269 | 3269 | 8 | 0 | fully static |
| `p13_vector2i_core` | 3267 | 3267 | 8 | 0 | fully static |
| `p13_vector3_core` | 3268 | 3268 | 10 | 0 | fully static |
| `p13_vector3i_core` | 3263 | 3263 | 10 | 0 | fully static |
| `p14_dir_ext` | 3261 | 3261 | 3 | 0 | fully static |
| `p14_file_ext` | 3304 | 3304 | 3 | 0 | fully static |
| `p14_os_info` | 894 | 894 | 3 | 0 | fully static |
| `p14_time_convert` | 3262 | 3262 | 4 | 0 | fully static |
| `p14_time_system` | 3262 | 3262 | 3 | 0 | fully static |
| `p15_array_ext` | 3287 | 3287 | 5 | 0 | fully static |
| `p15_dict_ext` | 3253 | 3253 | 4 | 0 | fully static |
| `p15_packed64` | 3275 | 3275 | 4 | 0 | fully static |
| `p15_string_ext` | 3251 | 3251 | 4 | 0 | fully static |
| `p16_vector4_core` | 3269 | 3269 | 12 | 0 | fully static |
| `p16_vector4i_core` | 3263 | 3263 | 12 | 0 | fully static |
| `p17_plane_core` | 3260 | 3260 | 4 | 0 | fully static |
| `p17_quaternion_core` | 3259 | 3259 | 4 | 0 | fully static |
| `p1_assert` | 884 | 884 | 4 | 0 | fully static |
| `p1_control` | 899 | 899 | 4 | 0 | fully static |
| `p1_functions` | 888 | 888 | 4 | 0 | fully static |
| `p1_literals` | 886 | 886 | 4 | 0 | fully static |
| `p1_operators` | 888 | 888 | 4 | 0 | fully static |
| `p1_short_circuit` | 891 | 891 | 4 | 0 | fully static |
| `p1_vars_const` | 887 | 887 | 4 | 0 | fully static |
| `p2_array` | 3246 | 3246 | 4 | 0 | fully static |
| `p2_dict` | 3245 | 3245 | 4 | 0 | fully static |
| `p2_int_safe` | 884 | 884 | 4 | 0 | fully static |
| `p2_typed_array` | 3241 | 3241 | 4 | 0 | fully static |
| `p2_variant` | 3244 | 3244 | 4 | 0 | fully static |
| `p3_array_methods` | 3252 | 3252 | 5 | 0 | fully static |
| `p3_dict_methods` | 3245 | 3245 | 4 | 0 | fully static |
| `p3_float` | 885 | 885 | 4 | 0 | fully static |
| `p3_format_numbers` | 888 | 888 | 4 | 0 | fully static |
| `p3_format_strings` | 3243 | 3243 | 4 | 0 | fully static |
| `p3_int` | 884 | 884 | 4 | 0 | fully static |
| `p3_range` | 3242 | 3242 | 4 | 0 | fully static |
| `p3_str` | 3241 | 3241 | 4 | 0 | fully static |
| `p3_string_methods` | 3248 | 3248 | 4 | 0 | fully static |
| `p3_typeof` | 3240 | 3240 | 4 | 0 | fully static |
| `p4_dir_list` | 3239 | 3239 | 3 | 0 | fully static |
| `p4_file_lines` | 887 | 887 | 3 | 0 | fully static |
| `p4_file_read` | 889 | 889 | 3 | 0 | fully static |
| `p4_file_write` | 891 | 891 | 4 | 0 | fully static |
| `p4_os_env` | 885 | 885 | 3 | 0 | fully static |
| `p4_os_name` | 883 | 883 | 3 | 0 | fully static |
| `p4_time_clock` | 884 | 884 | 3 | 0 | fully static |
| `p5_cross_file` | 891 | 891 | 4 | 0 | fully static |
| `p5_enum` | 884 | 884 | 4 | 0 | fully static |
| `p5_inner_class` | 890 | 890 | 4 | 0 | fully static |
| `p5_is_as` | 890 | 890 | 4 | 0 | fully static |
| `p5_lambda` | 885 | 885 | 4 | 0 | fully static |
| `p7_numeric` | 900 | 900 | 4 | 0 | fully static |
| `p7_numeric_special` | 890 | 890 | 4 | 0 | fully static |
| `p8_random` | 899 | 899 | 4 | 0 | fully static |

合计：79 条用例，analyzed 165107，dynamic tier 416，blocker 0。
所有用例均为 fully static；dynamic tier 计为已登记的运行时类型值，不视为缺口。
