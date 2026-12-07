import { analyze } from "@gds2js/analyze";
import { emitTypeScript } from "@gds2js/emit-ts";
import { lower } from "@gds2js/ir";
import { tokenize } from "@gds2js/lexer";
import { parseSources, type CstSourceFile } from "@gds2js/parser";

export type LogLevel = "info" | "success" | "error";

export interface LogEntry {
  readonly level: LogLevel;
  readonly scope: string;
  readonly message: string;
  readonly at: number;
}

export interface CompileResult {
  readonly ast: readonly CstSourceFile[];
  readonly generated: string;
  readonly logs: readonly LogEntry[];
}

export class CompileFailure extends Error {
  readonly logs: readonly LogEntry[];

  constructor(message: string, logs: readonly LogEntry[]) {
    super(message);
    this.name = "CompileFailure";
    this.logs = logs;
  }
}

function log(logs: LogEntry[], level: LogLevel, scope: string, message: string): void {
  logs.push({ level, scope, message, at: Date.now() });
}

function spanOf(error: unknown): string {
  if (error !== null && typeof error === "object" && "span" in error) {
    const span = (error as { readonly span?: { readonly start: { readonly line: number; readonly column: number } } }).span;
    if (span?.start !== undefined) {
      return ` at ${String(span.start.line)}:${String(span.start.column)}`;
    }
  }
  return "";
}

export function compileGd(source: string): CompileResult {
  const logs: LogEntry[] = [];
  const started = performance.now();

  try {
    const tokens = tokenize(source);
    log(logs, "info", "lexer", `${String(tokens.length)} tokens`);

    const ast = parseSources([source]);
    log(logs, "success", "parser", `${String(ast.length)} source file(s)`);

    const ir = lower(ast);
    log(logs, "success", "ir", `${String(ir.statements.length)} top-level statement(s)`);

    const checked = analyze(ir);
    log(logs, "success", "analyze", "type checks passed");

    const generated = emitTypeScript(checked);
    log(logs, "success", "emit", `${String(generated.length)} TypeScript characters`);

    log(logs, "success", "compile", `completed in ${String(Math.round(performance.now() - started))} ms`);
    return { ast, generated, logs };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    log(logs, "error", "compile", `${message}${spanOf(error)}`);
    throw new CompileFailure(message, logs);
  }
}
