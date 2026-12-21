# P15 遗留补齐报告

## 1. 范围

在 P0–P14 全部完成后，按 `docs/STDLIB-SCOPE.md` 中尚未纳入的候选继续推进，新增 4 条 golden：

| 批次 | 内容 | golden |
| --- | --- | --- |
| P15a | `PackedInt64Array` / `PackedFloat64Array`：完整方法面（含 `to_byte_array`）、打印、`typeof`（31 / 33）、`+`、`==` / `!=`、按引用赋值 | `p15_packed64` |
| P15b | String 扩展：`join(PackedStringArray)`、`split_floats(delimiter, allow_empty)`、`hex_decode()`、`to_utf8_buffer()`、`uri_encode()`、`uri_decode()` | `p15_string_ext` |
| P15c | Array 遗留：`bsearch`、`bsearch_custom`、`sort_custom`、`pick_random`、`shuffle`（绑定 P8 的 PCG32 全局 RNG） | `p15_array_ext` |
| P15d | Dictionary 遗留：`get_or_add`、`merged`、`recursive_equal`、`duplicate_deep` | `p15_dict_ext` |

## 2. Godot 语义依据

签名来自钉死版本 Godot 4.6.3 `--doctool` 导出的 `PackedInt64Array.xml`、`PackedFloat64Array.xml`、`String.xml`、`Array.xml`、`Dictionary.xml`；实现核对 Godot 4.6 源码并用同一二进制探针 / golden 实测：

- `core/string/ustring.cpp`：`String::join`、`String::split_floats`、`String::hex_decode`、`String::uri_encode`、`String::uri_decode`。
- `core/variant/array.cpp`、`core/templates/span.h`：`Array::bsearch` / `bsearch_custom` 的 `bisect` 算法（`before=true` 用 `compare(a[mid], value)`，`before=false` 用 `compare(value, a[mid])`）；`Array::pick_random` 取 `Math::rand() % size`；`Array::shuffle` 为从 `n-1` 到 `1` 的 Fisher–Yates（`j = Math::rand() % (i + 1)`），与 P8 的 PCG32 全局 RNG 一致。
- `core/math/math_funcs.cpp`：`Math::rand()` 即默认 `RandomPCG` 的下一个 uint32。
- `core/variant/dictionary.cpp`：`get_or_add` 仅在键缺失时插入默认值并返回；`merged` 先 `duplicate()` 再 `merge()`（默认不覆盖、`overwrite=true` 覆盖且保留原键位置）；`recursive_equal` 先比大小再逐键 `hash_compare`；`duplicate_deep` 深拷贝。
- `PackedInt64Array.to_byte_array` 为 8 字节小端 int64；`PackedFloat64Array.to_byte_array` 为 8 字节小端 IEEE754 double。

关键实测读数：

| 项目 | 实测行为 |
| --- | --- |
| 64 位 packed 打印 | `PackedFloat64Array([1.0, 2.5])` → `[1.0, 2.5]`；`PackedInt64Array([1, 2])` → `[1, 2]`；`PackedInt64Array([1.9, -2.9])` → `[1, -2]`（截断） |
| `typeof` | `PackedInt64Array` = 31，`PackedFloat64Array` = 33 |
| `to_byte_array` | int64：`[-1]` → 八个 `255`，`4294967296` → `[0,0,0,0,1,0,0,0]`；float64：`[1.5, -2.0]` → `[0,0,0,0,0,0,248,63,0,0,0,0,0,0,0,192]` |
| `String.split_floats` | `""` → 空数组；`"1,,2"` 默认 → `[1.0, 0.0, 2.0]`，`allow_empty=false` → `[1.0, 2.0]`；非法片段按 `to_float` 规则得 `0.0`（`"3.5x"` → `3.5`，`inf` / `nan` → `0.0`）；多字符分隔符按子串切分 |
| `String.hex_decode` | 大小写十六进制均可；偶数长度合法输入全部解码 |
| `String.uri_encode` / `uri_decode` | 仅保留字母数字与 `_ . - ~`，其余按 UTF-8 字节 `%XX` 大写；解码只接受数字与大写 `A-Z`，`+` → 空格，非法序列保留原样（`bad%zz`） |
| `String.to_utf8_buffer` | `"héllo"` → `[104, 195, 169, 108, 108, 111]`；空串 → `[]` |
| Array `bsearch` | 二分查找：`[10,20,20,30,40]`：`bsearch(20)=1`、`bsearch(20,false)=3`、`bsearch(5)=0`、`bsearch(50)=5` |
| Array `sort_custom` / `bsearch_custom` | 比较器 `Callable(T, T) -> bool`；降序排序与自定义比较器均与 Godot 一致 |
| Array RNG | `seed(12345)` 后 `pick_random` 序列 `3, 2, 4`；`shuffle` 结果 `[5, 1, 4, 2, 6, 3]` |
| Dictionary | `get_or_add` 返回已有值 / 插入默认值；`merged` 默认保留原值，覆盖时保持键位置；`recursive_equal` 逐键比较；`duplicate_deep` 深拷贝且副本互不影响 |

## 3. 实现要点

