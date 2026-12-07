# P12 Array Callable 高阶方法报告

> 本报告只覆盖 Array 的 `all` / `any` / `filter` / `map` / `reduce`；JSON 编解码仍待实现。

## 1. 范围

新增 1 条 golden：

```text
p12_array_callable
```

覆盖 5 个方法：

```text
all(callable: Callable) -> bool
any(callable: Callable) -> bool
filter(callable: Callable) -> Array
map(callable: Callable) -> Array
reduce(callable: Callable, accum: Variant = null) -> Variant
```

## 2. Godot 语义依据

- Godot 4.6.3 `--doctool` 导出的 `Array.xml` 用于核对签名。
- golden 关键读数：

```text
all=false,true
filter=[2, 4]
map=[2, 4, 6, 8]
reduce=10
```

## 3. 实现要点

- `GdArray` 新增泛型高阶方法，复用现有 lambda 产出的 JS 函数。
- IR 按 Callable 的 `callableParams` / `callableReturn` 校验签名：
  - `all` / `any` / `filter` 要求 `Callable(T) -> bool`
  - `map` 要求 `Callable(T) -> V`，返回 `Array[V]`
  - `reduce` 要求 `Callable(A, T) -> A` 与初始值 `A`
- 运行时对谓词返回值与写入元素做类型检查，错误不静默降级。
- 修复 `any` / `unknown` 裸类型检查的误报：旧正则会把 `.any(...)` 方法名判成裸 `any`，现只匹配类型注解/断言位置。

## 4. 可复现命令与结果

| 命令 | 结果 |
| --- | --- |
| `pnpm golden:generate` | exit 0；53 条 golden |
| `pnpm golden:check` | exit 0；53/53 |
| `pnpm typecheck` | exit 0 |
| `pnpm --dir ../gds2js-stdlib typecheck` | exit 0 |
| `pnpm test` | exit 0；89/89 |
| `pnpm --dir ../gds2js-stdlib test` | exit 0；32/32 |
| `pnpm forms:check` | exit 0；53/53 三形态一致 |
| `pnpm ledger:generate` | 53 行台账，dynamic tier 50，blocker 0 |
| `pnpm ci:fast` | exit 0；scriptc P0 探针 365/365 fully static |
| `pnpm verify` | 阶段 P12，缺口 0，静默错误 0 |

## 5. 越界拒绝

新增 vitest 覆盖：

- `all` 的 Callable 返回 int
- `filter` 的 Callable 参数类型不匹配
- `map` 的 Callable 参数类型不匹配
- `reduce` 的初始值类型不匹配

所有越界输入均抛 `UnsupportedError`。运行时对非 bool 谓词结果抛 `TypeError`。

## 6. 结论

Array Callable 高阶方法完成：在 Godot 4.6.3 golden 下逐字节一致，Node / web / native 三形态一致。P12 尚未整体完成；剩余 JSON 编解码待继续。
