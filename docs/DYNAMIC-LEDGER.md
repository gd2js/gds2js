# Dynamic slots 台账

> 本文件由 `pnpm ledger:generate` 从 `tmp/forms/*/coverage.txt` 生成；运行前需先执行 `pnpm forms:check`。
> `in dynamic tier` 是 scriptc 对“仅在运行时确定类型的值”的分类，不等于 blocker。每行 coverage 均以 `--fail-on=blockers` 运行且 exit 0，报告含 `fully static — all analyzed statements compile to native code`。

| 用例 | analyzed | statically | dynamic tier | blocker | 结论 |
| --- | ---: | ---: | ---: | ---: | --- |
| `p0_hello` | 203 | 203 | 1 | 0 | fully static |
| `p1_assert` | 204 | 204 | 1 | 0 | fully static |
| `p1_control` | 219 | 219 | 1 | 0 | fully static |
| `p1_functions` | 208 | 208 | 1 | 0 | fully static |
| `p1_literals` | 205 | 205 | 1 | 0 | fully static |
| `p1_operators` | 207 | 207 | 1 | 0 | fully static |
| `p1_short_circuit` | 211 | 211 | 1 | 0 | fully static |
| `p1_vars_const` | 207 | 207 | 1 | 0 | fully static |
| `p2_array` | 358 | 358 | 1 | 0 | fully static |
| `p2_dict` | 357 | 357 | 1 | 0 | fully static |
| `p2_int_safe` | 204 | 204 | 1 | 0 | fully static |
| `p2_typed_array` | 353 | 353 | 1 | 0 | fully static |
| `p2_variant` | 356 | 356 | 1 | 0 | fully static |
| `p3_array_methods` | 364 | 364 | 2 | 0 | fully static |
| `p3_dict_methods` | 357 | 357 | 1 | 0 | fully static |
| `p3_float` | 204 | 204 | 1 | 0 | fully static |
| `p3_format_numbers` | 207 | 207 | 1 | 0 | fully static |
| `p3_format_strings` | 355 | 355 | 1 | 0 | fully static |
| `p3_int` | 204 | 204 | 1 | 0 | fully static |
| `p3_range` | 354 | 354 | 1 | 0 | fully static |
| `p3_str` | 353 | 353 | 1 | 0 | fully static |
| `p3_string_methods` | 360 | 360 | 1 | 0 | fully static |
| `p3_typeof` | 353 | 353 | 1 | 0 | fully static |
| `p4_dir_list` | 351 | 351 | 0 | 0 | fully static |
| `p4_file_lines` | 207 | 207 | 0 | 0 | fully static |
| `p4_file_read` | 209 | 209 | 0 | 0 | fully static |
| `p4_file_write` | 211 | 211 | 1 | 0 | fully static |
| `p4_os_env` | 205 | 205 | 0 | 0 | fully static |
| `p4_os_name` | 203 | 203 | 0 | 0 | fully static |
| `p4_time_clock` | 204 | 204 | 0 | 0 | fully static |
| `p5_cross_file` | 211 | 211 | 1 | 0 | fully static |
| `p5_enum` | 204 | 204 | 1 | 0 | fully static |
| `p5_inner_class` | 210 | 210 | 1 | 0 | fully static |
| `p5_is_as` | 210 | 210 | 1 | 0 | fully static |
| `p5_lambda` | 205 | 205 | 1 | 0 | fully static |
| `p7_numeric` | 219 | 219 | 1 | 0 | fully static |
| `p7_numeric_special` | 209 | 209 | 1 | 0 | fully static |
| `p8_random` | 218 | 218 | 1 | 0 | fully static |

合计：38 条用例，analyzed 9679，dynamic tier 33，blocker 0。
所有用例均为 fully static；dynamic tier 计为已登记的运行时类型值，不视为缺口。
