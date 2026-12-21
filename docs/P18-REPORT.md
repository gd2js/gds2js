# P18 PackedVector / PackedColor 数组报告

## 1. 范围

继续推进 `docs/STDLIB-SCOPE.md` 的 Tier 2 Packed 数组候选，纳入 Godot 全部其余 Packed 数组类型：`PackedVector2Array`、`PackedVector3Array`、`PackedVector4Array`、`PackedColorArray`。新增 2 条 golden：

| 批次 | 内容 | golden |
| --- | --- | --- |
| P18a | `PackedVector2Array` / `PackedVector3Array`：构造（空 / 从向量字面量数组 / 同型拷贝）、完整方法面（`append`、`append_array`、`bsearch`、`clear`、`count`、`duplicate`、`erase`、`fill`、`find`、`get`、`has`、`insert`、`is_empty`、`push_back`、`remove_at`、`resize`、`reverse`、`rfind`、`set`、`size`、`slice`、`sort`、`to_byte_array`）、下标读写、`+` / `==`、`typeof`（35 / 36）、打印、按引用数组 + 值拷贝元素 | `p18_packed_vec` |
| P18b | `PackedVector4Array` / `PackedColorArray`：同上方法面与语义、`typeof`（38 / 37）、默认填充值（零向量 / `Color(0, 0, 0, 1)`）、Color 四分量字典序排序 | `p18_packed_vec4_color` |

## 2. Godot 语义依据

签名来自 Godot 4.6.3 `--doctool` 导出的 `PackedVector2Array.xml`、`PackedVector3Array.xml`、`PackedVector4Array.xml`、`PackedColorArray.xml`，用探针与 golden 实测：

- `typeof`：`PackedVector2Array` = 35、`PackedVector3Array` = 36、`PackedColorArray` = 37、`PackedVector4Array` = 38。
- 打印：`[` + `, ` 连接各元素 `toPrintString()` + `]`，例如 `[(1.0, 2.0), (3.0, 4.0)]`；Color 元素按 Color 打印规则 `(r, g, b, a)`。
- 排序 / 二分：向量按分量字典序（x → y → z → w），Color 按 r → g → b → a 字典序；`bsearch(value, before=true)` 语义与既有 packed 一致。
- 元素值语义：`get` / 下标读取返回拷贝，`append` / `insert` / `set` / `fill` / 构造函数存拷贝，修改外部变量不影响数组；数组变量赋值/传参按引用共享。
- `resize` 扩增填充：向量为零向量，Color 为 `(0, 0, 0, 1)`；负数或非整数返回 `31`。
- `to_byte_array`：每个元素按其分量顺序输出小端 float32（Vector2 8 字节、Vector3 12 字节、Vector4 16 字节、Color 16 字节 r/g/b/a）。
- 下标越界：Godot 负索引/越界 `get` 记录 `ERROR` 并返回默认值（如 `Vector2(0,0)`）；本项目沿用 `RangeError` 显式失败并登记差异。

## 3. 实现要点

- **编译层**：`IrPackedKind` 增加 `vector2` / `vector3` / `vector4` / `color`；`PACKED_TYPE_NAMES`、`GLOBAL_BUILTINS`、类型解析、构造校验、成员方法白名单与 `typeof` 码 35 / 36 / 37 / 38 同步；新增 IR 内部表达式 `mathList`，使 `PackedVector2Array([Vector2(...), …])` 这类「由数学值字面量数组构造 packed」可以在不引入 `Array[Vector2]` 通用类型的前提下工作（仅允许作为 packed 数学数组构造函数的参数，其他位置仍拒绝数学值数组）。下标/`get` 返回带 math 种类的 `ResolvedType`，支持 `v2[0].x` 等链式访问。
- **运行层**：`containers` 新增 `GdPackedVector2Array`、`GdPackedVector3Array`、`GdPackedVector4Array`、`GdPackedColorArray`；元素存储与读取均调用 `copy()` / `equals()`，排序与 `bsearch` 使用逐分量字典序比较，`toByteArray` 复用 `gdFloat32ToBytes`。`containers` 从 `./math.ts` 导入向量与 Color 类（无循环依赖）。
- **发射层**：`PACKED_CLASS_NAMES` / `PACKED_TYPE_CODES` 扩展；构造函数支持 `mathList` 直接生成 `[item, …]`；`collectExpressionHelpers` 收集 `mathList` 与构造函数所需的容器导入。
- **与 P13/P15 一致**：数值 packed 数组与数学值 packed 数组共享同一套方法名、返回码与错误策略；非 byte 数组访问 byte 专属编解码方法仍 `UnsupportedError`。

## 4. 可复现命令与结果

| 命令 | 结果 |
| --- | --- |
| `pnpm golden:generate` | exit 0；81 条 golden |
| `pnpm golden:check` | exit 0；81/81 |
| `pnpm typecheck` | exit 0 |
| `pnpm --dir ../gds2js-stdlib typecheck` | exit 0 |
| `pnpm test` | exit 0；285/285 |
| `pnpm --dir ../gds2js-stdlib test` | exit 0；76/76 |
| `pnpm forms:check` | exit 0；81/81 三形态一致 |
| `pnpm ledger:generate` | 81 行台账，dynamic tier 426，blocker 0 |
| `pnpm ci:fast` | exit 0 |
| `pnpm verify` | 阶段 P18，缺口 0，静默错误 0 |

## 5. 越界拒绝

主仓 `tests/compiler.test.ts` 新增 P18 用例：

- `PackedVector2Array([...])` 元素为错误 math 种类、混合 math 种类
- `PackedVector2Array(PackedVector3Array())` 跨 packed 种类、`PackedVector2Array(Array[int])` 非数学数组
- `PackedColorArray([Vector2(...)])` 元素类型不匹配
- 方法参数类型错误：`append(Vector3())`、`append(1.0)`、`set(0, Vector4())`、`bsearch(Vector2())` on Color 数组
- 不同 packed 种类 `+`；非 byte 数组调用 `hex_encode` / `to_int32_array`

标准库 `tests/stdlib.test.ts` 新增 P18 契约：四类数组的构造、打印、值元素拷贝、排序 / bsearch、集合操作、切片、默认填充、`toByteArray` 字节序列与 Color 排序。

## 6. 已知差异（台账）

| 项 | 差异 | 处理 |
| --- | --- | --- |
| 越界 / 负索引 `get` | Godot 记录 `ERROR` 并返回默认元素；本项目抛 `RangeError` | 与既有 packed 数组策略一致；golden 只用合法索引 |
| `Array[Vector2]` 等数学值数组 | 语言层仍拒绝（P13 决策）；Packed 数学数组构造函数已通过内部 `mathList` 支持字面量数组 | 其它数学值容器用法保持 `UnsupportedError` |
| `PackedVector*Array` 元素 NaN 排序 | 未纳入 golden | 排序比较为逐分量 `<`；NaN 行为未定义 |
| `PackedVector*Array` / `PackedColorArray` 其它方法 | Godot 4.6 的 XML 仅列出本批已覆盖的 23 个方法，无额外方法面 | 无遗留 |

## 7. 结论

P18 完成：`PackedVector2Array` / `PackedVector3Array` / `PackedVector4Array` / `PackedColorArray` 全部方法面、打印、排序/二分、字节编码与值元素语义通过 Godot 4.6.3 golden 逐字节对账，三种交付形态一致。至此 Godot 的全部 Packed 数组类型均已纳入。`STDLIB-SCOPE.md` 中其余候选（Variant 序列化、哈希、`String.format`、`Vector4`/`Plane`/`Quaternion` 剩余方法等）留待后续批次。
