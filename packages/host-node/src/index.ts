import { HOST_NEWLINE, type Host } from "@gds2js/runtime";

export function createNodeHost(): Host {
  return {
    print(line: string): void {
      process.stdout.write(line + HOST_NEWLINE);
    },
    eprint(line: string): void {
      process.stderr.write(line + HOST_NEWLINE);
    },
  };
}
