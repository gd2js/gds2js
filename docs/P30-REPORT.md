# P30 全局 hash() 报告

## 1. 范围

完成 `docs/STDLIB-SCOPE.md` 中 Tier 2 哈希候选的全局 `hash(variable)` 函数，新增 1 条 golden：

| 批次 | 内容 | golden |
| --- | --- | --- |
| P30a | 全局 `hash(variable)`：null / bool / int / float / String / 全部数学值类型（Vector2/2i/3/3i/4/4i、Rect2/2i、Color、Plane、Quaternion）/ Array / Dictionary / 全部 10 类 Packed 数组 | `p30_hash` |

## 2. Godot 语义依据

实现核对 Godot 4.6 `core/variant/variant.cpp`（`Variant::recursive_hash`）、`core/variant/array.cpp` / `dictionary.cpp`（`recursive_hash`）、`core/templates/hashfuncs.h/.cpp` 与 math 类型各自 `hash()`，并用探针/golden 实测：

- 基础：
  - `null` → 0；`bool` → 0 / 1；`String` → 与 `String.hash()` 相同（djb2，按码点）；
  - `int` → `hash_one_uint64((uint64_t)v)`（Thomas Wang 64→32 混合，负 int 先取 64 位补码）；
  - `float` → `hash_murmur3_one_double`（按 double 位模式；`±0.0` 归一为 0，`NaN` 归一为 `0x7ff8000000000000`）。
- 数学值：`hash_murmur3_one_float`（float32 位模式，`±0`/`NaN` 归一）依次混合各分量（seed `0x7F07C65`），最后 `hash_fmix32`；整数向量逐分量 `hash_murmur3_one_32`。`Rect2` = 4 个 float，`Rect2i` = 4 个 int，`Plane` = normal.xyz + d，`Quaternion` = xyzw，`Color` = r/g/b/a（按 4.6.3 实际输出）。
- Array：`h = murmur3_one_32(28)`，按插入顺序对每个元素 `h = murmur3_one_32(element_hash, h)`，最后 `fmix32`；空数组为 `murmur3_one_32(28)` 再 `fmix32`。
- Dictionary：`h = murmur3_one_32(27)`，按插入顺序对每个键、值依次混合后 `fmix32`；哈希依赖插入顺序（`{"a":1,"b":2}` 与 `{"b":2,"a":1}` 结果不同）。
- Packed 数组：
  - byte / int32 / int64：对原始小端字节缓冲做 `hash_murmur3_buffer`；空数组为 `hash_murmur3_one_64(0)`。
  - float32 / float64：逐元素 `hash_murmur3_one_float/double` 后 `fmix32`；空数组为对应 `one_float(0)` / `one_double(0)`。
  - string：逐元素取 `String.hash()` 后 `murmur3_one_32`，非空时 `fmix32`；空数组返回 seed（`0x7F07C65` = 133200997）。
  - vector2/3/4、color：逐元素逐分量 `murmur3_one_float`，非空时 `fmix32`；空数组返回 seed。

## 3. 实现要点

- **运行层**：`containers` 新增 `gdHashValue(value, kindSpec)` 及 `gdMurmur3One32` / `gdMurmur3One64` / `gdHashFmix32` / `gdHashOneUint64` / `gdHashOneFloat` / `gdHashOneDouble` / `gdMurmur3Buffer`（64 位混合用 BigInt 实现）；复用 `gdStringHash`、`gdDoubleToBytes`、`gdFloat32ToBytes` 位转换；`GdHashInput` 联合涵盖基础值、全部数学值类与 Packed 类。
- **编译层**：`GLOBAL_BUILTINS` 增加 `hash`；IR/analyze 校验单参数且类型属于基础值、数学值、Array、Dictionary 或 Packed（Variant/callable 拒绝）；emit 由 `hashKindSpec` 生成类型标签（如 `"vector2"`、`"array:int"`、`"dict:String:int"`、`"packed:byte"`）调用 `gdHashValue`。

## 4. 可复现命令与结果

| 命令 | 结果 |
| --- | --- |
| `pnpm golden:generate` | exit 0；94 条 golden |
| `pnpm golden:check` | exit 0；94/94 |
| `pnpm typecheck` | exit 0 |
| `pnpm --dir ../gds2js-stdlib typecheck` | exit 0 |
| `pnpm test` | exit 0；401/401 |
| `pnpm --dir ../gds2js-stdlib test` | exit 0；92/92 |
| `pnpm forms:check` | exit 0；94/94 三形态一致 |
| `pnpm ledger:generate` | 94 行台账，dynamic tier 514，blocker 0 |
| `pnpm ci:fast` | exit 0 |
| `pnpm verify` | 阶段 P30，缺口 0，静默错误 0 |

## 5. 越界拒绝

主仓 `tests/compiler.test.ts` 新增 P30 用例：`hash()` 缺参/多参、`hash(JSON.parse_string(...))`（Variant 参数）拒绝。

标准库 `tests/stdlib.test.ts` 新增 P30 契约：全部基础值、数学值、空/非空 Array 与 Dictionary（含插入顺序敏感）、10 类 Packed 数组（含空数组特例）的 golden 哈希值。

## 6. 已知差异（台账）

| 项 | 差异 | 处理 |
| --- | --- | --- |
| `hash(Variant)` | 编译器 `Variant` 类型（JSON 解析结果等）不支持作为 `hash` 参数 | `UnsupportedError`；留后续批次 |
| Variant 容器内的嵌入 Variant 元素（不同于类型化元素） | 仅覆盖类型化 Array/Dictionary 与它们直接包含的原始值 | 差异登记 |
| 递归深度上限 | Godot `MAX_RECURSION` 溢出返回 0；本项目类型化容器不能嵌套容器，不会触发 | 无实际差异 |

## 7. 结论

P30 完成：全局 `hash(variable)` 对全部基础值、数学值、类型化 Array/Dictionary 与 10 类 Packed 数组的哈希通过 Godot 4.6.3 golden 逐字节对账，三种交付形态一致，越界参数 `UnsupportedError`。`STDLIB-SCOPE.md` 中 `rand_from_seed`、`JSON.get_error_*`、`Vector3.outer`、`Quaternion.get_euler` 与球面样条、`to_multibyte_char_buffer`（平台相关）、数学值/Packed 的 Variant 文本/二进制形式等仍留后续批次。
