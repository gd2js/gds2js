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
| `p12_array_basic` | 3977 | 3977 | 5 | 0 | fully static |
| `p12_array_callable` | 4003 | 4003 | 5 | 0 | fully static |
| `p12_dict_ext` | 3969 | 3969 | 4 | 0 | fully static |
| `p12_json` | 3970 | 3970 | 9 | 0 | fully static |
| `p13_color_core` | 4009 | 4009 | 8 | 0 | fully static |
| `p13_packed_byte_basic` | 4000 | 4000 | 4 | 0 | fully static |
| `p13_packed_byte_codec` | 4002 | 4002 | 4 | 0 | fully static |
| `p13_packed_float32` | 4000 | 4000 | 4 | 0 | fully static |
| `p13_packed_int32` | 4004 | 4004 | 4 | 0 | fully static |
| `p13_packed_string` | 4008 | 4008 | 5 | 0 | fully static |
| `p13_rect2_core` | 3996 | 3996 | 34 | 0 | fully static |
| `p13_rect2i_core` | 3997 | 3997 | 34 | 0 | fully static |
| `p13_vector2_core` | 3991 | 3991 | 8 | 0 | fully static |
| `p13_vector2i_core` | 3989 | 3989 | 8 | 0 | fully static |
| `p13_vector3_core` | 3990 | 3990 | 10 | 0 | fully static |
| `p13_vector3i_core` | 3985 | 3985 | 10 | 0 | fully static |
| `p14_dir_ext` | 3983 | 3983 | 3 | 0 | fully static |
| `p14_file_ext` | 4026 | 4026 | 3 | 0 | fully static |
| `p14_os_info` | 1100 | 1100 | 3 | 0 | fully static |
| `p14_time_convert` | 3984 | 3984 | 4 | 0 | fully static |
| `p14_time_system` | 3984 | 3984 | 3 | 0 | fully static |
| `p15_array_ext` | 4009 | 4009 | 5 | 0 | fully static |
| `p15_dict_ext` | 3975 | 3975 | 4 | 0 | fully static |
| `p15_packed64` | 3997 | 3997 | 4 | 0 | fully static |
| `p15_string_ext` | 3973 | 3973 | 4 | 0 | fully static |
| `p16_vector4_core` | 3991 | 3991 | 12 | 0 | fully static |
| `p16_vector4i_core` | 3985 | 3985 | 12 | 0 | fully static |
| `p17_plane_core` | 3982 | 3982 | 4 | 0 | fully static |
| `p17_quaternion_core` | 3981 | 3981 | 4 | 0 | fully static |
| `p18_packed_vec` | 3999 | 3999 | 6 | 0 | fully static |
| `p18_packed_vec4_color` | 3995 | 3995 | 4 | 0 | fully static |
| `p19_file_hash` | 1097 | 1097 | 3 | 0 | fully static |
| `p19_string_hash` | 3971 | 3971 | 4 | 0 | fully static |
| `p1_assert` | 1090 | 1090 | 4 | 0 | fully static |
| `p1_control` | 1105 | 1105 | 4 | 0 | fully static |
| `p1_functions` | 1094 | 1094 | 4 | 0 | fully static |
| `p1_literals` | 1092 | 1092 | 4 | 0 | fully static |
| `p1_operators` | 1094 | 1094 | 4 | 0 | fully static |
| `p1_short_circuit` | 1097 | 1097 | 4 | 0 | fully static |
| `p1_vars_const` | 1093 | 1093 | 4 | 0 | fully static |
| `p20_string_format` | 3982 | 3982 | 4 | 0 | fully static |
| `p2_array` | 3968 | 3968 | 4 | 0 | fully static |
| `p2_dict` | 3967 | 3967 | 4 | 0 | fully static |
| `p2_int_safe` | 1090 | 1090 | 4 | 0 | fully static |
| `p2_typed_array` | 3963 | 3963 | 4 | 0 | fully static |
| `p2_variant` | 3966 | 3966 | 4 | 0 | fully static |
| `p3_array_methods` | 3974 | 3974 | 5 | 0 | fully static |
| `p3_dict_methods` | 3967 | 3967 | 4 | 0 | fully static |
| `p3_float` | 1091 | 1091 | 4 | 0 | fully static |
| `p3_format_numbers` | 1094 | 1094 | 4 | 0 | fully static |
| `p3_format_strings` | 3965 | 3965 | 4 | 0 | fully static |
| `p3_int` | 1090 | 1090 | 4 | 0 | fully static |
| `p3_range` | 3964 | 3964 | 4 | 0 | fully static |
| `p3_str` | 3963 | 3963 | 4 | 0 | fully static |
| `p3_string_methods` | 3970 | 3970 | 4 | 0 | fully static |
| `p3_typeof` | 3962 | 3962 | 4 | 0 | fully static |
| `p4_dir_list` | 3961 | 3961 | 3 | 0 | fully static |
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

合计：84 条用例，analyzed 219065，dynamic tier 437，blocker 0。
所有用例均为 fully static；dynamic tier 计为已登记的运行时类型值，不视为缺口。
