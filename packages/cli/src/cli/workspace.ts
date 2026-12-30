import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
export const packageRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function findWorkspaceRoot(start: string): string | undefined {
  let current = start;
  for (let index = 0; index < 6; index += 1) {
    if (existsSync(path.join(current, "pnpm-workspace.yaml"))) return current;
    const parent = path.dirname(current);
    if (parent === current) break;
    current = parent;
  }
  return undefined;
}

export const projectRoot = findWorkspaceRoot(packageRoot) ?? process.cwd();
export const workRoot = path.join(projectRoot, "tmp", "cli");


export function resourcePathForInput(inputPath: string): string {
  const resolved = path.resolve(inputPath);
  const relative = path.relative(process.cwd(), resolved).replace(/\\/g, "/");
  if (relative !== "" && !relative.startsWith("..") && !path.isAbsolute(relative)) return `res://${relative}`;
  return `res://${resolved.replace(/\\/g, "/")}`;
}

export function collectSources(inputPath: string, deps: readonly string[]): { source: string; dependencySources: readonly string[] } {
  return {
    source: readFileSync(inputPath, "utf8"),
    dependencySources: deps.map((file) => readFileSync(file, "utf8")),
  };
}

export function dependencySearchPaths(): string[] {
  const candidates = [
    path.join(projectRoot, "node_modules"),
    path.join(process.cwd(), "node_modules"),
    path.join(packageRoot, "..", ".."),
  ];
  return [...new Set(candidates)].filter((directory) => existsSync(directory));
}

export function generatedTypePaths(): Record<string, string[]> {
  const runtimeSource = path.resolve(projectRoot, "../gds2js-stdlib/packages/runtime/src/index.ts");
  const containersSource = path.resolve(projectRoot, "../gds2js-stdlib/packages/containers/src/index.ts");
  if (existsSync(runtimeSource) && existsSync(containersSource)) {
    return {
      "@gd2js/runtime": [runtimeSource],
      "@gd2js/containers": [containersSource],
    };
  }
  const paths: Record<string, string[]> = {};
  for (const name of ["@gd2js/runtime", "@gd2js/containers"]) {
    const candidates = [
      path.join(projectRoot, "node_modules", name, "dist", "index.d.ts"),
      path.join(process.cwd(), "node_modules", name, "dist", "index.d.ts"),
      path.join(packageRoot, "node_modules", name, "dist", "index.d.ts"),
      path.join(packageRoot, "..", "..", name, "dist", "index.d.ts"),
    ];
    const found = candidates.find((candidate) => existsSync(candidate));
    if (found !== undefined) paths[name] = [found];
  }
  return paths;
}
