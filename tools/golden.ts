import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import ts from "typescript";
import { compileGd } from "@gd2js/cli";
import { createNodeHost } from "@gd2js/host-node";
import { createScriptcHost } from "@gd2js/host-scriptc";
import { createWebHost } from "@gd2js/host-web";
import { HOST_NEWLINE, type Host, type HostConfig } from "@gd2js/runtime";
import { readGodotBinary, requireGodotBinary, verifyGodotVersion } from "./pin.ts";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const casesRoot = path.join(projectRoot, "cases");
const buildRoot = path.join(projectRoot, "tmp", "build");

const GODOT_BANNER = /^Godot Engine v[^\r\n]*\r?\n\r?\n/;
const GODOT_CONFIG_PARSE_ERROR =
  /^ERROR: ConfigFile parse error at [^\r\n]*\r?\n {3}at: _parse \(core\/io\/config_file\.cpp:\d+\)\r?\n/gm;

interface CaseMeta {
  readonly id: string;
  readonly status: string;
  readonly expectedReject: boolean;
  readonly expectedExitCode: number;
  readonly expectedStderr: string;
  readonly expectedRuntimeError: boolean;
  readonly expectedAdapterStderr?: string;
  readonly waitForProcessFrame: boolean;
  readonly features: readonly string[];
}

interface GodotRun {
  readonly exitCode: number;
  readonly stdout: Buffer;
  readonly stderr: string;
  readonly version: string;
  readonly rawStdout: Buffer;
  readonly rawStderr: Buffer;
}

export interface CaseCheck {
  readonly id: string;
  readonly godot: "pass" | "skip" | "fail";
  readonly compile: "pass" | "fail";
  readonly run: "pass" | "fail";
  readonly adapters: "pass" | "skip" | "fail";
  readonly content: "pass" | "skip" | "fail";
  readonly errors: readonly string[];
}

export interface CheckSummary {
  readonly cases: readonly CaseCheck[];
  readonly allPass: boolean;
}

function toBuffer(value: Buffer | string | null): Buffer {
  if (value === null) {
    return Buffer.alloc(0);
  }
  return Buffer.isBuffer(value) ? value : Buffer.from(value, "utf8");
}

function normalizeStdout(raw: Buffer): Buffer {
  return Buffer.from(raw.toString("utf8").replace(GODOT_BANNER, ""), "utf8");
}

function normalizeStderr(raw: Buffer): string {
  return raw.toString("utf8").replace(GODOT_CONFIG_PARSE_ERROR, "");
}

function parseMeta(raw: string): CaseMeta {
  const parsed: unknown = JSON.parse(raw);
  if (typeof parsed !== "object" || parsed === null) {
    throw new Error("meta.json must be an object");
  }
  const record = parsed as Record<string, unknown>;
  if (typeof record.id !== "string") throw new Error("meta.json.id must be a string");
  if (typeof record.status !== "string") throw new Error("meta.json.status must be a string");
  if (typeof record.expectedReject !== "boolean") throw new Error("meta.json.expectedReject must be a boolean");
  if (typeof record.expectedExitCode !== "number") throw new Error("meta.json.expectedExitCode must be a number");
  if (typeof record.expectedStderr !== "string") throw new Error("meta.json.expectedStderr must be a string");
  if (record.expectedRuntimeError !== undefined && typeof record.expectedRuntimeError !== "boolean") {
    throw new Error("meta.json.expectedRuntimeError must be a boolean when present");
  }
  if (record.expectedAdapterStderr !== undefined && typeof record.expectedAdapterStderr !== "string") {
    throw new Error("meta.json.expectedAdapterStderr must be a string when present");
  }
  if (record.waitForProcessFrame !== undefined && typeof record.waitForProcessFrame !== "boolean") {
    throw new Error("meta.json.waitForProcessFrame must be a boolean when present");
  }
  const features: unknown = record.features;
  if (!Array.isArray(features) || !features.every((item) => typeof item === "string")) {
    throw new Error("meta.json.features must be a string array");
  }
  return {
    id: record.id,
    status: record.status,
    expectedReject: record.expectedReject,
    expectedExitCode: record.expectedExitCode,
    expectedStderr: record.expectedStderr,
    expectedRuntimeError: record.expectedRuntimeError === true,
    ...(record.expectedAdapterStderr === undefined ? {} : { expectedAdapterStderr: record.expectedAdapterStderr }),
    waitForProcessFrame: record.waitForProcessFrame === true,
    features,
  };
}

