import { UnsupportedError } from "@gd2js/common";
import type { ContainerTypeInfo, IrType } from "@gd2js/ir";
export const COMPARISON_OPS: readonly string[] = ["==", "!=", "<", "<=", ">", ">="];

export const EMPTY_CONTAINER: ContainerTypeInfo = { elementType: undefined, keyType: undefined, valueType: undefined };

export const PACKED_CLASS_NAMES: Readonly<Record<string, string>> = {
  string: "GdPackedStringArray",
  int32: "GdPackedInt32Array",
  float32: "GdPackedFloat32Array",
  byte: "GdPackedByteArray",
  int64: "GdPackedInt64Array",
  float64: "GdPackedFloat64Array",
  vector2: "GdPackedVector2Array",
  vector3: "GdPackedVector3Array",
  vector4: "GdPackedVector4Array",
  color: "GdPackedColorArray",
};

export const PACKED_TYPE_CODES: Readonly<Record<string, number>> = {
  string: 34,
  int32: 30,
  float32: 32,
  byte: 29,
  int64: 31,
  float64: 33,
  vector2: 35,
  vector3: 36,
  color: 37,
  vector4: 38,
};

export const MATH_CLASS_NAMES: Readonly<Record<string, string>> = {
  vector2: "GdVector2",
  vector2i: "GdVector2i",
  vector3: "GdVector3",
  vector3i: "GdVector3i",
  vector4: "GdVector4",
  vector4i: "GdVector4i",
  plane: "GdPlane",
  quaternion: "GdQuaternion",
  rect2: "GdRect2",
  rect2i: "GdRect2i",
  color: "GdColor",
};

export const MATH_TYPE_CODES: Readonly<Record<string, number>> = {
  vector2: 5,
  vector2i: 6,
  vector3: 9,
  vector3i: 10,
  vector4: 12,
  vector4i: 13,
  plane: 14,
  quaternion: 15,
  rect2: 7,
  rect2i: 8,
  color: 20,
};

export const TYPE_CODES: Record<IrType, number> = {
  int: 2,
  float: 3,
  string: 4,
  stringName: 21,
  nodePath: 22,
  bool: 1,
  null: 0,
  void: 0,
  variant: 0,
  array: 28,
  dict: 27,
  file: 0,
  dir: 0,
  class: 0,
  signal: 26,
  enum: 0,
  callable: 0,
  packed: 0,
  math: 0,
};

export function mathClass(kind: string | undefined): string {
  if (kind === undefined) {
    throw new UnsupportedError("math type is missing its kind");
  }
  const name = MATH_CLASS_NAMES[kind];
  if (name === undefined) {
    throw new UnsupportedError(`unsupported math kind '${kind}'`);
  }
  return name;
}

export function packedClass(kind: string | undefined): string {
  if (kind === undefined) {
    throw new UnsupportedError("packed type is missing its kind");
  }
  const name = PACKED_CLASS_NAMES[kind];
  if (name === undefined) {
    throw new UnsupportedError(`unsupported packed kind '${kind}'`);
  }
  return name;
}

export function emitType(type: IrType, container: ContainerTypeInfo): string {
  switch (type) {
    case "int":
    case "float":
      return "number";
    case "string":
    case "stringName":
    case "nodePath":
      return "string";
    case "bool":
      return "boolean";
    case "null":
      return "null";
    case "void":
      return "void";
    case "variant":
      return "Variant";
    case "array":
      return "GdArray";
    case "dict":
      return "GdDict";
    case "file":
      return "GdFileHandle | null";
    case "dir":
      return "GdDirHandle | null";
    case "packed":
      return packedClass(container.packedKind);
    case "math":
      return mathClass(container.mathKind);
    case "class":
      return container.className ?? "object";
    case "signal":
      return "$GdSignal";
    case "enum":
      return "number";
    case "callable": {
      if (container.callableParams === undefined) {
        return "object";
      }
      const params = container.callableParams;
      const names = container.callableParamNames ?? params.map((_, index) => `arg${String(index)}`);
      const required = container.callableRequired ?? params.length;
      const returnType = container.callableReturn ?? "void";
      const paramContainers = container.callableParamContainers;
      const parameterList = params.map(
        (param, index) =>
          `${names[index] ?? `arg${String(index)}`}${index >= required ? "?" : ""}: ${emitType(param, paramContainers?.[index] ?? EMPTY_CONTAINER)}`,
      );
      if (container.callableRest === true) {
        parameterList.push("...args: Variant[]");
      }
      return `((${parameterList.join(", ")}) => ${emitType(returnType, container.callableReturnContainer ?? EMPTY_CONTAINER)})`;
    }
  }
}

