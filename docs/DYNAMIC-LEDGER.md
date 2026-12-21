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
| `p12_array_basic` | 2829 | 2829 | 5 | 0 | fully static |
| `p12_array_callable` | 2855 | 2855 | 5 | 0 | fully static |
| `p12_dict_ext` | 2821 | 2821 | 4 | 0 | fully static |
| `p12_json` | 2822 | 2822 | 9 | 0 | fully static |
| `p13_color_core` | 2861 | 2861 | 8 | 0 | fully static |
| `p13_packed_byte_basic` | 2852 | 2852 | 4 | 0 | fully static |
| `p13_packed_byte_codec` | 2854 | 2854 | 4 | 0 | fully static |
| `p13_packed_float32` | 2852 | 2852 | 4 | 0 | fully static |
| `p13_packed_int32` | 2856 | 2856 | 4 | 0 | fully static |
| `p13_packed_string` | 2860 | 2860 | 5 | 0 | fully static |
| `p13_rect2_core` | 2848 | 2848 | 34 | 0 | fully static |
| `p13_rect2i_core` | 2849 | 2849 | 34 | 0 | fully static |
| `p13_vector2_core` | 2843 | 2843 | 8 | 0 | fully static |
| `p13_vector2i_core` | 2841 | 2841 | 8 | 0 | fully static |
| `p13_vector3_core` | 2842 | 2842 | 10 | 0 | fully static |
| `p13_vector3i_core` | 2837 | 2837 | 10 | 0 | fully static |
| `p14_dir_ext` | 2835 | 2835 | 3 | 0 | fully static |
| `p14_file_ext` | 2878 | 2878 | 3 | 0 | fully static |
| `p14_os_info` | 874 | 874 | 3 | 0 | fully static |
| `p14_time_convert` | 2836 | 2836 | 4 | 0 | fully static |
| `p14_time_system` | 2836 | 2836 | 3 | 0 | fully static |
| `p15_array_ext` | 2861 | 2861 | 5 | 0 | fully static |
| `p15_dict_ext` | 2827 | 2827 | 4 | 0 | fully static |
| `p15_packed64` | 2849 | 2849 | 4 | 0 | fully static |
| `p15_string_ext` | 2825 | 2825 | 4 | 0 | fully static |
| `p1_assert` | 864 | 864 | 4 | 0 | fully static |
| `p1_control` | 879 | 879 | 4 | 0 | fully static |
| `p1_functions` | 868 | 868 | 4 | 0 | fully static |
| `p1_literals` | 866 | 866 | 4 | 0 | fully static |
| `p1_operators` | 868 | 868 | 4 | 0 | fully static |
| `p1_short_circuit` | 871 | 871 | 4 | 0 | fully static |
| `p1_vars_const` | 867 | 867 | 4 | 0 | fully static |
| `p2_array` | 2820 | 2820 | 4 | 0 | fully static |
| `p2_dict` | 2819 | 2819 | 4 | 0 | fully static |
| `p2_int_safe` | 864 | 864 | 4 | 0 | fully static |
| `p2_typed_array` | 2815 | 2815 | 4 | 0 | fully static |
| `p2_variant` | 2818 | 2818 | 4 | 0 | fully static |
| `p3_array_methods` | 2826 | 2826 | 5 | 0 | fully static |
| `p3_dict_methods` | 2819 | 2819 | 4 | 0 | fully static |
| `p3_float` | 865 | 865 | 4 | 0 | fully static |
| `p3_format_numbers` | 868 | 868 | 4 | 0 | fully static |
| `p3_format_strings` | 2817 | 2817 | 4 | 0 | fully static |
| `p3_int` | 864 | 864 | 4 | 0 | fully static |
| `p3_range` | 2816 | 2816 | 4 | 0 | fully static |
| `p3_str` | 2815 | 2815 | 4 | 0 | fully static |
| `p3_string_methods` | 2822 | 2822 | 4 | 0 | fully static |
| `p3_typeof` | 2814 | 2814 | 4 | 0 | fully static |
| `p4_dir_list` | 2813 | 2813 | 3 | 0 | fully static |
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

合计：75 条用例，analyzed 135940，dynamic tier 384，blocker 0。
所有用例均为 fully static；dynamic tier 计为已登记的运行时类型值，不视为缺口。
