import { MATH_TYPE_NAMES } from "../constants/runtime.ts";
import { NO_CONTAINER } from "../types.ts";
import { UnsupportedError } from "@gd2js/common";
import type { ContainerTypeInfo, IrMathKind, IrType } from "../types.ts";
import type { SourceSpan } from "@gd2js/common";
export function mathKindOf(name: string, span: SourceSpan): IrMathKind {
  const kind = MATH_TYPE_NAMES[name];
  if (kind === undefined) {
    throw new UnsupportedError(`unknown math value type '${name}'`, span);
  }
  return kind;
}

export function mathContainer(kind: IrMathKind): ContainerTypeInfo {
  return { elementType: undefined, keyType: undefined, valueType: undefined, mathKind: kind };
}

export interface MathField {
  readonly type: IrType;
  readonly container: ContainerTypeInfo;
}

export function mathFields(kind: IrMathKind): Readonly<Record<string, MathField>> {
  switch (kind) {
    case "vector2":
      return {
        x: { type: "float", container: NO_CONTAINER },
        y: { type: "float", container: NO_CONTAINER },
      };
    case "vector2i":
      return {
        x: { type: "int", container: NO_CONTAINER },
        y: { type: "int", container: NO_CONTAINER },
      };
    case "vector3":
      return {
        x: { type: "float", container: NO_CONTAINER },
        y: { type: "float", container: NO_CONTAINER },
        z: { type: "float", container: NO_CONTAINER },
      };
    case "vector3i":
      return {
        x: { type: "int", container: NO_CONTAINER },
        y: { type: "int", container: NO_CONTAINER },
        z: { type: "int", container: NO_CONTAINER },
      };
    case "vector4":
      return {
        x: { type: "float", container: NO_CONTAINER },
        y: { type: "float", container: NO_CONTAINER },
        z: { type: "float", container: NO_CONTAINER },
        w: { type: "float", container: NO_CONTAINER },
      };
    case "vector4i":
      return {
        x: { type: "int", container: NO_CONTAINER },
        y: { type: "int", container: NO_CONTAINER },
        z: { type: "int", container: NO_CONTAINER },
        w: { type: "int", container: NO_CONTAINER },
      };
    case "plane":
      return {
        normal: { type: "math", container: mathContainer("vector3") },
        d: { type: "float", container: NO_CONTAINER },
        x: { type: "float", container: NO_CONTAINER },
        y: { type: "float", container: NO_CONTAINER },
        z: { type: "float", container: NO_CONTAINER },
      };
    case "quaternion":
      return {
        x: { type: "float", container: NO_CONTAINER },
        y: { type: "float", container: NO_CONTAINER },
        z: { type: "float", container: NO_CONTAINER },
        w: { type: "float", container: NO_CONTAINER },
      };
    case "rect2":
      return {
        position: { type: "math", container: mathContainer("vector2") },
        size: { type: "math", container: mathContainer("vector2") },
        end: { type: "math", container: mathContainer("vector2") },
      };
    case "rect2i":
      return {
        position: { type: "math", container: mathContainer("vector2i") },
        size: { type: "math", container: mathContainer("vector2i") },
        end: { type: "math", container: mathContainer("vector2i") },
      };
    case "color":
      return {
        r: { type: "float", container: NO_CONTAINER },
        g: { type: "float", container: NO_CONTAINER },
        b: { type: "float", container: NO_CONTAINER },
        a: { type: "float", container: NO_CONTAINER },
      };
    case "transform2d":
      return {
        x: { type: "math", container: mathContainer("vector2") },
        y: { type: "math", container: mathContainer("vector2") },
        origin: { type: "math", container: mathContainer("vector2") },
      };
    case "basis":
      return {
        x: { type: "math", container: mathContainer("vector3") },
        y: { type: "math", container: mathContainer("vector3") },
        z: { type: "math", container: mathContainer("vector3") },
      };
    case "transform3d":
      return {
        basis: { type: "math", container: mathContainer("basis") },
        origin: { type: "math", container: mathContainer("vector3") },
      };
    case "aabb":
      return {
        position: { type: "math", container: mathContainer("vector3") },
        size: { type: "math", container: mathContainer("vector3") },
      };
    case "projection":
      return {
        x: { type: "math", container: mathContainer("vector4") },
        y: { type: "math", container: mathContainer("vector4") },
        z: { type: "math", container: mathContainer("vector4") },
        w: { type: "math", container: mathContainer("vector4") },
      };
  }
}

export function isIntegerMathKind(kind: IrMathKind): boolean {
  return kind === "vector2i" || kind === "vector3i" || kind === "vector4i";
}

export function isVectorMathKind(kind: IrMathKind): boolean {
  return kind === "vector2" || kind === "vector2i" || kind === "vector3" || kind === "vector3i" || kind === "vector4" || kind === "vector4i";
}

export function isRectMathKind(kind: IrMathKind): boolean {
  return kind === "rect2" || kind === "rect2i";
}

export function supportsMathOperators(kind: IrMathKind): boolean {
  return isVectorMathKind(kind) || kind === "color" || kind === "plane" || kind === "quaternion";
}
