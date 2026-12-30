import { analyze } from "@gd2js/analyze";
import { emitTypeScript } from "@gd2js/emit-ts";
import { lower } from "@gd2js/ir";
import { parseSources } from "@gd2js/parser";

export function compileGd(source: string, dependencySources: readonly string[] = [], sourcePath = "res://main.gd"): string {
  return emitTypeScript(analyze(lower(parseSources([...dependencySources, source]))), sourcePath);
}
