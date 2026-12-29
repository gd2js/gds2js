import type { IrProgram } from "@gd2js/ir";
import { checkExpression } from "./checks/expressions.ts";
import { checkStatements } from "./checks/statements.ts";
export function analyze(program: IrProgram): IrProgram {
  for (const declaration of program.functions) {
    checkStatements(declaration.body, program);
  }
  for (const variable of program.scriptVars ?? []) {
    if (variable.initializer !== undefined) checkExpression(variable.initializer, program);
  }
  for (const declaration of program.classes) {
    for (const field of declaration.fields) {
      if (field.initializer !== undefined) checkExpression(field.initializer, program);
    }
    for (const method of declaration.methods) {
      checkStatements(method.body, program);
    }
  }
  checkStatements(program.statements, program);
  return program;
}
