# Dynamic slots 台账

> 本文件由 `pnpm ledger:generate` 从 `tmp/forms/*/coverage.txt` 生成；运行前需先执行 `pnpm forms:check`。
> `in dynamic tier` 是 scriptc 对“仅在运行时确定类型的值”的分类，不等于 blocker。每行 coverage 均以 `--fail-on=blockers` 运行且 exit 0，报告含 `fully static — all analyzed statements compile to native code`。

| 用例 | analyzed | statically | dynamic tier | blocker | 结论 |
| --- | ---: | ---: | ---: | ---: | --- |
| `p0_hello` | 787 | 787 | 4 | 0 | fully static |
| `p10_approx` | 790 | 790 | 4 | 0 | fully static |
| `p10_constants` | 792 | 792 | 4 | 0 | fully static |
| `p10_exp_interp` | 794 | 794 | 4 | 0 | fully static |
| `p10_modular` | 790 | 790 | 4 | 0 | fully static |
| `p10_random_extra` | 793 | 793 | 4 | 0 | fully static |
| `p10_scalar_variants` | 795 | 795 | 4 | 0 | fully static |
| `p10_trig` | 790 | 790 | 4 | 0 | fully static |
| `p11_print_family` | 790 | 790 | 4 | 0 | fully static |
| `p11_printerr` | 788 | 788 | 4 | 0 | fully static |
| `p11_string_convert` | 790 | 790 | 4 | 0 | fully static |
| `p11_string_query` | 792 | 792 | 4 | 0 | fully static |
| `p11_string_transform` | 792 | 792 | 4 | 0 | fully static |
| `p12_array_basic` | 2439 | 2439 | 5 | 0 | fully static |
| `p12_array_callable` | 2465 | 2465 | 5 | 0 | fully static |
| `p12_dict_ext` | 2431 | 2431 | 4 | 0 | fully static |
| `p12_json` | 2432 | 2432 | 9 | 0 | fully static |
| `p13_color_core` | 2471 | 2471 | 8 | 0 | fully static |
| `p13_packed_byte_basic` | 2462 | 2462 | 4 | 0 | fully static |
| `p13_packed_byte_codec` | 2464 | 2464 | 4 | 0 | fully static |
| `p13_packed_float32` | 2462 | 2462 | 4 | 0 | fully static |
| `p13_packed_int32` | 2466 | 2466 | 4 | 0 | fully static |
| `p13_packed_string` | 2470 | 2470 | 5 | 0 | fully static |
| `p13_rect2_core` | 2458 | 2458 | 34 | 0 | fully static |
| `p13_rect2i_core` | 2459 | 2459 | 34 | 0 | fully static |
| `p13_vector2_core` | 2453 | 2453 | 8 | 0 | fully static |
| `p13_vector2i_core` | 2451 | 2451 | 8 | 0 | fully static |
| `p13_vector3_core` | 2452 | 2452 | 10 | 0 | fully static |
| `p13_vector3i_core` | 2447 | 2447 | 10 | 0 | fully static |
| `p14_dir_ext` | 2445 | 2445 | 3 | 0 | fully static |
| `p14_file_ext` | 2488 | 2488 | 3 | 0 | fully static |
| `p14_os_info` | 798 | 798 | 3 | 0 | fully static |
| `p14_time_convert` | 2446 | 2446 | 4 | 0 | fully static |
| `p14_time_system` | 2446 | 2446 | 3 | 0 | fully static |
| `p1_assert` | 788 | 788 | 4 | 0 | fully static |
| `p1_control` | 803 | 803 | 4 | 0 | fully static |
| `p1_functions` | 792 | 792 | 4 | 0 | fully static |
| `p1_literals` | 790 | 790 | 4 | 0 | fully static |
| `p1_operators` | 792 | 792 | 4 | 0 | fully static |
| `p1_short_circuit` | 795 | 795 | 4 | 0 | fully static |
| `p1_vars_const` | 791 | 791 | 4 | 0 | fully static |
| `p2_array` | 2430 | 2430 | 4 | 0 | fully static |
| `p2_dict` | 2429 | 2429 | 4 | 0 | fully static |
| `p2_int_safe` | 788 | 788 | 4 | 0 | fully static |
| `p2_typed_array` | 2425 | 2425 | 4 | 0 | fully static |
| `p2_variant` | 2428 | 2428 | 4 | 0 | fully static |
| `p3_array_methods` | 2436 | 2436 | 5 | 0 | fully static |
| `p3_dict_methods` | 2429 | 2429 | 4 | 0 | fully static |
| `p3_float` | 789 | 789 | 4 | 0 | fully static |
| `p3_format_numbers` | 792 | 792 | 4 | 0 | fully static |
| `p3_format_strings` | 2427 | 2427 | 4 | 0 | fully static |
| `p3_int` | 788 | 788 | 4 | 0 | fully static |
| `p3_range` | 2426 | 2426 | 4 | 0 | fully static |
| `p3_str` | 2425 | 2425 | 4 | 0 | fully static |
| `p3_string_methods` | 2432 | 2432 | 4 | 0 | fully static |
| `p3_typeof` | 2424 | 2424 | 4 | 0 | fully static |
| `p4_dir_list` | 2423 | 2423 | 3 | 0 | fully static |
| `p4_file_lines` | 791 | 791 | 3 | 0 | fully static |
| `p4_file_read` | 793 | 793 | 3 | 0 | fully static |
| `p4_file_write` | 795 | 795 | 4 | 0 | fully static |
| `p4_os_env` | 789 | 789 | 3 | 0 | fully static |
| `p4_os_name` | 787 | 787 | 3 | 0 | fully static |
| `p4_time_clock` | 788 | 788 | 3 | 0 | fully static |
| `p5_cross_file` | 795 | 795 | 4 | 0 | fully static |
| `p5_enum` | 788 | 788 | 4 | 0 | fully static |
| `p5_inner_class` | 794 | 794 | 4 | 0 | fully static |
| `p5_is_as` | 794 | 794 | 4 | 0 | fully static |
| `p5_lambda` | 789 | 789 | 4 | 0 | fully static |
| `p7_numeric` | 804 | 804 | 4 | 0 | fully static |
| `p7_numeric_special` | 794 | 794 | 4 | 0 | fully static |
| `p8_random` | 803 | 803 | 4 | 0 | fully static |

合计：71 条用例，analyzed 109134，dynamic tier 367，blocker 0。
所有用例均为 fully static；dynamic tier 计为已登记的运行时类型值，不视为缺口。
