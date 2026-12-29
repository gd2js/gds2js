export interface CliOptions {
  readonly deps: readonly string[];
  readonly out: string | undefined;
  readonly host: "node" | "web" | "scriptc";
  readonly hostJson: string | undefined;
  readonly format: "web" | "native" | "all";
}

export type CliCommand = "check" | "build" | "run" | "export";

export function usage(): string {
  return [
    "usage: gds2js <check|build|run|export> <input.gd> [options]",
    "  --deps <file.gd>            add a static dependency file (repeatable)",
    "  --out <path>                output file or directory",
    "  --host <node|web|scriptc>   host adapter for run (default: node)",
    "  --host-json <file.json>     host config for run",
    "  --format <web|native|all>   export format (default: all)",
  ].join("\n");
}

export function parseOptions(args: readonly string[]): CliOptions {
  const deps: string[] = [];
  let out: string | undefined;
  let host: "node" | "web" | "scriptc" = "node";
  let hostJson: string | undefined;
  let format: "web" | "native" | "all" = "all";
  for (let index = 0; index < args.length; index += 1) {
    const flag = args[index];
    const value = args[index + 1];
    if (value === undefined) {
      throw new Error(`missing value for ${flag ?? "option"}`);
    }
    switch (flag) {
      case "--deps":
        deps.push(value);
        index += 1;
        break;
      case "--out":
        out = value;
        index += 1;
        break;
      case "--host":
        if (value !== "node" && value !== "web" && value !== "scriptc") {
          throw new Error(`unknown host adapter: ${value}`);
        }
        host = value;
        index += 1;
        break;
      case "--host-json":
        hostJson = value;
        index += 1;
        break;
      case "--format":
        if (value !== "web" && value !== "native" && value !== "all") {
          throw new Error(`unknown export format: ${value}`);
        }
        format = value;
        index += 1;
        break;
      default:
        throw new Error(`unknown option: ${flag}`);
    }
  }
  return { deps, out, host, hostJson, format };
}
