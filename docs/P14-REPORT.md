# P14 宿主 API 扩展报告

## 1. 范围

按 `docs/STDLIB-SCOPE.md` 的 P14a–P14e 批次完成宿主 API 扩展：

| 批次 | 内容 | golden |
| --- | --- | --- |
| P14a | `FileAccess` 扩展：`get_size`（静态）、`get_length`、`eof_reached`、`seek`、`seek_end`、`get_position`、`flush`、`get_error`、`is_open`、`get_path`、`get_path_absolute`、`store_line`、`get_csv_line`、`store_csv_line` | `p14_file_ext` |
| P14b | `DirAccess` 实例句柄：`open`、`get_open_error`、`dir_exists`、`file_exists`、`make_dir`、`make_dir_recursive`、`remove`、`rename`、`get_files`、`get_directories`、`get_current_dir`、`current_is_dir` | `p14_dir_ext` |
| P14c | `OS` 信息查询：`get_version`、`get_version_alias`、`is_debug_build`、`get_processor_count`、`get_locale`、`get_locale_language`、`get_temp_dir`、`get_user_data_dir`、`get_cache_dir`、`get_config_dir`、`get_system_dir`、`has_feature`、`SYSTEM_DIR_*` 常量 | `p14_os_info` |
| P14d | `Time` 纯转换：`get_unix_time_from_datetime_dict`、`get_datetime_dict_from_unix_time`、`get_date_dict_from_unix_time`、`get_time_dict_from_unix_time`、`get_date_string_from_unix_time`、`get_time_string_from_unix_time`、`get_datetime_string_from_unix_time` | `p14_time_convert` |
| P14e | `Time` 系统时钟：`get_date_dict_from_system`、`get_time_dict_from_system`、`get_datetime_dict_from_system`、`get_date_string_from_system`、`get_time_string_from_system`、`get_datetime_string_from_system`、`get_time_zone_from_system`、`get_unix_time_from_system`、`get_ticks_msec`、`get_ticks_usec` | `p14_time_system` |

## 2. Godot 语义依据

签名来自钉死版本 Godot 4.6.3 `--doctool` 导出的 `FileAccess.xml`、`DirAccess.xml`、`OS.xml`、`Time.xml`；CSV / seek / EOF / 时间换算直接核对 Godot 4.6 源码（`core/io/file_access.cpp`、`core/os/time.cpp`、`core/math/color.cpp`）并用同一二进制探针与 golden 实测。

关键读数：

| 项目 | 实测行为 |
| --- | --- |
| FileAccess 读取状态 | 位置按 UTF-8 字节计；读到最后一行没有换行符时立即 `eof_reached()=true`、`get_error()=18 (ERR_FILE_EOF)`；读到以换行结尾的行时 EOF 尚不置位 |
| seek / seek_end | `seek(pos)` 接受超出文件长度的正位置（读取时再报 EOF），负数被忽略；`seek_end(pos)` 以文件末尾为基准（默认 0）；两者都会清除 `eof_reached`，但**不**清除 `get_error` |
| get_as_text | 总是从文件头读取全文，**不改变当前位置**，并清除错误码（实测 err 18 → 0） |
| get_length / get_size | `get_length()` 为实例当前内容字节数（READ_WRITE 写入后更新）；`FileAccess.get_size(path)` 为静态方法，按 UTF-8 字节返回，缺失文件返回 `-1` |
| 打开模式 | `WRITE` 截断；`READ_WRITE` 要求文件已存在（缺失返回 `null`），写入在当前位置覆盖并在末尾扩展 |
| store_line / CSV | `store_line` 追加字符串与 `\n` 并返回 `true`；`store_csv_line` 仅在字段含 `"`、分隔符或 `\n` 时加引号并把 `"` 翻倍，空数组只写换行；`get_csv_line` 支持引号包裹的多行字段、`""` 转义，EOF 后返回 `[""]` |
| DirAccess | `open(path)` 失败返回 `null` 且 `get_open_error()=31`，成功为 0；`make_dir` 已存在返回 32、父目录缺失返回 20；`make_dir_recursive` 幂等返回 0；`remove` 非空目录或缺失返回 1；`rename` 覆盖目标文件、可移动目录，缺失返回 1；`get_files` / `get_directories` 名称排序；`get_current_dir` 去掉尾部 `/`；`current_is_dir()` 仅反映 `get_next()` 迭代项（未开放迭代 API 时恒为 `false`） |
| OS 信息 | `OS.get_version()` / `get_version_alias()` 在 4.6 返回操作系统版本（Windows 构建号）而非引擎版本；`is_debug_build()` 对编辑器二进制为 `true`；`get_system_dir` 取 `SystemDir` 枚举 0–7，未知目录返回 `""`（Godot 同时打印 ERROR，本项目不打印） |
| Time 换算 | 全部使用 Godot 的 `year_to_days` / `days_to_year` 算法与 `posmod` 取模；日期字典键序 `year, month, day, weekday`，时间字典 `hour, minute, second`，日期时间字典插入顺序为 `year, month, day, weekday, hour, minute, second`；字典缺省 `year=1970, month=1, day=1`，非法值返回 0；负 unix 时间按 floor 日号处理（`-1` → `1969-12-31 23:59:59`） |
| Time 系统 | `get_datetime_dict_from_system` 额外含 `dst` 键（bool）；`get_date_dict_from_system` / `get_time_dict_from_system` 不含 `dst`；`get_time_zone_from_system` 返回 `{ "bias": int(分钟), "name": String }`；`get_unix_time_from_system` 为 float；`get_ticks_usec` 为 int |

## 3. 实现要点

