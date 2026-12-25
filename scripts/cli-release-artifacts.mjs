import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outputs = JSON.parse(process.env.CHANGESETS_OUTPUTS ?? "{}");
const published = JSON.parse(outputs["published-packages"] ?? "[]");
const cli = published.find((pkg) => pkg.name === "@gd2js/cli");

if (cli === undefined) {
  console.log("CLI was not published; skipping CLI artifact preparation.");
  process.exit(0);
}

const version = cli.version;
const artifacts = path.join(root, "tmp", "cli-release-artifacts");
fs.rmSync(artifacts, { recursive: true, force: true });
fs.mkdirSync(artifacts, { recursive: true });

execFileSync(
  "pnpm",
  ["--filter", "@gd2js/cli", "pack", "--pack-destination", artifacts],
  { cwd: root, stdio: "inherit", shell: process.platform === "win32" },
);

const tarballs = fs.readdirSync(artifacts).filter((name) => name.endsWith(".tgz"));
if (tarballs.length !== 1) {
  throw new Error(`Expected one packed CLI tarball, found: ${tarballs.join(", ") || "none"}`);
}
fs.renameSync(
  path.join(artifacts, tarballs[0]),
  path.join(artifacts, `gds2js-cli-${version}.tgz`),
);

const changelog = path.join(root, "packages", "cli", "CHANGELOG.md");
if (fs.existsSync(changelog)) {
  fs.copyFileSync(changelog, path.join(artifacts, `gds2js-cli-${version}-CHANGELOG.md`));
}

execFileSync(
  "tar",
  [
    "-czf",
    path.join(artifacts, `gds2js-cli-${version}-dist.tar.gz`),
    "-C",
    path.join(root, "packages", "cli"),
    "dist",
  ],
  { stdio: "inherit" },
);

if (process.env.GITHUB_OUTPUT !== undefined) {
  fs.appendFileSync(process.env.GITHUB_OUTPUT, `version=${version}\n`);
}
console.log(`Prepared CLI release artifacts for @gd2js/cli@${version}.`);
