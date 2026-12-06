# P0 验收报告

> 本报告由路线图 P0 退出门要求生成。Godot 版本字面量只在 `tools/pin.ts` 的 `GODOT_PIN` 中维护，本文不复制。

## 1. 阶段读数

```text
阶段 P0
状态层：编译成功 1/1，运行成功 1/1，按预期拒绝 0/0
内容层：golden 逐字节一致 1/1（Godot 复核 1/1）
缺口：应能跑通 0（无），其他 0（无）
静默错误：0
```

## 2. 可复现命令与结果

| 命令 | 结果 |
| --- | --- |
| `pnpm install` | exit 0；pnpm 12 的 `allowBuilds` 已显式允许 esbuild 构建脚本 |
| `pnpm typecheck` | exit 0；TypeScript project references 全绿 |
| `pnpm test` | exit 0；2/2 测试通过 |
| `pnpm golden:generate` | exit 0；`cases/p0_hello/golden.txt` 为 7 字节 |
| `pnpm golden:check` | exit 0；`allPass: true` |
| `pnpm verify` | exit 0；读数见第 1 节 |

## 3. golden 契约

- 语义裁判：`GODOT_BIN` 指向的本地 Godot console 二进制，写入与比对前都由 `tools/pin.ts` 校验为 `GODOT_PIN`。
- 用例：`cases/p0_hello/input.gd` = `print("hello")`。
- 生成方式：工具把输入包进 `extends SceneTree` 的 `_initialize()`，运行后取程序输出。
- 归一化白名单（显式、非静默）：仅剥离 Godot 启动 banner 与全局 `project.godot` 的 `ConfigFile parse error` 噪音；程序输出本身不改写。
- 换行：钉住的 Windows Godot 输出 CRLF，运行时 `HOST_NEWLINE` 同为 CRLF；golden 保留 `\r\n` 原字节。

## 4. scriptc 探针

| 项 | 读数 |
| --- | --- |
| 可执行文件 | `E:\.vite-plus\bin\scriptc.exe` |
| 版本 | 0.4.17 |
| 探针输入 | 由 `cases/p0_hello/input.gd` 实时生成的产物 |
| `scriptc coverage --fail-on=blockers` | exit 0；1/1 语句静态编译，fully static |
| `scriptc build` | exit 0；产物路径 `tmp/scriptc-probe/main.exe` |

落点发现方式：遍历 `SCRIPTC_BIN` / `PATH` 候选并逐个执行 `--version` 验证。PATH 中另有一个指向缺失 `node_modules` 的 `scriptc.cmd`，会被验证步骤跳过，不会误判为可用。

产物形态说明：生成的模块导出 `main(host)`，由入口注入宿主；P0 不生成顶层自执行调用，因此探针 exe 不会自行打印。跨宿主输出逐字节一致属于 P6 退出门，不在 P0 伪称通过。

## 5. 必要假设

1. 采用本机可用的 Godot 4.6.3 console 二进制作为唯一语义裁判；若换机器须同步设置 `GODOT_BIN`，版本不符工具拒写拒比。
2. Windows 平台的 CRLF 作为本阶段 golden 的规范换行；宿主适配器必须保持该字节。
3. `print("hello")` 是 P0 唯一端到端切片；缩进块、类型标注、容器等均在 P1/P2 落 golden 后再实现。
4. `signal` / `await` / `preload`、引擎 API 继续按设计文档列为拒绝项，未纳入 P0。

## 6. 遗留问题与下一步

- P1 从 L0 语言核心开始：先补齐字面量、运算符、分支循环、函数返回、默认参数的 golden，再扩 lexer / parser / IR / emit-ts。
- 原第 5 节未决问题已在后续阶段拍板：`int` 不开 bigint 通道；`signal` / `await` / `preload` 不纳入；浏览器 FS 默认内存 FS、OPFS 由嵌入方注入。见 `docs/ROADMAP.md` 第 5 节。
- 已随 `44e1bb5 feat: implement compiler stages P0 through P3` 提交。
