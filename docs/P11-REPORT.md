# P11 验收报告

> Godot 版本字面量只在 `tools/pin.ts` 的 `GODOT_PIN` 中维护，本文不复制。

## 1. 范围

按 `docs/STDLIB-SCOPE.md` 的 P11 路线，纳入确定性输出函数族与不依赖编码/区域设置的 String 纯方法。

新增 5 条 golden：

```text
p11_print_family
p11_printerr
p11_string_query
p11_string_transform
p11_string_convert
```

## 2. Godot 语义依据

- Godot 4.6.3 `--doctool` 导出的 `@GlobalScope.xml`、`String.xml` 用于核对函数存在性与默认参数。
- 实测 `prints` 用空格连接、`printt` 用 tab 连接、`printraw` 不追加换行、`printerr` 直接拼接参数并写入 stderr。
- `printraw("a", 1, true)` 输出 `a1true`；`printerr("boom", 1)` 的 stderr 为 `boom1\r\n`。

## 3. 实现要点

- 全局内置函数新增 `prints` / `printt` / `printraw` / `printerr`。
- `Host` 新增 `write(text)`，`HostSinks` 新增 `write`，用于 `printraw` 的无换行写入；三个适配器与 CLI/forms 入口均已同步。
- String 方法新增查询、变换与转换三组，共 24 个方法；默认参数按 Godot 4.6.3 文档补齐。
- `join` 接受 `PackedStringArray`，`split_floats` 返回 `PackedFloat64Array`，两者推迟到 P13。
- `print_verbose` / `print_rich` 依赖引擎状态或富文本表现层，明确拒绝。

## 4. 可复现命令与结果

| 命令 | 结果 |
| --- | --- |
| `pnpm golden:generate` | exit 0；50 条 golden |
| `pnpm golden:check` | exit 0；50/50 |
| `pnpm typecheck` | exit 0 |
| `pnpm --dir ../gds2js-stdlib typecheck` | exit 0 |
| `pnpm test` | exit 0；74/74 |
| `pnpm --dir ../gds2js-stdlib test` | exit 0；24/24 |
| `pnpm forms:check` | exit 0；50/50 三形态一致 |
| `pnpm ledger:generate` | 50 行台账，dynamic tier 45，blocker 0 |
| `pnpm ci:fast` | exit 0；scriptc P0 探针 365/365 fully static |
| `pnpm verify` | 阶段 P11，缺口 0，静默错误 0 |

## 5. 越界拒绝

新增 vitest 覆盖：

- `begins_with` 接受 int
- `count` 接受 int needle
- `left` / `repeat` 接受 float 长度
- `printraw()` 返回值被用于 `print`
- `print_verbose` / `print_rich` 不在白名单

所有越界输入均抛 `UnsupportedError`。

## 6. 必要假设

1. 只支持 Godot 4.6.3 的 print 族与 String 语义；换 Godot pin 需要重新 golden。
2. `printraw` 通过新增的 `Host.write` 写入原始文本；stdout/stderr 的换行仍由适配器 sink 控制。
3. 字符串索引仍按当前运行时的 UTF-16 表示实现；编码敏感方法留待后续阶段逐项 golden（P13 未纳入 `join` / `split_floats` 与编码类方法，仍属候选）。
4. `pad_decimals` / `pad_zeros` 使用数值格式化语义，非法数字回退为原字符串。

## 7. 结论

P11 完成：输出函数族与 String 纯方法在 Godot 4.6.3 golden 下逐字节一致，Node / web / native 三形态一致。白名单、越界台账与 dynamic slots 台账均已同步。
