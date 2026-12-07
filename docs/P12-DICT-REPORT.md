# P12 Dictionary 扩展报告

> 本报告只覆盖 P12b Dictionary 扩展；Array Callable 高阶方法与 JSON 编解码仍待实现。

## 1. 范围

新增 1 条 golden：

```text
p12_dict_ext
```

覆盖：

```text
merge(overwrite=false), has_all, find_key, duplicate(deep=false), clear, get(default)
```

## 2. Godot 语义依据

- Godot 4.6.3 `--doctool` 导出的 `Dictionary.xml` 用于核对签名与默认参数：
  - `merge(dictionary, overwrite=false)`
  - `duplicate(deep=false)`
  - `get(key, default=null)`
- `get_key_at_index` / `get_value_at_index` 在 Godot 4.6.3 GDScript 中不可用，没有纳入。
- golden 关键读数：

```text
merged={ "a": 1, "b": 2, "c": 4 }
has_all=true
find_key=c,1,-1
dup={ "a": 1, "b": 2, "c": 4 }
cleared={  },true
```

## 3. 实现要点

- `GdDict` 新增 `merge` / `hasAll` / `findKey` / `duplicate` / `clear`，`get` 支持默认值。
- `merge` 默认不覆盖已有键；`overwrite=true` 时覆盖。
- `has_all` 要求 `Array[K]` 与 Dictionary 的键类型一致。
- `find_key` 按值查找并返回键；未命中返回 `null`。
- `duplicate(deep=true)` 使用与 Array 相同的递归拷贝 helper。
- `get` 从「缺失即抛错」改为 Godot 语义：缺失时返回默认值（默认 `null`）。

## 4. 可复现命令与结果

| 命令 | 结果 |
| --- | --- |
| `pnpm golden:generate` | exit 0；52 条 golden |
| `pnpm golden:check` | exit 0；52/52 |
| `pnpm typecheck` | exit 0 |
| `pnpm --dir ../gds2js-stdlib typecheck` | exit 0 |
| `pnpm test` | exit 0；84/84 |
| `pnpm --dir ../gds2js-stdlib test` | exit 0；30/30 |
| `pnpm forms:check` | exit 0；52/52 三形态一致 |
| `pnpm ledger:generate` | 52 行台账，dynamic tier 48，blocker 0 |
| `pnpm ci:fast` | exit 0；scriptc P0 探针 365/365 fully static |
| `pnpm verify` | 阶段 P12，缺口 0，静默错误 0 |

## 5. 越界拒绝

新增 vitest 覆盖：

- `merge` 接受非 Dictionary
- `has_all` 接受 String
- `find_key` 接受非值类型
- `get` 使用错误键类型

所有越界输入均抛 `UnsupportedError`。

## 6. 结论

P12b 完成：Dictionary 扩展在 Godot 4.6.3 golden 下逐字节一致，Node / web / native 三形态一致。P12 尚未整体完成；下一步是 Array Callable 高阶方法或 JSON 编解码。
