#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, realpathSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { compileGd } from "./index.ts";
import { createNodeHost } from "@gd2js/host-node";
import { createScriptcHost } from "@gd2js/host-scriptc";
import { createWebHost } from "@gd2js/host-web";
import { HOST_NEWLINE, type Host, type HostConfig } from "@gd2js/runtime";
import { build as esbuildBuild } from "esbuild";
import ts from "typescript";

const packageRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function findWorkspaceRoot(start: string): string | undefined {
  let current = start;
  for (let index = 0; index < 6; index += 1) {
    if (existsSync(path.join(current, "pnpm-workspace.yaml"))) return current;
    const parent = path.dirname(current);
    if (parent === current) break;
    current = parent;
  }
  return undefined;
}

const projectRoot = findWorkspaceRoot(packageRoot) ?? process.cwd();
const workRoot = path.join(projectRoot, "tmp", "cli");

interface CliOptions {
  readonly deps: readonly string[];
  readonly out: string | undefined;
  readonly host: "node" | "web" | "scriptc";
  readonly hostJson: string | undefined;
  readonly format: "web" | "native" | "all";
}

type CliCommand = "check" | "build" | "run" | "export";

function usage(): string {
  return [
    "usage: gds2js <check|build|run|export> <input.gd> [options]",
    "  --deps <file.gd>            add a static dependency file (repeatable)",
    "  --out <path>                output file or directory",
    "  --host <node|web|scriptc>   host adapter for run (default: node)",
    "  --host-json <file.json>     host config for run",
    "  --format <web|native|all>   export format (default: all)",
  ].join("\n");
}

function parseOptions(args: readonly string[]): CliOptions {
  const deps: string[] = [];
  let out: string | undefined;
  let host: "node" | "web" | "scriptc" = "node";
  let hostJson: string | undefined;
  let format: "web" | "native" | "all" = "all";
  for (let index = 0; index < args.length; index += 1) {
    const flag = args[index];
    const value = args[index + 1];
    if (value === undefined) {
      throw new Error(`missing value for ${flag ?? "option"}`);
    }
    switch (flag) {
      case "--deps":
        deps.push(value);
        index += 1;
        break;
      case "--out":
        out = value;
        index += 1;
        break;
      case "--host":
        if (value !== "node" && value !== "web" && value !== "scriptc") {
          throw new Error(`unknown host adapter: ${value}`);
        }
        host = value;
        index += 1;
        break;
      case "--host-json":
        hostJson = value;
        index += 1;
        break;
      case "--format":
        if (value !== "web" && value !== "native" && value !== "all") {
          throw new Error(`unknown export format: ${value}`);
        }
        format = value;
        index += 1;
        break;
      default:
        throw new Error(`unknown option: ${flag}`);
    }
  }
  return { deps, out, host, hostJson, format };
}

function readConfig(hostJson: string | undefined): HostConfig {
  if (hostJson === undefined) {
    return {};
  }
  return JSON.parse(readFileSync(hostJson, "utf8")) as HostConfig;
}

function collectSources(inputPath: string, deps: readonly string[]): { source: string; dependencySources: readonly string[] } {
  return {
    source: readFileSync(inputPath, "utf8"),
    dependencySources: deps.map((file) => readFileSync(file, "utf8")),
  };
}

function dependencySearchPaths(): string[] {
  const candidates = [
    path.join(projectRoot, "node_modules"),
    path.join(process.cwd(), "node_modules"),
    path.join(packageRoot, "..", ".."),
  ];
  return [...new Set(candidates)].filter((directory) => existsSync(directory));
}

function generatedTypePaths(): Record<string, string[]> {
  const runtimeSource = path.resolve(projectRoot, "../gds2js-stdlib/packages/runtime/src/index.ts");
  const containersSource = path.resolve(projectRoot, "../gds2js-stdlib/packages/containers/src/index.ts");
  if (existsSync(runtimeSource) && existsSync(containersSource)) {
    return {
      "@gd2js/runtime": [runtimeSource],
      "@gd2js/containers": [containersSource],
    };
  }
  const paths: Record<string, string[]> = {};
  for (const name of ["@gd2js/runtime", "@gd2js/containers"]) {
    const candidates = [
      path.join(projectRoot, "node_modules", name, "dist", "index.d.ts"),
      path.join(process.cwd(), "node_modules", name, "dist", "index.d.ts"),
      path.join(packageRoot, "node_modules", name, "dist", "index.d.ts"),
      path.join(packageRoot, "..", "..", name, "dist", "index.d.ts"),
    ];
    const found = candidates.find((candidate) => existsSync(candidate));
    if (found !== undefined) paths[name] = [found];
  }
  return paths;
}

