import type { IrExpression } from "@gd2js/ir";
export function packedElementAllows(kind: string, type: string | undefined): boolean {
  if (type === undefined) return false;
  if (kind === "string") return type === "string";
  return type === "int" || type === "float";
}

export function packedSourceAllowed(kind: string, source: IrExpression): boolean {
  if (source.kind === "mathList") return source.container.mathKind !== undefined && source.container.mathKind === kind;
  if (source.type === "array") return packedElementAllows(kind, source.container.elementType);
  if (source.type === "packed") return source.container.packedKind === kind;
  return false;
}

