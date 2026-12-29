#!/usr/bin/env node
import { realpathSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { runCli } from "./cli/commands.ts";

export { locateScriptc } from "./cli/hosts.ts";
export { runCli } from "./cli/commands.ts";
function isDirectInvocation(): boolean {
  const invoked = process.argv[1];
  if (invoked === undefined) return false;
  const invokedPath = path.resolve(invoked);
  const modulePath = fileURLToPath(import.meta.url);
  if (invokedPath === modulePath) return true;
  try {
    return realpathSync(invokedPath) === realpathSync(modulePath);
  } catch {
    return false;
  }
}

if (isDirectInvocation()) await runCli();
