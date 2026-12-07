# Dynamic slots 台账

> 本文件由 `pnpm ledger:generate` 从 `tmp/forms/*/coverage.txt` 生成；运行前需先执行 `pnpm forms:check`。
> `in dynamic tier` 是 scriptc 对“仅在运行时确定类型的值”的分类，不等于 blocker。每行 coverage 均以 `--fail-on=blockers` 运行且 exit 0，报告含 `fully static — all analyzed statements compile to native code`。

| 用例 | analyzed | statically | dynamic tier | blocker | 结论 |
| --- | ---: | ---: | ---: | ---: | --- |
| `p0_hello` | 298 | 298 | 1 | 0 | fully static |
| `p10_approx` | 301 | 301 | 1 | 0 | fully static |
| `p10_constants` | 302 | 302 | 1 | 0 | fully static |
| `p10_exp_interp` | 304 | 304 | 1 | 0 | fully static |
| `p10_modular` | 300 | 300 | 1 | 0 | fully static |
| `p10_random_extra` | 303 | 303 | 1 | 0 | fully static |
| `p10_scalar_variants` | 305 | 305 | 1 | 0 | fully static |
| `p10_trig` | 300 | 300 | 1 | 0 | fully static |
| `p1_assert` | 299 | 299 | 1 | 0 | fully static |
| `p1_control` | 314 | 314 | 1 | 0 | fully static |
| `p1_functions` | 303 | 303 | 1 | 0 | fully static |
| `p1_literals` | 300 | 300 | 1 | 0 | fully static |
| `p1_operators` | 302 | 302 | 1 | 0 | fully static |
| `p1_short_circuit` | 306 | 306 | 1 | 0 | fully static |
| `p1_vars_const` | 302 | 302 | 1 | 0 | fully static |
| `p2_array` | 453 | 453 | 1 | 0 | fully static |
| `p2_dict` | 452 | 452 | 1 | 0 | fully static |
| `p2_int_safe` | 299 | 299 | 1 | 0 | fully static |
| `p2_typed_array` | 448 | 448 | 1 | 0 | fully static |
| `p2_variant` | 451 | 451 | 1 | 0 | fully static |
| `p3_array_methods` | 459 | 459 | 2 | 0 | fully static |
| `p3_dict_methods` | 452 | 452 | 1 | 0 | fully static |
| `p3_float` | 299 | 299 | 1 | 0 | fully static |
| `p3_format_numbers` | 302 | 302 | 1 | 0 | fully static |
| `p3_format_strings` | 450 | 450 | 1 | 0 | fully static |
| `p3_int` | 299 | 299 | 1 | 0 | fully static |
| `p3_range` | 449 | 449 | 1 | 0 | fully static |
| `p3_str` | 448 | 448 | 1 | 0 | fully static |
| `p3_string_methods` | 455 | 455 | 1 | 0 | fully static |
| `p3_typeof` | 448 | 448 | 1 | 0 | fully static |
| `p4_dir_list` | 446 | 446 | 0 | 0 | fully static |
| `p4_file_lines` | 302 | 302 | 0 | 0 | fully static |
| `p4_file_read` | 304 | 304 | 0 | 0 | fully static |
| `p4_file_write` | 306 | 306 | 1 | 0 | fully static |
| `p4_os_env` | 300 | 300 | 0 | 0 | fully static |
| `p4_os_name` | 298 | 298 | 0 | 0 | fully static |
| `p4_time_clock` | 299 | 299 | 0 | 0 | fully static |
| `p5_cross_file` | 306 | 306 | 1 | 0 | fully static |
| `p5_enum` | 299 | 299 | 1 | 0 | fully static |
| `p5_inner_class` | 305 | 305 | 1 | 0 | fully static |
| `p5_is_as` | 305 | 305 | 1 | 0 | fully static |
| `p5_lambda` | 300 | 300 | 1 | 0 | fully static |
| `p7_numeric` | 314 | 314 | 1 | 0 | fully static |
| `p7_numeric_special` | 304 | 304 | 1 | 0 | fully static |
| `p8_random` | 313 | 313 | 1 | 0 | fully static |

合计：45 条用例，analyzed 15404，dynamic tier 40，blocker 0。
所有用例均为 fully static；dynamic tier 计为已登记的运行时类型值，不视为缺口。
