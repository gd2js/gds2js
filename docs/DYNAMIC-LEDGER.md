# Dynamic slots 台账

> 本文件由 `pnpm ledger:generate` 从 `tmp/forms/*/coverage.txt` 生成；运行前需先执行 `pnpm forms:check`。
> `in dynamic tier` 是 scriptc 对“仅在运行时确定类型的值”的分类，不等于 blocker。每行 coverage 均以 `--fail-on=blockers` 运行且 exit 0，报告含 `fully static — all analyzed statements compile to native code`。

| 用例 | analyzed | statically | dynamic tier | blocker | 结论 |
| --- | ---: | ---: | ---: | ---: | --- |
| `p0_hello` | 408 | 408 | 1 | 0 | fully static |
| `p10_approx` | 411 | 411 | 1 | 0 | fully static |
| `p10_constants` | 413 | 413 | 1 | 0 | fully static |
| `p10_exp_interp` | 415 | 415 | 1 | 0 | fully static |
| `p10_modular` | 411 | 411 | 1 | 0 | fully static |
| `p10_random_extra` | 414 | 414 | 1 | 0 | fully static |
| `p10_scalar_variants` | 416 | 416 | 1 | 0 | fully static |
| `p10_trig` | 411 | 411 | 1 | 0 | fully static |
| `p11_print_family` | 411 | 411 | 1 | 0 | fully static |
| `p11_printerr` | 409 | 409 | 1 | 0 | fully static |
| `p11_string_convert` | 411 | 411 | 1 | 0 | fully static |
| `p11_string_query` | 413 | 413 | 1 | 0 | fully static |
| `p11_string_transform` | 413 | 413 | 1 | 0 | fully static |
| `p12_array_basic` | 1963 | 1963 | 2 | 0 | fully static |
| `p12_array_callable` | 1989 | 1989 | 2 | 0 | fully static |
| `p12_dict_ext` | 1955 | 1955 | 1 | 0 | fully static |
| `p12_json` | 1956 | 1956 | 6 | 0 | fully static |
| `p13_color_core` | 1995 | 1995 | 5 | 0 | fully static |
| `p13_packed_byte_basic` | 1986 | 1986 | 1 | 0 | fully static |
| `p13_packed_byte_codec` | 1988 | 1988 | 1 | 0 | fully static |
| `p13_packed_float32` | 1986 | 1986 | 1 | 0 | fully static |
| `p13_packed_int32` | 1990 | 1990 | 1 | 0 | fully static |
| `p13_packed_string` | 1994 | 1994 | 2 | 0 | fully static |
| `p13_rect2_core` | 1982 | 1982 | 31 | 0 | fully static |
| `p13_rect2i_core` | 1983 | 1983 | 31 | 0 | fully static |
| `p13_vector2_core` | 1977 | 1977 | 5 | 0 | fully static |
| `p13_vector2i_core` | 1975 | 1975 | 5 | 0 | fully static |
| `p13_vector3_core` | 1976 | 1976 | 7 | 0 | fully static |
| `p13_vector3i_core` | 1971 | 1971 | 7 | 0 | fully static |
| `p1_assert` | 409 | 409 | 1 | 0 | fully static |
| `p1_control` | 424 | 424 | 1 | 0 | fully static |
| `p1_functions` | 413 | 413 | 1 | 0 | fully static |
| `p1_literals` | 411 | 411 | 1 | 0 | fully static |
| `p1_operators` | 413 | 413 | 1 | 0 | fully static |
| `p1_short_circuit` | 416 | 416 | 1 | 0 | fully static |
| `p1_vars_const` | 412 | 412 | 1 | 0 | fully static |
| `p2_array` | 1954 | 1954 | 1 | 0 | fully static |
| `p2_dict` | 1953 | 1953 | 1 | 0 | fully static |
| `p2_int_safe` | 409 | 409 | 1 | 0 | fully static |
| `p2_typed_array` | 1949 | 1949 | 1 | 0 | fully static |
| `p2_variant` | 1952 | 1952 | 1 | 0 | fully static |
| `p3_array_methods` | 1960 | 1960 | 2 | 0 | fully static |
| `p3_dict_methods` | 1953 | 1953 | 1 | 0 | fully static |
| `p3_float` | 410 | 410 | 1 | 0 | fully static |
| `p3_format_numbers` | 413 | 413 | 1 | 0 | fully static |
| `p3_format_strings` | 1951 | 1951 | 1 | 0 | fully static |
| `p3_int` | 409 | 409 | 1 | 0 | fully static |
| `p3_range` | 1950 | 1950 | 1 | 0 | fully static |
| `p3_str` | 1949 | 1949 | 1 | 0 | fully static |
| `p3_string_methods` | 1956 | 1956 | 1 | 0 | fully static |
| `p3_typeof` | 1948 | 1948 | 1 | 0 | fully static |
| `p4_dir_list` | 1947 | 1947 | 0 | 0 | fully static |
| `p4_file_lines` | 412 | 412 | 0 | 0 | fully static |
| `p4_file_read` | 414 | 414 | 0 | 0 | fully static |
| `p4_file_write` | 416 | 416 | 1 | 0 | fully static |
| `p4_os_env` | 410 | 410 | 0 | 0 | fully static |
| `p4_os_name` | 408 | 408 | 0 | 0 | fully static |
| `p4_time_clock` | 409 | 409 | 0 | 0 | fully static |
| `p5_cross_file` | 416 | 416 | 1 | 0 | fully static |
| `p5_enum` | 409 | 409 | 1 | 0 | fully static |
| `p5_inner_class` | 415 | 415 | 1 | 0 | fully static |
| `p5_is_as` | 415 | 415 | 1 | 0 | fully static |
| `p5_lambda` | 410 | 410 | 1 | 0 | fully static |
| `p7_numeric` | 425 | 425 | 1 | 0 | fully static |
| `p7_numeric_special` | 415 | 415 | 1 | 0 | fully static |
| `p8_random` | 424 | 424 | 1 | 0 | fully static |

合计：66 条用例，analyzed 70781，dynamic tier 153，blocker 0。
所有用例均为 fully static；dynamic tier 计为已登记的运行时类型值，不视为缺口。
