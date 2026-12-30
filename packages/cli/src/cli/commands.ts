import { spawnSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { build as esbuildBuild } from "esbuild";
import { compileGd } from "../index.ts";
import type { Host } from "@gd2js/runtime";
import { locateScriptc, makeHost, readConfig } from "./hosts.ts";
import { type CliCommand, type CliOptions, parseOptions, usage } from "./options.ts";
import { assertNoDynamicTypes, typeCheckGeneratedFromSource, writeGenerated } from "./typecheck.ts";
import { collectSources, dependencySearchPaths, projectRoot, resourcePathForInput, workRoot } from "./workspace.ts";
export function formatInvalidCastError(error: unknown, inputPath: string): string | undefined {
  const message = error instanceof Error ? error.message : String(error);
  if (!message.startsWith("Invalid cast to ")) return undefined;
  let target = message.slice("Invalid cast to ".length).replace(/^\$/, "");
  if (target.startsWith("Gd")) target = target.slice(2);
  const meta =
    error !== null && typeof error === "object"
      ? (error as { $gdLine?: unknown; $gdFunction?: unknown; $gdOwner?: unknown; $gdFrames?: unknown })
      : undefined;
  const rawLine = meta?.$gdLine;
  const line = typeof rawLine === "number" && rawLine > 0 ? rawLine : 1;
  const fn = typeof meta?.$gdFunction === "string" && meta.$gdFunction !== "" ? meta.$gdFunction : "_initialize";
  const owner = typeof meta?.$gdOwner === "string" ? meta.$gdOwner : "";
  const frames: { name: string; owner: string; line: number }[] = [];
  if (Array.isArray(meta?.$gdFrames)) {
    for (const item of meta.$gdFrames) {
      if (item === null || typeof item !== "object") continue;
      const record = item as { name?: unknown; owner?: unknown; line?: unknown };
      if (typeof record.name !== "string") continue;
      const frameLine = typeof record.line === "number" && record.line > 0 ? record.line : 1;
      frames.push({
        name: record.name,
        owner: typeof record.owner === "string" ? record.owner : "",
        line: frameLine,
      });
    }
  }
  if (frames.length === 0) frames.push({ name: fn, owner, line });
  const relative = path.relative(process.cwd(), inputPath).replace(/\\/g, "/");
  const file =
    relative !== "" && !relative.startsWith("..") && !path.isAbsolute(relative)
      ? `res://${relative}`
      : `res://${inputPath.replace(/\\/g, "/")}`;
  const locationOf = (frame: { line: number }): string => `${file}:${String(frame.line > 0 ? frame.line : 1)}`;
  const top = frames[frames.length - 1] ?? { name: fn, owner, line };
  const atName = top.owner !== "" ? `${top.owner}.${top.name}` : top.name;
  const backtrace = frames
    .slice()
    .reverse()
    .map((frame, index) => `       [${String(index)}] ${frame.name} (${locationOf(frame)})`);
  return [
    `SCRIPT ERROR: Invalid cast: could not convert value to '${target}'.`,
    `   at: ${atName} (${locationOf(top)})`,
    "   GDScript backtrace (most recent call first):",
    ...backtrace,
  ].join("\r\n");
}

export async function runCommand(command: CliCommand, inputPath: string, options: CliOptions): Promise<void> {
  if (command === "check") {
    const { source, dependencySources } = collectSources(inputPath, options.deps);
    const generated = compileGd(source, dependencySources, resourcePathForInput(inputPath));
    const diagnostics = [...assertNoDynamicTypes(generated), ...typeCheckGeneratedFromSource(generated, workRoot)];
    if (diagnostics.length > 0) throw new Error(diagnostics.join("\n"));
    console.log(`check ok: ${inputPath}`);
    return;
  }

  if (command === "build") {
    const target = options.out ?? path.join(workRoot, "case.ts");
    const { source, dependencySources } = collectSources(inputPath, options.deps);
    const generated = compileGd(source, dependencySources, resourcePathForInput(inputPath));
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
    try {
      module.main(makeHost(options.host, readConfig(options.hostJson)));
    } catch (error: unknown) {
      const formatted = formatInvalidCastError(error, inputPath);
      if (formatted !== undefined) {
        process.stderr.write(`${formatted}\r\n`);
        return;
      }
      throw error;
    }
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
