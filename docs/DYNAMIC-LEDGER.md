# Dynamic slots 台账

> 本文件由 `pnpm ledger:generate` 从 `tmp/forms/*/coverage.txt` 生成；运行前需先执行 `pnpm forms:check`。
> `in dynamic tier` 是 scriptc 对“仅在运行时确定类型的值”的分类，不等于 blocker。每行 coverage 均以 `--fail-on=blockers` 运行且 exit 0，报告含 `fully static — all analyzed statements compile to native code`。

| 用例 | analyzed | statically | dynamic tier | blocker | 结论 |
| --- | ---: | ---: | ---: | ---: | --- |
| `p0_hello` | 883 | 883 | 4 | 0 | fully static |
| `p10_approx` | 886 | 886 | 4 | 0 | fully static |
| `p10_constants` | 888 | 888 | 4 | 0 | fully static |
| `p10_exp_interp` | 890 | 890 | 4 | 0 | fully static |
| `p10_modular` | 886 | 886 | 4 | 0 | fully static |
| `p10_random_extra` | 889 | 889 | 4 | 0 | fully static |
| `p10_scalar_variants` | 891 | 891 | 4 | 0 | fully static |
| `p10_trig` | 886 | 886 | 4 | 0 | fully static |
| `p11_print_family` | 886 | 886 | 4 | 0 | fully static |
| `p11_printerr` | 884 | 884 | 4 | 0 | fully static |
| `p11_string_convert` | 886 | 886 | 4 | 0 | fully static |
| `p11_string_query` | 888 | 888 | 4 | 0 | fully static |
| `p11_string_transform` | 888 | 888 | 4 | 0 | fully static |
| `p12_array_basic` | 3735 | 3735 | 5 | 0 | fully static |
| `p12_array_callable` | 3761 | 3761 | 5 | 0 | fully static |
| `p12_dict_ext` | 3727 | 3727 | 4 | 0 | fully static |
| `p12_json` | 3728 | 3728 | 9 | 0 | fully static |
| `p13_color_core` | 3767 | 3767 | 8 | 0 | fully static |
| `p13_packed_byte_basic` | 3758 | 3758 | 4 | 0 | fully static |
| `p13_packed_byte_codec` | 3760 | 3760 | 4 | 0 | fully static |
| `p13_packed_float32` | 3758 | 3758 | 4 | 0 | fully static |
| `p13_packed_int32` | 3762 | 3762 | 4 | 0 | fully static |
| `p13_packed_string` | 3766 | 3766 | 5 | 0 | fully static |
| `p13_rect2_core` | 3754 | 3754 | 34 | 0 | fully static |
| `p13_rect2i_core` | 3755 | 3755 | 34 | 0 | fully static |
| `p13_vector2_core` | 3749 | 3749 | 8 | 0 | fully static |
| `p13_vector2i_core` | 3747 | 3747 | 8 | 0 | fully static |
| `p13_vector3_core` | 3748 | 3748 | 10 | 0 | fully static |
| `p13_vector3i_core` | 3743 | 3743 | 10 | 0 | fully static |
| `p14_dir_ext` | 3741 | 3741 | 3 | 0 | fully static |
| `p14_file_ext` | 3784 | 3784 | 3 | 0 | fully static |
| `p14_os_info` | 894 | 894 | 3 | 0 | fully static |
| `p14_time_convert` | 3742 | 3742 | 4 | 0 | fully static |
| `p14_time_system` | 3742 | 3742 | 3 | 0 | fully static |
| `p15_array_ext` | 3767 | 3767 | 5 | 0 | fully static |
| `p15_dict_ext` | 3733 | 3733 | 4 | 0 | fully static |
| `p15_packed64` | 3755 | 3755 | 4 | 0 | fully static |
| `p15_string_ext` | 3731 | 3731 | 4 | 0 | fully static |
| `p16_vector4_core` | 3749 | 3749 | 12 | 0 | fully static |
| `p16_vector4i_core` | 3743 | 3743 | 12 | 0 | fully static |
| `p17_plane_core` | 3740 | 3740 | 4 | 0 | fully static |
| `p17_quaternion_core` | 3739 | 3739 | 4 | 0 | fully static |
| `p18_packed_vec` | 3757 | 3757 | 6 | 0 | fully static |
| `p18_packed_vec4_color` | 3753 | 3753 | 4 | 0 | fully static |
| `p1_assert` | 884 | 884 | 4 | 0 | fully static |
| `p1_control` | 899 | 899 | 4 | 0 | fully static |
| `p1_functions` | 888 | 888 | 4 | 0 | fully static |
| `p1_literals` | 886 | 886 | 4 | 0 | fully static |
| `p1_operators` | 888 | 888 | 4 | 0 | fully static |
| `p1_short_circuit` | 891 | 891 | 4 | 0 | fully static |
| `p1_vars_const` | 887 | 887 | 4 | 0 | fully static |
| `p2_array` | 3726 | 3726 | 4 | 0 | fully static |
| `p2_dict` | 3725 | 3725 | 4 | 0 | fully static |
| `p2_int_safe` | 884 | 884 | 4 | 0 | fully static |
| `p2_typed_array` | 3721 | 3721 | 4 | 0 | fully static |
| `p2_variant` | 3724 | 3724 | 4 | 0 | fully static |
| `p3_array_methods` | 3732 | 3732 | 5 | 0 | fully static |
| `p3_dict_methods` | 3725 | 3725 | 4 | 0 | fully static |
| `p3_float` | 885 | 885 | 4 | 0 | fully static |
| `p3_format_numbers` | 888 | 888 | 4 | 0 | fully static |
| `p3_format_strings` | 3723 | 3723 | 4 | 0 | fully static |
| `p3_int` | 884 | 884 | 4 | 0 | fully static |
| `p3_range` | 3722 | 3722 | 4 | 0 | fully static |
| `p3_str` | 3721 | 3721 | 4 | 0 | fully static |
| `p3_string_methods` | 3728 | 3728 | 4 | 0 | fully static |
| `p3_typeof` | 3720 | 3720 | 4 | 0 | fully static |
| `p4_dir_list` | 3719 | 3719 | 3 | 0 | fully static |
| `p4_file_lines` | 887 | 887 | 3 | 0 | fully static |
| `p4_file_read` | 889 | 889 | 3 | 0 | fully static |
| `p4_file_write` | 891 | 891 | 4 | 0 | fully static |
| `p4_os_env` | 885 | 885 | 3 | 0 | fully static |
| `p4_os_name` | 883 | 883 | 3 | 0 | fully static |
| `p4_time_clock` | 884 | 884 | 3 | 0 | fully static |
| `p5_cross_file` | 891 | 891 | 4 | 0 | fully static |
| `p5_enum` | 884 | 884 | 4 | 0 | fully static |
| `p5_inner_class` | 890 | 890 | 4 | 0 | fully static |
| `p5_is_as` | 890 | 890 | 4 | 0 | fully static |
| `p5_lambda` | 885 | 885 | 4 | 0 | fully static |
| `p7_numeric` | 900 | 900 | 4 | 0 | fully static |
| `p7_numeric_special` | 890 | 890 | 4 | 0 | fully static |
| `p8_random` | 899 | 899 | 4 | 0 | fully static |

合计：81 条用例，analyzed 191817，dynamic tier 426，blocker 0。
所有用例均为 fully static；dynamic tier 计为已登记的运行时类型值，不视为缺口。
