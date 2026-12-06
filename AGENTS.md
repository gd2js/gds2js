# gds2js

## 项目概述

GDScript 4.x → TypeScript 的 AOT 编译器。

## 项目目标和职责

项目会将 GDScript 4.x 编译成 TypeScript（可使用 Scriptc 编译原生二进制），并附带运行环境，使其可以在浏览器乃至任何地方中运行。

## 项目局限

1. 仅支持 GDScript 4.x
2. 不考虑引擎相关内容，如着色器API、Node API、mesh API等，包括但不限于这些模块API的实现。
3. 结合2，项目仅支持 GDScript 4.x 的基础语法，以及我们提供基础的API，如FileAccess，OS等通用的API。

## 设计基线

- `docs/DESIGN.md`：架构、语言子集、类型映射、运行时/宿主边界、工具链与验证。
- `docs/ROADMAP.md`：分阶段开发计划、验收门、度量口径与未决问题。

## 纪律

1. 语义裁判是钉死版本的 Godot golden：先落用例，再改实现；逐字节比对 stdout / stderr / 退出码。版本只允许有一个字面量来源。
2. 未纳入白名单的语法或 API 一律抛 `UnsupportedError`，禁止静默降级、禁止猜语义。
3. 产物必须是 `tsc --strict` 可编译的 TypeScript；产物里不得出现裸 `any` / `unknown` 值，也不得直接 import `node:*`。宿主差异走适配层。
4. `scriptc coverage --fail-on=blockers` 必须为零；动态层与 dynamic slots 要显式记账，不能当作默认通过。
5. 报告分层：状态层（能否编译/运行/按预期拒绝）与内容层（输出是否逐字节一致）分开报；缺口分「应能跑通」与「其他」。静默错误永远优先于缺功能。

## Why？

为什么选 js 作为目标 AOT 语言？

1. js 的语法很松散，你可以直接写在一行，也可以换行，不像C++ 那样严格，也不像Python那样需要计算缩进。
2. js 可以直接跑在浏览器上，众所周知浏览器跨平台是天生的，这提供了很多优势。
3. 目前 js 已经有工具支持编译为原生二进制IR和程序
4. godot开发者能够使用gdscript去开发各种应用脚本，减少为了游戏而去学习其他语言的困难。
5. 我后续也不会考虑接入godot引擎，因为项目的初衷就是脱离godot来运行gdscript语言