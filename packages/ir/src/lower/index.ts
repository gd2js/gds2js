import type { CstSourceFile } from "@gd2js/parser";
import type { IrProgram } from "../types.ts";
import { LowerContext } from "./context.ts";

export function lower(sources: readonly CstSourceFile[]): IrProgram {
  return new LowerContext().lowerProgram(sources);
}

export function functionSignature(program: IrProgram, name: string) {
  const found = program.functions.find((declaration) => declaration.name === name);
  return found === undefined
    ? undefined
    : {
        name: found.name,
        params: found.params,
        returnType: found.returnType,
        returnContainer: found.returnContainer,
        span: found.span,
      };
}
