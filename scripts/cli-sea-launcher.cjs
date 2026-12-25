const crypto = require("node:crypto");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const zlib = require("node:zlib");
const { pathToFileURL } = require("node:url");

const EOCD_SIGNATURE = 0x06054b50;
const CENTRAL_DIRECTORY_SIGNATURE = 0x02014b50;
const LOCAL_FILE_SIGNATURE = 0x04034b50;

function readUInt16(buffer, offset) {
  return buffer.readUInt16LE(offset);
}

function readUInt32(buffer, offset) {
  return buffer.readUInt32LE(offset);
}

function findEndOfCentralDirectory(buffer) {
  const start = Math.max(0, buffer.length - 0xffff - 22);
  for (let offset = buffer.length - 22; offset >= start; offset -= 1) {
    if (readUInt32(buffer, offset) === EOCD_SIGNATURE) return offset;
  }
  throw new Error("CLI bundle does not contain a ZIP end-of-central-directory record");
}

function unzipTo(buffer, destination) {
  const eocd = findEndOfCentralDirectory(buffer);
  const entryCount = readUInt16(buffer, eocd + 10);
  const centralDirectoryOffset = readUInt32(buffer, eocd + 16);
  const root = path.resolve(destination);
  let cursor = centralDirectoryOffset;

  for (let index = 0; index < entryCount; index += 1) {
    if (readUInt32(buffer, cursor) !== CENTRAL_DIRECTORY_SIGNATURE) {
      throw new Error("CLI bundle has an invalid ZIP central directory");
    }
    const compressionMethod = readUInt16(buffer, cursor + 10);
    const compressedSize = readUInt32(buffer, cursor + 20);
    const nameLength = readUInt16(buffer, cursor + 28);
    const extraLength = readUInt16(buffer, cursor + 30);
    const commentLength = readUInt16(buffer, cursor + 32);
    const localHeaderOffset = readUInt32(buffer, cursor + 42);
    const name = buffer.subarray(cursor + 46, cursor + 46 + nameLength).toString("utf8").replaceAll("\\", "/");
    cursor += 46 + nameLength + extraLength + commentLength;

    if (name === "" || name.endsWith("/")) continue;
    const target = path.resolve(root, name);
    if (target !== root && !target.startsWith(root + path.sep)) {
      throw new Error(`Refusing to extract a path outside the CLI cache: ${name}`);
    }

    const localHeader = localHeaderOffset;
    if (readUInt32(buffer, localHeader) !== LOCAL_FILE_SIGNATURE) {
      throw new Error("CLI bundle has an invalid ZIP local file header");
    }
    const localNameLength = readUInt16(buffer, localHeader + 26);
    const localExtraLength = readUInt16(buffer, localHeader + 28);
    const dataStart = localHeader + 30 + localNameLength + localExtraLength;
    const compressed = buffer.subarray(dataStart, dataStart + compressedSize);
    let contents;
    if (compressionMethod === 0) {
      contents = compressed;
    } else if (compressionMethod === 8) {
      contents = zlib.inflateRawSync(compressed);
    } else {
      throw new Error(`Unsupported ZIP compression method ${String(compressionMethod)} for ${name}`);
    }

    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, contents);
    if (
      process.platform !== "win32" &&
      (name.startsWith("node_modules/@esbuild/") || name.startsWith("node_modules/.bin/"))
    ) {
      fs.chmodSync(target, 0o755);
    }
  }
}

function extractCliBundle() {
  const sea = require("node:sea");
  const archive = Buffer.from(sea.getAsset("stage.zip"));
  const digest = crypto.createHash("sha256").update(archive).digest("hex").slice(0, 24);
  const cacheBase = process.env.GDS2JS_CACHE_DIR || path.join(os.homedir(), ".gds2js", "cli");
  const cacheDirectory = path.join(cacheBase, digest);
  const entry = path.join(cacheDirectory, "node_modules", "@gd2js", "cli", "dist", "main.js");

  if (!fs.existsSync(entry)) {
    const temporary = `${cacheDirectory}.tmp-${String(process.pid)}`;
    fs.rmSync(temporary, { recursive: true, force: true });
    fs.mkdirSync(temporary, { recursive: true });
    unzipTo(archive, temporary);
    fs.rmSync(cacheDirectory, { recursive: true, force: true });
    try {
      fs.renameSync(temporary, cacheDirectory);
    } catch (error) {
      fs.rmSync(temporary, { recursive: true, force: true });
      if (!fs.existsSync(entry)) throw error;
    }
  }

  return entry;
}

async function main() {
  const cliEntry = extractCliBundle();
  const userArguments = process.argv.slice(2);
  if (
    (userArguments[0] === "build" || userArguments[0] === "export") &&
    userArguments[1] !== undefined &&
    !userArguments.slice(2).includes("--out")
  ) {
    const defaultOut =
      userArguments[0] === "build" ? path.join("tmp", "cli", "case.ts") : path.join("dist", "export");
    userArguments.push("--out", path.join(process.cwd(), defaultOut));
  }

  process.argv = [process.execPath, cliEntry, ...userArguments];
  try {
    await import(pathToFileURL(cliEntry).href);
  } catch (error) {
    console.error(error instanceof Error ? (error.stack ?? error.message) : String(error));
    process.exitCode = 1;
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? (error.stack ?? error.message) : String(error));
  process.exitCode = 1;
});
