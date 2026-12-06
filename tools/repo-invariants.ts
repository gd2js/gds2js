import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const skippedDirectories = new Set(["node_modules", ".git", "tmp", "dist", "dist-types", ".gen"]);

function walk(root: string): string[] {
  const result: string[] = [];
  const visit = (directory: string): void => {
    for (const entry of readdirSync(directory, { withFileTypes: true })) {
      const full = path.join(directory, entry.name);
      if (entry.isDirectory()) {
        if (!skippedDirectories.has(entry.name)) visit(full);
        continue;
      }
      if (entry.isFile()) result.push(full);
    }
  };
  visit(root);
  return result;
}

function isTextFile(file: string): boolean {
  return /\.(ts|js|json|md|yaml|yml|gd|html)$/.test(file);
}

export interface InvariantSummary {
  readonly allPass: boolean;
  readonly checks: readonly { readonly name: string; readonly pass: boolean; readonly detail: string }[];
}

export function runRepoInvariants(): InvariantSummary {
  const files = walk(projectRoot).filter(isTextFile);
  const checks: { name: string; pass: boolean; detail: string }[] = [];

  const pinLiteral = "4.6.3.stable.official.7d41c59c4";
  const pinHits = files
    .filter((file) => file !== path.join(projectRoot, "tools", "repo-invariants.ts"))
    .filter((file) => readFileSync(file, "utf8").includes(pinLiteral));
  checks.push({
    name: "single Godot pin literal",
    pass: pinHits.length === 1 && pinHits[0] === path.join(projectRoot, "tools", "pin.ts"),
    detail: pinHits.map((file) => path.relative(projectRoot, file)).join(", ") || "none",
  });

  const emitSources = files.filter((file) => file.includes(`${path.sep}packages${path.sep}emit-ts${path.sep}src${path.sep}`));
  const nodeImports = emitSources.filter((file) => /from\s+["']node:/.test(readFileSync(file, "utf8")));
  checks.push({
    name: "emitter has no node: imports",
    pass: nodeImports.length === 0,
    detail: nodeImports.map((file) => path.relative(projectRoot, file)).join(", ") || "none",
  });

  const casesRoot = path.join(projectRoot, "cases");
  const caseDirs = readdirSync(casesRoot, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && !entry.name.startsWith("."))
    .map((entry) => entry.name);
  const missingFiles = caseDirs.filter((caseName) => {
    const dir = path.join(casesRoot, caseName);
    return (
      !statSync(path.join(dir, "input.gd"), { throwIfNoEntry: false }) ||
      !statSync(path.join(dir, "meta.json"), { throwIfNoEntry: false }) ||
      !statSync(path.join(dir, "golden.txt"), { throwIfNoEntry: false })
    );
  });
  checks.push({
    name: "every case has input/meta/golden",
    pass: missingFiles.length === 0,
    detail: missingFiles.join(", ") || "none",
  });

  const badEol = caseDirs.filter((caseName) => {
    const text = readFileSync(path.join(casesRoot, caseName, "golden.txt"), "latin1");
    return text.length === 0 || !text.includes("\r\n") || !text.endsWith("\r\n");
  });
  checks.push({
    name: "golden files use CRLF",
    pass: badEol.length === 0,
    detail: badEol.join(", ") || "none",
  });

  return { allPass: checks.every((check) => check.pass), checks };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const summary = runRepoInvariants();
  for (const check of summary.checks) {
    console.log(`${check.pass ? "ok" : "FAIL"} ${check.name}: ${check.detail}`);
  }
  if (!summary.allPass) {
    process.exitCode = 1;
  }
}
