# gds2js

GDScript 4.x → TypeScript 的 AOT 编译器，附带宿主无关的运行时；产物可在浏览器中运行，也可交给 Scriptc 编译为原生二进制或 WebAssembly。

当前阶段：**方案设计**。旧实现与历史已清零，尚未开始编码。

- [技术设计](docs/DESIGN.md) —— 范围、架构、类型映射、运行时与宿主边界、工具链、语义验证。
- [开发路线图](docs/ROADMAP.md) —— 阶段划分、验收门、度量口径、未决问题。

范围严格限定在 GDScript 4.x 基础语法与显式的通用 API（如 `FileAccess`、`OS`）；引擎相关模块（着色器、Node、mesh 等）不在计划内，越界特性以 `UnsupportedError` 明确拒绝。
