# Dynamic slots 台账

> 本文件由 `pnpm ledger:generate` 从 `tmp/forms/*/coverage.txt` 生成；运行前需先执行 `pnpm forms:check`。
> `in dynamic tier` 是 scriptc 对“仅在运行时确定类型的值”的分类，不等于 blocker。每行 coverage 均以 `--fail-on=blockers` 运行且 exit 0，报告含 `fully static — all analyzed statements compile to native code`。

| 用例 | analyzed | statically | dynamic tier | blocker | 结论 |
| --- | ---: | ---: | ---: | ---: | --- |
| `p0_hello` | 1299 | 1299 | 4 | 0 | fully static |
| `p10_approx` | 1302 | 1302 | 4 | 0 | fully static |
| `p10_constants` | 1304 | 1304 | 4 | 0 | fully static |
| `p10_exp_interp` | 1306 | 1306 | 4 | 0 | fully static |
| `p10_modular` | 1302 | 1302 | 4 | 0 | fully static |
| `p10_random_extra` | 1305 | 1305 | 4 | 0 | fully static |
| `p10_scalar_variants` | 1307 | 1307 | 4 | 0 | fully static |
| `p10_trig` | 1302 | 1302 | 4 | 0 | fully static |
| `p11_print_family` | 1302 | 1302 | 4 | 0 | fully static |
| `p11_printerr` | 1300 | 1300 | 4 | 0 | fully static |
| `p11_string_convert` | 1302 | 1302 | 4 | 0 | fully static |
| `p11_string_query` | 1304 | 1304 | 4 | 0 | fully static |
| `p11_string_transform` | 1304 | 1304 | 4 | 0 | fully static |
| `p12_array_basic` | 4262 | 4262 | 5 | 0 | fully static |
| `p12_array_callable` | 4288 | 4288 | 5 | 0 | fully static |
| `p12_dict_ext` | 4254 | 4254 | 4 | 0 | fully static |
| `p12_json` | 4255 | 4255 | 9 | 0 | fully static |
| `p13_color_core` | 4294 | 4294 | 8 | 0 | fully static |
| `p13_packed_byte_basic` | 4285 | 4285 | 4 | 0 | fully static |
| `p13_packed_byte_codec` | 4287 | 4287 | 4 | 0 | fully static |
| `p13_packed_float32` | 4285 | 4285 | 4 | 0 | fully static |
| `p13_packed_int32` | 4289 | 4289 | 4 | 0 | fully static |
| `p13_packed_string` | 4293 | 4293 | 5 | 0 | fully static |
| `p13_rect2_core` | 4281 | 4281 | 34 | 0 | fully static |
| `p13_rect2i_core` | 4282 | 4282 | 34 | 0 | fully static |
| `p13_vector2_core` | 4276 | 4276 | 8 | 0 | fully static |
| `p13_vector2i_core` | 4274 | 4274 | 8 | 0 | fully static |
| `p13_vector3_core` | 4275 | 4275 | 10 | 0 | fully static |
| `p13_vector3i_core` | 4270 | 4270 | 10 | 0 | fully static |
| `p14_dir_ext` | 4268 | 4268 | 3 | 0 | fully static |
| `p14_file_ext` | 4311 | 4311 | 3 | 0 | fully static |
| `p14_os_info` | 1310 | 1310 | 3 | 0 | fully static |
| `p14_time_convert` | 4269 | 4269 | 4 | 0 | fully static |
| `p14_time_system` | 4269 | 4269 | 3 | 0 | fully static |
| `p15_array_ext` | 4294 | 4294 | 5 | 0 | fully static |
| `p15_dict_ext` | 4260 | 4260 | 4 | 0 | fully static |
| `p15_packed64` | 4282 | 4282 | 4 | 0 | fully static |
| `p15_string_ext` | 4258 | 4258 | 4 | 0 | fully static |
| `p16_vector4_core` | 4276 | 4276 | 12 | 0 | fully static |
| `p16_vector4i_core` | 4270 | 4270 | 12 | 0 | fully static |
| `p17_plane_core` | 4267 | 4267 | 4 | 0 | fully static |
| `p17_quaternion_core` | 4266 | 4266 | 4 | 0 | fully static |
| `p18_packed_vec` | 4284 | 4284 | 6 | 0 | fully static |
| `p18_packed_vec4_color` | 4280 | 4280 | 4 | 0 | fully static |
| `p19_file_hash` | 1307 | 1307 | 3 | 0 | fully static |
| `p19_string_hash` | 4256 | 4256 | 4 | 0 | fully static |
| `p1_assert` | 1300 | 1300 | 4 | 0 | fully static |
| `p1_control` | 1315 | 1315 | 4 | 0 | fully static |
| `p1_functions` | 1304 | 1304 | 4 | 0 | fully static |
| `p1_literals` | 1302 | 1302 | 4 | 0 | fully static |
| `p1_operators` | 1304 | 1304 | 4 | 0 | fully static |
| `p1_short_circuit` | 1307 | 1307 | 4 | 0 | fully static |
| `p1_vars_const` | 1303 | 1303 | 4 | 0 | fully static |
| `p20_string_format` | 4267 | 4267 | 4 | 0 | fully static |
| `p21_string_encoding` | 4253 | 4253 | 4 | 0 | fully static |
| `p22_vector_methods` | 4264 | 4264 | 8 | 0 | fully static |
| `p23_string_case` | 4250 | 4250 | 4 | 0 | fully static |
| `p2_array` | 4253 | 4253 | 4 | 0 | fully static |
| `p2_dict` | 4252 | 4252 | 4 | 0 | fully static |
| `p2_int_safe` | 1300 | 1300 | 4 | 0 | fully static |
| `p2_typed_array` | 4248 | 4248 | 4 | 0 | fully static |
| `p2_variant` | 4251 | 4251 | 4 | 0 | fully static |
| `p3_array_methods` | 4259 | 4259 | 5 | 0 | fully static |
| `p3_dict_methods` | 4252 | 4252 | 4 | 0 | fully static |
| `p3_float` | 1301 | 1301 | 4 | 0 | fully static |
| `p3_format_numbers` | 1304 | 1304 | 4 | 0 | fully static |
| `p3_format_strings` | 4250 | 4250 | 4 | 0 | fully static |
| `p3_int` | 1300 | 1300 | 4 | 0 | fully static |
| `p3_range` | 4249 | 4249 | 4 | 0 | fully static |
| `p3_str` | 4248 | 4248 | 4 | 0 | fully static |
| `p3_string_methods` | 4255 | 4255 | 4 | 0 | fully static |
| `p3_typeof` | 4247 | 4247 | 4 | 0 | fully static |
| `p4_dir_list` | 4246 | 4246 | 3 | 0 | fully static |
| `p4_file_lines` | 1303 | 1303 | 3 | 0 | fully static |
| `p4_file_read` | 1305 | 1305 | 3 | 0 | fully static |
| `p4_file_write` | 1307 | 1307 | 4 | 0 | fully static |
| `p4_os_env` | 1301 | 1301 | 3 | 0 | fully static |
| `p4_os_name` | 1299 | 1299 | 3 | 0 | fully static |
| `p4_time_clock` | 1300 | 1300 | 3 | 0 | fully static |
| `p5_cross_file` | 1307 | 1307 | 4 | 0 | fully static |
| `p5_enum` | 1300 | 1300 | 4 | 0 | fully static |
| `p5_inner_class` | 1306 | 1306 | 4 | 0 | fully static |
| `p5_is_as` | 1306 | 1306 | 4 | 0 | fully static |
| `p5_lambda` | 1301 | 1301 | 4 | 0 | fully static |
| `p7_numeric` | 1316 | 1316 | 4 | 0 | fully static |
| `p7_numeric_special` | 1306 | 1306 | 4 | 0 | fully static |
| `p8_random` | 1315 | 1315 | 4 | 0 | fully static |

合计：87 条用例，analyzed 252772，dynamic tier 453，blocker 0。
所有用例均为 fully static；dynamic tier 计为已登记的运行时类型值，不视为缺口。