- **宿主端口扩展**：`FileSystemPort` 增加随机读写 / CSV / 目录句柄方法；`OsPort` 增加 `ticksUsec`、`unixTime`（float）、OS 信息与 `timeZoneBias` / `timeZoneName`。`GdDirHandle` 与 `GdFileHandle` 同为数值句柄类型。
- **HostConfig 注入字段**：`ticksUsec`、`osVersion`、`osVersionAlias`、`osDebugBuild`、`processorCount`、`locale`、`localeLanguage`、`tempDir`、`userDataDir`、`cacheDir`、`configDir`、`systemDirs`、`features`、`timeZoneBias`、`timeZoneName`；`tools/golden.ts` 的 `parseHostConfig` 同步校验。
- **内存 FS**：文件以 JS 字符串保存，打开句柄持有 UTF-8 字节数组与字节偏移；写入按字节覆盖/扩展并持久化；实现隐式目录、目录句柄与错误码（1/18/20/31/32）；`READ_WRITE` 支持覆盖写。`getPathAbsolute` 在内存宿主返回 `/` + 规范化路径（golden 只用 `ends_with` 断言）。
- **Node 适配器**：`host-node` 的 `createNodeFileSystem` / `createNodeOsPort` 实现完整新接口（`node:fs` 目录与重命名、`node:os` 信息），fixture 配置仍路由到内存宿主，保证三种适配器一致。
- **编译层**：新增 `dir` 类型（输出 `GdDirHandle | null`）与目录成员方法白名单；`file` / `dir` 支持与 `null` 比较；`OS.SYSTEM_DIR_*` 枚举常量在 IR 降为 int 字面量；`Time.get_unix_time_from_system` 返回类型修正为 float。
- **Time 运行时**：容器包新增 `gdTime*` 辅助函数（纯换算与注入系统值）；字典返回 `GdDict`（日期/时间/日期时间为 int 值，时区字典为 Variant 混合值并新增字典内 Variant 字符串引号打印）；系统日期时间字典 `dst` 存 `false`。
- **golden 确定性**：`p14_os_info` 与 `p14_time_system` 不打印真实机器相关值，只打印跨机器稳定的类型/形状/关系断言（如 `typeof` 码、长度、`keys()` 结构、`tz["dst"]` 键存在）；`host.json` 提供满足断言的注入配置。`p14_time_convert`、`p14_file_ext`、`p14_dir_ext` 输出完全确定。
- **字符串转义修正**：实测 Godot 在容器打印中转义单引号为 `\'`，`gdQuoteString` 在 JSON 转义基础上补齐（不影响既有 golden）。

## 4. 可复现命令与结果

| 命令 | 结果 |
| --- | --- |
| `pnpm golden:generate` | exit 0；71 条 golden |
| `pnpm golden:check` | exit 0；71/71 |
| `pnpm typecheck` | exit 0 |
| `pnpm --dir ../gds2js-stdlib typecheck` | exit 0 |
| `pnpm test` | exit 0；207/207 |
| `pnpm --dir ../gds2js-stdlib test` | exit 0；67/67 |
| `pnpm forms:check` | exit 0；71/71 三形态一致 |
| `pnpm ledger:generate` | 71 行台账，dynamic tier 367，blocker 0 |
| `pnpm ci:fast` | exit 0 |
| `pnpm verify` | 阶段 P14，缺口 0，静默错误 0 |

## 5. 越界拒绝

主仓 `tests/compiler.test.ts` 新增 P14 拒绝用例：非法静态调用参数（`FileAccess.get_size` / `DirAccess.open` / `OS.has_feature` / `OS.get_system_dir` / Time 系列）、`FileAccess` 方法参数类型与 packed 类型不匹配、`DirAccess` 未知方法或参数错误、文件句柄与目录句柄方法混用、未知 `OS` 静态方法或常量、`Time` 参数类型错误等，均抛 `UnsupportedError`。标准库契约测试覆盖能力位关闭时抛 `HostCapabilityError`、CSV 分隔符非法抛 `RangeError`、目录错误码与内存/Node 适配器行为一致。

## 6. 已知差异（台账）

| 项 | 差异 | 处理 |
| --- | --- | --- |
| `FileAccess.get_size` 缺失文件 | Godot 记录 `ERROR` 并返回 `-1` | 返回 `-1`，不打印日志 |
| CSV 分隔符非单字符或 `"` | Godot 记录 `ERROR` 并返回空数组 / `false` | 运行时抛 `RangeError`（显式失败） |
| `DirAccess.current_is_dir` | 仅在 `list_dir_begin` / `get_next` 迭代后有意义；迭代 API 未纳入 | 恒返回 `false`（与未迭代时的 Godot 一致） |
| `get_datetime_dict_from_system` 的 `dst` | Godot 为 bool；本项目字典类型为 `Dictionary[String, int]`，运行时存 `false`，静态槽位类型为 int | golden 只断言键存在；报告登记 |
| `store_string` 返回值 | Godot 返回 bool；P4 白名单保持 void | 维持既有契约，新增 `store_line` / `store_csv_line` 返回 bool |
| `OS.get_system_dir` 未知目录 | Godot 记录 `ERROR` 返回 `""` | 返回 `""`，不打印日志 |
| OS / 系统时间具体值 | 机器相关，无法跨机器逐字节 golden | golden 采用稳定属性断言；注入值由标准库契约测试覆盖 |

## 7. 结论

P14 完成：FileAccess / DirAccess / OS / Time 扩展在 Godot 4.6.3 golden 下逐字节一致，Node / web / native 三形态一致，白名单外输入全部 `UnsupportedError`，能力位关闭时错误可见。至此路线图 P0–P14 全部完成。
