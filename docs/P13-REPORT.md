# P13a Packed 数组报告

## 1. 范围

P13 按 `docs/STDLIB-SCOPE.md` 分成 P13a–P13g 七批。本次完成 **P13a**：`PackedStringArray`、`PackedInt32Array`、`PackedFloat32Array` 的最小闭环。`PackedByteArray` 只开放构造、打印、下标与相等性，方法面留给 P13b。

新增 3 条 golden：

```text
p13_packed_string
p13_packed_int32
p13_packed_float32
```

覆盖：

```text
PackedStringArray / PackedInt32Array / PackedFloat32Array 的
append / append_array / bsearch / clear / count / duplicate / erase / fill /
find / get / has / insert / is_empty / push_back / remove_at / resize / reverse /
rfind / set / size / slice / sort / to_byte_array
下标读写（含负索引）、== / != / +、typeof、str / print
```

## 2. Godot 语义依据

签名来自钉死版本 Godot 4.6.3 `--doctool` 导出的 `PackedStringArray.xml`、`PackedInt32Array.xml`、`PackedFloat32Array.xml`、`PackedByteArray.xml`；行为用同一二进制的探针逐项实测，golden 再由同一二进制生成。

关键读数（实测，与部分公开文档不一致的地方以此为准）：

| 项目 | 实测行为 |
| --- | --- |
| 赋值/参数/容器元素 | **按引用**：`var b := a; b.append(3)` 后 `a` 也变成 `[1, 2, 3]`；函数内 `append` 同样影响调用方。与 `Array` 同构，按引用实现 |
| 打印 | `[` + `, ` 连接 + `]`；`String` 元素带引号；`float32` 元素按 float32 精度打印 |
| float32 存储 | 存值经 `Math.fround`；`0.1` 打印为 `0.10000000149012`，`1.0/3.0` 打印为 `0.33333334326744` |
| int32 存储 | 截断小数并回绕：`[1.9, -2.9]` → `[1, -2]`；`2147483648` → `-2147483648` |
| `append` / `push_back` | 返回 `bool`，但 Godot 把 `Error(OK)` 转成 `false`，即成功时也是 `false` |
| `insert` / `resize` | 返回 `int`（`0` 成功，`31` 参数非法）；越界 `insert` 与负数 `resize` 不修改数组 |
| `bsearch` | 返回下标或插入点（正数）；`before=true` 取第一个相等项，`false` 取其后的位置 |
| `find` / `rfind` | `from` 允许负偏移；越界 `from` 返回 `-1`（与 `Array` 的夹取规则不同） |
| 下标 | 支持负索引读写；越界时 Godot 记录 `ERROR` 后返回默认值 |
| `to_byte_array` | `String`：UTF-8 后追加 `0`（`"a"` → `[97, 0]`）；`int32`：LE 4 字节；`float32`：LE IEEE754；NaN 固定 `[0, 0, 192, 127]` |
| `typeof` | `PackedByteArray` 29、`PackedInt32Array` 30、`PackedFloat32Array` 32、`PackedStringArray` 34 |

## 3. 实现要点

- IR 新增 `packed` 类型与 `container.packedKind`；`ResolvedType` 贯通返回值容器，使返回值类型校验能区分 packed 种类。
- 构造：`PackedXArray()`、`PackedXArray(Array[T])`、`PackedXArray(同类型)`；`int32`/`byte` 接受 `int` 与 `float`（截断），`float32` 接受 `int` 与 `float`，`String` 数组只接受 `String`。其它来源一律 `UnsupportedError`。
- 值类型固定在两端：`float32` 用 `Math.fround`，`int32` 用 `Math.trunc(v) | 0`，`byte` 用 `Math.trunc(v) & 0xff`。
- 打印走运行时类 `toPrintString()`；`str()` / `print` 复用同一条路径。
- `float32` 打印依赖 `gdFormatFloat`，本阶段把运行时格式化改成 Godot `String::num_real(double, trailing=true)` 的规则：整数值输出 `<整数>.0`；否则小数位为 `14 - floor(log10(|v|))`（`|v| > 10` 时逐级减少，负值按 `%lf` 取 6 位），再去尾零并保留至少一位小数。
- 越界下标（`get`/`set`/`remove_at`）在运行时抛 `RangeError`，与既有 `GdArray` 决策一致；Godot 只打印 `ERROR` 并返回默认值，这条差异在 `docs/SUPPORTED.md` 的越界行为台账中登记。
- scriptc：新增类全部是普通类 + 手写插入排序 + 手写 UTF-8/IEEE754 编码，未引入 `Array.sort`、`TextEncoder`、`DataView` 等外部依赖；`coverage --fail-on=blockers` 仍为 0，三形态逐字节一致。

## 4. 可复现命令与结果

| 命令 | 结果 |
| --- | --- |
| `pnpm golden:generate` | exit 0；57 条 golden |
| `pnpm golden:check` | exit 0；57/57 |
| `pnpm typecheck` | exit 0 |
| `pnpm --dir ../gds2js-stdlib typecheck` | exit 0 |
| `pnpm test` | exit 0；106/106 |
| `pnpm --dir ../gds2js-stdlib test` | exit 0；42/42 |
| `pnpm forms:check` | exit 0；57/57 三形态一致 |
| `pnpm ledger:generate` | 57 行台账，dynamic tier 60，blocker 0 |
| `pnpm ci:fast` | exit 0 |
| `pnpm verify` | 阶段 P13，缺口 0，静默错误 0 |

## 5. 越界拒绝

新增 vitest 覆盖（主仓 `tests/compiler.test.ts`）：

- 未知 packed 方法（`pop_back`）
- 元素类型不匹配的 `append`
- 构造函数参数个数超限
- `PackedStringArray` 接受非 `String` 元素
- packed 装入 `Variant` / `Array`
- `for` 遍历 packed
- `PackedByteArray` 方法调用（P13b 才开放）
- packed 的 `<` 等排序比较
- 不同类型 packed 的 `==`
- 函数实参 packed 类型不匹配

## 6. 已知差异（台账）

| 项 | 差异 | 处理 |
| --- | --- | --- |
| 越界下标 | Godot 记录 `ERROR` 并返回默认值；本项目抛 `RangeError` | 显式失败优先；正确路径不受影响 |
| 非法 `insert` / 负数 `resize` | 保留 Godot 的错误码返回值（`31`），但 Godot 同时向 stderr 打印 `ERROR` | golden 只覆盖合法返回值；stderr 差异不在 golden 内 |
| `|v| ≥ 1e21` 的浮点打印 | `Number.prototype.toFixed` 在 `1e21` 以上返回指数形式，Godot 输出十进制展开 | 该区间不纳入 golden；P13b 之后如需要再加定点展开 |
| `String` 元素的 `to_byte_array` | 只覆盖 UTF-8 + `0` 终止；孤立代理项未定义 | 不做近似，遇到编码歧义不纳入 |
| `PackedByteArray` 方法面 | 仅构造/打印/下标/相等 | P13b 按路线图补齐并单独 golden |

## 7. 结论

P13a 完成：三类 packed 数组在 Godot 4.6.3 golden 下逐字节一致，Node / web / native 三形态一致，白名单外输入全部 `UnsupportedError`。P13b–P13g 仍待执行。
