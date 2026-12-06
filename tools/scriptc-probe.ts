import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { compileGd } from "@gds2js/cli";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const probeRoot = path.join(projectRoot, "tmp", "scriptc-probe");

export interface ScriptcProbeSummary {
  readonly located: boolean;
  readonly binary: string | undefined;
  readonly coverageExit: number | null;
  readonly buildExit: number | null;
  readonly staticStatements: number | null;
  readonly allPass: boolean;
  readonly errors: readonly string[];
}

function worksAsScriptc(candidate: string): boolean {
  const result = spawnSync(candidate, ["--version"], { encoding: "utf8", cwd: projectRoot });
  return result.error === undefined && result.status === 0 && /^\d+\.\d+\.\d+/.test(result.stdout.trim());
}

function locateScriptc(): string | undefined {
  const candidates: string[] = [];
  const configured = process.env.SCRIPTC_BIN;
  if (configured !== undefined && configured.trim() !== "") {
    candidates.push(configured);
  }
  for (const directory of (process.env.PATH ?? "").split(path.delimiter)) {
    if (directory === "") {
      continue;
    }
    for (const name of ["scriptc", "scriptc.exe", "scriptc.cmd"]) {
      candidates.push(path.join(directory, name));
    }
  }
  for (const candidate of candidates) {
    if (existsSync(candidate) && worksAsScriptc(candidate)) {
      return candidate;
    }
  }
  return undefined;
}

function runCommand(binary: string, args: readonly string[]) {
  const options = { encoding: "utf8" as const, cwd: projectRoot, maxBuffer: 16 * 1024 * 1024 };
  let result = spawnSync(binary, [...args], options);
  if (result.error !== undefined && process.platform === "win32") {
    const code = (result.error as Error & { code?: string }).code;
    if (code === "ENOENT" || code === "EINVAL") {
      result = spawnSync(binary, [...args], { ...options, shell: true });
    }
  }
  return result;
}

export async function runScriptcProbe(): Promise<ScriptcProbeSummary> {
  mkdirSync(probeRoot, { recursive: true });
  const binary = locateScriptc();
  if (binary === undefined) {
    return {
      located: false,
      binary: undefined,
      coverageExit: null,
      buildExit: null,
      staticStatements: null,
      allPass: false,
      errors: ["scriptc was not found in SCRIPTC_BIN or PATH; P0 probe is an environment gap, not a pass"],
    };
  }

  const errors: string[] = [];
  const caseName = process.env.SCRIPTC_PROBE_CASE ?? "p0_hello";
  const caseDir = path.join(projectRoot, "cases", caseName);
  const depsDir = path.join(caseDir, "deps");
  const deps = existsSync(depsDir)
    ? readdirSync(depsDir, { withFileTypes: true })
        .filter((entry) => entry.isFile() && entry.name.endsWith(".gd"))
        .map((entry) => entry.name)
        .sort()
    : [];
  const dependencySources = deps.map((name) => readFileSync(path.join(depsDir, name), "utf8"));
  const source = readFileSync(path.join(caseDir, "input.gd"), "utf8");
  const probeFile = path.join(probeRoot, "main.ts");
  writeFileSync(probeFile, compileGd(source, dependencySources), "utf8");

  const coverage = runCommand(binary, ["coverage", probeFile, "--fail-on=blockers"]);
  const coverageOutput = `${coverage.stdout ?? ""}${coverage.stderr ?? ""}`;
  writeFileSync(path.join(probeRoot, "coverage.txt"), coverageOutput, "utf8");
  if (coverage.error !== undefined) {
    errors.push(`coverage execution failed: ${coverage.error.message}`);
  }
  const coverageExit = coverage.status ?? -1;
  if (coverageExit !== 0) {
    errors.push(`scriptc coverage --fail-on=blockers exited with ${String(coverageExit)}`);
  }
  const match = /compile statically\s+(\d+)/.exec(coverageOutput);
  const staticStatements = match === null ? null : Number(match[1]);

  const executable = path.join(probeRoot, "main.exe");
  const build = runCommand(binary, ["build", probeFile, "--out", executable]);
  const buildOutput = `${build.stdout ?? ""}${build.stderr ?? ""}`;
  writeFileSync(path.join(probeRoot, "build.txt"), buildOutput, "utf8");
  if (build.error !== undefined) {
    errors.push(`build execution failed: ${build.error.message}`);
  }
  const buildExit = build.status ?? -1;
  if (buildExit !== 0) {
    errors.push(`scriptc build exited with ${String(buildExit)}`);
  }

  return {
    located: true,
    binary,
    coverageExit,
    buildExit,
    staticStatements,
    allPass: errors.length === 0,
    errors,
  };
}

function isDirectInvocation(): boolean {
  const invoked = process.argv[1];
  return invoked !== undefined && import.meta.url === pathToFileURL(invoked).href;
}

if (isDirectInvocation()) {
  const summary = await runScriptcProbe();
  console.log(JSON.stringify(summary, null, 2));
  if (!summary.allPass) {
    process.exitCode = 1;
  }
}
