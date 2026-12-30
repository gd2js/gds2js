import { execFile } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { compileGd } from "./index.ts";
import { type CliCommand, type CliOptions, parseOptions, usage } from "./cli/options.ts";
import { resourcePathForInput } from "./cli/workspace.ts";

function collectSources(inputPath: string, deps: readonly string[]): { source: string; dependencySources: readonly string[] } {
  return {
    source: readFileSync(inputPath, "utf8"),
    dependencySources: deps.map((file) => readFileSync(file, "utf8")),
  };
}

function writeTarget(inputPath: string, options: CliOptions, target: string): string {
  const { source, dependencySources } = collectSources(inputPath, options.deps);
  const generated = compileGd(source, dependencySources, resourcePathForInput(inputPath));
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

function runNode(args: readonly string[], cwd: string): Promise<void> {
  return new Promise((resolve, reject) => {
    execFile("node", args, { cwd, encoding: "utf8", maxBuffer: 16 * 1024 * 1024 }, (error, stdout, stderr) => {
      if (stdout !== "") {
        process.stdout.write(stdout);
      }
      if (stderr !== "") {
        process.stderr.write(stderr);
      }
      if (error !== null) {
        reject(error);
        return;
      }
      resolve();
    });
  });
}

async function runCommand(command: CliCommand, inputPath: string, options: CliOptions): Promise<void> {
  if (command === "check") {
    const { source, dependencySources } = collectSources(inputPath, options.deps);
    compileGd(source, dependencySources, resourcePathForInput(inputPath));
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
    await runNode(["--experimental-strip-types", runner], path.dirname(target));
    return;
  }

  throw new Error("export is only supported by the node-packaged CLI executable");
}

async function runCli(argv: readonly string[] = process.argv): Promise<void> {
  const [command, inputPath, ...rest] = argv.slice(2);
  if (command === undefined || inputPath === undefined || !["check", "build", "run", "export"].includes(command)) {
    throw new Error(usage());
  }
  await runCommand(command as CliCommand, path.resolve(inputPath), parseOptions(rest));
}

try {
  await runCli();
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
}
