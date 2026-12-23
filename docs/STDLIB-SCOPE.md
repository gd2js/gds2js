# gd2js 标准库范围设计

> 依据 Godot 4.6.3 内置类参考（`@GlobalScope`、`String`、`Array`、`Dictionary`、`FileAccess`、`DirAccess`、`OS`、`Time`、`JSON` 等，经 `--doctool` 导出）与当前项目边界。
> 本文定义候选分层和准入规则，不是已支持清单；真正的支持面以 `docs/SUPPORTED.md` 为准。

## 1. 核心原则

gd2js 不是 Godot 引擎的替代运行时。只纳入满足下列条件的能力：

1. **可 golden**：能被钉死版本 Godot 的 stdout / stderr / 退出码逐字节裁决。
2. **宿主无关或宿主可注入**：纯值/纯函数优先；系统能力必须经 `Host` 端口和 `HostConfig` 注入。
3. **语义自洽**：不依赖场景树、资源加载、编辑器、网络或线程调度。
4. **类型可静态表达**：产物不能靠裸 `any` / `unknown` 逃逸；scriptc coverage 不能有 blocker。
5. **有明确错误边界**：不能 golden 或不在范围内的 API 必须抛 `UnsupportedError`，不静默近似。

因此判断顺序不是「Godot 有没有」，而是：

```text
可逐字节验证？ → 是否引擎耦合？ → 是否需要宿主能力？ → 能否静态类型化？ → 是否值得一条 golden？
```

## 2. 分层定义

| 层 | 含义 | 处理方式 |
| --- | --- | --- |
| Tier 0 | 纯值/纯函数、确定性、无宿主依赖 | 优先纳入；每条 API 一个 golden |
| Tier 1 | 确定性但跨宿主输出形式有差异，或依赖显式注入的宿主能力 | 纳入前先定义 Host 端口/配置与 golden 夹具 |
| Tier 2 | 语义稳定但实现面大，或与版本/编码/序列化强相关 | 有明确需求后分小批纳入，先做探针 |
| 拒绝 | 引擎、场景、编辑器、网络、进程、线程、动态加载等 | 永久 `UnsupportedError`，除非重新修改项目章程 |

## 3. 当前已支持面

当前白名单见 `docs/SUPPORTED.md`，共 108 条 golden。已经覆盖：

- 基础语法、类型、容器、类、enum、lambda、跨文件静态依赖
- 全局函数：`print` / `assert` / `range` / `str` / `int` / `float` / `typeof`
- 确定性数值：P7 内建函数
- 随机 API：P8 的 seed / PCG32 族
- String / Array / Dictionary 基础方法
- P4 的 FileAccess / DirAccess / OS / Time 基础宿主 API
- P14a–P14e（P14 完成）：FileAccess 扩展、DirAccess 实例句柄、OS 信息（HostConfig 注入）、Time 纯转换与系统时钟
- P13a–P13g（P13 完成）：`PackedStringArray` / `PackedInt32Array` / `PackedFloat32Array` 全方法面；`PackedByteArray` 方法面与编解码；`Vector2` / `Vector2i` / `Vector3` / `Vector3i` 核心；`Rect2` / `Rect2i` 核心；`Color` 核心与静态工厂
- P15a–P15d（P15 完成）：`PackedInt64Array` / `PackedFloat64Array` 全方法面；String `join` / `split_floats` / `hex_decode` / `to_utf8_buffer` / `uri_encode` / `uri_decode`；Array `bsearch` / `bsearch_custom` / `sort_custom` / `pick_random` / `shuffle`；Dictionary `get_or_add` / `merged` / `recursive_equal` / `duplicate_deep`
- P16a–P16b（P16 完成）：`Vector4` / `Vector4i` 核心（构造、字段、算术、比较、`abs`/`clamp`/`clampi`/`max`/`maxi`/`min`/`mini`/`sign`/`snapped`/`snappedi`/长度/距离/轴索引）
- P17a–P17b（P17 完成）：`Plane` 核心（构造、字段、距离/投影/包含/归一化/有限性）与 `Quaternion` 核心（构造、字段、四元数运算、轴角/角度/长度、归一化、slerp 与向量旋转）
- P18a–P18b（P18 完成）：`PackedVector2Array` / `PackedVector3Array` / `PackedVector4Array` / `PackedColorArray` 全方法面（Godot 全部 Packed 数组类型至此纳入）
- P19a–P19b（P19 完成）：`String` 的 MD5 / SHA1 / SHA256 文本与缓冲方法；`FileAccess.get_md5` / `get_sha256`
- P20a（P20 完成）：`String.format`（类型化 Array / Dictionary 的占位符模板替换）
- P21a（P21 完成）：`String.hash()`、`to_ascii_buffer` / `to_utf16_buffer` / `to_utf32_buffer`、`hex_to_int` / `bin_to_int`、`is_valid_hex_number`
- P22a（P22 完成）：六类向量常量（`ZERO`/`ONE`/`INF`/`MIN`/`MAX`/方向/`AXIS_*`）与浮点向量高阶方法（`dot`/`cross`/`normalized`/`is_*`/`lerp`/`clampf`/`maxf`/`minf`/`snappedf`）
- P23a（P23 完成）：String 大小写转换（`to_camel_case`/`to_pascal_case`/`to_snake_case`/`to_kebab_case`/`capitalize`）、`is_valid_int`/`is_valid_float`、`to_wchar_buffer`
- P24a（P24 完成）：浮点向量几何与方向方法（取整、`direction_to`、角度/投影/反射/滑动/弹跳、`limit_length`、`move_toward`、`posmod`/`posmodv`、`inverse` 等）
- P25a（P25 完成）：`Plane.PLANE_YZ`/`PLANE_XZ`/`PLANE_XY`、`Quaternion.IDENTITY`、`Quaternion.exp`/`log`/`slerpni` 与静态 `Quaternion.from_euler`
- P26a（P26 完成）：向量插值族（`slerp`、`cubic_interpolate`、`cubic_interpolate_in_time`、`bezier_interpolate`、`bezier_derivative`）、`Vector3.rotated(axis, angle)` 与静态 `Vector2.from_angle`
- P27a（P27 完成）：`Plane.intersect_3` / `intersects_ray` / `intersects_segment`（返回 Vector3/null 的 Variant 及打印/`typeof`）、`Vector3.octahedron_encode` / 静态 `Vector3.octahedron_decode`
- P28a（P28 完成）：`var_to_str` / `str_to_var`（标量与类型化 Array/Dictionary 文本序列化；Variant array/dict 打印与 `typeof`）
- P29a（P29 完成）：`var_to_bytes` / `bytes_to_var`（标量与类型化 Array/Dictionary 二进制序列化与解码）
- P30a（P30 完成）：全局 `hash(variable)`（基础值、全部数学值、类型化 Array/Dictionary、10 类 Packed 数组）
- P31a（P31 完成）：`Quaternion.get_euler(order)`（6 种欧拉序）与全局 `EULER_ORDER_*` 常量
- P32a（P32 完成）：`Quaternion.spherical_cubic_interpolate` / `spherical_cubic_interpolate_in_time`
- P33a（P33 完成）：String 转义（`c_escape`/`c_unescape`/`json_escape`/`xml_escape`/`xml_unescape`/`strip_escapes`）、大小写无关查找替换（`containsn`/`findn`/`replacen`）、`rsplit`/`get_slicec`、字符编辑（`erase`/`insert`/`remove_char(s)`/`replace_char(s)`）、`String.chr` 与 `unicode_at`
- P34a（P34 完成）：`String.num`/`num_int64`/`num_uint64`/`num_scientific`/`humanize_size`、`match`/`matchn`、`bigrams`/`dedent`/`indent`、`is_subsequence_of(n)`、`similarity`
- P35a（P35 完成）：String 路径/文件名（`get_base_dir`/`get_basename`/`get_extension`/`get_file`/`path_join`/`simplify_path`/`is_absolute_path`/`is_relative_path`/`validate_node_name`/`validate_filename`/`is_valid_filename`）、`is_valid_ascii_identifier`/`is_valid_identifier`、`is_valid_html_color`、`uri_file_decode`
- P36a（P36 完成）：`casecmp_to`/`nocasecmp_to`/`naturalcasecmp_to`/`naturalnocasecmp_to`/`filecasecmp_to`/`filenocasecmp_to`、`is_valid_unicode_identifier`、`is_valid_ip_address`
- P37a（P37 完成）：`Color.html_is_valid`、`Color.from_hsv`、`Color.from_rgbe9995`、`to_rgba32`/`to_argb32`/`to_abgr32`/`to_rgba64`/`to_argb64`/`to_abgr64`、`Color.is_equal_approx`
- P38a（P38 完成）：`hash(Variant)`（`JSON.parse_string` / `bytes_to_var` / `str_to_var` 返回的 Variant，含递归 Array/Dictionary）
- P39a（P39 完成）：`Color.from_ok_hsl`（ok_color 的 Okhsl→sRGB gamut 映射链）
- P40a（P40 完成）：数学值（Vector2/2i/3/3i/4/4i、Rect2/2i、Color、Plane、Quaternion）的 `var_to_str`/`str_to_var` 与 `var_to_bytes`/`bytes_to_var`、数学 Variant 的 `typeof`/`print`/`hash`
- P41a（P41 完成）：10 类 Packed 数组的 `var_to_str`/`str_to_var` 与 `var_to_bytes`/`bytes_to_var`、Packed Variant 的 `typeof`/`print`/`hash`
- P42a（P42 完成）：顶层 `var_to_str(Variant)` / `var_to_bytes(Variant)`（JSON 结构、数组/字典、数学值、Packed 数组、标量）
- P43a（P43 完成）：`PackedByteArray` 的 float/double/half/s64/u64 编解码、`bswap16/32/64`、`get_string_from_ascii/utf16/utf32/wchar`、`to_int64/float64/vector2/vector3/vector4/color_array`
- P44a（P44 完成）：`PackedByteArray.encode_var`/`decode_var`/`decode_var_size`/`has_encoded_var`

