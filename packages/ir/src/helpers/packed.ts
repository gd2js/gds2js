import { PACKED_TYPE_NAMES } from "../constants/runtime.ts";
import { NO_CONTAINER } from "../types.ts";
import { mathContainer } from "./math.ts";
import { UnsupportedError } from "@gd2js/common";
import type { ResolvedType } from "../lower/state.ts";
import type { ContainerTypeInfo, IrExpression, IrMathKind, IrPackedKind, IrType } from "../types.ts";
import type { SourceSpan } from "@gd2js/common";
export function packedKindOf(name: string, span: SourceSpan): IrPackedKind {
  const kind = PACKED_TYPE_NAMES[name];
  if (kind === undefined) {
    throw new UnsupportedError(`unknown packed array type '${name}'`, span);
  }
  return kind;
}

export function packedContainer(kind: IrPackedKind): ContainerTypeInfo {
  return { elementType: undefined, keyType: undefined, valueType: undefined, packedKind: kind };
}

export function packedMathKind(kind: IrPackedKind): IrMathKind | undefined {
  return kind === "vector2" || kind === "vector3" || kind === "vector4" || kind === "color" ? kind : undefined;
}

export function packedElementType(kind: IrPackedKind): IrType {
  switch (kind) {
    case "string":
      return "string";
    case "float32":
    case "float64":
      return "float";
    case "int32":
    case "byte":
    case "int64":
      return "int";
    case "vector2":
    case "vector3":
    case "vector4":
    case "color":
      return "math";
  }
}

export function packedElementResolved(kind: IrPackedKind): ResolvedType {
  const mathKind = packedMathKind(kind);
  if (mathKind !== undefined) {
    return { type: "math", container: mathContainer(mathKind) };
  }
  return { type: packedElementType(kind), container: NO_CONTAINER };
}

export function packedAcceptsArgument(kind: IrPackedKind, argument: IrExpression | undefined): boolean {
  if (argument === undefined) {
    return false;
  }
  const mathKind = packedMathKind(kind);
  if (mathKind !== undefined) {
    return argument.type === "math" && argument.container.mathKind === mathKind;
  }
  return packedAcceptsElement(kind, argument.type);
}

export function packedAcceptsElement(kind: IrPackedKind, type: IrType | undefined): boolean {
  if (type === undefined) return false;
  // Godot converts float elements by truncation for the integer packed arrays,
  // and ints to float for PackedFloat32Array. String arrays stay string-only.
  if (kind === "string") return type === "string";
  return type === "int" || type === "float";
}
