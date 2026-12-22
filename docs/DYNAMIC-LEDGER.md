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
| `p12_array_basic` | 4150 | 4150 | 5 | 0 | fully static |
| `p12_array_callable` | 4176 | 4176 | 5 | 0 | fully static |
| `p12_dict_ext` | 4142 | 4142 | 4 | 0 | fully static |
| `p12_json` | 4143 | 4143 | 9 | 0 | fully static |
| `p13_color_core` | 4182 | 4182 | 8 | 0 | fully static |
| `p13_packed_byte_basic` | 4173 | 4173 | 4 | 0 | fully static |
| `p13_packed_byte_codec` | 4175 | 4175 | 4 | 0 | fully static |
| `p13_packed_float32` | 4173 | 4173 | 4 | 0 | fully static |
| `p13_packed_int32` | 4177 | 4177 | 4 | 0 | fully static |
| `p13_packed_string` | 4181 | 4181 | 5 | 0 | fully static |
| `p13_rect2_core` | 4169 | 4169 | 34 | 0 | fully static |
| `p13_rect2i_core` | 4170 | 4170 | 34 | 0 | fully static |
| `p13_vector2_core` | 4164 | 4164 | 8 | 0 | fully static |
| `p13_vector2i_core` | 4162 | 4162 | 8 | 0 | fully static |
| `p13_vector3_core` | 4163 | 4163 | 10 | 0 | fully static |
| `p13_vector3i_core` | 4158 | 4158 | 10 | 0 | fully static |
| `p14_dir_ext` | 4156 | 4156 | 3 | 0 | fully static |
| `p14_file_ext` | 4199 | 4199 | 3 | 0 | fully static |
| `p14_os_info` | 1198 | 1198 | 3 | 0 | fully static |
| `p14_time_convert` | 4157 | 4157 | 4 | 0 | fully static |
| `p14_time_system` | 4157 | 4157 | 3 | 0 | fully static |
| `p15_array_ext` | 4182 | 4182 | 5 | 0 | fully static |
| `p15_dict_ext` | 4148 | 4148 | 4 | 0 | fully static |
| `p15_packed64` | 4170 | 4170 | 4 | 0 | fully static |
| `p15_string_ext` | 4146 | 4146 | 4 | 0 | fully static |
| `p16_vector4_core` | 4164 | 4164 | 12 | 0 | fully static |
| `p16_vector4i_core` | 4158 | 4158 | 12 | 0 | fully static |
| `p17_plane_core` | 4155 | 4155 | 4 | 0 | fully static |
| `p17_quaternion_core` | 4154 | 4154 | 4 | 0 | fully static |
| `p18_packed_vec` | 4172 | 4172 | 6 | 0 | fully static |
| `p18_packed_vec4_color` | 4168 | 4168 | 4 | 0 | fully static |
| `p19_file_hash` | 1195 | 1195 | 3 | 0 | fully static |
| `p19_string_hash` | 4144 | 4144 | 4 | 0 | fully static |
| `p1_assert` | 1188 | 1188 | 4 | 0 | fully static |
| `p1_control` | 1203 | 1203 | 4 | 0 | fully static |
| `p1_functions` | 1192 | 1192 | 4 | 0 | fully static |
| `p1_literals` | 1190 | 1190 | 4 | 0 | fully static |
| `p1_operators` | 1192 | 1192 | 4 | 0 | fully static |
| `p1_short_circuit` | 1195 | 1195 | 4 | 0 | fully static |
| `p1_vars_const` | 1191 | 1191 | 4 | 0 | fully static |
| `p20_string_format` | 4155 | 4155 | 4 | 0 | fully static |
| `p21_string_encoding` | 4141 | 4141 | 4 | 0 | fully static |
| `p22_vector_methods` | 4152 | 4152 | 8 | 0 | fully static |
| `p2_array` | 4141 | 4141 | 4 | 0 | fully static |
| `p2_dict` | 4140 | 4140 | 4 | 0 | fully static |
| `p2_int_safe` | 1188 | 1188 | 4 | 0 | fully static |
| `p2_typed_array` | 4136 | 4136 | 4 | 0 | fully static |
| `p2_variant` | 4139 | 4139 | 4 | 0 | fully static |
| `p3_array_methods` | 4147 | 4147 | 5 | 0 | fully static |
| `p3_dict_methods` | 4140 | 4140 | 4 | 0 | fully static |
| `p3_float` | 1189 | 1189 | 4 | 0 | fully static |
| `p3_format_numbers` | 1192 | 1192 | 4 | 0 | fully static |
| `p3_format_strings` | 4138 | 4138 | 4 | 0 | fully static |
| `p3_int` | 1188 | 1188 | 4 | 0 | fully static |
| `p3_range` | 4137 | 4137 | 4 | 0 | fully static |
| `p3_str` | 4136 | 4136 | 4 | 0 | fully static |
| `p3_string_methods` | 4143 | 4143 | 4 | 0 | fully static |
| `p3_typeof` | 4135 | 4135 | 4 | 0 | fully static |
| `p4_dir_list` | 4134 | 4134 | 3 | 0 | fully static |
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

合计：86 条用例，analyzed 238890，dynamic tier 449，blocker 0。
所有用例均为 fully static；dynamic tier 计为已登记的运行时类型值，不视为缺口。
