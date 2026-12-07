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

当前白名单见 `docs/SUPPORTED.md`，共 38 条 golden。已经覆盖：

- 基础语法、类型、容器、类、enum、lambda、跨文件静态依赖
- 全局函数：`print` / `assert` / `range` / `str` / `int` / `float` / `typeof`
- 确定性数值：P7 内建函数
- 随机 API：P8 的 seed / PCG32 族
- String / Array / Dictionary 基础方法
- FileAccess / DirAccess / OS / Time 的基础宿主 API

## 4. Tier 0：优先候选

### 4.1 标量数学与常量

Godot 4.6.3 `@GlobalScope.xml` 中共有 114 个全局方法。下列候选不依赖宿主和引擎状态，适合优先纳入：

| 类别 | 候选 |
| --- | --- |
| 取整/符号 | `absf` / `absi`、`ceilf` / `ceili`、`floorf` / `floori`、`roundf` / `roundi`、`signf` / `signi` |
| 裁剪/范围 | `clampf` / `clampi`、`minf` / `mini`、`maxf` / `maxi`、`snappedf` / `snappedi`、`posmod` / `fposmod` / `wrap` / `wrapf` / `wrapi` |
| 三角与双曲 | `sin` / `cos` / `tan`、`asin` / `acos` / `atan` / `atan2`、`sinh` / `cosh` / `tanh`、`asinh` / `acosh` / `atanh` |
| 指数/幂 | `exp` / `log` / `log2` |
| 插值 | `lerpf`、`inverse_lerp`、`smoothstep`、`move_toward`、`remap`、`pingpong`、`ease`、`bezier_interpolate`、`bezier_derivative`、`cubic_interpolate` 系列 |
| 近似判断 | `is_finite`、`is_equal_approx`、`is_zero_approx` |
| 离散辅助 | `nearest_po2`、`step_decimals` |
| 常量 | `PI`、`TAU`、`INF`、`NAN` |

注意：JS 与 Godot 的浮点库实现可能不同。每条函数都要用 Godot golden 校准；不能把「JS 算出来差不多」当通过。若无法逐字节一致，要么实现 Godot 兼容算法，要么拒绝该函数。

### 4.2 确定性随机补充

P8 已纳入 PCG32 主路径。可继续评估：

| 函数 | 条件 |
| --- | --- |
| `rand_from_seed` | 不依赖全局 RNG 状态；返回值与 seed 推进值都可 golden |
| `randfn` | 依赖 Box-Muller 与全局 RNG 消耗；必须先固定 seed  golden 其完整消耗序列 |
| `randi` / `randf` 的 `*f` / `*i` 变体 | 只在类型语义与本编译器映射一致时纳入，不自动批量开放 |

## 5. Tier 1：有条件候选

### 5.1 输出函数族

| 候选 | 条件 |
| --- | --- |
| `printerr` | 走 stderr sink；golden 必须比较 stderr |
| `printraw` | 不追加换行；Host sink 需要 raw 写入语义 |
| `prints` / `printt` | 分别以空格 / tab 连接参数，格式化规则需 golden |
| `print_verbose` | 受引擎 verbose 设置影响；若无稳定注入条件则拒绝 |
| `print_rich` | BBCode / 富文本语义属于引擎表现层，拒绝 |

### 5.2 String 纯字符串方法

Godot 4.6.3 `String.xml` 有 116 个方法。优先纳入不依赖区域设置、编码转换或路径语义的候选：

| 类别 | 候选 |
| --- | --- |
| 子串/查找 | `begins_with`、`ends_with`、`rfind`、`count`、`left`、`right`、`get_slice`、`trim_prefix`、`trim_suffix` |
| 填充/修整 | `lpad`、`rpad`、`strip_edges`、`lstrip`、`rstrip`、`pad_decimals`、`pad_zeros`、`repeat` |
| 转换 | `to_int`、`to_float`、`split_floats` |
| 结构 | `is_empty`、`reverse`、`join` |

延后评估：

- `format`：占位符规则复杂，需单独 golden 矩阵。
- `md5_*` / `sha1_*` / `sha256_*`：纯计算但引入哈希实现与字节编码面。
- `is_valid_*` / `casecmp_to` / `naturalcasecmp_to`：区域设置与 Unicode 规则敏感。
- `to_utf8_buffer` / `to_utf32_buffer` / UTF-16 相关：Godot UTF-32 与 JS UTF-16 差异必须逐项 golden。
- `get_file` / `get_base_dir` / `path_join`：跨平台路径语义敏感。

