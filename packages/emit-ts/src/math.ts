import { emitExpression } from "./expressions.ts";
import { UnsupportedError } from "@gd2js/common";
import type { IrExpression } from "@gd2js/ir";
export function emitMathBinary(expression: Extract<IrExpression, { kind: "binary" }>): string {
  const left = emitExpression(expression.left);
  const right = emitExpression(expression.right);
  const leftMath = expression.left.type === "math";
  const rightMath = expression.right.type === "math";
  const kind = leftMath ? expression.left.container.mathKind : expression.right.container.mathKind;
  switch (expression.op) {
    case "==":
      return `${left}.equals(${right})`;
    case "!=":
      return `(!${left}.equals(${right}))`;
    case "<":
      return `${left}.lessThan(${right})`;
    case "<=":
      return `${left}.lessOrEqual(${right})`;
    case ">":
      return `${left}.greaterThan(${right})`;
    case ">=":
      return `${left}.greaterOrEqual(${right})`;
    case "+":
      return `${left}.add(${right})`;
    case "-":
      return `${left}.sub(${right})`;
    case "*": {
      if (leftMath && rightMath) {
        const leftKind = expression.left.container.mathKind;
        const rightKind = expression.right.container.mathKind;
        if (leftKind === "transform2d" && rightKind === "transform2d") {
          return `${left}.mulTransform(${right})`;
        }
        if (leftKind === "transform2d" && rightKind === "vector2") {
          return `${left}.xform(${right})`;
        }
        if (leftKind === "transform2d" && rightKind === "rect2") {
          return `${left}.mulRect(${right})`;
        }
        if (leftKind === "basis" && rightKind === "basis") {
          return `${left}.mulBasis(${right})`;
        }
        if (leftKind === "basis" && rightKind === "vector3") {
          return `${left}.mulVector(${right})`;
        }
        if (leftKind === "transform3d" && rightKind === "transform3d") {
          return `${left}.mulTransform(${right})`;
        }
        if (leftKind === "transform3d" && rightKind === "vector3") {
          return `${left}.xform(${right})`;
        }
        if (leftKind === "transform3d" && rightKind === "aabb") {
          return `${left}.mulAabb(${right})`;
        }
        if (leftKind === "projection" && rightKind === "projection") {
          return `${left}.mulProjection(${right})`;
        }
        if (leftKind === "projection" && rightKind === "vector4") {
          return `${left}.xform(${right})`;
        }
        if (leftKind === "quaternion" && rightKind === "vector3") {
          return `${left}.mulVector(${right})`;
        }
        if (leftKind === "vector3" && rightKind === "quaternion") {
          return `${right}.mulVectorInverse(${left})`;
        }
        return `${left}.mul(${right})`;
      }
      const mathSide = leftMath ? left : right;
      const scalarSide = leftMath ? right : left;
      const scalarType = leftMath ? expression.right.type : expression.left.type;
      if (
        mathSide === left &&
        expression.left.type === "math" &&
        (expression.left.container.mathKind === "transform2d" || expression.left.container.mathKind === "basis")
      ) {
        return `${mathSide}.scale(${scalarSide})`;
      }
      if (kind === "vector2i" || kind === "vector3i" || kind === "vector4i") {
        return scalarType === "int" ? `${mathSide}.scaleInt(${scalarSide})` : `${mathSide}.scaleFloat(${scalarSide})`;
      }
      return `${mathSide}.scale(${scalarSide})`;
    }
    case "/": {
      if (leftMath && rightMath) {
        return `${left}.divVec(${right})`;
      }
      if (!leftMath) {
        throw new UnsupportedError("scalar division by a math value is unsupported", expression.span);
      }
      if (kind === "vector2i" || kind === "vector3i" || kind === "vector4i") {
        return expression.right.type === "int" ? `${left}.divInt(${right})` : `${left}.divFloat(${right})`;
      }
      return `${left}.divScalar(${right})`;
    }
    default:
      throw new UnsupportedError(`cannot emit math operator '${expression.op}'`, expression.span);
  }
}

export function rectSetterName(member: string): string | undefined {
  switch (member) {
    case "position":
      return "setPosition";
    case "size":
      return "setSize";
    case "end":
      return "setEnd";
    case "position.x":
      return "setPositionX";
    case "position.y":
      return "setPositionY";
    case "size.x":
      return "setSizeX";
    case "size.y":
      return "setSizeY";
    case "end.x":
      return "setEndX";
    case "end.y":
      return "setEndY";
    default:
      return undefined;
  }
}