function readStringRecord(value: unknown, label: string): Record<string, string> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw new Error(`host.json.${label} must be an object`);
  }
  const result: Record<string, string> = {};
  for (const [key, item] of Object.entries(value)) {
    if (typeof item !== "string") {
      throw new Error(`host.json.${label}.${key} must be a string`);
    }
    result[key] = item;
  }
  return result;
}

function parseHostConfig(raw: string): HostConfig {
  const parsed: unknown = JSON.parse(raw);
  if (typeof parsed !== "object" || parsed === null) {
    return {};
  }
  const record = parsed as Record<string, unknown>;
  const config: {
    capabilities?: { filesystem?: boolean; environment?: boolean; clock?: boolean };
    files?: Record<string, string>;
    env?: Record<string, string>;
    root?: string;
    osName?: string;
    ticksMsec?: number;
    ticksUsec?: number;
    unixTime?: number;
    osVersion?: string;
    osVersionAlias?: string;
    osDebugBuild?: boolean;
    processorCount?: number;
    locale?: string;
    localeLanguage?: string;
    tempDir?: string;
    userDataDir?: string;
    cacheDir?: string;
    configDir?: string;
    systemDirs?: Record<string, string>;
    features?: string[];
    timeZoneBias?: number;
    timeZoneName?: string;
  } = {};
  if (record.capabilities !== undefined) {
    if (typeof record.capabilities !== "object" || record.capabilities === null) {
      throw new Error("host.json.capabilities must be an object");
    }
    const caps = record.capabilities as Record<string, unknown>;
    const capabilities: { filesystem?: boolean; environment?: boolean; clock?: boolean } = {};
    for (const key of ["filesystem", "environment", "clock"] as const) {
      const value = caps[key];
      if (value !== undefined) {
        if (typeof value !== "boolean") throw new Error(`host.json.capabilities.${key} must be a boolean`);
        capabilities[key] = value;
      }
    }
    config.capabilities = capabilities;
  }
  if (record.files !== undefined) config.files = readStringRecord(record.files, "files");
  if (record.env !== undefined) config.env = readStringRecord(record.env, "env");
  if (record.systemDirs !== undefined) config.systemDirs = readStringRecord(record.systemDirs, "systemDirs");
  for (const key of ["root", "osName", "osVersion", "osVersionAlias", "locale", "localeLanguage", "tempDir", "userDataDir", "cacheDir", "configDir", "timeZoneName"] as const) {
    const value = record[key];
    if (value !== undefined) {
      if (typeof value !== "string") throw new Error(`host.json.${key} must be a string`);
      config[key] = value;
    }
  }
  if (record.osDebugBuild !== undefined) {
    if (typeof record.osDebugBuild !== "boolean") throw new Error("host.json.osDebugBuild must be a boolean");
    config.osDebugBuild = record.osDebugBuild;
  }
  if (record.features !== undefined) {
    if (!Array.isArray(record.features) || !record.features.every((item) => typeof item === "string")) {
      throw new Error("host.json.features must be a string array");
    }
    config.features = record.features as string[];
  }
  for (const key of ["ticksMsec", "ticksUsec", "unixTime", "processorCount", "timeZoneBias"] as const) {
    const value = record[key];
    if (value !== undefined) {
      if (typeof value !== "number" || !Number.isFinite(value)) {
        throw new Error(`host.json.${key} must be a finite number`);
      }
      config[key] = value;
    }
  }
  if (config.root !== undefined && config.env?.GD2JS_PROJECT_ROOT === undefined) {
    config.env = { ...(config.env ?? {}), GD2JS_PROJECT_ROOT: config.root };
  }
  return config;
}

