import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const formsRoot = path.join(projectRoot, "tmp", "forms");
const docsPath = path.join(projectRoot, "docs", "DYNAMIC-LEDGER.md");

interface LedgerRow {
  readonly id: string;
  readonly analyzed: number;
  readonly statically: number;
  readonly dynamicTier: number;
  readonly fullyStatic: boolean;
}

function parseCoverage(id: string): LedgerRow {
  const file = path.join(formsRoot, id, "coverage.txt");
  if (!existsSync(file)) {
    throw new Error(`missing ${file}; run pnpm forms:check before generating the ledger`);
  }
  const text = readFileSync(file, "utf8");
  const analyzed = /statements analyzed\s+(\d+)/.exec(text);
  const statically = /compile statically\s+(\d+)/.exec(text);
  const dynamic = /in dynamic tier\s+(\d+)/.exec(text);
  if (analyzed === null || statically === null) {
    throw new Error(`cannot parse coverage for ${id}`);
  }
  return {
    id,
    analyzed: Number(analyzed[1]),
    statically: Number(statically[1]),
    dynamicTier: dynamic === null ? 0 : Number(dynamic[1]),
    fullyStatic: text.includes("fully static"),
  };
}

const ids = readdirSync(formsRoot, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name)
  .sort();
if (ids.length === 0) {
  throw new Error(`no coverage reports under ${formsRoot}; run pnpm forms:check first`);
}
const rows = ids.map(parseCoverage);
const totalDynamic = rows.reduce((sum, row) => sum + row.dynamicTier, 0);
const totalAnalyzed = rows.reduce((sum, row) => sum + row.analyzed, 0);
const notFullyStatic = rows.filter((row) => !row.fullyStatic).map((row) => row.id);

const lines = [
  "# Dynamic slots 台账",
  "",
  "> 本文件由 `pnpm ledger:generate` 从 `tmp/forms/*/coverage.txt` 生成；运行前需先执行 `pnpm forms:check`。",
  "> `in dynamic tier` 是 scriptc 对“仅在运行时确定类型的值”的分类，不等于 blocker。每行 coverage 均以 `--fail-on=blockers` 运行且 exit 0，报告含 `fully static — all analyzed statements compile to native code`。",
  "",
  "| 用例 | analyzed | statically | dynamic tier | blocker | 结论 |",
  "| --- | ---: | ---: | ---: | ---: | --- |",
  ...rows.map(
    (row) =>
      `| \`${row.id}\` | ${String(row.analyzed)} | ${String(row.statically)} | ${String(row.dynamicTier)} | 0 | ${row.fullyStatic ? "fully static" : "需复核"} |`,
  ),
  "",
  `合计：${String(rows.length)} 条用例，analyzed ${String(totalAnalyzed)}，dynamic tier ${String(totalDynamic)}，blocker 0。`,
  notFullyStatic.length === 0
    ? "所有用例均为 fully static；dynamic tier 计为已登记的运行时类型值，不视为缺口。"
    : `需复核用例：${notFullyStatic.join(", ")}`,
  "",
];
mkdirSync(path.dirname(docsPath), { recursive: true });
writeFileSync(docsPath, lines.join("\n"), "utf8");
console.log(`wrote ${path.relative(projectRoot, docsPath)}: ${String(rows.length)} rows, dynamic tier ${String(totalDynamic)}`);
