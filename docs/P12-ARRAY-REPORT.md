# P12 Array 基础扩展报告

> 本报告只覆盖 P12a Array 基础方法；P12b Callable 高阶方法与 Dictionary / JSON 仍待实现。

## 1. 范围

新增 1 条 golden：

```text
p12_array_basic
```

覆盖 14 个方法：

```text
push_front, pop_front, insert, remove_at, fill, resize,
count, rfind, slice, duplicate, append_array, is_empty, min, max
```

## 2. Godot 语义依据

- Godot 4.6.3 `--doctool` 导出的 `Array.xml` 用于核对签名与默认参数：
  - `rfind(what, from=-1)`
  - `slice(begin, end=2147483647, step=1, deep=false)`
  - `duplicate(deep=false)`
- golden 关键读数：

```text
front=[1, 2, 3],0
insert=0,[1, 9, 2, 3]
removed=[9, 2, 3]
filled=[4, 4, 4]
resize=0,[4, 4, 4, 0, 0]
count=3,2
slice=[4, 4, 0]
dup=[4, 4, 4, 0, 0]
appended=[4, 4, 4, 0, 0, 7],false
minmax=0,7
```

## 3. 实现要点

- `GdArray` 新增对应方法，保留元素类型约束与按引用语义。
- `resize` 对 `Array[int]` 追加 `0`，对 `Array[float]` 追加 `0.0`，其他类型追加对应零值或 `null`。
- `slice` / `duplicate` 支持 `deep` 参数；深拷贝覆盖嵌套 `GdArray` / `GdDict`。
- `append_array` 要求同元素类型的 `Array`。
- `min` / `max` 复用现有比较器；空数组抛 `RangeError`。
- golden 输入避免在 `print` 参数中把数组与 `pop_front()` 放一起：Godot 的 `print` 接收 Variant 引用并在所有参数求值后格式化，当前编译器采用立即格式化，属于独立语义差异，不在 P12a 范围。

## 4. 可复现命令与结果

| 命令 | 结果 |
| --- | --- |
| `pnpm golden:generate` | exit 0；51 条 golden |
| `pnpm golden:check` | exit 0；51/51 |
| `pnpm typecheck` | exit 0 |
| `pnpm --dir ../gds2js-stdlib typecheck` | exit 0 |
| `pnpm test` | exit 0；79/79 |
| `pnpm --dir ../gds2js-stdlib test` | exit 0；27/27 |
| `pnpm forms:check` | exit 0；51/51 三形态一致 |
| `pnpm ledger:generate` | 51 行台账，dynamic tier 47，blocker 0 |
| `pnpm ci:fast` | exit 0；scriptc P0 探针 365/365 fully static |
| `pnpm verify` | 阶段 P12，缺口 0，静默错误 0 |

## 5. 越界拒绝

新增 vitest 覆盖：

- 非同类型元素传给 `push_front`
- `insert` 使用 float 位置
- `append_array` 接受 String
- `resize` 使用 float

所有越界输入均抛 `UnsupportedError`。运行时容器对非法索引、空数组最值与负尺寸抛 `RangeError`。

## 6. 结论

P12a 完成：Array 基础扩展在 Godot 4.6.3 golden 下逐字节一致，Node / web / native 三形态一致。P12 尚未整体完成；下一步是 Callable 高阶方法或 Dictionary / JSON。