export function readHostConfig(caseDir: string): HostConfig {
  const hostPath = path.join(caseDir, "host.json");
  if (!existsSync(hostPath)) {
    return {};
  }
  return parseHostConfig(readFileSync(hostPath, "utf8"));
}

function writeFixtures(caseName: string, config: HostConfig): void {
  mkdirSync(path.join(projectRoot, "tmp", "p4-res", caseName), { recursive: true });
  const files = config.files;
  if (files === undefined) {
    return;
  }
  for (const [requested, content] of Object.entries(files)) {
    if (!requested.startsWith("res://")) {
      throw new Error(`fixture path must start with res://: ${requested}`);
    }
    const target = path.resolve(projectRoot, requested.slice("res://".length));
    if (!target.startsWith(`${projectRoot}${path.sep}`)) {
      throw new Error(`fixture path escapes the project root: ${requested}`);
    }
    mkdirSync(path.dirname(target), { recursive: true });
    writeFileSync(target, content, "utf8");
  }
}

export function discoverCases(): readonly string[] {
  return readdirSync(casesRoot, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && existsSync(path.join(casesRoot, entry.name, "meta.json")))
    .map((entry) => entry.name)
    .sort();
}

export function readCaseSources(caseDir: string): readonly string[] {
  const depsDir = path.join(caseDir, "deps");
  const deps = existsSync(depsDir)
    ? readdirSync(depsDir, { withFileTypes: true })
        .filter((entry) => entry.isFile() && entry.name.endsWith(".gd"))
        .map((entry) => entry.name)
        .sort()
    : [];
  return [
    ...deps.map((name) => readFileSync(path.join(depsDir, name), "utf8")),
    readFileSync(path.join(caseDir, "input.gd"), "utf8"),
  ];
}

function transformClassFile(source: string): string {
  const lines = source.replace(/\r\n?/g, "\n").split("\n");
  let className: string | undefined;
  let extendsName: string | undefined;
  let isAbstract = false;
  const body: string[] = [];
  for (const line of lines) {
    if (line.trim() === "@abstract" && className === undefined && extendsName === undefined) {
      isAbstract = true;
      continue;
    }
    const classMatch = /^class_name\s+([A-Za-z_][A-Za-z0-9_]*)(?:\s+extends\s+([A-Za-z_][A-Za-z0-9_]*))?/.exec(line);
    const extendsMatch = /^extends\s+([A-Za-z_][A-Za-z0-9_]*)/.exec(line);
    if (classMatch !== null) {
      className = classMatch[1];
      if (classMatch[2] !== undefined) {
        extendsName = classMatch[2];
      }
      continue;
    }
    if (extendsMatch !== null) {
      extendsName = extendsMatch[1];
      continue;
    }
    body.push(line);
  }
  if (className === undefined) {
    throw new Error("dependency file is missing class_name");
  }
  const classHeader = extendsName === undefined ? `class ${className}:` : `class ${className} extends ${extendsName}:`;
  const header = isAbstract ? `@abstract\n${classHeader}` : classHeader;
  const indented = body.map((line) => (line === "" ? "" : `\t${line}`));
  return [header, ...indented].join("\n");
}

function readGodotSource(caseDir: string): string {
  const depsDir = path.join(caseDir, "deps");
  const deps = existsSync(depsDir)
    ? readdirSync(depsDir, { withFileTypes: true })
        .filter((entry) => entry.isFile() && entry.name.endsWith(".gd"))
        .map((entry) => entry.name)
        .sort()
    : [];
  return [
    ...deps.map((name) => transformClassFile(readFileSync(path.join(depsDir, name), "utf8"))),
    readFileSync(path.join(caseDir, "input.gd"), "utf8"),
  ].join("\n");
}

