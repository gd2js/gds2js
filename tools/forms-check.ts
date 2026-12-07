import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { compileGd } from "@gds2js/cli";
import { createNodeHost } from "@gds2js/host-node";
import { HOST_NEWLINE, type Host, type HostConfig } from "@gds2js/runtime";
import { build as esbuildBuild } from "esbuild";
import { locateScriptc } from "../packages/cli/src/main.ts";
import { discoverCases, readCaseSources, readHostConfig } from "./golden.ts";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const formsRoot = path.join(projectRoot, "tmp", "forms");

interface FormCheck {
  readonly id: string;
  readonly node: "pass" | "fail";
  readonly web: "pass" | "fail";
  readonly native: "pass" | "fail";
  readonly errors: readonly string[];
}

interface FormsSummary {
  readonly allPass: boolean;
  readonly cases: readonly FormCheck[];
}

function readGolden(caseDir: string): Buffer {
  return readFileSync(path.join(caseDir, "golden.txt"));
}

async function runNodeForm(generated: string, config: HostConfig): Promise<Buffer> {
  const collected: string[] = [];
  const host: Host = createNodeHost(config, {
    print: (line: string): void => {
      collected.push(line + HOST_NEWLINE);
    },
    write: (text: string): void => {
      collected.push(text);
    },
    eprint: (): void => {
      // stderr is validated by golden:check; forms-check compares stdout only.
    },
  });
  const module = (await import(pathToFileURL(generated).href)) as { main?: (host: Host) => void };
  if (typeof module.main !== "function") {
    throw new Error("generated module does not export main(host)");
  }
  module.main(host);
  return Buffer.from(collected.join(""), "utf8");
}

async function runWebForm(caseDir: string, config: HostConfig): Promise<Buffer> {
  const entry = path.join(caseDir, "web-entry.ts");
  const bundle = path.join(caseDir, "bundle.js");
  writeFileSync(
    entry,
    [
      'import { main } from "./case.ts";',
      'import { createWebHost } from "@gds2js/host-web";',
      "const lines: string[] = [];",
      `const config = ${JSON.stringify(config)} as const;`,
      "const host = createWebHost(config, {",
      '  print: (line: string): void => { lines.push(line + "\\r\\n"); },',
      "  write: (text: string): void => { lines.push(text); },",
      "  eprint: (): void => { /* stderr is validated by golden:check */ },",
      "});",
      "main(host);",
      "(globalThis as { __GDS2JS_LINES__?: string[] }).__GDS2JS_LINES__ = lines;",
      "",
    ].join("\n"),
    "utf8",
  );
  await esbuildBuild({ entryPoints: [entry], bundle: true, format: "esm", platform: "node", target: "es2022", outfile: bundle });
  const holder = globalThis as { __GDS2JS_LINES__?: string[] };
  delete holder.__GDS2JS_LINES__;
  await import(pathToFileURL(bundle).href);
  const lines = holder.__GDS2JS_LINES__ ?? [];
  return Buffer.from(lines.join(""), "utf8");
}

function runNativeForm(binary: string, caseDir: string, config: HostConfig): Buffer {
  const entry = path.join(caseDir, "native-entry.ts");
  const executable = path.join(caseDir, "case.exe");
  writeFileSync(
    entry,
    [
      'import { main } from "./case.ts";',
      'import { createScriptcHost } from "@gds2js/host-scriptc";',
      `const config = ${JSON.stringify(config)} as const;`,
      "const host = createScriptcHost(config, {",
      '  print: (line: string): void => { console.log(line + "\\r"); },',
      '  write: (text: string): void => { process.stdout.write(text); },',
      '  eprint: (line: string): void => { console.error(line + "\\r"); },',
      "});",
      "main(host);",
      "",
    ].join("\n"),
    "utf8",
  );
  const coverage = spawnSync(binary, ["coverage", entry, "--fail-on=blockers"], { encoding: "utf8", cwd: projectRoot, maxBuffer: 16 * 1024 * 1024 });
  writeFileSync(path.join(caseDir, "coverage.txt"), `${coverage.stdout ?? ""}${coverage.stderr ?? ""}`, "utf8");
  if ((coverage.status ?? -1) !== 0) {
    throw new Error(`scriptc coverage failed with ${String(coverage.status)}`);
  }
  const build = spawnSync(binary, ["build", entry, "--out", executable], { encoding: "utf8", cwd: projectRoot, maxBuffer: 16 * 1024 * 1024 });
  writeFileSync(path.join(caseDir, "build.txt"), `${build.stdout ?? ""}${build.stderr ?? ""}`, "utf8");
  if ((build.status ?? -1) !== 0) {
    throw new Error(`scriptc build failed with ${String(build.status)}`);
  }
  if (!existsSync(executable)) {
    throw new Error("scriptc build did not produce an executable");
  }
  const run = spawnSync(executable, [], { cwd: projectRoot, maxBuffer: 16 * 1024 * 1024 });
  if (run.error !== undefined || (run.status ?? -1) !== 0) {
    throw new Error(`native form exited with ${String(run.status)}: ${String(run.error?.message ?? run.stderr?.toString("utf8") ?? "")}`);
  }
  return run.stdout as Buffer;
}

export async function runFormsCheck(): Promise<FormsSummary> {
  const binary = locateScriptc();
  if (binary === undefined) {
    throw new Error("scriptc was not found in SCRIPTC_BIN or PATH; native form cannot be checked");
  }
  const checks: FormCheck[] = [];
  for (const caseName of discoverCases()) {
    const caseDir = path.join(projectRoot, "cases", caseName);
    const formDir = path.join(formsRoot, caseName);
    mkdirSync(formDir, { recursive: true });
    const sources = readCaseSources(caseDir);
    const generated = compileGd(sources[sources.length - 1] ?? "", sources.slice(0, -1));
    const generatedPath = path.join(formDir, "case.ts");
    writeFileSync(generatedPath, generated, "utf8");
    const config = readHostConfig(caseDir);
    const golden = readGolden(caseDir);
    const errors: string[] = [];
    let node: "pass" | "fail" = "fail";
    let web: "pass" | "fail" = "fail";
    let native: "pass" | "fail" = "fail";

    try {
      const actual = await runNodeForm(generatedPath, config);
      if (actual.equals(golden)) node = "pass";
      else errors.push(`node mismatch: ${JSON.stringify(actual.toString("utf8"))}`);
    } catch (error: unknown) {
      errors.push(`node form failed: ${String(error)}`);
    }

    try {
      const actual = await runWebForm(formDir, config);
      if (actual.equals(golden)) web = "pass";
      else errors.push(`web mismatch: ${JSON.stringify(actual.toString("utf8"))}`);
    } catch (error: unknown) {
      errors.push(`web form failed: ${String(error)}`);
    }

    try {
      const actual = runNativeForm(binary, formDir, config);
      if (actual.equals(golden)) native = "pass";
      else errors.push(`native mismatch: ${JSON.stringify(actual.toString("utf8"))}`);
    } catch (error: unknown) {
      errors.push(`native form failed: ${String(error)}`);
    }

    checks.push({ id: caseName, node, web, native, errors });
  }
  return {
    allPass: checks.length > 0 && checks.every((item) => item.node === "pass" && item.web === "pass" && item.native === "pass"),
    cases: checks,
  };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const summary = await runFormsCheck();
  console.log(JSON.stringify(summary, null, 2));
  if (!summary.allPass) {
    process.exitCode = 1;
  }
}
