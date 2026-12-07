# 发布流程

P9 只准备发布工程，不自动执行 `npm publish` 或 GitHub Release。任何对外发布都需要用户再次明确确认。

## 版本与包

- 当前版本：`0.1.0`
- npm scope：`@gds2js/*`
- Node 要求：`>=22.6`（产物与包入口直接导出 TypeScript 源码，依赖 Node 内建类型剥离）
- 许可证：MIT

主仓发布包：

```text
@gds2js/common
@gds2js/lexer
@gds2js/parser
@gds2js/ir
@gds2js/analyze
@gds2js/emit-ts
@gds2js/cli
```

`@gds2js/cli` 提供 `gds2js` bin；CLI 实现位于 `packages/cli/src/main.ts`，仓库内 `pnpm gds2js` 也直接指向同一个入口。

标准库发布包：

```text
@gds2js/runtime
@gds2js/containers
@gds2js/host-node
@gds2js/host-web
@gds2js/host-scriptc
```

## 发布前检查

两个仓库都要先通过 pack 演练：

```bash
cd ../gds2js-stdlib
pnpm install --frozen-lockfile
pnpm release:check

cd ../gds2js
pnpm install --frozen-lockfile
pnpm release:check
```

`release:check` 包含：

- 主仓：typecheck、vitest、仓库不变量、scriptc 探针，以及所有子包 `pnpm pack`。
- 标准库：typecheck、vitest，以及所有子包 `pnpm pack`。

## 实际发布（需确认）

发布顺序：先标准库，后主仓。

```bash
cd ../gds2js-stdlib
pnpm --filter "./packages/*" publish --access public --no-git-checks

cd ../gds2js
pnpm --filter "./packages/*" publish --access public --no-git-checks
```

发布完成后再打 tag：

```bash
git -C ../gds2js-stdlib tag v0.1.0
git -C ../gds2js-stdlib push origin v0.1.0
git -C ../gds2js tag v0.1.0
git -C ../gds2js push origin v0.1.0
```

## 注意事项

1. `pnpm publish` 会把 `workspace:*` 依赖改写为实际版本；不要在未通过 `release:check` 时发布。
2. 包入口当前是 `src/index.ts`，因此 Node 版本必须支持类型剥离；浏览器使用场景请先经过 CLI 的 web bundle 导出。
3. Godot pin 仍只在 `tools/pin.ts` 中维护，发布流程不复制该字面量。
4. 发布 tag 使用同一个版本号，主仓与标准库同步。
