import type { IrProgram, IrStatement } from "@gd2js/ir";
import { checkExpression } from "./expressions.ts";
export function checkStatements(statements: readonly IrStatement[], program: IrProgram): void {
  for (const statement of statements) {
    switch (statement.kind) {
      case "expressionStatement":
        checkExpression(statement.expression, program);
        break;
      case "assignment":
        if (statement.target.kind === "index") {
          checkExpression(statement.target.object, program);
          checkExpression(statement.target.index, program);
        } else if (statement.target.kind === "member") {
          checkExpression(statement.target.object, program);
        }
        checkExpression(statement.value, program);
        break;
      case "varDecl":
      case "constDecl":
        if (statement.initializer !== undefined) {
          checkExpression(statement.initializer, program);
        }
        break;
      case "if":
        for (const branch of statement.branches) {
          checkExpression(branch.condition, program);
          checkStatements(branch.body, program);
        }
        if (statement.elseBody !== undefined) {
          checkStatements(statement.elseBody, program);
        }
        break;
      case "while":
        checkExpression(statement.condition, program);
        checkStatements(statement.body, program);
        break;
      case "for":
        checkExpression(statement.iterable, program);
        checkStatements(statement.body, program);
        break;
      case "return":
        if (statement.value !== undefined) {
          checkExpression(statement.value, program);
        }
        break;
      case "break":
      case "continue":
      case "pass":
        break;
    }
  }
}
