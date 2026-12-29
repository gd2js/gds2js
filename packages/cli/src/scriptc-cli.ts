import { spawnSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { compileGd } from "./index.ts";
import { type CliCommand, type CliOptions, parseOptions, usage } from "./cli/options.ts";

function collectSources(inputPath: string, deps: readonly string[]): { source: string; dependencySources: readonly string[] } {
  return {
    source: readFileSync(inputPath, "utf8"),
    dependencySources: deps.map((file) => readFileSync(file, "utf8")),
  };
}

function writeTarget(inputPath: string, options: CliOptions, target: string): string {
  const { source, dependencySources } = collectSources(inputPath, options.deps);
  const generated = compileGd(source, dependencySources);
  mkdirSync(path.dirname(target), { recursive: true });
  writeFileSync(target, generated, "utf8");
  return target;
}

function hostRunner(options: CliOptions): string {
  const moduleName =
    options.host === "web" ? "@gd2js/host-web" : options.host === "scriptc" ? "@gd2js/host-scriptc" : "@gd2js/host-node";
  const factory = options.host === "web" ? "createWebHost" : options.host === "scriptc" ? "createScriptcHost" : "createNodeHost";
  return [
    'import { readFileSync } from "node:fs";',
    'import { HOST_NEWLINE } from "@gd2js/runtime";',
    'import { main } from "./case.ts";',
    `import { ${factory} } from "${moduleName}";`,
    `const configPath = ${JSON.stringify(options.hostJson ?? null)};`,
    "const config = configPath === null ? {} : JSON.parse(readFileSync(configPath, \"utf8\"));",
    `const host = ${factory}(config, {`,
    '  print: (line: string): void => { process.stdout.write(line + HOST_NEWLINE); },',
    "  write: (text: string): void => { process.stdout.write(text); },",
    '  eprint: (line: string): void => { process.stderr.write(line + HOST_NEWLINE); },',
    "});",
    "main(host);",
    "",
  ].join("\n");
}

function runCommand(command: CliCommand, inputPath: string, options: CliOptions): void {
  if (command === "check") {
    const { source, dependencySources } = collectSources(inputPath, options.deps);
    compileGd(source, dependencySources);
    console.log(`check ok: ${inputPath}`);
    return;
  }

  if (command === "build") {
    const target = path.resolve(options.out ?? path.join("tmp", "cli", "case.ts"));
    writeTarget(inputPath, options, target);
    console.log(`build ok: ${target}`);
    return;
  }

  if (command === "run") {
    const work = path.resolve("tmp", "cli-scriptc-run");
    const target = writeTarget(inputPath, options, path.join(work, "case.ts"));
    const runner = path.join(work, "runner.ts");
    writeFileSync(runner, hostRunner(options), "utf8");
    const result = spawnSync("node", ["--experimental-strip-types", runner], {
      cwd: path.dirname(target),
      encoding: "utf8",
    });
    if (result.stdout !== null && result.stdout !== undefined && result.stdout !== "") {
      process.stdout.write(result.stdout);
    }
    if (result.stderr !== null && result.stderr !== undefined && result.stderr !== "") {
      process.stderr.write(result.stderr);
    }
    if (result.error !== undefined) {
      throw result.error;
    }
    if (result.status !== 0) {
      throw new Error(`node exited with code ${String(result.status)}`);
    }
    return;
  }

  throw new Error("export is only supported by the node-packaged CLI executable");
}

function runCli(argv: readonly string[] = process.argv): void {
  const [command, inputPath, ...rest] = argv.slice(2);
  if (command === undefined || inputPath === undefined || !["check", "build", "run", "export"].includes(command)) {
    throw new Error(usage());
  }
  runCommand(command as CliCommand, path.resolve(inputPath), parseOptions(rest));
}

try {
  runCli();
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
}