function typeCheckGenerated(file: string): readonly string[] {
  const typeRoots = [
    path.join(packageRoot, "..", "..", "@types"),
    path.join(projectRoot, "node_modules", "@types"),
    path.join(process.cwd(), "node_modules", "@types"),
  ].filter((directory) => existsSync(directory));
  const program = ts.createProgram([file], {
    target: ts.ScriptTarget.ES2022,
    module: ts.ModuleKind.NodeNext,
    moduleResolution: ts.ModuleResolutionKind.NodeNext,
    strict: true,
    noEmit: true,
    skipLibCheck: true,
    allowImportingTsExtensions: true,
    types: ["node"],
    ...(typeRoots.length > 0 ? { typeRoots } : {}),
    baseUrl: projectRoot,
    paths: generatedTypePaths(),
  });
  return ts.getPreEmitDiagnostics(program).map((diagnostic) => {
    const message = ts.flattenDiagnosticMessageText(diagnostic.messageText, "\n");
    const start = diagnostic.start;
    if (diagnostic.file !== undefined && start !== undefined) {
      const position = diagnostic.file.getLineAndCharacterOfPosition(start);
      return `${diagnostic.file.fileName}:${String(position.line + 1)}:${String(position.character + 1)}: ${message}`;
    }
    return `tsc: ${message}`;
  });
}

function assertNoDynamicTypes(source: string): readonly string[] {
  return /(?::|as|<|\|)\s*(?:any|unknown)\b/.test(source) ? ["generated TypeScript contains a bare any/unknown token"] : [];
}

function writeGenerated(inputPath: string, options: CliOptions, outDir = workRoot): string {
  const { source, dependencySources } = collectSources(inputPath, options.deps);
  const generated = compileGd(source, dependencySources);
  const diagnostics = [...assertNoDynamicTypes(generated), ...typeCheckGeneratedFromSource(generated, outDir)];
  if (diagnostics.length > 0) {
    throw new Error(diagnostics.join("\n"));
  }
  mkdirSync(outDir, { recursive: true });
  const target = path.join(outDir, "case.ts");
  writeFileSync(target, generated, "utf8");
  return target;
}

function typeCheckGeneratedFromSource(source: string, outDir: string): readonly string[] {
  mkdirSync(outDir, { recursive: true });
  const temporary = path.join(outDir, "case.ts");
  writeFileSync(temporary, source, "utf8");
  return typeCheckGenerated(temporary);
}

function makeHost(kind: CliOptions["host"], config: HostConfig): Host {
  const sinks = {
    print: (line: string): void => {
      process.stdout.write(line + HOST_NEWLINE);
    },
    write: (text: string): void => {
      process.stdout.write(text);
    },
    eprint: (line: string): void => {
      process.stderr.write(line + HOST_NEWLINE);
    },
  };
  if (kind === "web") return createWebHost(config, sinks);
  if (kind === "scriptc") return createScriptcHost(config, sinks);
  return createNodeHost(config, sinks);
}

export function locateScriptc(): string | undefined {
  const candidates: string[] = [];
  const configured = process.env.SCRIPTC_BIN;
  if (configured !== undefined && configured.trim() !== "") {
    candidates.push(configured);
  }
  for (const directory of (process.env.PATH ?? "").split(path.delimiter)) {
    if (directory === "") continue;
    for (const name of ["scriptc", "scriptc.exe", "scriptc.cmd"]) {
      candidates.push(path.join(directory, name));
    }
  }
  for (const candidate of candidates) {
    if (!existsSync(candidate)) continue;
    const result = spawnSync(candidate, ["--version"], { encoding: "utf8" });
    if (result.error === undefined && result.status === 0 && /^\d+\.\d+\.\d+/.test(result.stdout.trim())) {
      return candidate;
    }
  }
  return undefined;
}

