# Dynamic slots 台账

> 本文件由 `pnpm ledger:generate` 从 `tmp/forms/*/coverage.txt` 生成；运行前需先执行 `pnpm forms:check`。
> `in dynamic tier` 是 scriptc 对“仅在运行时确定类型的值”的分类，不等于 blocker。每行 coverage 均以 `--fail-on=blockers` 运行且 exit 0，报告含 `fully static — all analyzed statements compile to native code`。

| 用例 | analyzed | statically | dynamic tier | blocker | 结论 |
| --- | ---: | ---: | ---: | ---: | --- |
| `p0_hello` | 1187 | 1187 | 4 | 0 | fully static |
| `p10_approx` | 1190 | 1190 | 4 | 0 | fully static |
| `p10_constants` | 1192 | 1192 | 4 | 0 | fully static |
| `p10_exp_interp` | 1194 | 1194 | 4 | 0 | fully static |
| `p10_modular` | 1190 | 1190 | 4 | 0 | fully static |
| `p10_random_extra` | 1193 | 1193 | 4 | 0 | fully static |
| `p10_scalar_variants` | 1195 | 1195 | 4 | 0 | fully static |
| `p10_trig` | 1190 | 1190 | 4 | 0 | fully static |
| `p11_print_family` | 1190 | 1190 | 4 | 0 | fully static |
| `p11_printerr` | 1188 | 1188 | 4 | 0 | fully static |
| `p11_string_convert` | 1190 | 1190 | 4 | 0 | fully static |
| `p11_string_query` | 1192 | 1192 | 4 | 0 | fully static |
| `p11_string_transform` | 1192 | 1192 | 4 | 0 | fully static |
| `p12_array_basic` | 4075 | 4075 | 5 | 0 | fully static |
| `p12_array_callable` | 4101 | 4101 | 5 | 0 | fully static |
| `p12_dict_ext` | 4067 | 4067 | 4 | 0 | fully static |
| `p12_json` | 4068 | 4068 | 9 | 0 | fully static |
| `p13_color_core` | 4107 | 4107 | 8 | 0 | fully static |
| `p13_packed_byte_basic` | 4098 | 4098 | 4 | 0 | fully static |
| `p13_packed_byte_codec` | 4100 | 4100 | 4 | 0 | fully static |
| `p13_packed_float32` | 4098 | 4098 | 4 | 0 | fully static |
| `p13_packed_int32` | 4102 | 4102 | 4 | 0 | fully static |
| `p13_packed_string` | 4106 | 4106 | 5 | 0 | fully static |
| `p13_rect2_core` | 4094 | 4094 | 34 | 0 | fully static |
| `p13_rect2i_core` | 4095 | 4095 | 34 | 0 | fully static |
| `p13_vector2_core` | 4089 | 4089 | 8 | 0 | fully static |
| `p13_vector2i_core` | 4087 | 4087 | 8 | 0 | fully static |
| `p13_vector3_core` | 4088 | 4088 | 10 | 0 | fully static |
| `p13_vector3i_core` | 4083 | 4083 | 10 | 0 | fully static |
| `p14_dir_ext` | 4081 | 4081 | 3 | 0 | fully static |
| `p14_file_ext` | 4124 | 4124 | 3 | 0 | fully static |
| `p14_os_info` | 1198 | 1198 | 3 | 0 | fully static |
| `p14_time_convert` | 4082 | 4082 | 4 | 0 | fully static |
| `p14_time_system` | 4082 | 4082 | 3 | 0 | fully static |
| `p15_array_ext` | 4107 | 4107 | 5 | 0 | fully static |
| `p15_dict_ext` | 4073 | 4073 | 4 | 0 | fully static |
| `p15_packed64` | 4095 | 4095 | 4 | 0 | fully static |
| `p15_string_ext` | 4071 | 4071 | 4 | 0 | fully static |
| `p16_vector4_core` | 4089 | 4089 | 12 | 0 | fully static |
| `p16_vector4i_core` | 4083 | 4083 | 12 | 0 | fully static |
| `p17_plane_core` | 4080 | 4080 | 4 | 0 | fully static |
| `p17_quaternion_core` | 4079 | 4079 | 4 | 0 | fully static |
| `p18_packed_vec` | 4097 | 4097 | 6 | 0 | fully static |
| `p18_packed_vec4_color` | 4093 | 4093 | 4 | 0 | fully static |
| `p19_file_hash` | 1195 | 1195 | 3 | 0 | fully static |
| `p19_string_hash` | 4069 | 4069 | 4 | 0 | fully static |
| `p1_assert` | 1188 | 1188 | 4 | 0 | fully static |
| `p1_control` | 1203 | 1203 | 4 | 0 | fully static |
| `p1_functions` | 1192 | 1192 | 4 | 0 | fully static |
| `p1_literals` | 1190 | 1190 | 4 | 0 | fully static |
| `p1_operators` | 1192 | 1192 | 4 | 0 | fully static |
| `p1_short_circuit` | 1195 | 1195 | 4 | 0 | fully static |
| `p1_vars_const` | 1191 | 1191 | 4 | 0 | fully static |
| `p20_string_format` | 4080 | 4080 | 4 | 0 | fully static |
| `p21_string_encoding` | 4066 | 4066 | 4 | 0 | fully static |
| `p2_array` | 4066 | 4066 | 4 | 0 | fully static |
| `p2_dict` | 4065 | 4065 | 4 | 0 | fully static |
| `p2_int_safe` | 1188 | 1188 | 4 | 0 | fully static |
| `p2_typed_array` | 4061 | 4061 | 4 | 0 | fully static |
| `p2_variant` | 4064 | 4064 | 4 | 0 | fully static |
| `p3_array_methods` | 4072 | 4072 | 5 | 0 | fully static |
| `p3_dict_methods` | 4065 | 4065 | 4 | 0 | fully static |
| `p3_float` | 1189 | 1189 | 4 | 0 | fully static |
| `p3_format_numbers` | 1192 | 1192 | 4 | 0 | fully static |
| `p3_format_strings` | 4063 | 4063 | 4 | 0 | fully static |
| `p3_int` | 1188 | 1188 | 4 | 0 | fully static |
| `p3_range` | 4062 | 4062 | 4 | 0 | fully static |
| `p3_str` | 4061 | 4061 | 4 | 0 | fully static |
| `p3_string_methods` | 4068 | 4068 | 4 | 0 | fully static |
| `p3_typeof` | 4060 | 4060 | 4 | 0 | fully static |
| `p4_dir_list` | 4059 | 4059 | 3 | 0 | fully static |
| `p4_file_lines` | 1191 | 1191 | 3 | 0 | fully static |
| `p4_file_read` | 1193 | 1193 | 3 | 0 | fully static |
| `p4_file_write` | 1195 | 1195 | 4 | 0 | fully static |
| `p4_os_env` | 1189 | 1189 | 3 | 0 | fully static |
| `p4_os_name` | 1187 | 1187 | 3 | 0 | fully static |
| `p4_time_clock` | 1188 | 1188 | 3 | 0 | fully static |
| `p5_cross_file` | 1195 | 1195 | 4 | 0 | fully static |
| `p5_enum` | 1188 | 1188 | 4 | 0 | fully static |
| `p5_inner_class` | 1194 | 1194 | 4 | 0 | fully static |
| `p5_is_as` | 1194 | 1194 | 4 | 0 | fully static |
| `p5_lambda` | 1189 | 1189 | 4 | 0 | fully static |
| `p7_numeric` | 1204 | 1204 | 4 | 0 | fully static |
| `p7_numeric_special` | 1194 | 1194 | 4 | 0 | fully static |
| `p8_random` | 1203 | 1203 | 4 | 0 | fully static |

合计：85 条用例，analyzed 231363，dynamic tier 441，blocker 0。
所有用例均为 fully static；dynamic tier 计为已登记的运行时类型值，不视为缺口。
