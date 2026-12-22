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
| `p12_array_basic` | 4335 | 4335 | 5 | 0 | fully static |
| `p12_array_callable` | 4361 | 4361 | 5 | 0 | fully static |
| `p12_dict_ext` | 4327 | 4327 | 4 | 0 | fully static |
| `p12_json` | 4328 | 4328 | 9 | 0 | fully static |
| `p13_color_core` | 4367 | 4367 | 8 | 0 | fully static |
| `p13_packed_byte_basic` | 4358 | 4358 | 4 | 0 | fully static |
| `p13_packed_byte_codec` | 4360 | 4360 | 4 | 0 | fully static |
| `p13_packed_float32` | 4358 | 4358 | 4 | 0 | fully static |
| `p13_packed_int32` | 4362 | 4362 | 4 | 0 | fully static |
| `p13_packed_string` | 4366 | 4366 | 5 | 0 | fully static |
| `p13_rect2_core` | 4354 | 4354 | 34 | 0 | fully static |
| `p13_rect2i_core` | 4355 | 4355 | 34 | 0 | fully static |
| `p13_vector2_core` | 4349 | 4349 | 8 | 0 | fully static |
| `p13_vector2i_core` | 4347 | 4347 | 8 | 0 | fully static |
| `p13_vector3_core` | 4348 | 4348 | 10 | 0 | fully static |
| `p13_vector3i_core` | 4343 | 4343 | 10 | 0 | fully static |
| `p14_dir_ext` | 4341 | 4341 | 3 | 0 | fully static |
| `p14_file_ext` | 4384 | 4384 | 3 | 0 | fully static |
| `p14_os_info` | 1310 | 1310 | 3 | 0 | fully static |
| `p14_time_convert` | 4342 | 4342 | 4 | 0 | fully static |
| `p14_time_system` | 4342 | 4342 | 3 | 0 | fully static |
| `p15_array_ext` | 4367 | 4367 | 5 | 0 | fully static |
| `p15_dict_ext` | 4333 | 4333 | 4 | 0 | fully static |
| `p15_packed64` | 4355 | 4355 | 4 | 0 | fully static |
| `p15_string_ext` | 4331 | 4331 | 4 | 0 | fully static |
| `p16_vector4_core` | 4349 | 4349 | 12 | 0 | fully static |
| `p16_vector4i_core` | 4343 | 4343 | 12 | 0 | fully static |
| `p17_plane_core` | 4340 | 4340 | 4 | 0 | fully static |
| `p17_quaternion_core` | 4339 | 4339 | 4 | 0 | fully static |
| `p18_packed_vec` | 4357 | 4357 | 6 | 0 | fully static |
| `p18_packed_vec4_color` | 4353 | 4353 | 4 | 0 | fully static |
| `p19_file_hash` | 1307 | 1307 | 3 | 0 | fully static |
| `p19_string_hash` | 4329 | 4329 | 4 | 0 | fully static |
| `p1_assert` | 1300 | 1300 | 4 | 0 | fully static |
| `p1_control` | 1315 | 1315 | 4 | 0 | fully static |
| `p1_functions` | 1304 | 1304 | 4 | 0 | fully static |
| `p1_literals` | 1302 | 1302 | 4 | 0 | fully static |
| `p1_operators` | 1304 | 1304 | 4 | 0 | fully static |
| `p1_short_circuit` | 1307 | 1307 | 4 | 0 | fully static |
| `p1_vars_const` | 1303 | 1303 | 4 | 0 | fully static |
| `p20_string_format` | 4340 | 4340 | 4 | 0 | fully static |
| `p21_string_encoding` | 4326 | 4326 | 4 | 0 | fully static |
| `p22_vector_methods` | 4337 | 4337 | 8 | 0 | fully static |
| `p23_string_case` | 4323 | 4323 | 4 | 0 | fully static |
| `p24_vector_geometry` | 4340 | 4340 | 6 | 0 | fully static |
| `p2_array` | 4326 | 4326 | 4 | 0 | fully static |
| `p2_dict` | 4325 | 4325 | 4 | 0 | fully static |
| `p2_int_safe` | 1300 | 1300 | 4 | 0 | fully static |
| `p2_typed_array` | 4321 | 4321 | 4 | 0 | fully static |
| `p2_variant` | 4324 | 4324 | 4 | 0 | fully static |
| `p3_array_methods` | 4332 | 4332 | 5 | 0 | fully static |
| `p3_dict_methods` | 4325 | 4325 | 4 | 0 | fully static |
| `p3_float` | 1301 | 1301 | 4 | 0 | fully static |
| `p3_format_numbers` | 1304 | 1304 | 4 | 0 | fully static |
| `p3_format_strings` | 4323 | 4323 | 4 | 0 | fully static |
| `p3_int` | 1300 | 1300 | 4 | 0 | fully static |
| `p3_range` | 4322 | 4322 | 4 | 0 | fully static |
| `p3_str` | 4321 | 4321 | 4 | 0 | fully static |
| `p3_string_methods` | 4328 | 4328 | 4 | 0 | fully static |
| `p3_typeof` | 4320 | 4320 | 4 | 0 | fully static |
| `p4_dir_list` | 4319 | 4319 | 3 | 0 | fully static |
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

合计：88 条用例，analyzed 260543，dynamic tier 459，blocker 0。
所有用例均为 fully static；dynamic tier 计为已登记的运行时类型值，不视为缺口。