## 4. Tier 0：优先候选

### 4.1 标量数学与常量

Godot 4.6.3 `@GlobalScope.xml` 中共有 114 个全局方法。下列候选不依赖宿主和引擎状态，适合优先纳入：

| 类别 | 候选 |
| --- | --- |
| 取整/符号 | `absf` / `absi`、`ceilf` / `ceili`、`floorf` / `floori`、`roundf` / `roundi`、`signf` / `signi` |
| 裁剪/范围 | `clampf` / `clampi`、`minf` / `mini`、`maxf` / `maxi`、`snappedf` / `snappedi`、`posmod` / `fposmod` / `wrap` / `wrapf` / `wrapi` |
| 三角与双曲 | `sin` / `cos` / `tan`、`asin` / `acos` / `atan` / `atan2`、`sinh` / `cosh` / `tanh`、`asinh` / `acosh` / `atanh` |
| 指数/幂 | `exp` / `log`（`log2` 在 Godot 4.6.3 GDScript 中不可用，拒绝） |
| 插值 | `lerpf`、`inverse_lerp`、`smoothstep`、`move_toward`、`remap`、`pingpong`、`ease`、`bezier_interpolate`、`bezier_derivative`、`cubic_interpolate` 系列 |
| 近似判断 | `is_finite`、`is_equal_approx`、`is_zero_approx` |
| 离散辅助 | `nearest_po2`、`step_decimals` |
| 常量 | `PI`、`TAU`、`INF`、`NAN` |

**状态（已全部完成）**：上表除 `log2`（Godot 4.6.3 GDScript 不可用，永久拒绝）外，均已在 P7/P10 纳入并通过 golden（见 `docs/P7-REPORT.md`、`docs/P10-REPORT.md`）。

注意：JS 与 Godot 的浮点库实现可能不同。每条函数都要用 Godot golden 校准；不能把「JS 算出来差不多」当通过。若无法逐字节一致，要么实现 Godot 兼容算法，要么拒绝该函数。

### 4.2 确定性随机补充

P8 已纳入 PCG32 主路径。可继续评估：

| 函数 | 条件 |
| --- | --- |
| `rand_from_seed` | 不依赖全局 RNG 状态；返回值与 seed 推进值都可 golden。P15 已纳入 `PackedInt64Array`，但 64 位 RNG 状态可能超出本项目安全整数范围，仍暂缓 |
| `randfn` | 依赖 Box-Muller 与全局 RNG 消耗；必须先固定 seed golden 其完整消耗序列。**已在 P10 纳入并经 seed 固定序列 golden** |
| `randi` / `randf` 的 `*f` / `*i` 变体 | 只在类型语义与本编译器映射一致时纳入，不自动批量开放。`randi_range` / `randf_range` 已在 P8 纳入；其余变体未纳入 |

## 5. Tier 1：有条件候选

### 5.1 输出函数族

| 候选 | 条件 |
| --- | --- |
| `printerr` | 走 stderr sink；golden 必须比较 stderr |
| `printraw` | 不追加换行；Host sink 需要 raw 写入语义 |
| `prints` / `printt` | 分别以空格 / tab 连接参数，格式化规则需 golden |
| `print_verbose` | 受引擎 verbose 设置影响；若无稳定注入条件则拒绝 |
| `print_rich` | BBCode / 富文本语义属于引擎表现层，拒绝 |

**状态**：`printerr`、`printraw`、`prints`、`printt` 已在 P11 纳入（stdout / stderr 分别 golden）；`print_verbose`、`print_rich` 拒绝。

### 5.2 String 纯字符串方法

Godot 4.6.3 `String.xml` 有 116 个方法。优先纳入不依赖区域设置、编码转换或路径语义的候选：

| 类别 | 候选 |
| --- | --- |
| 子串/查找 | `begins_with`、`ends_with`、`rfind`、`count`、`left`、`right`、`get_slice`、`trim_prefix`、`trim_suffix` |
| 填充/修整 | `lpad`、`rpad`、`strip_edges`、`lstrip`、`rstrip`、`pad_decimals`、`pad_zeros`、`repeat` |
| 转换 | `to_int`、`to_float` |
| 结构 | `is_empty`、`reverse` |

**状态**：上表候选已在 P11 全部纳入；`split_floats`（返回 `PackedFloat64Array`）与 `join`（接受 `PackedStringArray`）在 P15 纳入；同类已纳入的还有 `hex_decode`、`to_utf8_buffer`、`uri_encode`、`uri_decode`（P15）与 `md5_*` / `sha1_*` / `sha256_*`（P19）。未纳入：`to_multibyte_char_buffer`（平台相关）等；`casecmp_to`/`natural*` 比较与 `is_valid_unicode_identifier`/`is_valid_ip_address` 在 P36 纳入（差异见 P36 报告）。`format` 在 P20 纳入；`String.hash()`、`to_ascii_buffer` / `to_utf16_buffer` / `to_utf32_buffer`、`hex_to_int` / `bin_to_int` / `is_valid_hex_number` 在 P21 纳入；大小写转换、`is_valid_int` / `is_valid_float`、`to_wchar_buffer` 在 P23 纳入（差异见 P21/P23 报告）；转义族、`containsn`/`findn`/`replacen`、`rsplit`/`get_slicec`、`erase`/`insert`/`remove_*`/`replace_*`、`String.chr` 与 `unicode_at` 在 P33 纳入（差异见 P33 报告）；数字格式化、通配匹配、`bigrams`/`dedent`/`indent`、`humanize_size`、子序列与相似度在 P34 纳入；路径/文件名、节点名校验、ASCII 标识符、HTML 颜色与 `uri_file_decode` 在 P35 纳入；比较方法与 Unicode 标识符/IP 校验在 P36 纳入（差异见 P35/P36 报告）。

延后评估：

