import * as containers from "@gds2js/containers";
import { createWebHost } from "@gds2js/host-web";
import type { Host, HostSinks } from "@gds2js/runtime";
import * as runtime from "@gds2js/runtime";

import type { LogEntry } from "./compiler";

type MainFactory = (host: Host, imports: Record<string, unknown>) => (host: Host) => void;
type ImportModules = Record<string, Record<string, unknown>>;

const IMPORT_PATTERN = /^import\s*\{([^}]*)\}\s*from\s*"([^"]+)";\s*$/gm;

function pushLog(logs: LogEntry[], level: LogEntry["level"], scope: string, message: string): void {
  logs.push({ level, scope, message, at: Date.now() });
}

function rewriteImports(source: string, modules: ImportModules): string {
  return source.replace(IMPORT_PATTERN, (_whole: string, clause: string, moduleName: string): string => {
    const target = modules[moduleName];
    if (target === undefined) throw new Error(`unknown generated import: ${moduleName}`);
    const names: string[] = [];
    for (const raw of clause.split(",")) {
      const specifier = raw.trim();
      if (specifier === "" || specifier.startsWith("type ")) continue;
      const match = /^([A-Za-z_$][\w$]*)(?:\s+as\s+([A-Za-z_$][\w$]*))?$/.exec(specifier);
      if (match === null) throw new Error(`unsupported import specifier: ${specifier}`);
      const imported = match[1];
      const local = match[2] ?? imported;
      if (imported === undefined || local === undefined) throw new Error(`invalid import specifier: ${specifier}`);
      names.push(imported === local ? imported : `${imported}: ${local}`);
    }
    if (names.length === 0) return "";
    return `const { ${names.join(", ")} } = imports[${JSON.stringify(moduleName)}];`;
  });
}

export async function runGenerated(generated: string): Promise<LogEntry[]> {
  const logs: LogEntry[] = [];
  const modules: ImportModules = {
    "@gds2js/runtime": runtime as unknown as Record<string, unknown>,
    "@gds2js/containers": containers as unknown as Record<string, unknown>,
  };

  try {
    const ts = await import("typescript");
    const withLocals = rewriteImports(generated, modules).replace(/^export\s+/gm, "");
    const transpiled = ts.transpileModule(withLocals, {
      fileName: "case.ts",
      reportDiagnostics: true,
      compilerOptions: {
        target: ts.ScriptTarget.ES2022,
        module: ts.ModuleKind.ESNext,
        verbatimModuleSyntax: false,
      },
    });
    if (transpiled.diagnostics !== undefined && transpiled.diagnostics.length > 0) {
      const first = transpiled.diagnostics[0];
      const message = first?.messageText ?? "unknown transpile diagnostic";
      throw new Error(typeof message === "string" ? message : message.messageText);
    }

    const sinks: HostSinks = {
      print: (line: string): void => pushLog(logs, "info", "print", line),
      eprint: (line: string): void => pushLog(logs, "error", "stderr", line),
      write: (text: string): void => pushLog(logs, "info", "stdout", text),
    };
    const host = createWebHost({}, sinks);
    const factory = new Function("host", "imports", `${transpiled.outputText}\nreturn main;`) as MainFactory;
    factory(host, modules)(host);
    pushLog(logs, "success", "run", "execution completed");
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    pushLog(logs, "error", "run", message);
  }
  return logs;
}
