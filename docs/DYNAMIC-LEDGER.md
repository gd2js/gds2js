# Dynamic slots 台账

> 本文件由 `pnpm ledger:generate` 从 `tmp/forms/*/coverage.txt` 生成；运行前需先执行 `pnpm forms:check`。
> `in dynamic tier` 是 scriptc 对“仅在运行时确定类型的值”的分类，不等于 blocker。每行 coverage 均以 `--fail-on=blockers` 运行且 exit 0，报告含 `fully static — all analyzed statements compile to native code`。

| 用例 | analyzed | statically | dynamic tier | blocker | 结论 |
| --- | ---: | ---: | ---: | ---: | --- |
| `p0_hello` | 381 | 381 | 1 | 0 | fully static |
| `p10_approx` | 384 | 384 | 1 | 0 | fully static |
| `p10_constants` | 386 | 386 | 1 | 0 | fully static |
| `p10_exp_interp` | 388 | 388 | 1 | 0 | fully static |
| `p10_modular` | 384 | 384 | 1 | 0 | fully static |
| `p10_random_extra` | 387 | 387 | 1 | 0 | fully static |
| `p10_scalar_variants` | 389 | 389 | 1 | 0 | fully static |
| `p10_trig` | 384 | 384 | 1 | 0 | fully static |
| `p11_print_family` | 384 | 384 | 1 | 0 | fully static |
| `p11_printerr` | 382 | 382 | 1 | 0 | fully static |
| `p11_string_convert` | 384 | 384 | 1 | 0 | fully static |
| `p11_string_query` | 386 | 386 | 1 | 0 | fully static |
| `p11_string_transform` | 386 | 386 | 1 | 0 | fully static |
| `p12_array_basic` | 1132 | 1132 | 2 | 0 | fully static |
| `p12_array_callable` | 1158 | 1158 | 2 | 0 | fully static |
| `p12_dict_ext` | 1124 | 1124 | 1 | 0 | fully static |
| `p12_json` | 1125 | 1125 | 6 | 0 | fully static |
| `p13_packed_float32` | 1155 | 1155 | 1 | 0 | fully static |
| `p13_packed_int32` | 1159 | 1159 | 1 | 0 | fully static |
| `p13_packed_string` | 1163 | 1163 | 2 | 0 | fully static |
| `p1_assert` | 382 | 382 | 1 | 0 | fully static |
| `p1_control` | 397 | 397 | 1 | 0 | fully static |
| `p1_functions` | 386 | 386 | 1 | 0 | fully static |
| `p1_literals` | 384 | 384 | 1 | 0 | fully static |
| `p1_operators` | 386 | 386 | 1 | 0 | fully static |
| `p1_short_circuit` | 389 | 389 | 1 | 0 | fully static |
| `p1_vars_const` | 385 | 385 | 1 | 0 | fully static |
| `p2_array` | 1123 | 1123 | 1 | 0 | fully static |
| `p2_dict` | 1122 | 1122 | 1 | 0 | fully static |
| `p2_int_safe` | 382 | 382 | 1 | 0 | fully static |
| `p2_typed_array` | 1118 | 1118 | 1 | 0 | fully static |
| `p2_variant` | 1121 | 1121 | 1 | 0 | fully static |
| `p3_array_methods` | 1129 | 1129 | 2 | 0 | fully static |
| `p3_dict_methods` | 1122 | 1122 | 1 | 0 | fully static |
| `p3_float` | 383 | 383 | 1 | 0 | fully static |
| `p3_format_numbers` | 386 | 386 | 1 | 0 | fully static |
| `p3_format_strings` | 1120 | 1120 | 1 | 0 | fully static |
| `p3_int` | 382 | 382 | 1 | 0 | fully static |
| `p3_range` | 1119 | 1119 | 1 | 0 | fully static |
| `p3_str` | 1118 | 1118 | 1 | 0 | fully static |
| `p3_string_methods` | 1125 | 1125 | 1 | 0 | fully static |
| `p3_typeof` | 1117 | 1117 | 1 | 0 | fully static |
| `p4_dir_list` | 1116 | 1116 | 0 | 0 | fully static |
| `p4_file_lines` | 385 | 385 | 0 | 0 | fully static |
| `p4_file_read` | 387 | 387 | 0 | 0 | fully static |
| `p4_file_write` | 389 | 389 | 1 | 0 | fully static |
| `p4_os_env` | 383 | 383 | 0 | 0 | fully static |
| `p4_os_name` | 381 | 381 | 0 | 0 | fully static |
| `p4_time_clock` | 382 | 382 | 0 | 0 | fully static |
| `p5_cross_file` | 389 | 389 | 1 | 0 | fully static |
| `p5_enum` | 382 | 382 | 1 | 0 | fully static |
| `p5_inner_class` | 388 | 388 | 1 | 0 | fully static |
| `p5_is_as` | 388 | 388 | 1 | 0 | fully static |
| `p5_lambda` | 383 | 383 | 1 | 0 | fully static |
| `p7_numeric` | 398 | 398 | 1 | 0 | fully static |
| `p7_numeric_special` | 388 | 388 | 1 | 0 | fully static |
| `p8_random` | 397 | 397 | 1 | 0 | fully static |

合计：57 条用例，analyzed 36133，dynamic tier 60，blocker 0。
所有用例均为 fully static；dynamic tier 计为已登记的运行时类型值，不视为缺口。