- `format`：占位符规则复杂，需单独 golden 矩阵；**P20 已纳入**（类型化 Array / Dictionary；嵌套键值对数组与标量/Object 值不支持）。
- `md5_*` / `sha1_*` / `sha256_*`：纯计算但引入哈希实现与字节编码面；String 的 `md5_*` / `sha1_*` / `sha256_*` 与 `FileAccess.get_md5` / `get_sha256` 已在 P19 纳入，`String.hash()` 仍未纳入。
- `is_valid_*` / `casecmp_to` / `naturalcasecmp_to`：区域设置与 Unicode 规则敏感。
- `to_utf8_buffer` / `to_utf32_buffer` / UTF-16 相关：Godot UTF-32 与 JS UTF-16 差异必须逐项 golden。`to_utf8_buffer` 已在 P15 纳入，`to_ascii_buffer` / `to_utf16_buffer` / `to_utf32_buffer` 已在 P21 纳入；`to_wchar_buffer` 等仍未纳入。
- `get_file` / `get_base_dir` / `path_join`：跨平台路径语义敏感；**P35 已纳入路径/文件名族（按 Godot 纯字符串 `/`、`\` 规则）**。

### 5.3 Array / Dictionary 扩展

| 类型 | 候选 | 条件 |
| --- | --- | --- |
| Array | `push_front`、`pop_front`、`insert`、`remove_at`、`fill`、`resize`、`count`、`rfind`、`slice`、`duplicate`、`append_array`、`is_empty`、`min`、`max` | 保持按引用语义与类型化约束；逐项 golden |
| Array | `all` / `any` / `filter` / `map` / `reduce` | 依赖 Callable 调用与 Variant 参数传递；需先做 lambda 调用语义 golden |
| Array | `bsearch` / `bsearch_custom`、`sort_custom` | 比较器语义与稳定性需单独验证；P15 已纳入（golden 使用互异元素） |
| Array | `pick_random` / `shuffle` | 绑定全局 RNG；必须固定 seed 后 golden；P15 已纳入（复用 P8 PCG32） |
| Dictionary | `clear`、`duplicate`、`find_key`、`get_or_add`、`merge`、`merged`、`recursive_equal`、`has_all` | 键类型与迭代顺序需 golden；其中 `clear` / `duplicate` / `find_key` / `merge` / `has_all` 在 P12，`get_or_add` / `merged` / `recursive_equal` 在 P15 |
| Dictionary | `duplicate_deep`（深拷贝变体） | P15 已纳入（参数接受但当前 typed 字典值类型为原始类型，等价深拷贝） |

**状态**：上表 P12 批次（基础扩展、Callable 高阶方法、Dictionary 基础扩展）与 P15 批次（`bsearch` / `bsearch_custom` / `sort_custom` / `pick_random` / `shuffle` / `get_or_add` / `merged` / `recursive_equal` / `duplicate_deep`）均已纳入。

拒绝或延后：只读/类型反射方法（`make_read_only`、`is_read_only`、`get_typed_*`）、容器 `hash`、`bsearch_custom` 以外的排序变体。

### 5.4 JSON

`JSON.xml` 只有 8 个方法，语义相对独立：

| 候选 | 条件 |
| --- | --- |
| `JSON.stringify` | 数值格式、对象键顺序、null/bool 表示需 golden |
| `JSON.parse_string` | 返回值类型与错误返回 `null` 需 golden |
| `JSON.get_error_message` / `get_error_line` | 依赖解析状态，先评估错误文本是否稳定；当前无 JSON 实例对象模型，P15 未纳入，仍延后 |

**状态**：`JSON.stringify` / `JSON.parse_string` 已在 P12 纳入；`JSON.get_error_message` / `JSON.get_error_line` 因无 JSON 实例对象模型仍延后；`from_native` / `to_native` 涉及引擎对象引用，拒绝。

### 5.5 宿主 API 扩展

| 类别 | 候选 | 条件 |
| --- | --- | --- |
| FileAccess | `get_size`、`get_length`、`eof_reached`、`seek`、`seek_end`、`get_position`、`flush`、`file_exists`、`get_md5` / `get_sha256`（P19） | 走 Host 文件系统端口；用内存 FS golden 夹具 |
| DirAccess | `dir_exists`、`make_dir`、`remove`、`rename`、`get_files`、`get_directories` | 宿主能力位控制；不可静默降级 |
| OS | `get_version`、`is_debug_build`、`get_processor_count`、`get_locale`、`get_temp_dir`、`get_user_data_dir` | 由 HostConfig 注入确定值；真实主机值不进 golden |
| Time | `get_unix_time_from_datetime_dict`、`get_datetime_dict_from_unix_time`、`get_time_string_from_unix_time` | 纯转换，可 golden |
| Time | `get_unix_time_from_system`、`get_ticks_msec` / `usec` | 只能通过注入固定时钟 golden |

**状态**：上表候选已在 P4、P14（FileAccess / DirAccess / OS / Time 扩展）与 P19（`FileAccess.get_md5` / `get_sha256`）全部纳入；宿主相关 golden 均使用 `HostConfig` 注入值。

拒绝：压缩/加密文件、文件属性与权限、`store_var` / `get_var`、扩展属性、进程创建/执行/杀进程、shell 打开、MIDI、崩溃、权限请求、线程、熵源。

## 6. Tier 2：有需求再小批纳入

| 类别 | 候选 | 主要风险 |
| --- | --- | --- |
| Packed 数组 | `PackedStringArray`、`PackedInt32Array`、`PackedFloat32Array`、`PackedByteArray`、`PackedInt64Array`、`PackedFloat64Array`、`PackedVector2Array`、`PackedVector3Array`、`PackedVector4Array`、`PackedColorArray` | 固定类型语义、二进制编码、与 `Array` 的互操作；**P13 纳入四类、P15 纳入 64 位两类、P18 纳入向量/颜色四类**，Godot 全部 10 个 Packed 数组类型已纳入 |
| 数学值类型 | `Vector2` / `Vector3` / `Vector4`、`Vector2i` / `Vector3i`、`Rect2` / `Rect2i`、`Color`、`Plane` / `Quaternion` | 方法面大；但不属于场景/Node，可在容器稳定后分期纳入；**P13 已纳入 `Vector2`/`Vector2i`/`Vector3`/`Vector3i`/`Rect2`/`Rect2i`/`Color` 核心；P16 已纳入 `Vector4`/`Vector4i` 核心；P17 已纳入 `Plane`/`Quaternion` 核心；P22 已纳入六类向量常量与 `dot`/`cross`/`normalized`/`is_*`/`lerp`/`clampf`/`maxf`/`minf`/`snappedf`；P24 已纳入取整/方向/角度/投影反射/`limit_length`/`move_toward`/`posmod`/`inverse` 等几何方法；P25 已纳入 `Plane` 常量与 `Quaternion` 常量/`exp`/`log`/`slerpni`/`from_euler`；P26 已纳入向量插值族与 `Vector3.rotated`/`Vector2.from_angle`；P27 已纳入 `Plane` 交集方法（Variant 结果）与 `Vector3.octahedron_encode`/`octahedron_decode`；P31 已纳入 `Quaternion.get_euler` 与 `EULER_ORDER_*` 常量；P32 已纳入 `Quaternion` 球面三次插值（`Quaternion` XML 方法至此全部纳入）；P37 已纳入 `Color` 的 HSV/rgbe/32-64 位打包/`html_is_valid`/`is_equal_approx`；P39 已纳入 `Color.from_ok_hsl`（`Color` XML 方法至此全部覆盖）**；其余高阶方法（`Vector3.outer` 需 Basis 类型）与 `Basis`/`Transform3D`/`Projection`/`AABB` 未纳入 |
| Variant 序列化 | `var_to_str` / `str_to_var`、`var_to_bytes` / `bytes_to_var` | Godot 版本敏感、对象引用风险；**P28 已纳入文本对 `var_to_str` / `str_to_var`，P29 已纳入二进制对 `var_to_bytes` / `bytes_to_var`（均覆盖标量 + 类型化 Array/Dictionary）；P40 已纳入数学值的文本与二进制形式（编码+解码、`typeof`/`hash`）；P41 已纳入 10 类 Packed 数组的文本与二进制形式；P42 已纳入顶层 `var_to_str(Variant)` / `var_to_bytes(Variant)`**；含数学值/Packed 的类型化容器与反射运算未纳入 |
| 字符串编码 | `uri_encode` / `uri_decode`、`hex_encode` / `hex_decode`、UTF 转换 | 编码细节与错误路径需逐项 golden；String 的 `uri_*`、`hex_decode`、`to_utf8_buffer` 在 P15，`PackedByteArray.hex_encode` 在 P13，`to_ascii_buffer` / `to_utf16_buffer` / `to_utf32_buffer` 与 `String.hash()` 在 P21，大小写转换与 `is_valid_int` / `is_valid_float` / `to_wchar_buffer` 在 P23，转义/查找替换/编辑族在 P33，数字/匹配/文本辅助在 P34，路径/文件名校验与 `uri_file_decode` 在 P35，比较方法与 Unicode 标识符/IP 校验在 P36；`to_multibyte_char_buffer`（平台相关）仍未纳入 |
| 哈希 | `hash`、`md5_*`、`sha_*` | 实现细节与输入编码必须钉死；**P19 已纳入 String 的 MD5/SHA1/SHA256 与 `FileAccess.get_md5` / `get_sha256`；P21 已纳入 `String.hash()`；P30 已纳入全局 `hash(variable)`（基础值、数学值、类型化容器与 Packed 数组）；P38 已纳入 `hash(Variant)`（JSON/bytes/str 变体递归哈希）** |

## 7. 永久拒绝面

以下不属于「尚未实现」，而是项目边界外：

- 引擎/场景：`Node`、`SceneTree`、`Viewport`、`Control`、`Sprite`、`Camera`、`Animation`、`Tween`
- 渲染/物理/音频：`Shader`、`Material`、`Mesh`、`PhysicsServer*`、`RenderingServer`、`Audio*`
- 资源与动态加载：`load`、`preload`、`ResourceLoader`、`instance_from_id`、`weakref`
- 编辑器/GDExtension/C# 互操作
- 网络：HTTP、WebSocket、TCP/UDP、UPnP、WebRTC
- 进程与线程：Thread、Mutex、Semaphore、OS 进程控制
- 输入系统、剪贴板、窗口管理、文件对话框
- `signal`、`await` / 协程

## 8. 阶段化路线

| 阶段 | 范围 | 退出条件 |
| --- | --- | --- |
| P10 | 标量数学 + 常量 + `rand_from_seed` / `randfn` | 每个函数 golden；浮点差异有台账；scriptc 零 blocker |
| P11 | 输出函数族 + String 纯方法 | stdout/stderr 分别 golden；不引入编码歧义 |
| P12 | Array / Dictionary 扩展 + JSON | 按引用/键顺序/错误返回 golden；lambda 高阶函数单独过门 |
| P13 | Packed 数组 + 数学值类型 | 每类最小闭环；与容器互操作明确 |
| P14 | FileAccess / DirAccess / OS / Time 扩展 | HostConfig 注入确定值；能力位关闭时显式报错 |
| P15 | 遗留补齐：64 位 Packed 数组、String / Array / Dictionary 遗留方法 | 逐字节 golden；RNG 绑定固定 seed；无静默降级 |
| P16 | 数学值类型补齐：`Vector4` / `Vector4i` 核心 | 逐字节 golden；值拷贝语义；白名单外 `UnsupportedError` |
| P17 | 数学值类型补齐：`Plane` / `Quaternion` 核心 | 逐字节 golden；float32 精度；白名单外 `UnsupportedError` |
| P18 | Packed 数组补齐：`PackedVector2Array` / `PackedVector3Array` / `PackedVector4Array` / `PackedColorArray` | 逐字节 golden；元素值语义；白名单外 `UnsupportedError` |
| P19 | 哈希：String MD5/SHA1/SHA256 与 FileAccess 哈希 | 已知向量 golden；空串/多块/Unicode；宿主文件字节一致 |
| P20 | 字符串格式化：`String.format` | 占位符矩阵 golden；类型化容器；越界参数 `UnsupportedError` |
| P21 | String 编码与转换补充：`hash` / 编码缓冲区 / 整数解析 / 十六进制校验 | 已知向量与字节 golden；越界参数 `UnsupportedError` |
| P22 | 向量高阶方法与常量：`dot`/`cross`/`normalized`/近似判断/`lerp`/标量变体与常量 | 浮点精度与常量表 golden；越界 `UnsupportedError` |
| P23 | String 大小写转换与校验：`to_*_case` / `capitalize` / `is_valid_*` / `to_wchar_buffer` | 大小写边界 golden；越界 `UnsupportedError` |
| P24 | 向量几何与方向方法（浮点向量） | 浮点精度与角度/取整 golden；越界 `UnsupportedError` |
| P25 | Plane 常量与 Quaternion 补充：`exp`/`log`/`slerpni`/`from_euler` | float32 精度与四元数公式 golden；越界 `UnsupportedError` |
| P26 | 向量插值族与 Vector3.rotated | slerp/cubic/bezier/旋转/from_angle golden；越界 `UnsupportedError` |
| P27 | Plane 交集方法（Variant）与 Vector3 八面体编码 | 成功/失败 Variant 打印与 typeof golden；编码解码 golden；越界 `UnsupportedError` |
| P28 | Variant 文本序列化：`var_to_str` / `str_to_var` | 标量与类型化容器 golden；浮点格式边界；越界 `UnsupportedError` |
| P29 | Variant 二进制序列化：`var_to_bytes` / `bytes_to_var` | 逐字节编码/解码 golden；类型化容器头与 32/64 位标志；越界 `UnsupportedError` |
| P30 | 全局 `hash()`：murmur3 / WJ64 混合、数学值/容器/Packed 哈希 | 各类型哈希 golden；越界 `UnsupportedError` |
| P31 | `Quaternion.get_euler` 与 `EULER_ORDER_*` 常量 | 6 种欧拉序与奇异分支 golden；越界 `UnsupportedError` |
| P32 | `Quaternion` 球面三次插值（`spherical_cubic_interpolate*`） | 相位对齐/Expmap/时间参数 golden；越界 `UnsupportedError` |
| P33 | String 转义、查找替换与字符编辑补充 | 转义/实体/大小写无关查找/编辑 golden；越界 `UnsupportedError` |
| P34 | String 数字格式化、通配匹配与文本辅助 | 数字格式/匹配/缩进/相似度 golden；越界 `UnsupportedError` |
| P35 | String 路径、文件名与校验方法 | 路径/校验/URI golden；越界 `UnsupportedError` |
| P36 | String 比较与 Unicode/IP 校验 | 自然/文件比较、标识符与 IP 校验 golden；越界 `UnsupportedError` |
| P37 | Color HSV/rgbe 与 32-64 位打包 | HSV/rgbe/打包/近似相等 golden；越界 `UnsupportedError` |
| P38 | `hash(Variant)` | JSON/bytes/str Variant 递归哈希 golden；越界 `UnsupportedError` |
| P39 | `Color.from_ok_hsl` | Okhsl→sRGB gamut 映射 golden；越界 `UnsupportedError` |
| P40 | 数学值 Variant 文本与二进制形式 | 数学值 var_to_str/bytes 与解码 golden；越界 `UnsupportedError` |
| P41 | Packed 数组 Variant 文本与二进制形式 | Packed 文本/二进制与解码 golden；越界 `UnsupportedError` |
| P42 | 顶层 Variant `var_to_str`/`var_to_bytes` | Variant 构造文本与二进制编码 golden；越界 `UnsupportedError` |
| P43 | PackedByteArray 剩余编解码与转换 | 浮点/半精度/64 位/bswap/字符串/数组转换 golden；越界 `UnsupportedError` |
| P44 | PackedByteArray Variant 嵌入方法 | `encode_var`/`decode_var`/`decode_var_size`/`has_encoded_var` golden；越界 `UnsupportedError` |

P10–P19 已全部完成（报告见 `docs/P10-REPORT.md` 至 `docs/P19-REPORT.md`）。每阶段都必须同步更新 `docs/SUPPORTED.md`、`docs/DYNAMIC-LEDGER.md` 与阶段报告；`docs/ROADMAP.md` 记录各提交与完成状态。

## 9. 准入检查单

新增任何 Godot 标准库 API 前，逐项确认：

1. Godot 4.6.3 下有 golden，且覆盖正常值、边界值、错误值。
2. 输出能落到 stdout / stderr / 退出码，不依赖视觉表现。
3. 若依赖宿主，值来自 `HostConfig` 注入，不读真实主机状态参与 golden。
4. TypeScript 签名精确，没有裸 `any` / `unknown`。
5. `pnpm ci:fast`、`pnpm golden:check`、`pnpm forms:check` 全绿。
6. `scriptc coverage --fail-on=blockers` 为零，dynamic slots 有台账。
7. 白名单、拒绝台账与文档口径同步更新。

任一项不满足，就不纳入；先抛 `UnsupportedError`。

## 10. P10–P44 具体 API 清单

以下清单**不包含** `docs/SUPPORTED.md` 已列入的 API；签名以 Godot 4.6.3 内置类参考为准。每组都要先落 golden，再实现。P10–P44 均已全部完成，实际支持面、越界拒绝与差异台账以 `docs/SUPPORTED.md` 及各阶段报告为准。

### P10：标量数学、常量与随机补充

| 批次 | API | Golden 用例 | 依赖 / 备注 |
| --- | --- | --- | --- |
| P10a | `PI`、`TAU`、`INF`、`NAN` | `p10_constants` | 常量只做数值输出与 `is_nan` / `is_inf` 判定 |
| P10b | `absf`、`absi`、`ceilf`、`ceili`、`floorf`、`floori`、`roundf`、`roundi`、`signf`、`signi`、`clampf`、`clampi`、`minf`、`mini`、`maxf`、`maxi`、`snappedf`、`snappedi` | `p10_scalar_variants` | 与 P7 已支持的无后缀版本并列；夜间/边界值必须 golden |
| P10c | `posmod`、`fposmod`、`wrap`、`wrapf`、`wrapi`、`nearest_po2`、`step_decimals` | `p10_modular` | 覆盖负数、零、边界与安全整数上限 |
| P10d | `sin`、`cos`、`tan`、`asin`、`acos`、`atan`、`atan2`、`sinh`、`cosh`、`tanh`、`asinh`、`acosh`、`atanh` | `p10_trig` | 浮点库差异逐项记录；`tan` 极点附近单独用例 |
| P10e | `exp`、`log`、`lerpf`、`inverse_lerp`、`smoothstep`、`move_toward`、`remap`、`pingpong`、`ease`、`bezier_interpolate`、`bezier_derivative`、`cubic_interpolate`、`cubic_interpolate_angle`、`cubic_interpolate_in_time`、`cubic_interpolate_angle_in_time` | `p10_exp_interp` | 先做纯 float 路径；不混入 Vector 版本 |
| P10f | `is_finite`、`is_equal_approx`、`is_zero_approx` | `p10_approx` | 与 P7 的 `is_nan` / `is_inf` 同组台账 |
| P10g | `rand_from_seed`、`randfn` | `p10_random_extra` | 依赖 P8 PCG32；`randfn` 必须固定 seed 验证完整消耗序列。实际 P10 只纳入 `randfn`；`rand_from_seed` 返回 `PackedInt64Array`，P13 未纳入 `PackedInt64Array`，至今仍拒绝 |

P10 退出：上述 API 全部有 golden；浮点逐字节一致或明确拒绝；`scriptc coverage --fail-on=blockers` 为零。

### P11：输出函数族与 String 纯方法

| 批次 | API | Golden 用例 | 依赖 / 备注 |
| --- | --- | --- | --- |
| P11a | `printerr`、`printraw`、`prints`、`printt` | `p11_print_family` | `printerr` 比较 stderr；`printraw` 不追加换行；Host sink 要支持 raw 写入 |
| P11b | `begins_with`、`ends_with`、`count`、`countn`、`rfind`、`rfindn`、`get_slice`、`get_slice_count`、`trim_prefix`、`trim_suffix` | `p11_string_query` | 大小写变体分别 golden |
| P11c | `left`、`right`、`lpad`、`rpad`、`strip_edges`、`lstrip`、`rstrip`、`pad_decimals`、`pad_zeros`、`repeat`、`reverse` | `p11_string_transform` | 空串、负长度、Unicode 边界值 |
| P11d | `to_int`、`to_float`、`is_empty`、`pad_decimals`、`pad_zeros` | `p11_string_convert` | 与前导空白、非法数字、pad 边界组合 |

P11 当时明确不做（后续状态）：`format`（P20 已纳入，类型化容器限制见 P20 报告）、`md5_*` / `sha*`（String 哈希在 P19 纳入；`String.hash()` 仍未纳入）、路径方法 `get_file` / `get_base_dir` / `path_join`、UTF 编解码（仅 `to_utf8_buffer` 在 P15 纳入）、`is_valid_*`、区域敏感比较。

P11 退出：stdout / stderr 分开比对；字符串方法不引入编码歧义；所有方法都有空串与边界用例。

### P12：Array / Dictionary 扩展与 JSON

| 批次 | API | Golden 用例 | 依赖 / 备注 |
| --- | --- | --- | --- |
| P12a | Array `push_front`、`pop_front`、`insert`、`remove_at`、`fill`、`resize`、`count`、`rfind`、`slice`、`duplicate`、`append_array`、`is_empty`、`min`、`max` | `p12_array_basic` | 保持按引用语义与元素类型约束 |
| P12b | Array `all`、`any`、`filter`、`map`、`reduce` | `p12_array_callable` | 依赖 P5 lambda 与 Variant 参数传递；必须单独过门 |
| P12c | Dictionary `clear`、`duplicate`、`duplicate_deep`、`find_key`、`get_or_add`、`merge`、`merged`、`recursive_equal`、`has_all` | `p12_dict_ops` | 键类型、迭代顺序、浅/深拷贝分别 golden |
| P12d | `JSON.stringify`、`JSON.parse_string`、`JSON.get_error_message`、`JSON.get_error_line` | `p12_json` | 覆盖数值格式、键顺序、`null` / bool、解析错误返回 |

P12 延后：`bsearch` / `bsearch_custom` / `sort_custom`、`pick_random` / `shuffle`、容器 `hash`、类型反射方法。

P12 退出：容器按引用语义 golden；lambda 高阶函数不混入 P12a；JSON 错误路径可逐字节比较。

### P13：Packed 数组与数学值类型

| 批次 | API | Golden 用例 | 依赖 / 备注 |
| --- | --- | --- | --- |
| P13a（已完成，见 `docs/P13-REPORT.md`） | `PackedStringArray`、`PackedInt32Array`、`PackedFloat32Array` 的 `append`、`append_array`、`bsearch`、`clear`、`count`、`duplicate`、`erase`、`fill`、`find`、`get`、`has`、`insert`、`is_empty`、`push_back`、`remove_at`、`resize`、`reverse`、`rfind`、`set`、`size`、`slice`、`sort`、`to_byte_array` | `p13_packed_string`、`p13_packed_int32`、`p13_packed_float32` | 每类最小闭环；与 `Array` 互操作明确 |
| P13b（已完成） | `PackedByteArray` 基础操作：同 P13a 的公共方法，去掉 `to_byte_array` | `p13_packed_byte_basic` | 字节值按 0–255 输出，不套用 int 格式化 |
| P13c（已完成） | `PackedByteArray` 编解码：`hex_encode`、`get_string_from_utf8`、`encode_u8` / `u16` / `u32`、`encode_s8` / `s16` / `s32`、`decode_u8` / `u16` / `u32`、`decode_s8` / `s16` / `s32`、`to_int32_array`、`to_float32_array` | `p13_packed_byte_codec` | 端序与错误读取必须 golden；64 位与 half float 在 P43 纳入（`encode/decode_float/double/half/s64/u64`、`bswap*`、`get_string_from_*`、`to_int64/float64/vector*/color_array`）；`encode_var` 族在 P44 纳入；压缩（`compress`/`decompress*`）与平台编码（`get_string_from_multibyte_char`）不纳入 |
| P13d（已完成） | `Vector2` / `Vector2i` 核心：`abs`、`clamp` / `clampi`、`distance_squared_to`、`distance_to`、`length`、`length_squared`、`max` / `maxi`、`max_axis_index`、`min` / `mini`、`min_axis_index`、`sign`、`snapped` / `snappedi`，以及 `+` / `-` / `*` / `/` / `==` | `p13_vector2_core`、`p13_vector2i_core` | 先做构造、分量读写与核心运算 |
| P13e（已完成） | `Vector3` / `Vector3i` 核心：同 P13d 的对应方法 | `p13_vector3_core`、`p13_vector3i_core` | `cross`、`dot` 等向量运算留在后续小批 |
| P13f（已完成） | `Rect2` / `Rect2i`：`abs`、`encloses`、`expand`、`get_area`、`get_center`、`grow`、`grow_individual`、`grow_side`、`has_area`、`has_point`、`intersection`、`intersects`、`merge` | `p13_rect2_core`、`p13_rect2i_core` | 浮点 Rect2 与整数 Rect2i 分开 golden |
| P13g（已完成） | `Color` 核心：`from_rgba8`、`from_string`、`hex`、`hex64`、`html`、`to_html`、`lerp`、`lightened`、`darkened`、`inverted`、`blend`、`srgb_to_linear`、`linear_to_srgb`、`get_luminance`、`clamp` | `p13_color_core` | sRGB 与 OkHSL 相关方法延后 |

P13 退出：每类值类型都能构造、打印、做核心运算；没有引入场景/节点语义；PackedByteArray 编解码可逐字节还原。

### P14：宿主 API 扩展

| 批次 | API | Golden 用例 | 依赖 / 备注 |
| --- | --- | --- | --- |
| P14a（已完成） | FileAccess `get_size`、`get_length`、`eof_reached`、`seek`、`seek_end`、`get_position`、`flush`、`get_error`、`is_open`、`get_path`、`get_path_absolute`、`store_line`、`get_csv_line`、`store_csv_line` | `p14_file_ext` | 走内存 FS 夹具；`get_size` 为静态方法，`get_length` 为实例方法；压缩/加密/权限 API 拒绝 |
| P14b（已完成） | DirAccess `open`、`dir_exists`、`make_dir`、`make_dir_recursive`、`remove`、`rename`、`get_files`、`get_directories`、`get_current_dir`、`current_is_dir`、`file_exists`、`get_open_error` | `p14_dir_ext` | 能力位关闭时抛 `HostCapabilityError` |
| P14c（已完成） | OS `get_version`、`get_version_alias`、`is_debug_build`、`get_processor_count`、`get_locale`、`get_locale_language`、`get_temp_dir`、`get_user_data_dir`、`get_system_dir`、`get_cache_dir`、`get_config_dir`、`has_feature` | `p14_os_info` | 全部由 `HostConfig` 注入，不读真实主机值参与 golden |
| P14d（已完成） | Time 纯转换：`get_unix_time_from_datetime_dict`、`get_datetime_dict_from_unix_time`、`get_date_dict_from_unix_time`、`get_time_dict_from_unix_time`、`get_date_string_from_unix_time`、`get_time_string_from_unix_time`、`get_datetime_string_from_unix_time` | `p14_time_convert` | 不依赖当前时间，可直接 golden |
| P14e（已完成） | Time 系统时钟：`get_date_dict_from_system`、`get_time_dict_from_system`、`get_datetime_dict_from_system`、`get_date_string_from_system`、`get_time_string_from_system`、`get_datetime_string_from_system`、`get_time_zone_from_system`、`get_unix_time_from_system`、`get_ticks_msec`、`get_ticks_usec` | `p14_time_system` | 由 `HostConfig` 注入固定 now / ticks / timezone；真实时钟不进 golden |

P14 标准库改动（已完成）：

- `HostConfig` 新增注入字段：`ticksUsec`、`osVersion`、`osVersionAlias`、`osDebugBuild`、`processorCount`、`locale`、`localeLanguage`、`tempDir`、`userDataDir`、`cacheDir`、`configDir`、`systemDirs`、`features`、`timeZoneBias`、`timeZoneName`（连同 P4 的 `files` / `env` / `osName` / `ticksMsec` / `unixTime`）。
- `FileSystemPort` 扩展随机读写（字节偏移）/ CSV / 文件大小与错误码 / 目录句柄（`GdDirHandle`）；`OsPort` 扩展 `ticksUsec`、OS 信息与时区。
- 所有新增能力先在标准库 `tests/stdlib.test.ts` 做契约测试，再上 golden；`host.json` 夹具同时驱动 Godot 复核与三适配器。

P14 退出：宿主相关 golden 全部使用注入值；三适配器一致；关闭能力位时错误可见。P14 报告见 `docs/P14-REPORT.md`，P14 全部完成。

### P15：遗留补齐

| 批次 | API | Golden 用例 | 依赖 / 备注 |
| --- | --- | --- | --- |
| P15a（已完成） | `PackedInt64Array`、`PackedFloat64Array` 全方法面（含 `to_byte_array`） | `p15_packed64` | `typeof` 31 / 33；安全整数范围；小端 8 字节编码 |
| P15b（已完成） | String `join`、`split_floats`、`hex_decode`、`to_utf8_buffer`、`uri_encode`、`uri_decode` | `p15_string_ext` | `split_floats` 依赖 `PackedFloat64Array`；`hex_decode` 非法输入返回空数组（差异见 P15 报告） |
| P15c（已完成） | Array `bsearch`、`bsearch_custom`、`sort_custom`、`pick_random`、`shuffle` | `p15_array_ext` | `pick_random` / `shuffle` 复用 P8 PCG32 全局 RNG，golden 固定 seed |
| P15d（已完成） | Dictionary `get_or_add`、`merged`、`recursive_equal`、`duplicate_deep` | `p15_dict_ext` | typed 字典 `get_or_add` 要求显式默认值；`recursive_equal` 接受 recursion_count |

P15 退出：64 位 packed 与 String / Array / Dictionary 遗留方法逐字节 golden；RNG 固定 seed；三适配器一致；白名单外输入全部 `UnsupportedError`。P15 报告见 `docs/P15-REPORT.md`。

### P16：数学值类型补齐（Vector4 / Vector4i）

| 批次 | API | Golden 用例 | 依赖 / 备注 |
| --- | --- | --- | --- |
| P16a（已完成） | `Vector4`：构造、`x`/`y`/`z`/`w` 字段、`+`/`-`/`*`/`/`、一元 `-`、比较、`abs`、`clamp`、`distance_squared_to`、`distance_to`、`length`、`length_squared`、`max`、`max_axis_index`、`min`、`min_axis_index`、`sign`、`snapped` | `p16_vector4_core` | `typeof` 12；打印按 float32 `num_real(…, true)`；`clampf`/`maxf`/`minf`/`snappedf` 与高阶方法留待后续 |
| P16b（已完成） | `Vector4i`：构造、`x`/`y`/`z`/`w` 字段、`+`/`-`/`*`/`/`、一元 `-`、比较、`abs`、`clamp`、`clampi`、`distance_squared_to`、`distance_to`、`length`、`length_squared`、`max`、`maxi`、`max_axis_index`、`min`、`mini`、`min_axis_index`、`sign`、`snapped`、`snappedi` | `p16_vector4i_core` | `typeof` 13；int32 回绕与安全整数检查；float 标量运算返回 `Vector4` |

P16 退出：`Vector4` / `Vector4i` 核心逐字节 golden；值拷贝语义；三适配器一致；白名单外输入全部 `UnsupportedError`。P16 报告见 `docs/P16-REPORT.md`。

### P17：数学值类型补齐（Plane / Quaternion）

| 批次 | API | Golden 用例 | 依赖 / 备注 |
| --- | --- | --- | --- |
| P17a（已完成） | `Plane`：构造（0 / 4 数值 / `Plane` / `(Vector3, float)` / `(Vector3, Vector3)` / 三点）、`normal`/`d`/`x`/`y`/`z` 字段、`distance_to`、`get_center`、`has_point`、`is_equal_approx`、`is_finite`、`is_point_over`、`normalized`、`project`、`==`/`!=`/一元 `-` | `p17_plane_core` | `typeof` 14；打印 `D` 用 `num_real(float, false)`；交点方法留后续 |
| P17b（已完成） | `Quaternion`：构造（0 / 4 数值 / `Quaternion` / 轴角 / 最短弧）、`x`/`y`/`z`/`w` 字段、`+`/`-`/`*`/`/`、一元 `-`、`==`/`!=`、双向 Quaternion–Vector3 旋转、`angle_to`、`dot`、`inverse`、`length`、`length_squared`、`normalized`、`is_normalized`、`is_equal_approx`、`is_finite`、`get_angle`、`get_axis`、`slerp` | `p17_quaternion_core` | `typeof` 15；打印用 `num_real(float, false)`；`exp`/`log`/`get_euler` 等留后续 |

P17 退出：`Plane` / `Quaternion` 核心逐字节 golden；float32 精度与值拷贝语义一致；三适配器一致；白名单外输入全部 `UnsupportedError`。P17 报告见 `docs/P17-REPORT.md`。

### P18：Packed 数组补齐（PackedVector / PackedColor）

| 批次 | API | Golden 用例 | 依赖 / 备注 |
| --- | --- | --- | --- |
| P18a（已完成） | `PackedVector2Array`、`PackedVector3Array`：标准 packed 方法面（`append`、`append_array`、`bsearch`、`clear`、`count`、`duplicate`、`erase`、`fill`、`find`、`get`、`has`、`insert`、`is_empty`、`push_back`、`remove_at`、`resize`、`reverse`、`rfind`、`set`、`size`、`slice`、`sort`、`to_byte_array`） | `p18_packed_vec` | `typeof` 35 / 36；支持从数学值字面量数组构造；元素为值语义拷贝 |
| P18b（已完成） | `PackedVector4Array`、`PackedColorArray`：同方法面 | `p18_packed_vec4_color` | `typeof` 38 / 37；Color 默认填充 `(0,0,0,1)`；Color 四分量字典序排序 |

P18 退出：四类数组全方法面逐字节 golden；元素值语义与数组引用语义一致；三适配器一致；白名单外输入全部 `UnsupportedError`。P18 报告见 `docs/P18-REPORT.md`。

### P19：String / FileAccess 哈希

| 批次 | API | Golden 用例 | 依赖 / 备注 |
| --- | --- | --- | --- |
| P19a（已完成） | String `md5_buffer`、`md5_text`、`sha1_buffer`、`sha1_text`、`sha256_buffer`、`sha256_text` | `p19_string_hash` | 输入按 UTF-8 字节；纯数组手写实现，不依赖 `node:crypto` |
| P19b（已完成） | `FileAccess.get_md5(path)`、`FileAccess.get_sha256(path)` | `p19_file_hash` | 静态方法；经宿主文件系统端口读取；缺失文件返回空串（差异见 P19 报告） |

P19 退出：已知向量（空串、单块、多块、Unicode）与宿主文件哈希逐字节 golden；三适配器一致；白名单外输入全部 `UnsupportedError`。P19 报告见 `docs/P19-REPORT.md`。

### P20：String.format

| 批次 | API | Golden 用例 | 依赖 / 备注 |
| --- | --- | --- | --- |
| P20a（已完成） | `String.format(values, placeholder = "{_}")`：`Array` 按索引/顺序替换，`Dictionary` 按键替换 | `p20_string_format` | 第一个参数要求类型化 `Array` 或 `Dictionary`；无 `Variant` 容器装箱；嵌套键值对数组形式与标量值不支持（见 P20 报告） |

P20 退出：占位符与值格式矩阵逐字节 golden；三适配器一致；参数越界 `UnsupportedError`。P20 报告见 `docs/P20-REPORT.md`。

### P21：String 编码与转换补充

| 批次 | API | Golden 用例 | 依赖 / 备注 |
| --- | --- | --- | --- |
| P21a（已完成） | `String.hash`、`to_ascii_buffer`、`to_utf16_buffer`、`to_utf32_buffer`、`hex_to_int`、`bin_to_int`、`is_valid_hex_number` | `p21_string_encoding` | hash 为按码点 djb2；UTF-16 / UTF-32 小端字节；非 ASCII 的 ASCII 转换替换为空格且不打印 Godot 错误日志（差异见 P21 报告） |

P21 退出：已知向量与字节序列逐字节 golden；三适配器一致；参数越界与非法输入边界有覆盖。P21 报告见 `docs/P21-REPORT.md`。

### P22：向量高阶方法与常量

| 批次 | API | Golden 用例 | 依赖 / 备注 |
| --- | --- | --- | --- |
| P22a（已完成） | 向量常量 `ZERO` / `ONE` / `INF` / `MIN` / `MAX` / `LEFT` / `RIGHT` / `UP` / `DOWN` / `FORWARD` / `BACK` / `MODEL_*` / `AXIS_*`；浮点向量 `dot`、`cross`、`normalized`、`is_normalized`、`is_equal_approx`、`is_finite`、`is_zero_approx`、`lerp`、`clampf`、`maxf`、`minf`、`snappedf` | `p22_vector_methods` | `Vector2.cross` 返回 float、`Vector3.cross` 返回 Vector3；整数向量不提供高阶方法；其余向量方法留后续 |

P22 退出：常量与高阶方法逐字节 golden；浮点舍入与近似判断一致；越界调用全部 `UnsupportedError`。P22 报告见 `docs/P22-REPORT.md`。

### P23：String 大小写转换与校验

| 批次 | API | Golden 用例 | 依赖 / 备注 |
| --- | --- | --- | --- |
| P23a（已完成） | `String.to_camel_case`、`to_pascal_case`、`to_snake_case`、`to_kebab_case`、`capitalize`、`is_valid_int`、`is_valid_float`、`to_wchar_buffer` | `p23_string_case` | 复合词拆分按 Godot 源码规则；`to_wchar_buffer` 固定 UTF-16 小端；非 ASCII 特殊大小写映射与 `to_multibyte_char_buffer` 未纳入（见 P23 报告） |

P23 退出：大小写转换与校验边界逐字节 golden；三适配器一致；参数越界 `UnsupportedError`。P23 报告见 `docs/P23-REPORT.md`。

### P24：向量几何与方向方法

| 批次 | API | Golden 用例 | 依赖 / 备注 |
| --- | --- | --- | --- |
| P24a（已完成） | Vector2：`floor`/`ceil`/`round`/`direction_to`/`angle`/`angle_to`/`angle_to_point`/`aspect`/`orthogonal`/`rotated`/`reflect`/`project`/`slide`/`bounce`/`limit_length`/`move_toward`/`posmod`/`posmodv`；Vector3：`floor`/`ceil`/`round`/`direction_to`/`angle_to`/`signed_angle_to`/`inverse`/`reflect`/`project`/`slide`/`bounce`/`limit_length`/`move_toward`/`posmod`/`posmodv`；Vector4：`floor`/`ceil`/`round`/`direction_to`/`inverse`/`posmod`/`posmodv` | `p24_vector_geometry` | 整数向量无这些方法；`Vector3.rotated` 与插值族（`slerp`/`bezier_*`/`cubic_*`）留后续；`reflect`/`slide`/`bounce` 的单位法线检查不打印 Godot 日志（见 P24 报告） |

P24 退出：几何/方向/取整/正模逐字节 golden；三适配器一致；越界调用全部 `UnsupportedError`。P24 报告见 `docs/P24-REPORT.md`。

### P25：Plane 常量与 Quaternion 补充

| 批次 | API | Golden 用例 | 依赖 / 备注 |
| --- | --- | --- | --- |
| P25a（已完成） | `Plane.PLANE_YZ` / `PLANE_XZ` / `PLANE_XY`；`Quaternion.IDENTITY`、`log`、`exp`、`slerpni`、静态 `from_euler` | `p25_quaternion_misc` | `from_euler` 采用 `R = YXZ` 约定；`Plane.intersect_3` / `intersects_ray` / `intersects_segment` 返回 Variant、`Quaternion.get_euler` 与球面样条留后续（见 P25 报告） |

P25 退出：常量与四元数公式逐字节 golden；三适配器一致；越界参数 `UnsupportedError`。P25 报告见 `docs/P25-REPORT.md`。

### P26：向量插值族与 Vector3.rotated

| 批次 | API | Golden 用例 | 依赖 / 备注 |
| --- | --- | --- | --- |
| P26a（已完成） | 静态 `Vector2.from_angle`；Vector2/3 `slerp`；`Vector3.rotated(axis, angle)`；Vector2/3/4 `cubic_interpolate` / `cubic_interpolate_in_time`；Vector2/3 `bezier_interpolate` / `bezier_derivative` | `p26_vector_interp` | 全部按 float32 逐步舍入；zero/collinear 退化 lerp；`Vector3.rotated` 不归一化轴（`MATH_CHECKS` 不打印日志）；`Vector3.outer` / `octahedron_*` 等留后续（见 P26 报告） |

P26 退出：插值/曲线/旋转逐字节 golden；三适配器一致；越界参数 `UnsupportedError`。P26 报告见 `docs/P26-REPORT.md`。

### P27：Plane 交集与 Vector3 八面体编码

| 批次 | API | Golden 用例 | 依赖 / 备注 |
| --- | --- | --- | --- |
| P27a（已完成） | `Plane.intersect_3`、`Plane.intersects_ray`、`Plane.intersects_segment`（返回 `Vector3` / `null` 的 Variant）；Variant 数学值（Vector3）打印与 `typeof`（9 / 0）；`Vector3.octahedron_encode`、静态 `Vector3.octahedron_decode` | `p27_plane_intersect` | Variant 数学值只支持打印与 `typeof`；`JSON.stringify` 对 vector3 Variant 抛 `RangeError`；`Vector3.outer` 等留后续（见 P27 报告） |

P27 退出：交集成功/失败、Variant 打印/typeof、八面体编码解码逐字节 golden；三适配器一致；越界参数 `UnsupportedError`。P27 报告见 `docs/P27-REPORT.md`。

### P28：Variant 文本序列化（`var_to_str` / `str_to_var`）

| 批次 | API | Golden 用例 | 依赖 / 备注 |
| --- | --- | --- | --- |
| P28a（已完成） | `var_to_str(value)`（int / float / String / bool / null / 类型化 Array / 类型化 Dictionary）、`str_to_var(text)`（标量、数组、字典、类型化前缀）；Variant `array` / `dict` 种类（打印与 `typeof` 28 / 27） | `p28_variant_text` | 浮点用 grisu2 最短表示；String 仅转义 `\` 与 `"`；类型化容器输出 `Array[T](...)` / `Dictionary[K, V](...)`；`var_to_bytes` / `bytes_to_var` 与数学值/Packed 文本形式留后续（见 P28 报告） |

