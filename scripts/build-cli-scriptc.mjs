import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function defaultOutput() {
  const os =
    process.platform === "win32"
      ? "windows"
      : process.platform === "darwin"
        ? "macos"
        : "linux";
  const arch = process.arch === "arm64" ? "arm64" : "x64";
  const extension = process.platform === "win32" ? ".exe" : "";
  return path.join(root, "dist-exe", `gds2js-scriptc-${os}-${arch}${extension}`);
}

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
  return {
    output: output === undefined ? defaultOutput() : path.resolve(output),
    entry: path.resolve(entry ?? path.join(root, "packages", "cli", "src", "scriptc-cli.ts")),
    smokeTest,
  };
}

function needsShell(command) {
  return process.platform === "win32" && /\.(?:cmd|bat)$/i.test(command);
}

function run(command, args, options = {}) {
  const result = spawnSync(command, args, {
    cwd: options.cwd ?? root,
    encoding: "utf8",
    stdio: options.stdio ?? "pipe",
    env: { ...process.env, ...options.env },
    shell: options.shell ?? needsShell(command),
  });
  if (result.error !== undefined) throw result.error;
  if (result.status !== 0) {
    const detail = `${result.stdout ?? ""}${result.stderr ?? ""}`.trim();
    throw new Error(`${command} ${args.join(" ")} failed with code ${String(result.status)}${detail === "" ? "" : `\n${detail}`}`);
  }
  return result;
}

function findOnPath(names) {
  for (const directory of (process.env.PATH ?? "").split(path.delimiter)) {
    if (directory === "") continue;
    for (const name of names) {
      const candidate = path.join(directory, name);
      if (fs.existsSync(candidate)) return candidate;
    }
  }
  return undefined;
}

function resolveScriptc() {
  const configured = process.env.SCRIPTC_BIN;
  if (configured !== undefined && configured.trim() !== "") {
    return configured;
  }
  const names = process.platform === "win32" ? ["scriptc.exe", "scriptc.cmd", "scriptc.bat"] : ["scriptc"];
  const candidate = findOnPath(names);
  if (candidate === undefined) {
    throw new Error("scriptc was not found in SCRIPTC_BIN or PATH");
  }
  const result = run(candidate, ["--version"], { shell: false });
  if (result.status !== 0) {
    throw new Error("scriptc was not found in SCRIPTC_BIN or PATH");
  }
  return candidate;
}

function removeIrFiles(output, entry) {
  const candidates = new Set([`${output}.ll`, path.join(path.dirname(output), `${path.parse(entry).name}.ll`)]);
  if (output.toLowerCase().endsWith(".exe")) {
    candidates.add(`${output.slice(0, -4)}.ll`);
  }
  for (const candidate of candidates) {
    fs.rmSync(candidate, { force: true });
  }
}

function smokeTest(output) {
  const workDirectory = path.join(root, "tmp", "cli-scriptc-executable");
  fs.rmSync(workDirectory, { recursive: true, force: true });
  fs.mkdirSync(workDirectory, { recursive: true });
  const candidate = path.join(
    workDirectory,
    process.platform === "win32" ? "gds2js-scriptc-smoke.exe" : "gds2js-scriptc-smoke",
  );
  fs.copyFileSync(output, candidate);
  fs.chmodSync(candidate, 0o755);
  const input = path.join(workDirectory, "smoke.gd");
  fs.writeFileSync(input, 'print("gds2js scriptc executable smoke test")\n', "utf8");

  run(candidate, ["check", input], { cwd: root, shell: false, stdio: "inherit" });
  const built = path.join(workDirectory, "built.ts");
  run(candidate, ["build", input, "--out", built], { cwd: root, shell: false, stdio: "inherit" });
  const generated = fs.readFileSync(built, "utf8");
  if (!generated.includes("gdPrint") || !generated.includes("gds2js scriptc executable smoke test")) {
    throw new Error("Scriptc CLI build smoke test did not produce the expected TypeScript output");
  }
  const result = run(candidate, ["run", input], { cwd: root, shell: false });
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
  const stagingDirectory = path.join(root, "tmp", "cli-scriptc-build");
  const stagedOutput = path.join(stagingDirectory, path.basename(output));
  fs.rmSync(stagingDirectory, { recursive: true, force: true });
  fs.mkdirSync(stagingDirectory, { recursive: true });
  fs.mkdirSync(path.dirname(output), { recursive: true });
  console.log(`Building scriptc CLI from ${path.relative(root, entry)}`);
  run(
    scriptc,
    [
      "build",
      entry,
      "--out",
      stagedOutput,
      "--no-copy-warning",
      "--no-key-order-warning",
      "--no-dynamic-tier-warning",
    ],
    { stdio: "pipe" },
  );
  removeIrFiles(stagedOutput, entry);
  removeIrFiles(output, entry);
  fs.rmSync(output, { force: true });
  try {
    fs.renameSync(stagedOutput, output);
  } catch {
    fs.copyFileSync(stagedOutput, output);
    fs.rmSync(stagedOutput, { force: true });
  }
  fs.rmSync(stagingDirectory, { recursive: true, force: true });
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
