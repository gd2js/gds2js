# Playground

Playground 是一个 Vite 8 驱动的浏览器实验台，直接使用仓库内的 lexer / parser / IR / analyze / emit 链路。

## 启动

```bash
pnpm install
pnpm playground:dev
```

生产构建：

```bash
pnpm playground:build
```

## 布局

- 左侧：`input.gd` 编辑器，支持内置示例与 `Ctrl` / `Cmd` + `Enter` 运行。
- 右上：Parser CST 的 AST JSON 结构。
- 右下：调试日志，包含 lexer / parser / IR / analyze / emit 各阶段摘要与程序输出。

## 执行链路

1. `tokenize`：统计 token 数。
2. `parseSources`：生成 CST，并展示为 JSON。
3. `lower`：生成 IR，记录顶层语句数。
4. `analyze`：执行类型检查。
5. `emitTypeScript`：生成严格 TypeScript。
6. 浏览器内用 TypeScript 转译器剥离类型，再通过 `createWebHost` 执行生成的模块。

执行时支持 `@gds2js/runtime` 与 `@gds2js/containers` 的命名导入；不支持的导入会在日志中显式报错。

## 内置示例

- `Hello`
- `Containers`
- `JSON`
- `Callable`

## 已知取舍

- TypeScript 转译器按需动态加载，因此首次运行会多一次 chunk 下载。
- 文件系统使用 Web 宿主的默认内存实现。
- AST 面板展示 Parser CST，不展示 IR；IR 统计以日志形式给出。
