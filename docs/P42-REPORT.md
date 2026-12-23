# P42 顶层 Variant 的 var_to_str / var_to_bytes 报告

## 1. 范围

补齐 Variant 序列化的顶层入口，新增 1 条 golden：

| 批次 | 内容 | golden |
| --- | --- | --- |
| P42a | `var_to_str(Variant)`、`var_to_bytes(Variant)`：对 Variant 实际类型分派构造文本与二进制编码（JSON 结构、类型化/无类型数组、字典、数学值、Packed 数组、标量） | `p42_variant_top` |

## 2. Godot 语义依据

实现核对 Godot 4.6 `variant_parser.cpp`（`VariantWriter`）与 `variant.cpp`（`encode_variant`），并通过探针/golden 验证：

- **`var_to_str(Variant)`** 输出值实际类型的构造文本（非 `print` 格式）：
  - 标量：int 十进制、float `rtos_fix` + `.0`（`1.0`、`1.5`）、String 双引号转义、bool `true`/`false`、null `null`；
  - 数学值/Packed 数组：同 P40/P41 构造器格式（`Vector2(1, 2)`、`PackedByteArray(1, 2)`）；
  - Array：单行 `[elem, ...]`，元素按各自 Variant 类型格式化（int 无 `.0`、float 有 `.0`、字符串带引号、null 为 `null`、嵌套数组/字典递归）；
  - Dictionary：空字典 `{}`；非空多行 `{\n"key": value,\n...\n}`（键为字符串加引号、数字键直接写；嵌套字典同样多行，数组保持单行）；
  - JSON 变体：按解析后的实际结构输出——JSON 数字为 float（`1.0`）、对象多行、数组单行、空容器 `[]`/`{}`、嵌套对象递归多行；
  - 数学/Packed 变体：构造器文本。
- **`var_to_bytes(Variant)`** 按值实际类型写入对应 Variant 二进制编码（无外层包装）：
  - JSON 对象/数组按解析后的实际结构编码为无类型 Dictionary/Array 头（27/28）、字符串键与逐元素 Variant 载荷（JSON 数字 float、字符串、bool、null、嵌套结构）。golden 逐字节校验 JSON 对象与数组完整字节流；
  - Variant 数学值、Packed 数组、标量、`str_to_var` 得到的数组/字典按其种类编码（类型头 5、29 等；数组/字典为 28/27 无类型头 + 逐元素 Variant 编码）。
- 解码回读：`bytes_to_var(var_to_bytes(json))` 打印为 Variant 数组/字典格式（`[1.0, 2.5, "hi"]`），`var_to_str` 再输出构造文本；`str_to_var(var_to_str(json))` 打印为 `{ "a": 1.0, ... }`。

## 3. 实现要点

- **文本格式化**：`containers` 新增 `gdFormatRawVariant`（递归处理 GdArray/GdDict/原始标量/Variant 对象，字典多行、数组单行）与 `gdFormatVariantConstruct`（按 Variant 种类分派：标量/数学/ packed/ array/dict/json）；`gdVarToStr` 对 kindSpec `"Variant"` 直接调用该函数。
- **二进制编码**：新增 `gdBinaryEncodeRawVariant`（JSON 原始结构 → 无类型 Array/Dictionary 与逐元素编码，raw 数字按 int/float 兜底，Variant 对象走常规 Variant 分发）；`gdBinaryEncodeVariant` 的 `Variant` 分支对 `json` 种类改用该函数，其余数学/Packed/数组/字典沿用 P40/P41 实现。
- **编译层**：IR/analyze 的 `var_to_str`/`var_to_bytes` 白名单加入 `variant`；emit `varToStrKind` 对 `variant` 返回 `"Variant"`；原“Variant 参数拒绝”用例改为 `void` 参数拒绝（`var_to_str(print(1))` 等）。

## 4. 可复现命令与结果

| 命令 | 结果 |
| --- | --- |
| `pnpm golden:generate` | exit 0；106 条 golden |
| `pnpm golden:check` | exit 0；106/106 |
| `pnpm typecheck` | exit 0 |
| `pnpm --dir ../gds2js-stdlib typecheck` | exit 0 |
| `pnpm test` | exit 0；513/513 |
| `pnpm --dir ../gds2js-stdlib test` | exit 0；104/104 |
| `pnpm forms:check` | exit 0；106/106 三形态一致 |
| `pnpm ledger:generate` | 106 行台账，dynamic tier 1129，blocker 0 |
| `pnpm ci:fast` | exit 0 |
| `pnpm verify` | 阶段 P42，缺口 0，静默错误 0 |

## 5. 越界拒绝

主仓 `tests/compiler.test.ts`：`var_to_str(print(1))`、`var_to_bytes(print(1))`（void 参数）拒绝；新增 P42 切片断言 `gdVarToStr(j, "Variant")`、`gdVarToBytes(j, "Variant")` 与 `str_to_var` 的 Variant 构造文本。

标准库 `tests/stdlib.test.ts` 新增 P42 契约：JSON 对象/数组/标量/空容器/嵌套对象的 `gdVarToStr(..., "Variant")` 输出；`gdStrToVar` 数组/字典/数学/Packed 的构造文本；`gdVarToBytes` 的 JSON 对象/数组与数组/字典 Variant 字节流；`gdBytesToVar` 回读打印与再序列化。

## 6. 已知差异（台账）

| 项 | 差异 | 处理 |
| --- | --- | --- |
| 含数学值/Packed 的类型化容器序列化（`Array[Vector2]`、`Dictionary[String, PackedByteArray]` 等） | 编译器 `ContainerTypeInfo` 仅保存元素类型名（math/packed 的 kind 位于容器自身），类型化容器元素为数学/Packed 时仍 `UnsupportedError` | 见 `docs/STDLIB-SCOPE.md` 后续候选 |
| 解码后类型化容器（`bytes_to_var` of `Array[int]`）再编码 | 本实现 Variant 数组/字典未保留元素/键值类型元数据，重新 `var_to_bytes` 时写为无类型头（Godot 保留类型化头）；golden 覆盖 JSON/`str_to_var` 无类型结构与标量/数学/Packed | 差异登记；类型化容器往返仅覆盖解码打印/`typeof`（P29 既有范围） |
| `Vector3.outer`（需 Basis 类型）、`rand_from_seed`（64 位状态超安全整数）、`JSON.get_error_*`（需 JSON 实例模型）、`to_multibyte_char_buffer`（平台编码） | 未纳入 | 见 `docs/STDLIB-SCOPE.md` 后续候选 |

## 7. 结论

P42 完成：顶层 Variant 的 `var_to_str` / `var_to_bytes` 通过 Godot 4.6.3 golden 逐字节对账，三种交付形态一致，越界参数 `UnsupportedError`。至此 Variant 序列化已覆盖标量、类型化/无类型 Array/Dictionary、数学值、Packed 数组与顶层 Variant；剩余候选为含数学值/Packed 的类型化容器、`Vector3.outer`、`rand_from_seed`、`JSON.get_error_*` 与 `to_multibyte_char_buffer`。
