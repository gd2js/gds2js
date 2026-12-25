import fs from "node:fs";

const outputs = JSON.parse(process.env.CHANGESETS_OUTPUTS ?? "{}");
const published = JSON.parse(outputs["published-packages"] ?? "[]");
const cli = published.find((entry) => entry.name === "@gd2js/cli");

if (cli !== undefined && process.env.GITHUB_OUTPUT !== undefined) {
  fs.appendFileSync(process.env.GITHUB_OUTPUT, `version=${cli.version}\n`);
}