P28 退出：标量、转义、浮点格式、类型化容器、解析与 Variant 打印/typeof 逐字节 golden；三适配器一致；越界参数 `UnsupportedError`。P28 报告见 `docs/P28-REPORT.md`。

### P29：Variant 二进制序列化（`var_to_bytes` / `bytes_to_var`）

| 批次 | API | Golden 用例 | 依赖 / 备注 |
| --- | --- | --- | --- |
| P29a（已完成） | `var_to_bytes(value)`（int / float / String / bool / null / 类型化 Array / 类型化 Dictionary）、`bytes_to_var(bytes)`（解码为 Variant） | `p29_variant_bytes` | 4 字节头 + 类型/标志（int 32/64 位、float 32/64 位、类型化容器头）；String UTF-8 + 4 字节对齐；解码忽略尾部、非法输入返回 `null`；数学值/Packed 与对象未纳入（见 P29 报告） |

P29 退出：标量/容器逐字节编码、解码回读、类型码、边界与非法输入处理全部 golden；三适配器一致；越界参数 `UnsupportedError`。P29 报告见 `docs/P29-REPORT.md`。

### P30：全局 `hash()`

| 批次 | API | Golden 用例 | 依赖 / 备注 |
| --- | --- | --- | --- |
| P30a（已完成） | 全局 `hash(variable)`：null / bool / int / float / String / Vector2 / Vector2i / Vector3 / Vector3i / Vector4 / Vector4i / Rect2 / Rect2i / Color / Plane / Quaternion / Array / Dictionary / 全部 10 类 Packed 数组 | `p30_hash` | 数学/Packed 按 Godot murmur3/fmix32 实现；int 使用 hash_one_uint64；float 按 double 位、数学分量按 float32 位；Dictionary 哈希依赖插入顺序；`hash(Variant)` 未纳入（见 P30 报告） |

