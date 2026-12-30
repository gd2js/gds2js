import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { createNodeHost } from "@gd2js/host-node";
import { createScriptcHost } from "@gd2js/host-scriptc";
import { createWebHost } from "@gd2js/host-web";
import { HOST_NEWLINE, type Host, type HostConfig } from "@gd2js/runtime";
import type { CliOptions } from "./options.ts";
export function readConfig(hostJson: string | undefined): HostConfig {
  if (hostJson === undefined) {
    return {};
  }
  return JSON.parse(readFileSync(hostJson, "utf8")) as HostConfig;
}

function withProjectRootEnvironment(config: HostConfig): HostConfig {
  if (config.root === undefined || config.env?.GD2JS_PROJECT_ROOT !== undefined) {
    return config;
  }
  return { ...config, env: { ...(config.env ?? {}), GD2JS_PROJECT_ROOT: config.root } };
}

export function makeHost(kind: CliOptions["host"], config: HostConfig): Host {
  const hostConfig = withProjectRootEnvironment(config);
  const sinks = {
    print: (line: string): void => {
      process.stdout.write(line + HOST_NEWLINE);
    },
    write: (text: string): void => {
      process.stdout.write(text);
    },
    eprint: (line: string): void => {
      process.stderr.write(line + HOST_NEWLINE);
    },
  };
  if (kind === "web") return createWebHost(hostConfig, sinks);
  if (kind === "scriptc") return createScriptcHost(hostConfig, sinks);
  return createNodeHost(hostConfig, sinks);
}

export function locateScriptc(): string | undefined {
  const candidates: string[] = [];
  const configured = process.env.SCRIPTC_BIN;
  if (configured !== undefined && configured.trim() !== "") {
    candidates.push(configured);
  }
  for (const directory of (process.env.PATH ?? "").split(path.delimiter)) {
    if (directory === "") continue;
    for (const name of ["scriptc", "scriptc.exe", "scriptc.cmd"]) {
      candidates.push(path.join(directory, name));
    }
  }
  for (const candidate of candidates) {
    if (!existsSync(candidate)) continue;
    const result = spawnSync(candidate, ["--version"], { encoding: "utf8" });
    if (result.error === undefined && result.status === 0 && /^\d+\.\d+\.\d+/.test(result.stdout.trim())) {
      return candidate;
    }
  }
  return undefined;
}
