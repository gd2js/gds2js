# Dynamic slots 台账

> 本文件由 `pnpm ledger:generate` 从 `tmp/forms/*/coverage.txt` 生成；运行前需先执行 `pnpm forms:check`。
> `in dynamic tier` 是 scriptc 对“仅在运行时确定类型的值”的分类，不等于 blocker。每行 coverage 均以 `--fail-on=blockers` 运行且 exit 0，报告含 `fully static — all analyzed statements compile to native code`。

| 用例 | analyzed | statically | dynamic tier | blocker | 结论 |
| --- | ---: | ---: | ---: | ---: | --- |
| `p0_hello` | 165 | 165 | 1 | 0 | fully static |
| `p1_assert` | 166 | 166 | 1 | 0 | fully static |
| `p1_control` | 181 | 181 | 1 | 0 | fully static |
| `p1_functions` | 170 | 170 | 1 | 0 | fully static |
| `p1_literals` | 167 | 167 | 1 | 0 | fully static |
| `p1_operators` | 169 | 169 | 1 | 0 | fully static |
| `p1_short_circuit` | 173 | 173 | 1 | 0 | fully static |
| `p1_vars_const` | 169 | 169 | 1 | 0 | fully static |
| `p2_array` | 320 | 320 | 1 | 0 | fully static |
| `p2_dict` | 319 | 319 | 1 | 0 | fully static |
| `p2_int_safe` | 166 | 166 | 1 | 0 | fully static |
| `p2_typed_array` | 315 | 315 | 1 | 0 | fully static |
| `p2_variant` | 318 | 318 | 1 | 0 | fully static |
| `p3_array_methods` | 326 | 326 | 2 | 0 | fully static |
| `p3_dict_methods` | 319 | 319 | 1 | 0 | fully static |
| `p3_float` | 166 | 166 | 1 | 0 | fully static |
| `p3_format_numbers` | 169 | 169 | 1 | 0 | fully static |
| `p3_format_strings` | 317 | 317 | 1 | 0 | fully static |
| `p3_int` | 166 | 166 | 1 | 0 | fully static |
| `p3_range` | 316 | 316 | 1 | 0 | fully static |
| `p3_str` | 315 | 315 | 1 | 0 | fully static |
| `p3_string_methods` | 322 | 322 | 1 | 0 | fully static |
| `p3_typeof` | 315 | 315 | 1 | 0 | fully static |
| `p4_dir_list` | 313 | 313 | 0 | 0 | fully static |
| `p4_file_lines` | 169 | 169 | 0 | 0 | fully static |
| `p4_file_read` | 171 | 171 | 0 | 0 | fully static |
| `p4_file_write` | 173 | 173 | 1 | 0 | fully static |
| `p4_os_env` | 167 | 167 | 0 | 0 | fully static |
| `p4_os_name` | 165 | 165 | 0 | 0 | fully static |
| `p4_time_clock` | 166 | 166 | 0 | 0 | fully static |
| `p5_cross_file` | 173 | 173 | 1 | 0 | fully static |
| `p5_enum` | 166 | 166 | 1 | 0 | fully static |
| `p5_inner_class` | 172 | 172 | 1 | 0 | fully static |
| `p5_is_as` | 172 | 172 | 1 | 0 | fully static |
| `p5_lambda` | 167 | 167 | 1 | 0 | fully static |
| `p7_numeric` | 181 | 181 | 1 | 0 | fully static |
| `p7_numeric_special` | 171 | 171 | 1 | 0 | fully static |

合计：37 条用例，analyzed 8055，dynamic tier 32，blocker 0。
所有用例均为 fully static；dynamic tier 计为已登记的运行时类型值，不视为缺口。
