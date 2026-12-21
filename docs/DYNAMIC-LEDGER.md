# Dynamic slots 台账

> 本文件由 `pnpm ledger:generate` 从 `tmp/forms/*/coverage.txt` 生成；运行前需先执行 `pnpm forms:check`。
> `in dynamic tier` 是 scriptc 对“仅在运行时确定类型的值”的分类，不等于 blocker。每行 coverage 均以 `--fail-on=blockers` 运行且 exit 0，报告含 `fully static — all analyzed statements compile to native code`。

| 用例 | analyzed | statically | dynamic tier | blocker | 结论 |
| --- | ---: | ---: | ---: | ---: | --- |
| `p0_hello` | 863 | 863 | 4 | 0 | fully static |
| `p10_approx` | 866 | 866 | 4 | 0 | fully static |
| `p10_constants` | 868 | 868 | 4 | 0 | fully static |
| `p10_exp_interp` | 870 | 870 | 4 | 0 | fully static |
| `p10_modular` | 866 | 866 | 4 | 0 | fully static |
| `p10_random_extra` | 869 | 869 | 4 | 0 | fully static |
| `p10_scalar_variants` | 871 | 871 | 4 | 0 | fully static |
| `p10_trig` | 866 | 866 | 4 | 0 | fully static |
| `p11_print_family` | 866 | 866 | 4 | 0 | fully static |
| `p11_printerr` | 864 | 864 | 4 | 0 | fully static |
| `p11_string_convert` | 866 | 866 | 4 | 0 | fully static |
| `p11_string_query` | 868 | 868 | 4 | 0 | fully static |
| `p11_string_transform` | 868 | 868 | 4 | 0 | fully static |
| `p12_array_basic` | 3015 | 3015 | 5 | 0 | fully static |
| `p12_array_callable` | 3041 | 3041 | 5 | 0 | fully static |
| `p12_dict_ext` | 3007 | 3007 | 4 | 0 | fully static |
| `p12_json` | 3008 | 3008 | 9 | 0 | fully static |
| `p13_color_core` | 3047 | 3047 | 8 | 0 | fully static |
| `p13_packed_byte_basic` | 3038 | 3038 | 4 | 0 | fully static |
| `p13_packed_byte_codec` | 3040 | 3040 | 4 | 0 | fully static |
| `p13_packed_float32` | 3038 | 3038 | 4 | 0 | fully static |
| `p13_packed_int32` | 3042 | 3042 | 4 | 0 | fully static |
| `p13_packed_string` | 3046 | 3046 | 5 | 0 | fully static |
| `p13_rect2_core` | 3034 | 3034 | 34 | 0 | fully static |
| `p13_rect2i_core` | 3035 | 3035 | 34 | 0 | fully static |
| `p13_vector2_core` | 3029 | 3029 | 8 | 0 | fully static |
| `p13_vector2i_core` | 3027 | 3027 | 8 | 0 | fully static |
| `p13_vector3_core` | 3028 | 3028 | 10 | 0 | fully static |
| `p13_vector3i_core` | 3023 | 3023 | 10 | 0 | fully static |
| `p14_dir_ext` | 3021 | 3021 | 3 | 0 | fully static |
| `p14_file_ext` | 3064 | 3064 | 3 | 0 | fully static |
| `p14_os_info` | 874 | 874 | 3 | 0 | fully static |
| `p14_time_convert` | 3022 | 3022 | 4 | 0 | fully static |
| `p14_time_system` | 3022 | 3022 | 3 | 0 | fully static |
| `p15_array_ext` | 3047 | 3047 | 5 | 0 | fully static |
| `p15_dict_ext` | 3013 | 3013 | 4 | 0 | fully static |
| `p15_packed64` | 3035 | 3035 | 4 | 0 | fully static |
| `p15_string_ext` | 3011 | 3011 | 4 | 0 | fully static |
| `p16_vector4_core` | 3029 | 3029 | 12 | 0 | fully static |
| `p16_vector4i_core` | 3023 | 3023 | 12 | 0 | fully static |
| `p1_assert` | 864 | 864 | 4 | 0 | fully static |
| `p1_control` | 879 | 879 | 4 | 0 | fully static |
| `p1_functions` | 868 | 868 | 4 | 0 | fully static |
| `p1_literals` | 866 | 866 | 4 | 0 | fully static |
| `p1_operators` | 868 | 868 | 4 | 0 | fully static |
| `p1_short_circuit` | 871 | 871 | 4 | 0 | fully static |
| `p1_vars_const` | 867 | 867 | 4 | 0 | fully static |
| `p2_array` | 3006 | 3006 | 4 | 0 | fully static |
| `p2_dict` | 3005 | 3005 | 4 | 0 | fully static |
| `p2_int_safe` | 864 | 864 | 4 | 0 | fully static |
| `p2_typed_array` | 3001 | 3001 | 4 | 0 | fully static |
| `p2_variant` | 3004 | 3004 | 4 | 0 | fully static |
| `p3_array_methods` | 3012 | 3012 | 5 | 0 | fully static |
| `p3_dict_methods` | 3005 | 3005 | 4 | 0 | fully static |
| `p3_float` | 865 | 865 | 4 | 0 | fully static |
| `p3_format_numbers` | 868 | 868 | 4 | 0 | fully static |
| `p3_format_strings` | 3003 | 3003 | 4 | 0 | fully static |
| `p3_int` | 864 | 864 | 4 | 0 | fully static |
| `p3_range` | 3002 | 3002 | 4 | 0 | fully static |
| `p3_str` | 3001 | 3001 | 4 | 0 | fully static |
| `p3_string_methods` | 3008 | 3008 | 4 | 0 | fully static |
| `p3_typeof` | 3000 | 3000 | 4 | 0 | fully static |
| `p4_dir_list` | 2999 | 2999 | 3 | 0 | fully static |
| `p4_file_lines` | 867 | 867 | 3 | 0 | fully static |
| `p4_file_read` | 869 | 869 | 3 | 0 | fully static |
| `p4_file_write` | 871 | 871 | 4 | 0 | fully static |
| `p4_os_env` | 865 | 865 | 3 | 0 | fully static |
| `p4_os_name` | 863 | 863 | 3 | 0 | fully static |
| `p4_time_clock` | 864 | 864 | 3 | 0 | fully static |
| `p5_cross_file` | 871 | 871 | 4 | 0 | fully static |
| `p5_enum` | 864 | 864 | 4 | 0 | fully static |
| `p5_inner_class` | 870 | 870 | 4 | 0 | fully static |
| `p5_is_as` | 870 | 870 | 4 | 0 | fully static |
| `p5_lambda` | 865 | 865 | 4 | 0 | fully static |
| `p7_numeric` | 880 | 880 | 4 | 0 | fully static |
| `p7_numeric_special` | 870 | 870 | 4 | 0 | fully static |
| `p8_random` | 879 | 879 | 4 | 0 | fully static |

合计：77 条用例，analyzed 148688，dynamic tier 408，blocker 0。
所有用例均为 fully static；dynamic tier 计为已登记的运行时类型值，不视为缺口。