- **编译层**：`IrPackedKind` 增加 `int64` / `float64`；`PACKED_TYPE_NAMES`、`GLOBAL_BUILTINS`、类型解析与构造校验同步；`typeof` 码 31 / 33。
- **String 扩展**：IR 校验参数类型（`join` 仅接受 `PackedStringArray`，`split_floats` 第二参数必须 bool，`hex_decode` / `to_utf8_buffer` 无参）；运行时新增 `gdStringJoin`、`gdStringSplitFloats`、`gdStringHexDecode`、`gdStringToUtf8Buffer`、`gdStringUriEncode`、`gdStringUriDecode`；emitted 用 `new GdPackedFloat64Array(...)` / `new GdPackedByteArray(...)` 包装。
- **Array 遗留**：`bsearch` / `bsearch_custom` 使用与 Godot `Span::bisect` 相同的循环；`sort_custom` 以比较器做插入排序（golden 使用互异元素，C++ `SortArray` 堆排与插入排序结果一致）；`pick_random` / `shuffle` 直接复用运行时 `gdRandi()`（PCG32），因此与 Godot 固定 seed 序列逐字节一致；容器方法用泛型回调签名，使带类型 lambda 通过 `tsc --strict`。
- **Dictionary 遗留**：`GdDict` 增加 `getOrAdd` / `merged` / `recursiveEqual` / `duplicateDeep`；`recursive_equal` 对 `recursion_count > 1024` 按 Godot 行为提前返回 `true`；typed 字典的 `get_or_add` 在编译期强制要求默认值类型匹配（不含默认值的调用拒绝，见第 6 节）。
- **运行时 int64**：`gdPackedInt64Of` 截断小数并检查安全整数范围（超出抛 `RangeError`）；`to_byte_array` 用高低 32 位拆分生成 8 字节小端；float64 比特分解同样手写（无 `DataView` / `ArrayBuffer`，保持 scriptc 兼容）。
- **容器 helper 与脚本形态**：新增方法全部是普通 TS 运行时代码，未引入 `BigInt`（除既有 RNG 外）、`DataView` 等；emitted 代码仍无裸 `any` / `unknown`、无 `node:*`。

## 4. 可复现命令与结果

| 命令 | 结果 |
| --- | --- |
| `pnpm golden:generate` | exit 0；75 条 golden |
| `pnpm golden:check` | exit 0；75/75 |
| `pnpm typecheck` | exit 0 |
| `pnpm --dir ../gds2js-stdlib typecheck` | exit 0 |
| `pnpm test` | exit 0；236/236 |
| `pnpm --dir ../gds2js-stdlib test` | exit 0；71/71 |
| `pnpm forms:check` | exit 0；75/75 三形态一致 |
| `pnpm ledger:generate` | 75 行台账，dynamic tier 384，blocker 0 |
| `pnpm ci:fast` | exit 0 |
| `pnpm verify` | 阶段 P15，缺口 0，静默错误 0 |

## 5. 越界拒绝

主仓 `tests/compiler.test.ts` 新增 P15 用例：

- `PackedInt64Array` / `PackedFloat64Array` 的非法来源与未开放方法（`to_int32_array`、`hex_encode`、`PackedByteArray.to_byte_array`）
- `String.join` 非 packed string 参数或种类不匹配、`split_floats` 非 bool 标志、`hex_decode` / `uri_encode` 带参数、未纳入的 `String.format`
- `Array.bsearch` 元素类型 / 标志错误、`sort_custom` 非 Callable 或签名不匹配、`bsearch_custom` 比较器类型错误、`pick_random` / `shuffle` 带参数
- `Dictionary.get_or_add` 缺少默认值或默认值类型不匹配、`merged` 字典类型不匹配或覆盖标志非 bool、`recursive_equal` 缺参数或 count 非 int、`duplicate_deep` 非 int

标准库 `tests/stdlib.test.ts` 覆盖：`split_floats` 空分隔符抛 `RangeError`；`PackedInt64Array` 越界安全整数抛 `RangeError`；空数组 `pickRandom` 抛 `RangeError`；`hex_decode` 非法或奇数长度返回 `[]`。

## 6. 已知差异（台账）

| 项 | 差异 | 处理 |
| --- | --- | --- |
| `PackedInt64Array` 取值范围 | Godot 为完整 64 位整数；本项目 int 限定安全整数范围，越界值抛 `RangeError` | 与既有 int 策略一致；golden 使用安全范围值 |
| `String.split_floats("")` | Godot 对空分隔符行为不属于稳定用例 | 运行时抛 `RangeError` 显式失败 |
| `String.hex_decode` 非法字符 / 奇数长度 | Godot 记录 `ERROR` 日志并返回空数组 | 本项目返回空数组、不打印日志 |
| `Dictionary.get_or_add` 缺省默认值 | typed 字典缺省默认值等同 `null`，Godot 校验失败返回 null | 编译期要求显式默认值且类型匹配（`UnsupportedError`） |
| `Array.pick_random` 空数组 | Godot 记录 `ERROR` 并返回 `null`；typed `Array[T]` 的静态返回类型不允许 null | 运行时抛 `RangeError`（显式失败） |
| `Array.sort_custom` 相等元素 | Godot 用 `SortArray`（堆排）可能不稳定；本项目插入排序稳定 | golden 使用互异元素；语义按比较器排序一致 |

## 7. 结论

P15 遗留补齐完成：`PackedInt64Array` / `PackedFloat64Array` 全方法面、String 六个扩展方法、Array 5 个遗留方法与 Dictionary 4 个遗留方法均通过 Godot 4.6.3 golden 逐字节对账，三种交付形态一致，白名单外输入全部 `UnsupportedError`。`STDLIB-SCOPE.md` 中剩余的 P15 后候选（`Vector4` / `Plane` / `Quaternion`、Variant 序列化、哈希与 `String.format` 等）继续留作后续批次。
