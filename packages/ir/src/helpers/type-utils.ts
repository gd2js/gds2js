import type { ContainerTypeInfo, IrExpression, IrType } from "../types.ts";
import type { CstStatement } from "@gd2js/parser";
export function isNumeric(type: IrType): boolean {
  return type === "int" || type === "float";
}

export function isPrimitive(type: IrType): boolean {
  return (
    type === "int" ||
    type === "float" ||
    type === "string" ||
    type === "stringName" ||
    type === "nodePath" ||
    type === "bool" ||
    type === "null" ||
    type === "variant"
  );
}

export function sameContainerDetails(left: ContainerTypeInfo | undefined, right: ContainerTypeInfo | undefined): boolean {
  if (left === undefined || right === undefined) {
    return left === right;
  }
  return (
    left.className === right.className &&
    left.packedKind === right.packedKind &&
    left.mathKind === right.mathKind &&
    left.enumName === right.enumName
  );
}

export function sameType(left: IrExpression, rightType: IrType, rightContainer: ContainerTypeInfo): boolean {
  if (left.type !== rightType) {
    return false;
  }
  if (rightType === "array") {
    return (
      left.container.elementType === rightContainer.elementType &&
      sameContainerDetails(left.container.elementContainer, rightContainer.elementContainer)
    );
  }
  if (rightType === "dict") {
    return (
      left.container.keyType === rightContainer.keyType &&
      left.container.valueType === rightContainer.valueType &&
      sameContainerDetails(left.container.keyContainer, rightContainer.keyContainer) &&
      sameContainerDetails(left.container.valueContainer, rightContainer.valueContainer)
    );
  }
  if (rightType === "packed") {
    return left.container.packedKind === rightContainer.packedKind;
  }
  if (rightType === "math") {
    return left.container.mathKind === rightContainer.mathKind;
  }
  return true;
}

export function hasValueReturn(body: readonly CstStatement[]): boolean {
  for (const statement of body) {
    switch (statement.kind) {
      case "return":
        if (statement.value !== undefined) {
          return true;
        }
        break;
      case "if":
        if (hasValueReturn(statement.branches.flatMap((branch) => branch.body)) || (statement.elseBody !== undefined && hasValueReturn(statement.elseBody))) {
          return true;
        }
        break;
      case "while":
      case "for":
        if (hasValueReturn(statement.body)) {
          return true;
        }
        break;
      case "match":
        if (statement.branches.some((branch) => hasValueReturn(branch.body))) {
          return true;
        }
        break;
    }
  }
  return false;
}
