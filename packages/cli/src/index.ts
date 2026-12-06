import { analyze } from "@gds2js/analyze";
import { emitTypeScript } from "@gds2js/emit-ts";
import { lower } from "@gds2js/ir";
import { parseSources } from "@gds2js/parser";

export function compileGd(source: string, dependencySources: readonly string[] = []): string {
  return emitTypeScript(analyze(lower(parseSources([...dependencySources, source]))));
}
