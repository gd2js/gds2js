# P2 验收报告

> Godot 版本字面量只在 `tools/pin.ts` 的 `GODOT_PIN` 中维护，本文不复制。

## 1. 阶段读数

```text
阶段 P2
状态层：编译成功 13/13，运行成功 13/13，按预期拒绝 15/15（vitest；golden 层 0/0）
内容层：golden 逐字节一致 13/13（Godot 复核 13/13）
缺口：应能跑通 0，其他 0
静默错误：0
```

## 2. golden 覆盖

| 用例 | 覆盖 |
| --- | --- |
| `p0_hello`、`p1_*` | P0/P1 回归（8 条） |
| `p2_int_safe` | 安全整数上限与界内算术 |
| `p2_array` | 数组字面量、负索引、下标赋值、按引用、`append` |
| `p2_dict` | 字典字面量、键访问、插入顺序、`for` 遍历键 |
| `p2_typed_array` | `Array[int]` 元素约束 |
| `p2_variant` | Variant 装箱与静态轨输出一致性 |

## 3. 可复现命令与结果

| 命令 | 结果 |
| --- | --- |
| `pnpm typecheck` | exit 0 |
| `pnpm test` | exit 0；22/22 通过（7 条编译断言 + 15 条越界拒绝 + 3 条运行时契约） |
| `pnpm golden:generate` | exit 0；13 条 golden 均从钉死版本 Godot 生成 |
| `pnpm golden:check` | exit 0；13/13 `allPass` |
| `pnpm verify` | exit 0；分层读数见第 1 节 |
| `pnpm scriptc:probe` | exit 0；p0 产物 16/16 fully static |
| `SCRIPTC_PROBE_CASE=p2_array pnpm scriptc:probe` | exit 0；P2 容器产物 121/121 fully static |

## 4. int 边界台账

钉死版本 Godot 的 `int` 为 64 位并回绕：最大值加一变为最小值，超出字面量范围也会回绕。

本编译器**有意偏离**该回绕语义：

- 超过 JS 安全整数范围的常量在编译期抛 `UnsupportedError`；
- 动态算术结果超出安全范围时由 runtime 抛 `RangeError`；
- 不启用 bigint 通道，也不静默丢精度。

这不是内容层差异：越界输入不在白名单内，属于显式拒绝。

## 5. 关键实现说明

- 新增 `@gds2js/containers`：非泛型 `GdArray` / `GdDict`，支持负索引、按引用、类型化约束、插入顺序与 float 容器元素格式化。
- `Variant` 为原始类型判别联合（int/float/string/bool/null），不递归包含容器；装箱/拆箱由 runtime helper 完成。
- lexer/parser 支持 `[` `]` `{` `}` `.`、数组/字典字面量、索引、成员调用与 `Array[T]` / `Dictionary[K,V]` 类型注解。
- IR 为每个表达式与变量槽保留显式类型信息；analyze 校验方法白名单与签名。
- emit-ts 按实际使用拆分两个 import source：`@gds2js/runtime` 与 `@gds2js/containers`，避免 scriptc 的 SC0001 与泛型递归联合 blocker。
- 容器读取处生成显式类型断言，产物仍是 `tsc --strict` 可编译且无裸 `any` / `unknown`。

## 6. 必要假设

1. 缩进仍只接受 Tab。
2. `for` 支持 int、Array、Dictionary；Dictionary 迭代产生键。
3. Variant 暂不装箱数组/字典；嵌套类型化数组继续拒绝。
4. 容器中 float 元素通过 `elementKind` / `valueKind` 保证 `2.0` 打印为 `2.0`。
5. Godot 偶发启动挂起已由 golden 工具的 30 秒超时拦截，不静默吞掉。

## 7. 遗留问题与下一步

- P3：补齐全局函数白名单（`range` / `str` / `int` / `float` 等）与 String / Array / Dictionary 方法白名单。
- P4：`Host` 能力位与 FileAccess / OS 适配器。
- P5/P6 按路线图依赖顺序推进；浏览器与原生形态一致性在 P6 验收。
- 已随 `44e1bb5 feat: implement compiler stages P0 through P3` 提交。