P30 退出：各类型哈希值逐字节 golden（含空容器、Packed 空数组特例、字典顺序敏感性）；三适配器一致；越界参数 `UnsupportedError`。P30 报告见 `docs/P30-REPORT.md`。

### P31：Quaternion.get_euler 与 EulerOrder 常量

| 批次 | API | Golden 用例 | 依赖 / 备注 |
| --- | --- | --- | --- |
| P31a（已完成） | `Quaternion.get_euler(order = 2)`（XYZ/XZY/YXZ/YZX/ZXY/ZYX）；全局常量 `EULER_ORDER_XYZ`…`EULER_ORDER_ZYX` | `p31_quaternion_euler` | Basis 由四元数的 float32 矩阵展开 + 六分支欧拉分解（含纯轴捷径与奇异区间）；非归一化 `MATH_CHECKS` 日志与非法 order 日志不打印（见 P31 报告） |

P31 退出：6 种欧拉序、单位/纯轴/一般旋转/奇异分支逐字节 golden；三适配器一致；越界参数 `UnsupportedError`。P31 报告见 `docs/P31-REPORT.md`。

### P32：Quaternion 球面三次插值

| 批次 | API | Golden 用例 | 依赖 / 备注 |
| --- | --- | --- | --- |
| P32a（已完成） | `Quaternion.spherical_cubic_interpolate(b, pre_a, post_b, weight)`、`Quaternion.spherical_cubic_interpolate_in_time(b, pre_a, post_b, weight, b_t, pre_a_t, post_b_t)` | `p32_quaternion_spline` | 内部按 Basis 旋转四元数对齐相位并做双向 Expmap 三次插值 + slerp；Basis 不向语言暴露；非归一化 `MATH_CHECKS` 不打印（见 P32 报告） |