export function elementKind(type: IrType | undefined): string {
  if (type === undefined) {
    throw new UnsupportedError("container element kind is missing");
  }
  switch (type) {
    case "int":
      return "int";
    case "float":
      return "float";
    case "string":
    case "stringName":
    case "nodePath":
      return "String";
    case "bool":
      return "bool";
    case "null":
      return "null";
    case "variant":
    case "math":
    case "packed":
    case "class":
    case "array":
    case "dict":
    case "callable":
    case "signal":
      return "Variant";
    default:
      throw new UnsupportedError(`unsupported container element type '${type}'`);
  }
}

export function dictKeyClassName(container: ContainerTypeInfo | undefined): string {
  return container?.className ?? "Object";
}

export function dictObjectPrintHelperName(keyKind: string, className: string | undefined, formatKind: string): string {
  if (keyKind === "class") {
    return `$printObjectKeyDict_class_${className ?? "Object"}_${formatKind}`;
  }
  return `$printObjectKeyDict_${keyKind}_${formatKind}`;
}

export function dictValueFormatKind(type: IrType | undefined): string {
  switch (type) {
    case "int":
      return "int";
    case "float":
      return "float";
    case "bool":
      return "bool";
    case "null":
      return "null";
    case "string":
    case "stringName":
    case "nodePath":
      return "string";
    default:
      return "boxed";
  }
}

export function asType(value: string, type: IrType, container: ContainerTypeInfo): string {
  if (type === "class" || type === "callable" || type === "signal") {
    return `(${value} as never as ${emitType(type, container)})`;
  }
  return `(${value} as ${emitType(type, container)})`;
}

export function emitFloat(value: number): string {
  return Number.isInteger(value) ? `${String(value)}.0` : String(value);
}

export function godotTypeCode(type: IrType, container: ContainerTypeInfo): number | undefined {
  switch (type) {
    case "null":
      return 0;
    case "bool":
      return 1;
    case "int":
      return 2;
    case "float":
      return 3;
    case "string":
      return 4;
    case "stringName":
      return 21;
    case "nodePath":
      return 22;
    case "dict":
      return 27;
    case "array":
      return 28;
    case "math":
      switch (container.mathKind) {
        case "vector2":
          return 5;
        case "vector2i":
          return 6;
        case "rect2":
          return 7;
        case "rect2i":
          return 8;
        case "vector3":
          return 9;
        case "vector3i":
          return 10;
        case "vector4":
          return 12;
        case "vector4i":
          return 13;
        case "plane":
          return 14;
        case "quaternion":
          return 15;
        case "color":
          return 20;
        default:
          return undefined;
      }
    case "packed":
      switch (container.packedKind) {
        case "byte":
          return 29;
        case "int32":
          return 30;
        case "int64":
          return 31;
        case "float32":
          return 32;
        case "float64":
          return 33;
        case "string":
          return 34;
        case "vector2":
          return 35;
        case "vector3":
          return 36;
        case "vector4":
          return 37;
        case "color":
          return 38;
        default:
          return undefined;
      }
    default:
      return undefined;
  }
}