function buildGodotWrapper(input: string, waitForProcessFrame: boolean = false): string {
  const lines = input.replace(/\r\n?/g, "\n").split("\n");
  const enumBlocks: string[] = [];
  const signalBlocks: string[] = [];
  const propertyBlocks: string[] = [];
  const classBlocks: string[] = [];
  const functionBlocks: string[] = [];
  const bodyLines: string[] = [];
  let index = 0;
  const takeBlock = (): string[] => {
    const block: string[] = [];
    const first = lines[index] ?? "";
    block.push(first);
    index += 1;
    while (index < lines.length) {
      const next = lines[index] ?? "";
      if (next.startsWith("\t") || next.trim() === "") {
        block.push(next);
        index += 1;
        continue;
      }
      break;
    }
    while (block.length > 0 && (block[block.length - 1] ?? "").trim() === "") {
      block.pop();
    }
    return block;
  };

  const pendingAnnotations: string[] = [];
  let bodyStarted = false;
  while (index < lines.length) {
    const line = lines[index] ?? "";
    if (/^@/.test(line)) {
      pendingAnnotations.push(line);
      index += 1;
      continue;
    }
    if (/^signal[ \t]/.test(line)) {
      signalBlocks.push(...pendingAnnotations, line);
      pendingAnnotations.length = 0;
      index += 1;
      continue;
    }
    if (/^var[ \t].*:[ \t]*$/.test(line)) {
      const blockLines: string[] = [line];
      let probe = index + 1;
      while (probe < lines.length) {
        const next = lines[probe] ?? "";
        if (next.startsWith("\t") || next.trim() === "") {
          blockLines.push(next);
          probe += 1;
          continue;
        }
        break;
      }
      if (blockLines.some((item) => /^\t(?:get|set)\b/.test(item))) {
        while (blockLines.length > 0 && (blockLines[blockLines.length - 1] ?? "").trim() === "") {
          blockLines.pop();
        }
        propertyBlocks.push(...pendingAnnotations, ...blockLines, "");
        pendingAnnotations.length = 0;
        index = probe;
        continue;
      }
    }
    if (!bodyStarted && /^var[ \t]/.test(line)) {
      const block = takeBlock();
      propertyBlocks.push(...pendingAnnotations, ...block, "");
      pendingAnnotations.length = 0;
      continue;
    }
    if (/^const[ \t]/.test(line)) {
      const block = takeBlock();
      propertyBlocks.push(...pendingAnnotations, ...block, "");
      pendingAnnotations.length = 0;
      continue;
    }
    if (/^static[ \t]+var[ \t]/.test(line)) {
      const block = takeBlock();
      propertyBlocks.push(...pendingAnnotations, ...block, "");
      pendingAnnotations.length = 0;
      continue;
    }
    if (/^static[ \t]+func[ \t]/.test(line)) {
      functionBlocks.push(...pendingAnnotations, ...takeBlock(), "");
      pendingAnnotations.length = 0;
      continue;
    }
    if (/^class[ \t]/.test(line)) {
      classBlocks.push(...pendingAnnotations, ...takeBlock(), "");
      pendingAnnotations.length = 0;
      continue;
    }
    if (/^func[ \t]/.test(line)) {
      functionBlocks.push(...pendingAnnotations, ...takeBlock(), "");
      pendingAnnotations.length = 0;
      continue;
    }
    if (/^enum[ \t]/.test(line)) {
      const block: string[] = [...pendingAnnotations, line];
      pendingAnnotations.length = 0;
      index += 1;
      while (!block[block.length - 1]?.includes("}") && index < lines.length) {
        block.push(lines[index] ?? "");
        index += 1;
      }
      enumBlocks.push(...block, "");
      continue;
    }
    if (pendingAnnotations.length > 0) {
      bodyLines.push(...pendingAnnotations);
      pendingAnnotations.length = 0;
    }
    bodyStarted = true;
    bodyLines.push(line);
    index += 1;
  }
  if (pendingAnnotations.length > 0) {
    bodyLines.push(...pendingAnnotations);
  }

  while (bodyLines.length > 0 && (bodyLines[bodyLines.length - 1] ?? "").trim() === "") {
    bodyLines.pop();
  }

  return [
    "extends SceneTree",
    "",
    ...signalBlocks,
    ...propertyBlocks,
    ...enumBlocks,
    ...classBlocks,
    ...functionBlocks,
    "func _initialize() -> void:",
    ...(waitForProcessFrame ? ["\tawait process_frame"] : []),
    ...bodyLines.map((line) => (line === "" ? "" : `\t${line}`)),
    "\tquit()",
    "",
  ].join("\n");
}

