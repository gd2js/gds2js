import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { deflateRawSync } from "node:zlib";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const launcherSource = path.join(root, "scripts", "cli-sea-launcher.cjs");
const seaFuse = "NODE_SEA_FUSE_fce680ab2cc467b6e072b8b5df1996b2";
const typesNodeVersion = "22.15.30";

const crcTable = new Uint32Array(256);
for (let index = 0; index < 256; index += 1) {
  let value = index;
  for (let bit = 0; bit < 8; bit += 1) {
    value = (value & 1) === 1 ? 0xedb88320 ^ (value >>> 1) : value >>> 1;
  }
  crcTable[index] = value >>> 0;
}

function crc32(buffer) {
  let value = 0xffffffff;
  for (const byte of buffer) {
    value = crcTable[(value ^ byte) & 0xff] ^ (value >>> 8);
  }
  return (value ^ 0xffffffff) >>> 0;
}

function parseArguments(argv) {
  let version;
  let output;
  let cliDist;
  let tarballsDir;
  let smokeTest = false;
  for (let index = 0; index < argv.length; index += 1) {
    const argument = argv[index];
    if (argument === "--version") {
      version = argv[++index];
    } else if (argument === "--output") {
      output = argv[++index];
    } else if (argument === "--cli-dist") {
      cliDist = argv[++index];
    } else if (argument === "--tarballs-dir") {
      tarballsDir = argv[++index];
    } else if (argument === "--smoke-test") {
      smokeTest = true;
    } else {
      throw new Error(`Unknown argument: ${argument}`);
    }
  }
  if (version === undefined || output === undefined) {
    throw new Error(
      "Usage: build-cli-executable.mjs --version <version> --output <path> [--cli-dist <dir>] [--tarballs-dir <dir>] [--smoke-test]",
    );
  }
  return {
    version,
    output: path.resolve(output),
    cliDist: cliDist === undefined ? undefined : path.resolve(cliDist),
    tarballsDir: tarballsDir === undefined ? undefined : path.resolve(tarballsDir),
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

function sleep(milliseconds) {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

function listFiles(directory, prefix = "") {
  const files = [];
  for (const entry of fs.readdirSync(directory, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    const fullPath = path.join(directory, entry.name);
    const relativePath = prefix === "" ? entry.name : `${prefix}/${entry.name}`;
    if (entry.isDirectory()) {
      files.push(...listFiles(fullPath, relativePath));
    } else if (entry.isFile()) {
      files.push({ fullPath, relativePath });
    }
  }
  return files;
}

function createZip(directory, destination) {
  const localParts = [];
  const centralParts = [];
  let offset = 0;
  for (const file of listFiles(directory)) {
    const contents = fs.readFileSync(file.fullPath);
    const compressed = deflateRawSync(contents, { level: 9 });
    const name = Buffer.from(file.relativePath, "utf8");
    const checksum = crc32(contents);

    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(20, 4);
    local.writeUInt16LE(0x0800, 6);
    local.writeUInt16LE(8, 8);
    local.writeUInt16LE(0, 10);
    local.writeUInt16LE(0, 12);
    local.writeUInt32LE(checksum, 14);
    local.writeUInt32LE(compressed.length, 18);
    local.writeUInt32LE(contents.length, 22);
    local.writeUInt16LE(name.length, 26);
    local.writeUInt16LE(0, 28);
    localParts.push(local, name, compressed);

    const central = Buffer.alloc(46);
    central.writeUInt32LE(0x02014b50, 0);
    central.writeUInt16LE(20, 4);
    central.writeUInt16LE(20, 6);
    central.writeUInt16LE(0x0800, 8);
    central.writeUInt16LE(8, 10);
    central.writeUInt16LE(0, 12);
    central.writeUInt16LE(0, 14);
    central.writeUInt32LE(checksum, 16);
    central.writeUInt32LE(compressed.length, 20);
    central.writeUInt32LE(contents.length, 24);
    central.writeUInt16LE(name.length, 28);
    central.writeUInt16LE(0, 30);
    central.writeUInt16LE(0, 32);
    central.writeUInt16LE(0, 34);
    central.writeUInt16LE(0, 36);
    central.writeUInt32LE(0, 38);
    central.writeUInt32LE(offset, 42);
    centralParts.push(central, name);
    offset += local.length + name.length + compressed.length;
  }

  const centralDirectory = Buffer.concat(centralParts);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(0, 4);
  end.writeUInt16LE(0, 6);
  end.writeUInt16LE(centralParts.length / 2, 8);
  end.writeUInt16LE(centralParts.length / 2, 10);
  end.writeUInt32LE(centralDirectory.length, 12);
  end.writeUInt32LE(offset, 16);
  end.writeUInt16LE(0, 20);
  fs.writeFileSync(destination, Buffer.concat([...localParts, centralDirectory, end]));
}

async function installStage(stageDirectory, version, tarballsDir) {
  fs.rmSync(stageDirectory, { recursive: true, force: true });
  fs.mkdirSync(stageDirectory, { recursive: true });
  fs.writeFileSync(
    path.join(stageDirectory, "package.json"),
    `${JSON.stringify({ private: true, type: "module" }, null, 2)}\n`,
    "utf8",
  );
  fs.writeFileSync(path.join(stageDirectory, "pnpm-workspace.yaml"), 'packages:\n  - "node_modules/*"\n', "utf8");

  const localTarballs =
    tarballsDir === undefined
      ? []
      : fs
          .readdirSync(tarballsDir)
          .filter((name) => name.startsWith("gd2js-") && name.endsWith(`-${version}.tgz`))
          .sort()
          .map((name) => `file:${path.join(tarballsDir, name)}`);
  if (tarballsDir !== undefined && localTarballs.length === 0) {
    throw new Error(`No package tarballs found in ${tarballsDir}`);
  }

  let lastError;
  for (let attempt = 1; attempt <= 18; attempt += 1) {
    try {
      run(
        "npm",
        [
          "install",
          "--prefix",
          stageDirectory,
          "--omit=dev",
          "--save-exact",
          "--no-audit",
          "--no-fund",
          ...(localTarballs.length > 0 ? localTarballs : [`@gd2js/cli@${version}`]),
          `@types/node@${typesNodeVersion}`,
        ],
        { stdio: "inherit" },
      );
      lastError = undefined;
      break;
    } catch (error) {
      lastError = error;
      console.log(`npm install failed (attempt ${String(attempt)}/18): ${String(error)}`);
      await sleep(10_000);
    }
  }
  if (lastError !== undefined) throw lastError;

  if (!fs.existsSync(path.join(stageDirectory, "node_modules", "@gd2js", "cli", "dist", "main.js"))) {
    throw new Error("Installed CLI entry point was not found in the staging directory");
  }
}

function buildSea(output, workDirectory, archive) {
  const configPath = path.join(workDirectory, "sea-config.json");
  const blobPath = path.join(workDirectory, "sea-prep.blob");
  fs.writeFileSync(
    configPath,
    `${JSON.stringify(
      {
        main: launcherSource,
        output: blobPath,
        disableExperimentalSEAWarning: true,
        useSnapshot: false,
        useCodeCache: false,
        assets: { "stage.zip": archive },
      },
      null,
      2,
    )}\n`,
    "utf8",
  );
  run(process.execPath, ["--experimental-sea-config", configPath], { stdio: "inherit" });

  fs.mkdirSync(path.dirname(output), { recursive: true });
  fs.copyFileSync(process.execPath, output);
  fs.chmodSync(output, 0o755);

  if (process.platform === "darwin") {
    run("codesign", ["--remove-signature", output], { stdio: "inherit" });
  }

  const postjectName = process.platform === "win32" ? "postject.cmd" : "postject";
  const postjectCandidates = [
    process.env.POSTJECT_BIN,
    path.join(root, "tmp", "sea-tools", "node_modules", ".bin", postjectName),
    path.join(root, "node_modules", ".bin", postjectName),
    "postject",
  ].filter((candidate) => candidate !== undefined);
  const postject = postjectCandidates.find((candidate) => candidate === "postject" || fs.existsSync(candidate));
  if (postject === undefined) throw new Error("postject was not found");
  const postjectArguments = [output, "NODE_SEA_BLOB", blobPath, "--sentinel-fuse", seaFuse];
  if (process.platform === "darwin") {
    postjectArguments.push("--macho-segment-name", "NODE_SEA");
  }
  run(postject, postjectArguments, { stdio: "inherit" });

  if (process.platform === "darwin") {
    run("codesign", ["--sign", "-", output], { stdio: "inherit" });
  }
  fs.chmodSync(output, 0o755);
}

function smokeTest(output, workDirectory) {
  const input = path.join(workDirectory, "smoke.gd");
  fs.writeFileSync(input, 'print("gds2js executable smoke test")\n', "utf8");
  const environment = { GDS2JS_CACHE_DIR: path.join(workDirectory, "cache") };

  run(output, ["check", input], { stdio: "inherit", env: environment, shell: false });
  const result = run(output, ["run", input, "--host", "node"], { env: environment, shell: false });
  if (!(result.stdout ?? "").includes("gds2js executable smoke test")) {
    throw new Error(`Executable smoke test did not produce the expected output: ${JSON.stringify(result.stdout)}`);
  }

  const exportDirectory = path.join(workDirectory, "smoke-export");
  run(output, ["export", input, "--out", exportDirectory, "--format", "web"], {
    stdio: "inherit",
    env: environment,
    shell: false,
  });
  if (!fs.existsSync(path.join(exportDirectory, "bundle.js"))) {
    throw new Error("Executable smoke test did not produce a web bundle");
  }
  console.log(`Smoke test passed: ${output}`);
}

async function main() {
  const { version, output, cliDist, tarballsDir, smokeTest: shouldSmokeTest } = parseArguments(process.argv.slice(2));
  const workDirectory = path.join(root, "tmp", "cli-executable", `${process.platform}-${process.arch}`);
  fs.mkdirSync(workDirectory, { recursive: true });
  const stageDirectory = path.join(workDirectory, "stage");
  const archive = path.join(workDirectory, "stage.zip");

  console.log(`Preparing @gd2js/cli@${version} for ${process.platform}-${process.arch}`);
  await installStage(stageDirectory, version, tarballsDir);
  if (cliDist !== undefined) {
    const target = path.join(stageDirectory, "node_modules", "@gd2js", "cli", "dist");
    fs.rmSync(target, { recursive: true, force: true });
    fs.cpSync(cliDist, target, { recursive: true });
    console.log(`Overriding CLI dist with ${cliDist}`);
  }
  createZip(stageDirectory, archive);
  buildSea(output, workDirectory, archive);
  if (shouldSmokeTest) smokeTest(output, workDirectory);
  console.log(`Built ${output}`);
}

await main().catch((error) => {
  console.error(error instanceof Error ? (error.stack ?? error.message) : String(error));
  process.exitCode = 1;
});
