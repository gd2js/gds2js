import { analyze } from "@gds2js/analyze";
import { emitTypeScript } from "@gds2js/emit-ts";
import { lower } from "@gds2js/ir";
import { parse } from "@gds2js/parser";
import { tokenize } from "@gds2js/lexer";

export function compileGd(source: string): string {
  return emitTypeScript(analyze(lower(parse(tokenize(source)))));
}