async function runCommand(command: CliCommand, inputPath: string, options: CliOptions): Promise<void> {
  if (command === "check") {
    const { source, dependencySources } = collectSources(inputPath, options.deps);
    const generated = compileGd(source, dependencySources);
    const diagnostics = [...assertNoDynamicTypes(generated), ...typeCheckGeneratedFromSource(generated, workRoot)];
    if (diagnostics.length > 0) throw new Error(diagnostics.join("\n"));
    console.log(`check ok: ${inputPath}`);
    return;
  }

  if (command === "build") {
    const target = options.out ?? path.join(workRoot, "case.ts");
    const { source, dependencySources } = collectSources(inputPath, options.deps);
    const generated = compileGd(source, dependencySources);
    const diagnostics = [...assertNoDynamicTypes(generated), ...typeCheckGeneratedFromSource(generated, path.dirname(target))];
    if (diagnostics.length > 0) throw new Error(diagnostics.join("\n"));
    mkdirSync(path.dirname(target), { recursive: true });
    writeFileSync(target, generated, "utf8");
    console.log(`build ok: ${target}`);
    return;
  }

  if (command === "run") {
    const generated = writeGenerated(inputPath, options);
    const module = (await import(pathToFileURL(generated).href)) as { main?: (host: Host) => void };
    if (typeof module.main !== "function") {
      throw new Error("generated module does not export main(host)");
    }
    module.main(makeHost(options.host, readConfig(options.hostJson)));
    return;
  }

  const outDir = path.resolve(options.out ?? path.join(projectRoot, "dist", "export"));
  mkdirSync(outDir, { recursive: true });
  const generated = writeGenerated(inputPath, options, outDir);
  const summary: { web: string | undefined; native: string | undefined } = { web: undefined, native: undefined };

  if (options.format === "web" || options.format === "all") {
    const entry = path.join(outDir, "web-entry.ts");
    const bundle = path.join(outDir, "bundle.js");
    writeFileSync(
      entry,
      [
        'import { main } from "./case.ts";',
        'import { createWebHost } from "@gd2js/host-web";',
        'const output = document.getElementById("output");',
        'if (output === null) throw new Error("missing #output element");',
        "const host = createWebHost({}, {",
        '  print: (line: string): void => { output.textContent = (output.textContent ?? "") + line + "\\n"; },',
        '  write: (text: string): void => { output.textContent = (output.textContent ?? "") + text; },',
        '  eprint: (line: string): void => { console.error(line); },',
        "});",
        "main(host);",
        "",
      ].join("\n"),
      "utf8",
    );
    writeFileSync(
      path.join(outDir, "index.html"),
      [
        "<!doctype html>",
        '<html lang="en">',
        "<head><meta charset=\"utf-8\"><title>gds2js</title></head>",
        "<body><pre id=\"output\"></pre><script type=\"module\" src=\"./bundle.js\"></script></body>",
        "</html>",
        "",
      ].join("\n"),
      "utf8",
    );
    await esbuildBuild({
      entryPoints: [entry],
      bundle: true,
      format: "esm",
      platform: "browser",
      target: "es2022",
      nodePaths: dependencySearchPaths(),
      outfile: bundle,
    });
    summary.web = bundle;
  }

  if (options.format === "native" || options.format === "all") {
    const binary = locateScriptc();
    if (binary === undefined) {
      throw new Error("scriptc was not found in SCRIPTC_BIN or PATH");
    }
    const entry = path.join(outDir, "native-entry.ts");
    writeFileSync(
      entry,
      [
        'import { main } from "./case.ts";',
        'import { createScriptcHost } from "@gd2js/host-scriptc";',
        "const host = createScriptcHost({}, {",
        '  print: (line: string): void => { console.log(line + "\\r"); },',
        '  write: (text: string): void => { process.stdout.write(text); },',
        '  eprint: (line: string): void => { console.error(line + "\\r"); },',
        "});",
        "main(host);",
        "",
      ].join("\n"),
      "utf8",
    );
    const coverage = spawnSync(binary, ["coverage", entry, "--fail-on=blockers"], { encoding: "utf8", cwd: projectRoot });
    writeFileSync(path.join(outDir, "coverage.txt"), `${coverage.stdout ?? ""}${coverage.stderr ?? ""}`, "utf8");
    if ((coverage.status ?? -1) !== 0) {
      throw new Error(`scriptc coverage failed with ${String(coverage.status)}`);
    }
    const executable = path.join(outDir, "case.exe");
    const build = spawnSync(binary, ["build", entry, "--out", executable], { encoding: "utf8", cwd: projectRoot });
    writeFileSync(path.join(outDir, "build.txt"), `${build.stdout ?? ""}${build.stderr ?? ""}`, "utf8");
    if ((build.status ?? -1) !== 0) {
      throw new Error(`scriptc build failed with ${String(build.status)}`);
    }
    summary.native = executable;
  }

  console.log(JSON.stringify({ generated, ...summary }, null, 2));
}

export async function runCli(argv: readonly string[] = process.argv): Promise<void> {
  const [command, inputPath, ...rest] = argv.slice(2);
  if (command === undefined || inputPath === undefined || !["check", "build", "run", "export"].includes(command)) {
    throw new Error(usage());
  }
  await runCommand(command as CliCommand, path.resolve(inputPath), parseOptions(rest));
}

function isDirectInvocation(): boolean {
  const invoked = process.argv[1];
  if (invoked === undefined) return false;
  const invokedPath = path.resolve(invoked);
  const modulePath = fileURLToPath(import.meta.url);
  if (invokedPath === modulePath) return true;
  try {
    return realpathSync(invokedPath) === realpathSync(modulePath);
  } catch {
    return false;
  }
}

if (isDirectInvocation()) await runCli();