P32 退出：样条权重与时间参数版本、翻转分支逐字节 golden；三适配器一致；越界参数 `UnsupportedError`。P32 报告见 `docs/P32-REPORT.md`。

### P33：String 转义、大小写无关查找与字符编辑

| 批次 | API | Golden 用例 | 依赖 / 备注 |
| --- | --- | --- | --- |
| P33a（已完成） | `c_escape`、`c_unescape`、`json_escape`、`xml_escape`、`xml_unescape`、`strip_escapes`、`containsn`、`findn`、`replacen`、`rsplit`、`get_slicec`、`erase`、`insert`、`remove_char`、`remove_chars`、`replace_char`、`replace_chars`、`unicode_at`、静态 `String.chr` | `p33_string_extra` | `rsplit` 返回 `PackedStringArray`；XML 数值/命名实体解析与 Godot 一致；`String.chr(0)` 返回 `U+FFFD` 不打印日志、范围/负参数抛 `RangeError`（见 P33 报告） |

P33 退出：转义/实体/查找替换/编辑/字符码点逐字节 golden；三适配器一致；越界参数 `UnsupportedError`。P33 报告见 `docs/P33-REPORT.md`。

### P34：String 数字格式化、通配匹配与文本辅助

| 批次 | API | Golden 用例 | 依赖 / 备注 |
| --- | --- | --- | --- |
| P34a（已完成） | 静态 `String.num`、`String.num_int64`、`String.num_uint64`、`String.num_scientific`、`String.humanize_size`；实例 `match`、`matchn`、`bigrams`、`dedent`、`indent`、`is_subsequence_of`、`is_subsequence_ofn`、`similarity` | `p34_string_num_match` | `num` 用 JS `toFixed` 模拟 `%.*lf`（decimals 夹 32）；`num_scientific` 用 grisu2 最短表示；`match` 的 `?` 不匹配 `.`、空 pattern/串返回 false；`bigrams` 返回 `PackedStringArray`；`humanize_size` 1024 进制 + 小数位数规则（见 P34 报告） |

