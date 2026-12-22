# Dynamic slots 台账

> 本文件由 `pnpm ledger:generate` 从 `tmp/forms/*/coverage.txt` 生成；运行前需先执行 `pnpm forms:check`。
> `in dynamic tier` 是 scriptc 对“仅在运行时确定类型的值”的分类，不等于 blocker。每行 coverage 均以 `--fail-on=blockers` 运行且 exit 0，报告含 `fully static — all analyzed statements compile to native code`。

| 用例 | analyzed | statically | dynamic tier | blocker | 结论 |
| --- | ---: | ---: | ---: | ---: | --- |
| `p0_hello` | 1089 | 1089 | 4 | 0 | fully static |
| `p10_approx` | 1092 | 1092 | 4 | 0 | fully static |
| `p10_constants` | 1094 | 1094 | 4 | 0 | fully static |
| `p10_exp_interp` | 1096 | 1096 | 4 | 0 | fully static |
| `p10_modular` | 1092 | 1092 | 4 | 0 | fully static |
| `p10_random_extra` | 1095 | 1095 | 4 | 0 | fully static |
| `p10_scalar_variants` | 1097 | 1097 | 4 | 0 | fully static |
| `p10_trig` | 1092 | 1092 | 4 | 0 | fully static |
| `p11_print_family` | 1092 | 1092 | 4 | 0 | fully static |
| `p11_printerr` | 1090 | 1090 | 4 | 0 | fully static |
| `p11_string_convert` | 1092 | 1092 | 4 | 0 | fully static |
| `p11_string_query` | 1094 | 1094 | 4 | 0 | fully static |
| `p11_string_transform` | 1094 | 1094 | 4 | 0 | fully static |
| `p12_array_basic` | 3941 | 3941 | 5 | 0 | fully static |
| `p12_array_callable` | 3967 | 3967 | 5 | 0 | fully static |
| `p12_dict_ext` | 3933 | 3933 | 4 | 0 | fully static |
| `p12_json` | 3934 | 3934 | 9 | 0 | fully static |
| `p13_color_core` | 3973 | 3973 | 8 | 0 | fully static |
| `p13_packed_byte_basic` | 3964 | 3964 | 4 | 0 | fully static |
| `p13_packed_byte_codec` | 3966 | 3966 | 4 | 0 | fully static |
| `p13_packed_float32` | 3964 | 3964 | 4 | 0 | fully static |
| `p13_packed_int32` | 3968 | 3968 | 4 | 0 | fully static |
| `p13_packed_string` | 3972 | 3972 | 5 | 0 | fully static |
| `p13_rect2_core` | 3960 | 3960 | 34 | 0 | fully static |
| `p13_rect2i_core` | 3961 | 3961 | 34 | 0 | fully static |
| `p13_vector2_core` | 3955 | 3955 | 8 | 0 | fully static |
| `p13_vector2i_core` | 3953 | 3953 | 8 | 0 | fully static |
| `p13_vector3_core` | 3954 | 3954 | 10 | 0 | fully static |
| `p13_vector3i_core` | 3949 | 3949 | 10 | 0 | fully static |
| `p14_dir_ext` | 3947 | 3947 | 3 | 0 | fully static |
| `p14_file_ext` | 3990 | 3990 | 3 | 0 | fully static |
| `p14_os_info` | 1100 | 1100 | 3 | 0 | fully static |
| `p14_time_convert` | 3948 | 3948 | 4 | 0 | fully static |
| `p14_time_system` | 3948 | 3948 | 3 | 0 | fully static |
| `p15_array_ext` | 3973 | 3973 | 5 | 0 | fully static |
| `p15_dict_ext` | 3939 | 3939 | 4 | 0 | fully static |
| `p15_packed64` | 3961 | 3961 | 4 | 0 | fully static |
| `p15_string_ext` | 3937 | 3937 | 4 | 0 | fully static |
| `p16_vector4_core` | 3955 | 3955 | 12 | 0 | fully static |
| `p16_vector4i_core` | 3949 | 3949 | 12 | 0 | fully static |
| `p17_plane_core` | 3946 | 3946 | 4 | 0 | fully static |
| `p17_quaternion_core` | 3945 | 3945 | 4 | 0 | fully static |
| `p18_packed_vec` | 3963 | 3963 | 6 | 0 | fully static |
| `p18_packed_vec4_color` | 3959 | 3959 | 4 | 0 | fully static |
| `p19_file_hash` | 1097 | 1097 | 3 | 0 | fully static |
| `p19_string_hash` | 3935 | 3935 | 4 | 0 | fully static |
| `p1_assert` | 1090 | 1090 | 4 | 0 | fully static |
| `p1_control` | 1105 | 1105 | 4 | 0 | fully static |
| `p1_functions` | 1094 | 1094 | 4 | 0 | fully static |
| `p1_literals` | 1092 | 1092 | 4 | 0 | fully static |
| `p1_operators` | 1094 | 1094 | 4 | 0 | fully static |
| `p1_short_circuit` | 1097 | 1097 | 4 | 0 | fully static |
| `p1_vars_const` | 1093 | 1093 | 4 | 0 | fully static |
| `p2_array` | 3932 | 3932 | 4 | 0 | fully static |
| `p2_dict` | 3931 | 3931 | 4 | 0 | fully static |
| `p2_int_safe` | 1090 | 1090 | 4 | 0 | fully static |
| `p2_typed_array` | 3927 | 3927 | 4 | 0 | fully static |
| `p2_variant` | 3930 | 3930 | 4 | 0 | fully static |
| `p3_array_methods` | 3938 | 3938 | 5 | 0 | fully static |
| `p3_dict_methods` | 3931 | 3931 | 4 | 0 | fully static |
| `p3_float` | 1091 | 1091 | 4 | 0 | fully static |
| `p3_format_numbers` | 1094 | 1094 | 4 | 0 | fully static |
| `p3_format_strings` | 3929 | 3929 | 4 | 0 | fully static |
| `p3_int` | 1090 | 1090 | 4 | 0 | fully static |
| `p3_range` | 3928 | 3928 | 4 | 0 | fully static |
| `p3_str` | 3927 | 3927 | 4 | 0 | fully static |
| `p3_string_methods` | 3934 | 3934 | 4 | 0 | fully static |
| `p3_typeof` | 3926 | 3926 | 4 | 0 | fully static |
| `p4_dir_list` | 3925 | 3925 | 3 | 0 | fully static |
| `p4_file_lines` | 1093 | 1093 | 3 | 0 | fully static |
| `p4_file_read` | 1095 | 1095 | 3 | 0 | fully static |
| `p4_file_write` | 1097 | 1097 | 4 | 0 | fully static |
| `p4_os_env` | 1091 | 1091 | 3 | 0 | fully static |
| `p4_os_name` | 1089 | 1089 | 3 | 0 | fully static |
| `p4_time_clock` | 1090 | 1090 | 3 | 0 | fully static |
| `p5_cross_file` | 1097 | 1097 | 4 | 0 | fully static |
| `p5_enum` | 1090 | 1090 | 4 | 0 | fully static |
| `p5_inner_class` | 1096 | 1096 | 4 | 0 | fully static |
| `p5_is_as` | 1096 | 1096 | 4 | 0 | fully static |
| `p5_lambda` | 1091 | 1091 | 4 | 0 | fully static |
| `p7_numeric` | 1106 | 1106 | 4 | 0 | fully static |
| `p7_numeric_special` | 1096 | 1096 | 4 | 0 | fully static |
| `p8_random` | 1105 | 1105 | 4 | 0 | fully static |

合计：83 条用例，analyzed 213535，dynamic tier 433，blocker 0。
所有用例均为 fully static；dynamic tier 计为已登记的运行时类型值，不视为缺口。