function runGodot(caseDir: string, config: HostConfig, waitForProcessFrame: boolean = false): GodotRun {
  const binary = requireGodotBinary();
  const version = verifyGodotVersion(binary);
  const genDir = path.join(caseDir, ".gen");
  mkdirSync(genDir, { recursive: true });
  writeFixtures(path.basename(caseDir), config);
  const wrapperPath = path.join(genDir, "probe.gd");
  writeFileSync(wrapperPath, buildGodotWrapper(readGodotSource(caseDir), waitForProcessFrame), "utf8");

  const result = spawnSync(binary, ["--headless", "--quit-after", "1", "--script", wrapperPath], {
    cwd: projectRoot,
    maxBuffer: 8 * 1024 * 1024,
    timeout: 30000,
    env: { ...process.env, ...config.env },
  });
  if (result.error !== undefined) {
    throw new Error(`cannot run Godot: ${result.error.message}`);
  }
  if (result.status === null) {
    throw new Error(`Godot exited with signal ${String(result.signal)} while collecting ${caseDir}`);
  }
  const rawStdout = toBuffer(result.stdout);
  const rawStderr = toBuffer(result.stderr);
  writeFileSync(path.join(genDir, "raw-stdout.txt"), rawStdout);
  writeFileSync(path.join(genDir, "raw-stderr.txt"), rawStderr);
  writeFileSync(
    path.join(genDir, "run.json"),
    `${JSON.stringify(
      {
        version,
        exitCode: result.status,
        signal: result.signal,
        stdoutBytes: rawStdout.length,
        stderrBytes: rawStderr.length,
      },
      null,
      2,
    )}\n`,
    "utf8",
  );

  return {
    exitCode: result.status ?? -1,
    stdout: normalizeStdout(rawStdout),
    stderr: normalizeStderr(rawStderr),
    version,
    rawStdout,
    rawStderr,
  };
}