P34 退出：数字格式、匹配、缩进、大小单位、子序列/相似度逐字节 golden；三适配器一致；越界参数 `UnsupportedError`。P34 报告见 `docs/P34-REPORT.md`。

### P35：String 路径、文件名与校验方法

| 批次 | API | Golden 用例 | 依赖 / 备注 |
| --- | --- | --- | --- |
| P35a（已完成） | `get_base_dir`、`get_basename`、`get_extension`、`get_file`、`path_join`、`simplify_path`、`is_absolute_path`、`is_relative_path`、`validate_node_name`、`validate_filename`、`is_valid_filename`、`is_valid_ascii_identifier`、`is_valid_identifier`、`is_valid_html_color`、`uri_file_decode` | `p35_string_path` | 路径按 Godot 纯字符串 `/`、`\` 规则（不访问文件系统）；`validate_node_name` 非法集 `" % . / : @`；`is_valid_identifier` 实测同 ASCII 校验；`uri_file_decode` 仅解码数字/大写字母百分比转义（见 P35 报告） |

P35 退出：路径族、文件名校验、标识符、HTML 颜色与 URI 解码逐字节 golden；三适配器一致；越界参数 `UnsupportedError`。P35 报告见 `docs/P35-REPORT.md`。

### P36：String 比较、Unicode 标识符与 IP 校验

| 批次 | API | Golden 用例 | 依赖 / 备注 |
| --- | --- | --- | --- |
| P36a（已完成） | `casecmp_to`、`nocasecmp_to`、`naturalcasecmp_to`、`naturalnocasecmp_to`、`filecasecmp_to`、`filenocasecmp_to`、`is_valid_unicode_identifier`、`is_valid_ip_address` | `p36_string_compare` | 比较返回 -1/0/1；自然比较按数字串长度/字典序、前导 `.` 与文件 `_` 规则；Unicode 标识符用 JS `ID_Start`/`ID_Continue` 属性；IP 校验完整移植 `IPAddress::_parse_ipv4/_parse_ipv6`（见 P36 报告） |

