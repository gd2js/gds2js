# Dynamic slots 台账

> 本文件由 `pnpm ledger:generate` 从 `tmp/forms/*/coverage.txt` 生成；运行前需先执行 `pnpm forms:check`。
> `in dynamic tier` 是 scriptc 对“仅在运行时确定类型的值”的分类，不等于 blocker。每行 coverage 均以 `--fail-on=blockers` 运行且 exit 0，报告含 `fully static — all analyzed statements compile to native code`。

| 用例 | analyzed | statically | dynamic tier | blocker | 结论 |
| --- | ---: | ---: | ---: | ---: | --- |
| `p0_hello` | 158 | 158 | 1 | 0 | fully static |
| `p1_assert` | 159 | 159 | 1 | 0 | fully static |
| `p1_control` | 174 | 174 | 1 | 0 | fully static |
| `p1_functions` | 163 | 163 | 1 | 0 | fully static |
| `p1_literals` | 160 | 160 | 1 | 0 | fully static |
| `p1_operators` | 162 | 162 | 1 | 0 | fully static |
| `p1_short_circuit` | 166 | 166 | 1 | 0 | fully static |
| `p1_vars_const` | 162 | 162 | 1 | 0 | fully static |
| `p2_array` | 313 | 313 | 1 | 0 | fully static |
| `p2_dict` | 312 | 312 | 1 | 0 | fully static |
| `p2_int_safe` | 159 | 159 | 1 | 0 | fully static |
| `p2_typed_array` | 308 | 308 | 1 | 0 | fully static |
| `p2_variant` | 311 | 311 | 1 | 0 | fully static |
| `p3_array_methods` | 319 | 319 | 2 | 0 | fully static |
| `p3_dict_methods` | 312 | 312 | 1 | 0 | fully static |
| `p3_float` | 159 | 159 | 1 | 0 | fully static |
| `p3_format_numbers` | 162 | 162 | 1 | 0 | fully static |
| `p3_format_strings` | 310 | 310 | 1 | 0 | fully static |
| `p3_int` | 159 | 159 | 1 | 0 | fully static |
| `p3_range` | 309 | 309 | 1 | 0 | fully static |
| `p3_str` | 308 | 308 | 1 | 0 | fully static |
| `p3_string_methods` | 315 | 315 | 1 | 0 | fully static |
| `p3_typeof` | 308 | 308 | 1 | 0 | fully static |
| `p4_dir_list` | 306 | 306 | 0 | 0 | fully static |
| `p4_file_lines` | 162 | 162 | 0 | 0 | fully static |
| `p4_file_read` | 164 | 164 | 0 | 0 | fully static |
| `p4_file_write` | 166 | 166 | 1 | 0 | fully static |
| `p4_os_env` | 160 | 160 | 0 | 0 | fully static |
| `p4_os_name` | 158 | 158 | 0 | 0 | fully static |
| `p4_time_clock` | 159 | 159 | 0 | 0 | fully static |
| `p5_cross_file` | 166 | 166 | 1 | 0 | fully static |
| `p5_enum` | 159 | 159 | 1 | 0 | fully static |
| `p5_inner_class` | 165 | 165 | 1 | 0 | fully static |
| `p5_is_as` | 165 | 165 | 1 | 0 | fully static |
| `p5_lambda` | 160 | 160 | 1 | 0 | fully static |

合计：35 条用例，analyzed 7458，dynamic tier 30，blocker 0。
所有用例均为 fully static；dynamic tier 计为已登记的运行时类型值，不视为缺口。