function typeCheckGenerated(file: string): readonly string[] {
  const program = ts.createProgram([file], {
    target: ts.ScriptTarget.ES2022,
    module: ts.ModuleKind.NodeNext,
    moduleResolution: ts.ModuleResolutionKind.NodeNext,
    strict: true,
    noEmit: true,
    skipLibCheck: true,
    allowImportingTsExtensions: true,
    types: ["node"],
    baseUrl: projectRoot,
    paths: {
      "@gd2js/runtime": ["../gds2js-stdlib/packages/runtime/src/index.ts"],
      "@gd2js/containers": ["../gds2js-stdlib/packages/containers/src/index.ts"],
    },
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
  if (/(?::|as|<|\|)\s*(?:any|unknown)\b/.test(source)) {
    return ["generated TypeScript contains a bare any/unknown token"];
  }
  return [];
}

async function executeGenerated(file: string, host: Host): Promise<{ stdout: Buffer; stderr: Buffer; error: unknown }> {
  const collected: string[] = [];
  const collectedErr: string[] = [];
  const module = (await import(pathToFileURL(file).href)) as { main?: (host: Host) => void };
  if (typeof module.main !== "function") {
    throw new Error("generated module does not export main(host)");
  }
  const capturingHost: Host = {
    ...host,
    print(line: string): void {
      collected.push(line + HOST_NEWLINE);
      host.print(line);
    },
    write(text: string): void {
      collected.push(text);
      host.write(text);
    },
    eprint(line: string): void {
      collectedErr.push(line + HOST_NEWLINE);
      host.eprint(line);
    },
  };
  try {
    module.main(capturingHost);
  } catch (error: unknown) {
    return { stdout: Buffer.from(collected.join(""), "utf8"), stderr: Buffer.from(collectedErr.join(""), "utf8"), error };
  }
  return { stdout: Buffer.from(collected.join(""), "utf8"), stderr: Buffer.from(collectedErr.join(""), "utf8"), error: undefined };
}

function adapterHost(factory: (config: HostConfig, sinks: { print: (line: string) => void; write: (text: string) => void; eprint: (line: string) => void }) => Host, config: HostConfig): Host {
  return factory(config, { print: () => undefined, write: () => undefined, eprint: () => undefined });
}

export async function runGenerate(): Promise<void> {
  const binary = requireGodotBinary();
  verifyGodotVersion(binary);
  mkdirSync(buildRoot, { recursive: true });

  for (const caseName of discoverCases()) {
    const caseDir = path.join(casesRoot, caseName);
    const meta = parseMeta(readFileSync(path.join(caseDir, "meta.json"), "utf8"));
    if (meta.id !== caseName) {
      throw new Error(`case id mismatch: directory ${caseName}, meta ${meta.id}`);
    }
    const config = readHostConfig(caseDir);
    const run = runGodot(caseDir, config, meta.waitForProcessFrame);
    if (run.exitCode !== meta.expectedExitCode) {
      throw new Error(`${caseName}: Godot exit ${String(run.exitCode)}, expected ${String(meta.expectedExitCode)}`);
    }
    if (run.stderr !== meta.expectedStderr) {
      throw new Error(`${caseName}: unexpected Godot stderr ${JSON.stringify(run.stderr)}`);
    }
    writeFileSync(path.join(caseDir, "golden.txt"), run.stdout);
    console.log(`[generate] ${caseName}: ${String(run.stdout.length)} bytes, exit ${String(run.exitCode)}`);
  }
}

export async function runCheck(only?: readonly string[]): Promise<CheckSummary> {
  mkdirSync(buildRoot, { recursive: true });
  const godotBinary = readGodotBinary();
  if (godotBinary !== undefined) {
    verifyGodotVersion(godotBinary);
  }

  const selected = only !== undefined && only.length > 0 ? new Set(only) : undefined;
  const checks: CaseCheck[] = [];
  for (const caseName of discoverCases()) {
    if (selected !== undefined && !selected.has(caseName)) continue;
    const caseDir = path.join(casesRoot, caseName);
    const errors: string[] = [];
    let godot: "pass" | "skip" | "fail" = "skip";
    let compile: "pass" | "fail" = "fail";
    let run: "pass" | "fail" = "fail";
    let adapters: "pass" | "skip" | "fail" = "skip";
    let content: "pass" | "skip" | "fail" = "skip";

    let golden: Buffer | undefined;
    try {
      golden = readFileSync(path.join(caseDir, "golden.txt"));
    } catch (error: unknown) {
      errors.push(`missing golden.txt: ${String(error)}`);
    }

    const meta = parseMeta(readFileSync(path.join(caseDir, "meta.json"), "utf8"));
    const config = readHostConfig(caseDir);

    if (godotBinary !== undefined && golden !== undefined) {
      try {
        const godotRun = runGodot(caseDir, config, meta.waitForProcessFrame);
        if (godotRun.exitCode !== meta.expectedExitCode) {
          errors.push(`Godot exit ${String(godotRun.exitCode)}, expected ${String(meta.expectedExitCode)}`);
        } else if (godotRun.stderr !== meta.expectedStderr) {
          errors.push(`Godot stderr ${JSON.stringify(godotRun.stderr)}, expected ${JSON.stringify(meta.expectedStderr)}`);
        } else if (!godotRun.stdout.equals(golden)) {
          errors.push("golden.txt drifted from the pinned Godot output");
        } else {
          godot = "pass";
        }
      } catch (error: unknown) {
        errors.push(`Godot check failed: ${String(error)}`);
      }
    } else {
      errors.push("GODOT_BIN is not set; Godot-backed content check is skipped, not passed");
    }

    try {
      const sources = readCaseSources(caseDir);
      const source = compileGd(sources[sources.length - 1] ?? "", sources.slice(0, -1), `res://cases/${caseName}/input.gd`);
      const generatedPath = path.join(buildRoot, `${caseName}.ts`);
      writeFileSync(generatedPath, source, "utf8");
      const diagnostics = [...typeCheckGenerated(generatedPath), ...assertNoDynamicTypes(source)];
      if (diagnostics.length > 0) {
        throw new Error(`tsc --strict failed:\n${diagnostics.join("\n")}`);
      }
      compile = "pass";
      type AdapterFactory = (hostConfig: HostConfig, sinks: { print: (line: string) => void; write: (text: string) => void; eprint: (line: string) => void }) => Host;
      const adapterFactories: readonly (readonly [string, AdapterFactory])[] = [
        ["node", createNodeHost],
        ["web", createWebHost],
        ["scriptc", createScriptcHost],
      ];
      const outputs: Buffer[] = [];
      for (const [name, factory] of adapterFactories) {
        try {
          const outcome = await executeGenerated(generatedPath, adapterHost(factory, config));
          if (outcome.error !== undefined) {
            const error = outcome.error;
            if (!meta.expectedRuntimeError) throw error;
            if (!(error instanceof Error) || !error.message.startsWith("Invalid cast to ")) {
              throw error;
            }
          } else if (meta.expectedRuntimeError) {
            throw new Error("expected runtime error was not raised");
          }
          if (!meta.expectedRuntimeError) {
            const expectedStderr = meta.expectedAdapterStderr ?? meta.expectedStderr;
            const actualStderr = outcome.stderr.toString("utf8");
            if (actualStderr !== expectedStderr) {
              throw new Error(`stderr mismatch: got ${JSON.stringify(actualStderr)}, expected ${JSON.stringify(expectedStderr)}`);
            }
          }
          outputs.push(outcome.stdout);
        } catch (error: unknown) {
          errors.push(`adapter ${name} failed: ${String(error)}`);
        }
      }
      if (outputs.length === adapterFactories.length) {
        run = "pass";
        adapters = outputs.every((output) => output.equals(outputs[0] ?? Buffer.alloc(0))) ? "pass" : "fail";
        if (adapters === "fail") {
          errors.push("adapter outputs are not byte-identical");
        }
      }
      if (golden === undefined) {
        errors.push("cannot compare content: golden.txt is missing");
      } else {
        for (const [index, output] of outputs.entries()) {
          if (!output.equals(golden)) {
            const name = adapterFactories[index]?.[0] ?? "unknown";
            errors.push(`${name} content mismatch: got ${JSON.stringify(output.toString("utf8"))}, expected ${JSON.stringify(golden.toString("utf8"))}`);
          }
        }
        if (godot === "pass" && adapters === "pass" && outputs.length === adapterFactories.length && outputs.every((output) => output.equals(golden))) {
          content = "pass";
        }
      }
    } catch (error: unknown) {
      errors.push(`compile/run check failed: ${String(error)}`);
    }

    checks.push({ id: caseName, godot, compile, run, adapters, content, errors });
  }

  return {
    cases: checks,
    allPass:
      checks.length > 0 &&
      checks.every(
        (check) =>
          check.godot === "pass" && check.compile === "pass" && check.run === "pass" && check.adapters === "pass" && check.content === "pass",
      ),
  };
}

function isDirectInvocation(): boolean {
  const invoked = process.argv[1];
  return invoked !== undefined && import.meta.url === pathToFileURL(invoked).href;
}

if (isDirectInvocation()) {
  const command = process.argv[2] ?? "check";
  if (command === "generate") {
    await runGenerate();
  } else if (command === "check") {
    const only = process.argv.slice(3);
    const summary = await runCheck(only.length > 0 ? only : undefined);
    console.log(JSON.stringify(summary, null, 2));
    if (!summary.allPass) {
      process.exitCode = 1;
    }
  } else {
    throw new Error(`unknown golden command: ${command}`);
  }
}
