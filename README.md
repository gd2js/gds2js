# gds2js

[![CI](https://github.com/gd2js/gds2js/actions/workflows/ci.yml/badge.svg)](https://github.com/gd2js/gds2js/actions/workflows/ci.yml)

GDScript 4.x → TypeScript 的 AOT 编译器，附带宿主无关的运行时；产物可在浏览器中运行，也可交给 Scriptc 编译为原生二进制或 WebAssembly。

当前阶段：**P44 PackedByteArray Variant 嵌入完成**。P0–P44 的能力均已过门。108 条 golden 在 Node / web / native 三形态下逐字节一致。引擎 API 继续排除。

- [gds2js-stdlib](https://github.com/gd2js/gds2js-stdlib) —— 独立标准库仓库：runtime、containers、host-node/web/scriptc。
- [技术设计](docs/DESIGN.md) —— 范围、架构、类型映射、运行时与宿主边界、工具链、语义验证。
- [开发路线图](docs/ROADMAP.md) —— 阶段划分、验收门、度量口径、未决问题。
- [P0 验收报告](docs/P0-REPORT.md) —— 最小闭环与 scriptc 探针。
- [P1 验收报告](docs/P1-REPORT.md) —— L0 覆盖与分层读数。
- [P2 验收报告](docs/P2-REPORT.md) —— 类型与容器、int 边界台账、scriptc 结论。
- [P3 验收报告](docs/P3-REPORT.md) —— 内建函数、方法白名单、格式化差异台账。
- [P4 验收报告](docs/P4-REPORT.md) —— 宿主能力位、三个适配器、FileAccess/OS 白名单。
- [P5 验收报告](docs/P5-REPORT.md) —— 类、继承、枚举、is/as 与 lambda。
- [P6 验收报告](docs/P6-REPORT.md) —— CLI、三形态、CI 分层与交付门。
- [P7 验收报告](docs/P7-REPORT.md) —— 确定性数值内建函数白名单扩展。
- [P8 验收报告](docs/P8-REPORT.md) —— Godot 兼容随机 API 白名单扩展。
- [P9 验收报告](docs/P9-REPORT.md) —— 发布工程化与 pack 演练。
- [P10 验收报告](docs/P10-REPORT.md) —— Godot 标量数学、常量与随机补充。
- [P11 验收报告](docs/P11-REPORT.md) —— 输出函数族与 String 纯方法。
- [P12 Array 报告](docs/P12-ARRAY-REPORT.md) —— Array 基础扩展。
- [P12 Dictionary 报告](docs/P12-DICT-REPORT.md) —— Dictionary 扩展。
- [P12 Array Callable 报告](docs/P12-ARRAY-CALLABLE-REPORT.md) —— Array 高阶方法。
- [P12 JSON 报告](docs/P12-JSON-REPORT.md) —— JSON 编解码。
- [P13 报告](docs/P13-REPORT.md) —— Packed 数组、`PackedByteArray` 编解码、Vector / Rect / Color 数学值类型。
- [P14 报告](docs/P14-REPORT.md) —— FileAccess / DirAccess / OS / Time 宿主 API 扩展与 HostConfig 注入。
- [P15 报告](docs/P15-REPORT.md) —— 64 位 Packed 数组、String / Array / Dictionary 遗留方法补齐。
- [P16 报告](docs/P16-REPORT.md) —— `Vector4` / `Vector4i` 核心数学值类型。
- [P17 报告](docs/P17-REPORT.md) —— `Plane` / `Quaternion` 核心数学值类型。
- [P18 报告](docs/P18-REPORT.md) —— `PackedVector2Array` / `PackedVector3Array` / `PackedVector4Array` / `PackedColorArray`。
- [P19 报告](docs/P19-REPORT.md) —— String MD5/SHA1/SHA256 与 FileAccess 哈希。
- [P20 报告](docs/P20-REPORT.md) —— `String.format` 占位符模板格式化。
- [P21 报告](docs/P21-REPORT.md) —— `String.hash`、ASCII/UTF-16/UTF-32 缓冲与整数解析。
- [P22 报告](docs/P22-REPORT.md) —— 向量常量与 `dot`/`cross`/`normalized` 等高阶方法。
- [P23 报告](docs/P23-REPORT.md) —— String 大小写转换、整数/浮点校验与 wchar 缓冲。
- [P24 报告](docs/P24-REPORT.md) —— 向量取整、方向、角度、投影/反射与长度限制等方法。
- [P25 报告](docs/P25-REPORT.md) —— `Plane` 常量与 `Quaternion` 的 `exp`/`log`/`slerpni`/`from_euler`。
- [P26 报告](docs/P26-REPORT.md) —— 向量 `slerp`/`cubic`/`bezier` 插值与 `Vector3.rotated`。
- [P27 报告](docs/P27-REPORT.md) —— `Plane` 交集方法（Variant）与 `Vector3` 八面体编码。
- [P28 报告](docs/P28-REPORT.md) —— `var_to_str` / `str_to_var` 文本序列化。
- [P29 报告](docs/P29-REPORT.md) —— `var_to_bytes` / `bytes_to_var` 二进制序列化。
- [P30 报告](docs/P30-REPORT.md) —— 全局 `hash()`（基础值/数学值/容器/Packed 数组）。
- [P31 报告](docs/P31-REPORT.md) —— `Quaternion.get_euler`（6 种欧拉序）与 `EULER_ORDER_*` 常量。
- [P32 报告](docs/P32-REPORT.md) —— `Quaternion` 球面三次插值。
- [P33 报告](docs/P33-REPORT.md) —— String 转义、大小写无关查找替换与字符编辑。
- [P34 报告](docs/P34-REPORT.md) —— String 数字格式化、通配匹配、缩进与相似度。
- [P35 报告](docs/P35-REPORT.md) —— String 路径、文件名与标识符/HTML 颜色校验。
- [P36 报告](docs/P36-REPORT.md) —— String 比较（自然/文件排序）、Unicode 标识符与 IP 校验。
- [P37 报告](docs/P37-REPORT.md) —— Color HSV/rgbe 转换、HTML 校验与 32/64 位打包。
- [P38 报告](docs/P38-REPORT.md) —— `hash(Variant)`（JSON/bytes/str 变体递归哈希）。
- [P39 报告](docs/P39-REPORT.md) —— `Color.from_ok_hsl`（Okhsl→sRGB gamut 映射）。
- [P40 报告](docs/P40-REPORT.md) —— 数学值 Variant 文本与二进制形式（`var_to_str`/`var_to_bytes` 及解码）。
- [P41 报告](docs/P41-REPORT.md) —— Packed 数组 Variant 文本与二进制形式。
- [P42 报告](docs/P42-REPORT.md) —— 顶层 `var_to_str(Variant)` / `var_to_bytes(Variant)`。
- [P43 报告](docs/P43-REPORT.md) —— PackedByteArray 剩余编解码、字节序交换与数组转换。
- [P44 报告](docs/P44-REPORT.md) —— PackedByteArray 的 `encode_var`/`decode_var`/`decode_var_size`/`has_encoded_var`。
- [Playground](docs/PLAYGROUND.md) —— Vite 8 驱动的浏览器实验台：GDScript 编辑、AST JSON 与调试日志。
- [支持面白名单](docs/SUPPORTED.md) —— 逐项列出语言特性、内建函数、API 与证据用例。
- [标准库范围设计](docs/STDLIB-SCOPE.md) —— Godot 标准库候选面、Tier 分层、准入检查单与 P10–P14 清单。
- [Dynamic slots 台账](docs/DYNAMIC-LEDGER.md) —— 逐项登记 scriptc dynamic tier 与 blocker 读数。

## 本地命令

`@gds2js/cli` 现在提供可安装的 `gds2js` bin；仓库内 `pnpm gds2js` 是同一个命令的开发入口。

需要先设置 `GODOT_BIN` 指向 `tools/pin.ts` 中 `GODOT_PIN` 指定的 Godot 版本；工具会在写盘和比对前校验。

```bash
pnpm install
pnpm typecheck
pnpm test
pnpm golden:generate   # 从 Godot 重新生成 golden.txt
pnpm golden:check      # 版本校验 + Godot 复核 + 产物执行 + 逐字节对账
pnpm verify            # 阶段汇总 + scriptc coverage/build 探针
pnpm verify:p7         # P7 阶段汇总
pnpm verify:p8         # P8 阶段汇总
pnpm forms:check       # Node / web / native 三形态逐字节一致
pnpm ledger:generate   # 生成 docs/DYNAMIC-LEDGER.md（需先跑 forms:check）
pnpm gds2js check cases/p0_hello/input.gd
pnpm gds2js run cases/p0_hello/input.gd --host node
pnpm gds2js export cases/p0_hello/input.gd --out dist/example --format all
pnpm ci:fast           # 无 Godot 快层
pnpm ci:full           # Godot + scriptc 全层 + 三形态对账
pnpm release:check     # 快层 + 所有子包 pack 演练

pnpm playground:dev     # 启动 Vite 8 playground
pnpm playground:build   # 类型检查 + 生产构建
```

发布流程见 [docs/RELEASING.md](docs/RELEASING.md)。

标准库仓库独立验证：

```bash
pnpm --dir ../gds2js-stdlib install
pnpm --dir ../gds2js-stdlib typecheck
pnpm --dir ../gds2js-stdlib test
```

范围严格限定在 GDScript 4.x 基础语法与显式的通用 API（如 `FileAccess`、`OS`）；引擎相关模块（着色器、Node、mesh 等）不在计划内，越界特性以 `UnsupportedError` 明确拒绝。