P36 退出：比较矩阵、Unicode 标识符与 IPv4/IPv6 样例逐字节 golden；三适配器一致；越界参数 `UnsupportedError`。P36 报告见 `docs/P36-REPORT.md`。

### P37：Color HSV/rgbe 与 32-64 位打包

| 批次 | API | Golden 用例 | 依赖 / 备注 |
| --- | --- | --- | --- |
| P37a（已完成） | `Color.html_is_valid`、`Color.from_hsv`、`Color.from_rgbe9995`、`to_rgba32`/`to_argb32`/`to_abgr32`、`to_rgba64`/`to_argb64`/`to_abgr64`、`is_equal_approx` | `p37_color` | HSV 按 `set_hsv` float32 扇区公式；rgbe 取 9 位分量 + 5 位指数；32 位按 `round(c*255)` 拼接；64 位按二补码转 signed int64，超出安全整数抛 `RangeError`（见 P37 报告） |

P37 退出：32/64 位打包、HSV/rgbe 转换、HTML 校验与近似相等逐字节 golden；三适配器一致；越界参数 `UnsupportedError`。P37 报告见 `docs/P37-REPORT.md`。

### P38：hash(Variant)

| 批次 | API | Golden 用例 | 依赖 / 备注 |
| --- | --- | --- | --- |
| P38a（已完成） | 全局 `hash(Variant)`（Variant 来自 `JSON.parse_string`、`bytes_to_var`、`str_to_var`，含嵌套 Array/Dictionary） | `p38_hash_variant` | JSON/bytes/str 变体按实际 Variant 类型分派；Array/Dictionary 按 seed 28/27 递归，键按 string→String、number→int；json 变体内部保留 `rawValue` 供递归哈希（见 P38 报告） |

P38 退出：JSON 标量/数组/对象、bytes 解码标量与容器、str 解析容器逐字节 golden；三适配器一致；越界参数 `UnsupportedError`。P38 报告见 `docs/P38-REPORT.md`。

### P39：Color.from_ok_hsl

| 批次 | API | Golden 用例 | 依赖 / 备注 |
| --- | --- | --- | --- |
| P39a（已完成） | `Color.from_ok_hsl(h, s, l, alpha=1.0)` | `p39_color_okhsl` | 移植 `ok_color::okhsl_to_srgb`（cusp/gamut 求交、ST_mid、toe 曲线、sRGB transfer），结果与 alpha 逐通道 clamp 到 0–1；float32 逐步舍入（见 P39 报告） |

P39 退出：黑/白/灰阶、三主色、中间饱和度、alpha 与越界输入 clamp 逐字节 golden；三适配器一致；越界参数 `UnsupportedError`。P39 报告见 `docs/P39-REPORT.md`。

### P40：数学值的 Variant 文本与二进制形式

| 批次 | API | Golden 用例 | 依赖 / 备注 |
| --- | --- | --- | --- |
| P40a（已完成） | `var_to_str` / `str_to_var`、`var_to_bytes` / `bytes_to_var` 支持 `Vector2`/`Vector2i`/`Vector3`/`Vector3i`/`Vector4`/`Vector4i`/`Rect2`/`Rect2i`/`Color`/`Plane`/`Quaternion`；数学 Variant 的 `typeof`/`print`/`hash` | `p40_variant_math` | 文本用构造器形式，浮点用 float32 最短十进制（`rtos_fix`：0→`0`、指数 `<−4`/`≥15` 科学计数、不补 `.0`）；二进制 4 字节类型头 + float32/int32 小端分量；类型码 5/6/7/8/9/10/12/13/14/15/20（见 P40 报告） |

P40 退出：11 种数学值文本/二进制编码与解码、Variant `typeof` 与 `hash` 逐字节 golden；三适配器一致；越界参数 `UnsupportedError`。P40 报告见 `docs/P40-REPORT.md`。

### P41：Packed 数组的 Variant 文本与二进制形式

| 批次 | API | Golden 用例 | 依赖 / 备注 |
| --- | --- | --- | --- |
| P41a（已完成） | `var_to_str`/`str_to_var`、`var_to_bytes`/`bytes_to_var` 支持 10 类 Packed 数组；Packed Variant 的 `typeof`/`print`/`hash` | `p41_variant_packed` | 文本按构造器格式（向量/颜色展平分量为 float32 最短文本；字符串仅转义 `\`/`"`）；二进制类型码 29–38 + 计数 + 小端负载，byte 负载与 packed 字符串（含 NUL）按 4 字节对齐（见 P41 报告） |

P41 退出：10 类 Packed 的文本/二进制编码与解码、Variant `typeof` 与 `hash` 逐字节 golden；三适配器一致；越界参数 `UnsupportedError`。P41 报告见 `docs/P41-REPORT.md`。

### P42：顶层 Variant 的 var_to_str / var_to_bytes

| 批次 | API | Golden 用例 | 依赖 / 备注 |
| --- | --- | --- | --- |
| P42a（已完成） | `var_to_str(Variant)`、`var_to_bytes(Variant)`（JSON 结构、数组/字典、数学值、Packed、标量；Variant 构造文本分派与二进制编码） | `p42_variant_top` | 构造文本：JSON 对象多行、数组单行、数字 `.0`、空容器 `[]`/`{}`；二进制按实际类型编码（JSON 无类型 27/28 头 + 逐元素）；类型化容器元数据不保留（见 P42 报告） |

P42 退出：顶层 Variant 文本/二进制编码、解码回读与再序列化逐字节 golden；三适配器一致；越界参数 `UnsupportedError`。P42 报告见 `docs/P42-REPORT.md`。

### P43：PackedByteArray 剩余编解码与转换

| 批次 | API | Golden 用例 | 依赖 / 备注 |
| --- | --- | --- | --- |
| P43a（已完成） | `encode_float`/`decode_float`、`encode_double`/`decode_double`、`encode_half`/`decode_half`、`encode_s64`/`decode_s64`、`encode_u64`/`decode_u64`、`bswap16`/`bswap32`/`bswap64`、`get_string_from_ascii`/`utf16`/`utf32`/`wchar`、`to_int64_array`/`to_float64_array`/`to_vector2_array`/`to_vector3_array`/`to_vector4_array`/`to_color_array` | `p43_packed_byte` | 半精度按 `make_half_float`（非规格化转 0、尾数截断）；64 位结果超安全整数抛 `RangeError`；字符串解码遇 NUL 停止；`wchar` 固定 UTF-16 LE（见 P43 报告） |

P43 退出：编解码/字节序/字符串/数组转换逐字节 golden；三适配器一致；越界参数 `UnsupportedError`。P43 报告见 `docs/P43-REPORT.md`。

### P44：PackedByteArray 的 Variant 嵌入方法

| 批次 | API | Golden 用例 | 依赖 / 备注 |
| --- | --- | --- | --- |
| P44a（已完成） | `encode_var(byte_offset, value, allow_objects=false)`、`decode_var`、`decode_var_size`、`has_encoded_var` | `p44_packed_var` | 写入格式与 `var_to_bytes` 相同（含 Variant 顶层分派）；容量不足返回 -1；`decode_var` 忽略尾部字节、失败返回 `null`；`decode_var_size` 失败返回 0；`allow_objects` 接受但忽略（无对象模型）（见 P44 报告） |

P44 退出：四方法编码/解码/尺寸/存在性逐字节 golden；三适配器一致；越界参数 `UnsupportedError`。P44 报告见 `docs/P44-REPORT.md`。

## 11. 最终边界（P44 收尾）

P0–P44 已完成 STDLIB-SCOPE 全部范围内任务（108 条 golden、三形态一致、`pnpm verify` 阶段 P44 通过）。以下候选受项目设计边界限制，最终不纳入，保持 `UnsupportedError` 且不再排期：

| 候选 | 不纳入原因 |
| --- | --- |
| `Vector3.outer`（返回 Basis） | 项目类型集合不含 `Basis`/`Transform3D`/`Projection`/`AABB` 等引擎数学类型 |
| `rand_from_seed` | 返回/接受 64 位 PCG 状态，超出本项目 int 安全整数策略（±2^53−1） |
| `JSON.get_error_message` / `JSON.get_error_line` | 需要 JSON 实例对象模型；本项目按宿主命名空间与基础类型设计，不引入类实例对象 |
| `String.to_multibyte_char_buffer`、`PackedByteArray.get_string_from_multibyte_char` | 依赖平台系统编码（Windows ANSI 等），非确定性可复现语义 |
| `PackedByteArray.compress` / `decompress` / `decompress_dynamic` | 依赖 zlib/gzip 压缩库与引擎能力，不属于确定性纯函数 API 范围 |
| 含数学值/Packed 元素的类型化容器（`Array[Vector2]`、`Dictionary[String, PackedByteArray]` 等） | 编译器类型系统（P3 设计基线）仅支持基础元素类型；扩展需要重构容器类型系统，超出标准库范围 |
| 容器只读/类型反射方法（`make_read_only`、`is_read_only`、`get_typed_*`）、容器 `hash`、其余排序变体 | 引擎反射/引用语义，既有范围外 |
| `String.path_*` 之外的引擎路径/资源 API、`JSON.from_native`/`to_native`、`randi`/`randf` 其余变体 | 引擎对象引用或非确定性状态，既有范围外 |
