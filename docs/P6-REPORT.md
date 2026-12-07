# P6 验收报告

> Godot 版本字面量只在 `tools/pin.ts` 的 `GODOT_PIN` 中维护，本文不复制。

## 1. 阶段读数

```text
阶段 P6
状态层：编译成功 35/35，运行成功 35/35，三适配器一致 35/35，按预期拒绝 35/35（vitest；golden 层 0/0）
内容层：golden 逐字节一致 35/35（Godot 复核 35/35）
三形态：Node / web bundle / native 均逐字节一致 35/35
缺口：应能跑通 0，其他 0
静默错误：0
scriptc：coverage --fail-on=blockers exit=0，build exit=0，P0 探针 365/365 fully static（P11 运行时补充 String helper 后读数）
```

`verify` 输出的「按预期拒绝 0/0」只统计 `cases/reject_*` 目录；越界拒绝集中在 vitest，故分两层列出。

## 2. CLI

`pnpm gds2js <command> <input.gd> [options]` 提供四个子命令：

| 命令 | 作用 |
| --- | --- |
| `check` | 编译 + strict `tsc` 诊断 + 无裸 `any` / `unknown` 检查 |
| `build` | 输出生成的 `.ts` 到 `--out` |
| `run` | 以 `--host node|web|scriptc` 运行，支持 `--host-json` 注入宿主配置 |
| `export` | 输出 web bundle（`index.html` + `bundle.js`）与/或 native 产物（`case.exe`） |

`--deps <file.gd>` 可重复，用于 P5 的跨文件静态依赖。CLI 入口后续已迁入 `packages/cli/src/main.ts`；`@gds2js/cli` 同时暴露纯 `compileGd` 与 `gds2js` bin。

## 3. 三形态交付

| 形态 | 实现 | 对账方式 |
| --- | --- | --- |
| Node | `createNodeHost` + 动态导入生成的 `.ts` | 捕获 print 输出，与 golden 逐字节比较 |
| Web bundle | `createWebHost` + esbuild 打成 ESM bundle | bundle 在 Node 中执行，捕获输出与 golden 比较 |
| Native | `createScriptcHost` + `scriptc coverage/build` | 运行生成的 exe，捕获 stdout 与 golden 比较 |

`pnpm forms:check` 对 35 条 golden 全部执行三形态对账，结果 35/35 全绿。native sink 使用 `console.log(line + "\r")` 产生 CRLF，与 golden 的 Windows 字节序一致。

Web 导出目录包含：

- `case.ts`：生成的模块
- `web-entry.ts`：web host 入口
- `bundle.js`：浏览器可直接加载的 ESM bundle
- `index.html`：最小 `<pre id="output">` 页面
- native 形态另有 `native-entry.ts`、`coverage.txt`、`build.txt`、`case.exe`

## 4. CI 分层

| 层 | 命令 | 依赖 |
| --- | --- | --- |
| 快层 | `pnpm ci:fast` | typecheck、vitest、仓库不变量、scriptc 探针；不需要 Godot |
| 全层 | `pnpm ci:full` | 快层 + golden 复核 + 三形态对账 + P6 汇总；需要 Godot 与 scriptc |

`.github/workflows/ci.yml` 中 `fast` 任务始终运行；`full` 任务由 `vars.GODOT_BIN` 控制，脚本内部仍执行版本 pin 校验，不会把缺失工具伪装成通过。

仓库不变量检查覆盖：

- Godot pin 字面量只出现在 `tools/pin.ts`
- emitter 不直接 import `node:*`
- 每条 golden 用例都有 `input.gd` / `meta.json` / `golden.txt`
- `golden.txt` 使用 CRLF 行尾

## 5. 白名单表

`docs/SUPPORTED.md` 逐项列出语言核心、内建函数、String/Array/Dictionary 方法、宿主 API 与交付形态；表中每一项白名单都对应 golden，宿主能力位与拒绝项分列，不混入白名单。`docs/DYNAMIC-LEDGER.md` 逐项登记 dynamic layer / dynamic slots：35 条用例、dynamic tier 30、blocker 0。明确拒绝项包括：

- 引擎基类、场景/节点继承
- `preload` / `load`
- 多行 lambda、显式 enum 赋值、嵌套类、const 类成员
- `super`、signal、await、引擎相关 API

## 6. 可复现命令与结果

| 命令 | 结果 |
| --- | --- |
| `pnpm typecheck` | exit 0 |
| `pnpm test` | exit 0；47/47 |
| `pnpm invariants` | exit 0；4/4 |
| `pnpm scriptc:probe` | exit 0；150/150 fully static |
| `pnpm golden:check` | exit 0；35/35 |
| `pnpm forms:check` | exit 0；35/35 三形态一致 |
| `pnpm ci:fast` | exit 0 |
| `pnpm ci:full` | exit 0；阶段 P6 |
| `pnpm gds2js check/build/run/export` | 四个子命令冒烟通过 |

## 7. 必要假设

1. web bundle 的逐字节对账在 Node 中执行 ESM bundle 完成；`index.html` 模板已生成，但未在真实浏览器引擎中自动跑测。
2. native 形态依赖本机 `scriptc`，CI 全层假定 runner 已提供该工具与 `GODOT_BIN`。
3. `HostConfig` 通过 `--host-json` 注入；未注入时使用各宿主的默认端口。
4. 跨文件依赖仍是编译期静态文件列表，不涉及运行时模块加载。

## 8. 完成定义对照

- 白名单内每个特性/API 都有 golden 或契约测试：`docs/SUPPORTED.md`
- 产物通过 `tsc --strict`，无裸 `any`：`check` / golden / invariants
- `scriptc coverage --fail-on=blockers` 零 blocker：exit 0
- Node / web / native 三形态输出逐字节一致：35/35
- 覆盖率报告无 blocker；缺口 0，静默错误 0

路线图 P0–P6 全部完成。
