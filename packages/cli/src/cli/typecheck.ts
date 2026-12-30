import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import ts from "typescript";
import { compileGd } from "../index.ts";
import type { CliOptions } from "./options.ts";
import { collectSources, generatedTypePaths, packageRoot, projectRoot, resourcePathForInput, workRoot } from "./workspace.ts";
export function typeCheckGenerated(file: string): readonly string[] {
  const typeRoots = [
    path.join(packageRoot, "..", "..", "@types"),
    path.join(projectRoot, "node_modules", "@types"),
    path.join(process.cwd(), "node_modules", "@types"),
  ].filter((directory) => existsSync(directory));
  const program = ts.createProgram([file], {
    target: ts.ScriptTarget.ES2022,
    module: ts.ModuleKind.NodeNext,
    moduleResolution: ts.ModuleResolutionKind.NodeNext,
    strict: true,
    noEmit: true,
    skipLibCheck: true,
    allowImportingTsExtensions: true,
    types: ["node"],
    ...(typeRoots.length > 0 ? { typeRoots } : {}),
    baseUrl: projectRoot,
    paths: generatedTypePaths(),
  });
  return ts.getPreEmitDiagnostics(program).map((diagnostic) => {
    const message = ts.flattenDiagnosticMessageText(diagnostic.messageText, "\n");
    const start = diagnostic.start;
    if (diagnostic.file !== undefined && start !== undefined) {
      const position = diagnostic.file.getLineAndCharacterOfPosition(start);
      return `${diagnostic.file.fileName}:${String(position.line + 1)}:${String(position.character + 1)}: ${message}`;
    }
    return `tsc: ${message}`;
  });
}

export function assertNoDynamicTypes(source: string): readonly string[] {
  return /(?::|as|<|\|)\s*(?:any|unknown)\b/.test(source) ? ["generated TypeScript contains a bare any/unknown token"] : [];
}

export function writeGenerated(inputPath: string, options: CliOptions, outDir = workRoot): string {
  const { source, dependencySources } = collectSources(inputPath, options.deps);
  const generated = compileGd(source, dependencySources, resourcePathForInput(inputPath));
  const diagnostics = [...assertNoDynamicTypes(generated), ...typeCheckGeneratedFromSource(generated, outDir)];
  if (diagnostics.length > 0) {
    throw new Error(diagnostics.join("\n"));
  }
  mkdirSync(outDir, { recursive: true });
  const target = path.join(outDir, "case.ts");
  writeFileSync(target, generated, "utf8");
  return target;
}

export function typeCheckGeneratedFromSource(source: string, outDir: string): readonly string[] {
  mkdirSync(outDir, { recursive: true });
  const temporary = path.join(outDir, "case.ts");
  writeFileSync(temporary, source, "utf8");
  return typeCheckGenerated(temporary);
}
