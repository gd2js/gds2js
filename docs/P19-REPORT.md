# P19 String / FileAccess 哈希报告

## 1. 范围

继续推进 `docs/STDLIB-SCOPE.md` 的哈希候选（Tier 2「哈希」与 §5.2 延后评估中的 `md5_*` / `sha1_*` / `sha256_*`），新增 2 条 golden：

| 批次 | 内容 | golden |
| --- | --- | --- |
| P19a | `String` 哈希：`md5_buffer`、`md5_text`、`sha1_buffer`、`sha1_text`、`sha256_buffer`、`sha256_text` | `p19_string_hash` |
| P19b | `FileAccess.get_md5` / `FileAccess.get_sha256`（静态方法，经宿主文件系统端口读取文件字节） | `p19_file_hash` |

## 2. Godot 语义依据

签名来自 Godot 4.6.3 `--doctool` 导出的 `String.xml`、`FileAccess.xml`；用探针与 golden 实测：

- 哈希输入为字符串的 UTF-8 字节（含非 ASCII 与换行）；`*_text()` 返回小写十六进制串；`*_buffer()` 返回原始字节的 `PackedByteArray`（MD5 16 字节、SHA1 20 字节、SHA256 32 字节）。
- 空串、单块与多块输入（> 64 字节、> 119 字节）均按标准 MD5 / SHA1 / SHA256 填充规则处理；实测 `"abc"`：MD5 `900150983cd24fb0d6963f7d28e17f72`、SHA1 `a9993e364706816aba3e25717850c26c9cd0d89d`、SHA256 `ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad`。
- `FileAccess.get_md5(path)` / `get_sha256(path)` 对文件原始字节做哈希并返回小写十六进制；空文件返回空串的 MD5/SHA256。

## 3. 实现要点

- **运行时**：`runtime` 新增纯数组合成实现（不依赖 `node:crypto`、`Uint8Array`、`DataView`，保持 scriptc 兼容）：`gdMd5Bytes`、`gdSha1Bytes`、`gdSha256Bytes` 及填充/旋转辅助；导出 `gdStringMd5/HashBytes|Text` 系列与 `gdFileMd5Text` / `gdFileSha256Text`。文件哈希经 `Host.fs.open/readAll/close` 读取，不新增宿主端口方法，三适配器行为一致。
- **编译层**：String 成员白名单与 IR 返回类型（`*_buffer` → packed byte，`*_text` → string）同步；`FileAccess.get_md5/get_sha256` 静态调用 IR 校验（1 个 String 参数）、analyze 校验与 emit 映射同步；emitted 侧包裹 `new GdPackedByteArray(...)` 并收集对应 helper 导入。
- **已覆盖**：MD5 / SHA1 / SHA256（文本与缓冲）；`String.hash()`（uint32）与 `var_to_bytes` 等 Variant 序列化仍留后续批次。

## 4. 可复现命令与结果

| 命令 | 结果 |
| --- | --- |
| `pnpm golden:generate` | exit 0；83 条 golden |
| `pnpm golden:check` | exit 0；83/83 |
| `pnpm typecheck` | exit 0 |
| `pnpm --dir ../gds2js-stdlib typecheck` | exit 0 |
| `pnpm test` | exit 0；295/295 |
| `pnpm --dir ../gds2js-stdlib test` | exit 0；78/78 |
| `pnpm forms:check` | exit 0；83/83 三形态一致 |
| `pnpm ledger:generate` | 83 行台账，dynamic tier 433，blocker 0 |
| `pnpm ci:fast` | exit 0 |
| `pnpm verify` | 阶段 P19，缺口 0，静默错误 0 |

## 5. 越界拒绝

主仓 `tests/compiler.test.ts` 新增 P19 用例：

- `String.md5_text` / `md5_buffer` / `sha1_text` / `sha256_buffer` 带参数
- 未纳入的 `String.hash()`
- `FileAccess.get_md5` / `get_sha256` 缺参数或参数非 String

标准库 `tests/stdlib.test.ts` 新增 P19 契约：已知向量（空串、`abc`、`hello world`、Unicode、130 字节长串）的文本与字节输出、宿主文件哈希与缺失文件返回空串。

## 6. 已知差异（台账）

| 项 | 差异 | 处理 |
| --- | --- | --- |
| 缺失文件 `FileAccess.get_md5` / `get_sha256` | 本项目返回空串且不打印日志；缺失路径不纳入 golden | 显式返回空串（与 `FileAccess.get_size` 缺失策略一致）；如需区分可先 `file_exists` |
| `String.hash()` | Godot 返回内部 murmur3 风格 uint32；P19 未纳入 | `UnsupportedError`；留后续批次 |
| `PackedByteArray` 的哈希方法 | Godot 4.6 无对应类方法，仅 String 与 FileAccess 提供 | 无遗留 |
| 大文件哈希 | 当前经 `readAll` 读取整文件为字符串后计算；不覆盖二进制非 UTF-8 文件 | 文档限制；文本夹具 golden 覆盖 |

## 7. 结论

P19 完成：`String` 的 MD5 / SHA1 / SHA256 文本与缓冲方法、`FileAccess.get_md5` / `get_sha256` 通过 Godot 4.6.3 golden 逐字节对账，三种交付形态一致，白名单外输入全部 `UnsupportedError`。`STDLIB-SCOPE.md` 中 Variant 序列化、`String.format`、`rand_from_seed` 等仍留后续批次。
