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
| `pnpm --dir . release:check` | exit 0；61/61 测试；scriptc 探针 195/195；7 个子包 pack |
| pack 演练 | 12 个 `@gds2js/*` tarball，未打包根仓库 |

P9 之前的项目读数保持不变：38/38 golden，38/38 三形态一致，dynamic ledger 38 行 / dynamic tier 33 / blocker 0。

## 4. 发布边界

- npm 发布命令只写在 `docs/RELEASING.md`，未自动执行。
- GitHub Release 与 tag 未创建。
- 包入口仍是 `src/index.ts`，因此要求 Node `>=22.6` 的内建类型剥离。
- 发布顺序固定为先标准库、后主仓。

## 5. 结论

P9 完成：组织仓库已具备可审计的发布元数据、许可、CI 与 pack 演练流程；真正对外发布仍需用户明确确认。
