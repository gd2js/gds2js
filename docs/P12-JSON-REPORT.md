# P12 JSON 编解码报告

## 1. 范围

新增 1 条 golden：

```text
p12_json
```

覆盖：

```text
JSON.stringify(data, indent="", sort_keys=true, full_precision=false) -> String
JSON.parse_string(json_string) -> Variant
```

## 2. Godot 语义依据

- Godot 4.6.3 `--doctool` 导出的 `JSON.xml` 用于核对签名与默认参数。
- golden 关键读数：

```text
{"a":1,"b":2}
{ "a": 1.0, "b": 2.0 }
{ "n": <null>, "f": 1.5 }
```

## 3. 实现要点

- `JSON.stringify` 默认按 Godot 4.6.3 行为排序键并输出紧凑 JSON。
- `JSON.parse_string` 把 JSON 数字统一解析为 Godot float，因此整数 token 在打印时显示 `1.0`。
- 解析结果包装为 `Variant` 的 `json` kind，打印时复用 Godot 容器 print 格式。
- 无效 JSON 抛 `SyntaxError`，不静默返回 `null`。
- `full_precision` 参数接受但不改变当前 14 位输出约定。
- scriptc 兼容性处理：
  - 递归 `JsonValue` 联合类型会让 scriptc 覆盖率分析崩溃，改为 `unknown` 并在运行时收窄。
  - 键排序改为手写插入排序，避开 scriptc 尚未降落的 `Array.sort`。

## 4. 可复现命令与结果

| 命令 | 结果 |
| --- | --- |
| `pnpm golden:generate` | exit 0；54 条 golden |
| `pnpm golden:check` | exit 0；54/54 |
| `pnpm typecheck` | exit 0 |
| `pnpm --dir ../gds2js-stdlib typecheck` | exit 0 |
| `pnpm test` | exit 0；93/93 |
| `pnpm --dir ../gds2js-stdlib test` | exit 0；35/35 |
| `pnpm forms:check` | exit 0；54/54 三形态一致 |
| `pnpm ledger:generate` | 54 行台账，dynamic tier 56，blocker 0 |
| `pnpm ci:fast` | exit 0 |
| `pnpm verify` | 阶段 P12，缺口 0，静默错误 0 |

## 5. 越界拒绝

新增 vitest 覆盖：

- `JSON.parse_string` 接受 int
- `JSON.stringify` 接受 void
- `JSON.stringify` 的 indent 接受 int

所有越界输入均抛 `UnsupportedError`。运行时对非法 JSON 抛 `SyntaxError`。

## 6. 结论

P12 完成：Array 基础扩展、Array Callable 高阶方法、Dictionary 扩展与 JSON 编解码全部在 Godot 4.6.3 golden 下逐字节一致，Node / web / native 三形态一致。