### 5.3 Array / Dictionary 扩展

| 类型 | 候选 | 条件 |
| --- | --- | --- |
| Array | `push_front`、`pop_front`、`insert`、`remove_at`、`fill`、`resize`、`count`、`rfind`、`slice`、`duplicate`、`append_array`、`is_empty`、`min`、`max` | 保持按引用语义与类型化约束；逐项 golden |
| Array | `all` / `any` / `filter` / `map` / `reduce` | 依赖 Callable 调用与 Variant 参数传递；需先做 lambda 调用语义 golden |
| Array | `bsearch` / `bsearch_custom`、`sort_custom` | 比较器语义与稳定性需单独验证 |
| Array | `pick_random` / `shuffle` | 绑定全局 RNG；必须固定 seed 后 golden |
| Dictionary | `clear`、`duplicate`、`find_key`、`get_or_add`、`merge`、`merged`、`recursive_equal`、`has_all` | 键类型与迭代顺序需 golden |
| Dictionary | `merged` 与 `duplicate` 的深拷贝变体 | 先定义引用语义，再纳入 |

拒绝或延后：只读/类型反射方法（`make_read_only`、`is_read_only`、`get_typed_*`）、`hash`、自定义排序与 lambda 容器高阶函数未过门前的批量开放。

### 5.4 JSON

`JSON.xml` 只有 8 个方法，语义相对独立：

| 候选 | 条件 |
| --- | --- |
| `JSON.stringify` | 数值格式、对象键顺序、null/bool 表示需 golden |
| `JSON.parse_string` | 返回值类型与错误返回 `null` 需 golden |
| `JSON.get_error_message` / `get_error_line` | 依赖解析状态，先评估错误文本是否稳定 |

`from_native` / `to_native` 涉及引擎对象引用，拒绝。

### 5.5 宿主 API 扩展

| 类别 | 候选 | 条件 |
| --- | --- | --- |
| FileAccess | `get_size`、`get_length`、`eof_reached`、`seek`、`seek_end`、`get_position`、`flush`、`file_exists` | 走 Host 文件系统端口；用内存 FS golden 夹具 |
| DirAccess | `dir_exists`、`make_dir`、`remove`、`rename`、`get_files`、`get_directories` | 宿主能力位控制；不可静默降级 |
| OS | `get_version`、`is_debug_build`、`get_processor_count`、`get_locale`、`get_temp_dir`、`get_user_data_dir` | 由 HostConfig 注入确定值；真实主机值不进 golden |
| Time | `get_unix_time_from_datetime_dict`、`get_datetime_dict_from_unix_time`、`get_time_string_from_unix_time` | 纯转换，可 golden |
| Time | `get_unix_time_from_system`、`get_ticks_msec` / `usec` | 只能通过注入固定时钟 golden |

拒绝：压缩/加密文件、文件属性与权限、`store_var` / `get_var`、扩展属性、进程创建/执行/杀进程、shell 打开、MIDI、崩溃、权限请求、线程、熵源。

## 6. Tier 2：有需求再小批纳入

| 类别 | 候选 | 主要风险 |
| --- | --- | --- |
| Packed 数组 | `PackedStringArray`、`PackedInt32Array`、`PackedFloat32Array`、`PackedByteArray` | 固定类型语义、二进制编码、与 `Array` 的互操作 |
| 数学值类型 | `Vector2` / `Vector3` / `Vector4`、`Vector2i` / `Vector3i`、`Rect2` / `Rect2i`、`Color` | 方法面大；但不属于场景/Node，可在容器稳定后分期纳入 |
| Variant 序列化 | `var_to_str` / `str_to_var`、`var_to_bytes` / `bytes_to_var` | Godot 版本敏感、对象引用风险 |
| 字符串编码 | `uri_encode` / `uri_decode`、`hex_encode` / `hex_decode`、UTF 转换 | 编码细节与错误路径需逐项 golden |
| 哈希 | `hash`、`md5_*`、`sha_*` | 实现细节与输入编码必须钉死 |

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

每阶段都必须同步更新 `docs/SUPPORTED.md`、`docs/DYNAMIC-LEDGER.md` 与阶段报告。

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
