import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function parseArguments(argv) {
  let output;
  let entry;
  let smokeTest = false;
  for (let index = 0; index < argv.length; index += 1) {
    const argument = argv[index];
    if (argument === "--output") {
      output = argv[++index];
    } else if (argument === "--entry") {
      entry = argv[++index];
    } else if (argument === "--smoke-test") {
      smokeTest = true;
    } else {
      throw new Error(`Unknown argument: ${argument}`);
    }
  }
  if (output === undefined) {
    throw new Error("Usage: build-cli-scriptc.mjs --output <path> [--entry <file>] [--smoke-test]");
  }
  return {
    output: path.resolve(output),
    entry: path.resolve(entry ?? path.join(root, "packages", "cli", "src", "scriptc-cli.ts")),
    smokeTest,
  };
}

function run(command, args, options = {}) {
  const result = spawnSync(command, args, {
    cwd: options.cwd ?? root,
    encoding: "utf8",
    stdio: options.stdio ?? "pipe",
    env: { ...process.env, ...options.env },
    shell: options.shell ?? process.platform === "win32",
  });
  if (result.error !== undefined) throw result.error;
  if (result.status !== 0) {
    const detail = `${result.stdout ?? ""}${result.stderr ?? ""}`.trim();
    throw new Error(`${command} ${args.join(" ")} failed with code ${String(result.status)}${detail === "" ? "" : `\n${detail}`}`);
  }
  return result;
}

function resolveScriptc() {
  const configured = process.env.SCRIPTC_BIN;
  if (configured !== undefined && configured.trim() !== "") {
    return configured;
  }
  const result = spawnSync("scriptc", ["--version"], {
    cwd: root,
    encoding: "utf8",
    shell: process.platform === "win32",
  });
  if (result.error !== undefined || result.status !== 0) {
    throw new Error("scriptc was not found in SCRIPTC_BIN or PATH");
  }
  return "scriptc";
}

function removeIrFiles(output) {
  fs.rmSync(`${output}.ll`, { force: true });
  if (output.toLowerCase().endsWith(".exe")) {
    fs.rmSync(`${output.slice(0, -4)}.ll`, { force: true });
  }
}

function smokeTest(output) {
  const workDirectory = path.join(root, "tmp", "cli-scriptc-executable");
  fs.rmSync(workDirectory, { recursive: true, force: true });
  fs.mkdirSync(workDirectory, { recursive: true });
  const input = path.join(workDirectory, "smoke.gd");
  fs.writeFileSync(input, 'print("gds2js scriptc executable smoke test")\n', "utf8");

  run(output, ["check", input], { cwd: root, shell: false, stdio: "inherit" });
  const built = path.join(workDirectory, "built.ts");
  run(output, ["build", input, "--out", built], { cwd: root, shell: false, stdio: "inherit" });
  const generated = fs.readFileSync(built, "utf8");
  if (!generated.includes("gdPrint") || !generated.includes("gds2js scriptc executable smoke test")) {
    throw new Error("Scriptc CLI build smoke test did not produce the expected TypeScript output");
  }
  const result = run(output, ["run", input], { cwd: root, shell: false });
  if (!(result.stdout ?? "").includes("gds2js scriptc executable smoke test")) {
    throw new Error(`Scriptc CLI run smoke test did not produce the expected output: ${JSON.stringify(result.stdout)}`);
  }
  console.log(`Smoke test passed: ${output}`);
}

function main() {
  const { output, entry, smokeTest: shouldSmokeTest } = parseArguments(process.argv.slice(2));
  const scriptc = resolveScriptc();
  if (!fs.existsSync(entry)) {
    throw new Error(`Scriptc CLI entry was not found: ${entry}`);
  }
  fs.mkdirSync(path.dirname(output), { recursive: true });
  console.log(`Building scriptc CLI from ${path.relative(root, entry)}`);
  run(scriptc, ["build", entry, "--out", output], { stdio: "inherit" });
  removeIrFiles(output);
  fs.chmodSync(output, 0o755);
  if (shouldSmokeTest) smokeTest(output);
  console.log(`Built ${output}`);
}

try {
  main();
} catch (error) {
  console.error(error instanceof Error ? (error.stack ?? error.message) : String(error));
  process.exitCode = 1;
}
