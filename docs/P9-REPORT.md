# P9 验收报告

## 1. 阶段目标

补齐组织仓库的发布工程：统一版本和包元数据、补许可、加 CI badge、提供 pack 演练，并明确真实发布需要二次确认。

本阶段**不执行** `npm publish`，也不创建 GitHub Release。

## 2. 变更内容

- 主仓与标准库根版本统一为 `0.1.0`。
- 12 个子包启用公开发布元数据：
  - `license: MIT`
  - `repository` / `homepage` / `bugs`
  - `engines.node: >=22.6`
  - `publishConfig.access: public`
  - `files: ["src"]`
- 标准库补齐 `LICENSE`。
- 两个 README 增加 GitHub Actions badge 与发布检查命令。
- 标准库新增 `.github/workflows/ci.yml`，运行 `pnpm release:check`。
- 主仓 `ci:full` 修正为 P8 汇总；新增 `pack:check` / `release:check`。
- 发布步骤文档见 `docs/RELEASING.md`。

## 3. 可复现命令与结果

| 命令 | 结果 |
| --- | --- |
| `pnpm install --frozen-lockfile`（双仓） | exit 0 |
| `pnpm --dir ../gds2js-stdlib release:check` | exit 0；16/16 测试；5 个子包 pack |
| `pnpm --dir . release:check` | exit 0；61/61 测试；scriptc 探针 365/365（P11 String helper 加入后）；7 个子包 pack |
| pack 演练 | 12 个 `@gds2js/*` tarball，未打包根仓库 |

P9 之前的项目读数保持不变：38/38 golden，38/38 三形态一致，dynamic ledger 38 行 / dynamic tier 33 / blocker 0。

## 4. 发布边界

- npm 发布命令只写在 `docs/RELEASING.md`，未自动执行。
- GitHub Release 与 tag 未创建。
- 包入口仍是 `src/index.ts`，因此要求 Node `>=22.6` 的内建类型剥离。
- 发布顺序固定为先标准库、后主仓。

## 5. P9.1 CLI native CRLF 修复

手动试用 `pnpm gds2js export --format native` 时发现：CLI 生成的 native sink 使用 `console.log(line)`，输出 LF，而 golden 是 CRLF；`forms:check` 的 native 路径正确追加了 `\r`，所以之前没有覆盖到 CLI 导出路径。

修复：CLI native sink 改为 `console.log(line + "\r")` / `console.error(line + "\r")`，并加回归测试。重新导出 `case.exe` 后 stdout 与 golden 逐字节一致，退出码 0，stderr 0 字节。

## 6. P9.2 CLI 子包迁移

`@gds2js/cli` 原本只导出 `compileGd`，npm 包里没有可执行入口。已把 CLI 实现迁到 `packages/cli/src/main.ts`：

- `@gds2js/cli` 新增 `bin.gds2js`，并补齐 host/runtime、esbuild、typescript 依赖。
- 根脚本 `pnpm gds2js` 直接指向 `packages/cli/src/main.ts`；旧的 `tools/cli.ts` 包装已删除。
- `tools/forms-check.ts` 直接引用子包内的 `locateScriptc`。
- `main.ts` 通过 `realpathSync` 判断直接调用，兼容 npm bin symlink。
- pack 演练确认 tarball 内含 `src/main.ts` 与 `bin` 字段；`node_modules/.bin/gds2js` 可直接运行。

## 7. P9.3 结构与逻辑复核

二次审计又修掉几处早期残留：

- `main.ts` 误从 `@gds2js/cli` 自引用，改为 `./index.ts`。
- `tools/verify.ts` 的阶段推断只到 P5，加入 P6/P7/P8，默认 `pnpm verify` 不再误报阶段。
- 删除无人引用的 `tools/verify-p6.ts`。
- README 中标准库链接由本地相对路径改为 GitHub 组织地址。
- P6 报告中的 CLI 入口描述更新为 `packages/cli/src/main.ts`。
- 主仓 CI 现在会同时 checkout `gd2js/gds2js-stdlib` 并放到 sibling 路径；否则 `pnpm install --frozen-lockfile` 会因 lockfile 中的 stdlib importer 缺失而失败。

## 8. P9.4 设计口径复核

第三轮扫描把设计文档中的早期计划口径对齐到现状：

- 架构图不再把 WASM 写成当前输出，标注为尚未验证。
- 删除未实现的 source map 职责描述。
- `packages/cli` 从「薄入口」改为 `compileGd` API + `gds2js` bin。
- `int` 的 `bigint` 决策从「待拍板」改为明确不开。
- 路线图阶段总览补 P7–P9；当前读数与 P0–P6 历史读数分开。
- `docs/SUPPORTED.md` 的 dynamic ledger 读数更新为 38 行 / dynamic tier 33。

## 9. 结论

P9 完成：组织仓库已具备可审计的发布元数据、许可、CI 与 pack 演练流程；真正对外发布仍需用户明确确认。CLI native 导出路径的 CRLF 坑已修复，CLI 也已进入可发布的 cli 子包，设计口径与现状一致。
