# Dynamic slots 台账

> 本文件由 `pnpm ledger:generate` 从 `tmp/forms/*/coverage.txt` 生成；运行前需先执行 `pnpm forms:check`。
> `in dynamic tier` 是 scriptc 对“仅在运行时确定类型的值”的分类，不等于 blocker。每行 coverage 均以 `--fail-on=blockers` 运行且 exit 0，报告含 `fully static — all analyzed statements compile to native code`。

| 用例 | analyzed | statically | dynamic tier | blocker | 结论 |
| --- | ---: | ---: | ---: | ---: | --- |
| `p0_hello` | 374 | 374 | 1 | 0 | fully static |
| `p10_approx` | 377 | 377 | 1 | 0 | fully static |
| `p10_constants` | 378 | 378 | 1 | 0 | fully static |
| `p10_exp_interp` | 380 | 380 | 1 | 0 | fully static |
| `p10_modular` | 376 | 376 | 1 | 0 | fully static |
| `p10_random_extra` | 379 | 379 | 1 | 0 | fully static |
| `p10_scalar_variants` | 381 | 381 | 1 | 0 | fully static |
| `p10_trig` | 376 | 376 | 1 | 0 | fully static |
| `p11_print_family` | 377 | 377 | 1 | 0 | fully static |
| `p11_printerr` | 375 | 375 | 1 | 0 | fully static |
| `p11_string_convert` | 376 | 376 | 1 | 0 | fully static |
| `p11_string_query` | 379 | 379 | 1 | 0 | fully static |
| `p11_string_transform` | 379 | 379 | 1 | 0 | fully static |
| `p12_array_basic` | 717 | 717 | 2 | 0 | fully static |
| `p12_array_callable` | 743 | 743 | 2 | 0 | fully static |
| `p12_dict_ext` | 709 | 709 | 1 | 0 | fully static |
| `p12_json` | 710 | 710 | 6 | 0 | fully static |
| `p1_assert` | 375 | 375 | 1 | 0 | fully static |
| `p1_control` | 390 | 390 | 1 | 0 | fully static |
| `p1_functions` | 379 | 379 | 1 | 0 | fully static |
| `p1_literals` | 376 | 376 | 1 | 0 | fully static |
| `p1_operators` | 378 | 378 | 1 | 0 | fully static |
| `p1_short_circuit` | 382 | 382 | 1 | 0 | fully static |
| `p1_vars_const` | 378 | 378 | 1 | 0 | fully static |
| `p2_array` | 708 | 708 | 1 | 0 | fully static |
| `p2_dict` | 707 | 707 | 1 | 0 | fully static |
| `p2_int_safe` | 375 | 375 | 1 | 0 | fully static |
| `p2_typed_array` | 703 | 703 | 1 | 0 | fully static |
| `p2_variant` | 706 | 706 | 1 | 0 | fully static |
| `p3_array_methods` | 714 | 714 | 2 | 0 | fully static |
| `p3_dict_methods` | 707 | 707 | 1 | 0 | fully static |
| `p3_float` | 375 | 375 | 1 | 0 | fully static |
| `p3_format_numbers` | 378 | 378 | 1 | 0 | fully static |
| `p3_format_strings` | 705 | 705 | 1 | 0 | fully static |
| `p3_int` | 375 | 375 | 1 | 0 | fully static |
| `p3_range` | 704 | 704 | 1 | 0 | fully static |
| `p3_str` | 703 | 703 | 1 | 0 | fully static |
| `p3_string_methods` | 710 | 710 | 1 | 0 | fully static |
| `p3_typeof` | 703 | 703 | 1 | 0 | fully static |
| `p4_dir_list` | 701 | 701 | 0 | 0 | fully static |
| `p4_file_lines` | 378 | 378 | 0 | 0 | fully static |
| `p4_file_read` | 380 | 380 | 0 | 0 | fully static |
| `p4_file_write` | 382 | 382 | 1 | 0 | fully static |
| `p4_os_env` | 376 | 376 | 0 | 0 | fully static |
| `p4_os_name` | 374 | 374 | 0 | 0 | fully static |
| `p4_time_clock` | 375 | 375 | 0 | 0 | fully static |
| `p5_cross_file` | 382 | 382 | 1 | 0 | fully static |
| `p5_enum` | 375 | 375 | 1 | 0 | fully static |
| `p5_inner_class` | 381 | 381 | 1 | 0 | fully static |
| `p5_is_as` | 381 | 381 | 1 | 0 | fully static |
| `p5_lambda` | 376 | 376 | 1 | 0 | fully static |
| `p7_numeric` | 390 | 390 | 1 | 0 | fully static |
| `p7_numeric_special` | 380 | 380 | 1 | 0 | fully static |
| `p8_random` | 389 | 389 | 1 | 0 | fully static |

合计：54 条用例，analyzed 25737，dynamic tier 56，blocker 0。
所有用例均为 fully static；dynamic tier 计为已登记的运行时类型值，不视为缺口。
