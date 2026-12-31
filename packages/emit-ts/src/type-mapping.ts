import { UnsupportedError } from "@gd2js/common";
import type { ContainerTypeInfo, IrType } from "@gd2js/ir";
export const COMPARISON_OPS: readonly string[] = ["==", "!=", "<", "<=", ">", ">="];

let currentFunctionName = "_initialize";
let int64LiteralMode = false;
export function setInt64LiteralMode(enabled: boolean): void {
  int64LiteralMode = enabled;
}
export function int64LiteralEnabled(): boolean {
  return int64LiteralMode;
}
let currentFunctionOwner = "";
let callStackTracking = false;
export function setCurrentFunctionContext(name: string, owner = ""): void {
  currentFunctionName = name;
  currentFunctionOwner = owner;
}
export function currentFunctionSite(): { name: string; owner: string } {
  return { name: currentFunctionName, owner: currentFunctionOwner };
}
export function setCallStackTracking(enabled: boolean): void {
  callStackTracking = enabled;
}
export function callStackTrackingEnabled(): boolean {
  return callStackTracking;
}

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
  transform2d: "$GdTransform2D",
  transform3d: "$GdTransform3D",
  basis: "$GdBasis",
  aabb: "$GdAABB",
  projection: "$GdProjection",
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
  transform2d: 11,
  transform3d: 18,
  basis: 17,
  aabb: 16,
  projection: 19,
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
  file: 24,
  dir: 24,
  class: 24,
  signal: 26,
  enum: 2,
  callable: 25,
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
    case "class":
      return "class";
    case "callable":
      return "callable";
    case "signal":
      return "signal";
    case "enum":
      return "int";
    default:
      return "boxed";
  }
}

export interface DictConversionDeps {
  runtime(name: string): void;
  containerValue(name: string): void;
  containerType(name: string): void;
  encodeDictMathKey?(kind: string): void;
  godotObjectFormat?(): void;
  variantAsInt?(): void;
  variantAsFloat?(): void;
  variantAsString?(): void;
  variantAsBool?(): void;
}

function dictTypeSpec(type: IrType | undefined, container: ContainerTypeInfo | undefined): string {
  if (type === undefined || type === "variant") return "";
  switch (type) {
    case "int":
      return "int";
    case "float":
      return "float";
    case "string":
      return "String";
    case "stringName":
      return "StringName";
    case "nodePath":
      return "NodePath";
    case "bool":
      return "bool";
    case "null":
      return "null";
    case "enum":
      return "int";
    case "math":
      return `math:${container?.mathKind ?? ""}`;
    case "packed":
      return `packed:${container?.packedKind ?? ""}`;
    case "class":
      return `class:${container?.className ?? ""}`;
    case "array":
      return `Array<${dictTypeSpec(container?.elementType, container?.elementContainer)}>`;
    case "dict":
      return `Dictionary<${dictTypeSpec(container?.keyType, container?.keyContainer)},${dictTypeSpec(container?.valueType, container?.valueContainer)}>`;
    case "callable":
      return "Callable";
    case "signal":
      return "Signal";
    case "file":
      return "FileAccess";
    case "dir":
      return "DirAccess";
    case "void":
      return "";
  }
}

export function dictTypingSpecs(container: ContainerTypeInfo): { key: string; value: string } {
  if (container.dictInferred === true) return { key: "", value: "" };
  return {
    key: dictTypeSpec(container.keyType, container.keyContainer),
    value: dictTypeSpec(container.valueType, container.valueContainer),
  };
}

export function storageElementKind(type: IrType | undefined): string {
  const kind = elementKind(type);
  if (int64LiteralMode && kind === "int") return "Variant";
  return kind;
}

export function tagArrayExpression(code: string, container: ContainerTypeInfo): string {
  if (container.arrayInferred === true) return code;
  const spec = dictTypeSpec(container.elementType, container.elementContainer);
  if (spec === "") return code;
  return `(() => { const $array = ${code}; ($array as never as { $elementTyping?: string }).$elementTyping = ${JSON.stringify(spec)}; return $array; })()`;
}

export function tagDictExpression(code: string, container: ContainerTypeInfo): string {
  const { key, value } = dictTypingSpecs(container);
  if (key === "" && value === "") return code;
  const assignments: string[] = [];
  if (key !== "") assignments.push(`$meta.$keyTyping = ${JSON.stringify(key)};`);
  if (value !== "") assignments.push(`$meta.$valueTyping = ${JSON.stringify(value)};`);
  return `(() => { const $dict = ${code}; const $meta = ($dict) as never as { $keyTyping?: string; $valueTyping?: string }; ${assignments.join(" ")} return $dict; })()`;
}

export function markDictReadOnlyExpression(code: string): string {
  return `(() => { const $dict = ${code}; (($dict) as never as { $readOnly?: boolean }).$readOnly = true; return $dict; })()`;
}

export function sameDictStorageType(
  sourceType: IrType,
  sourceContainer: ContainerTypeInfo | undefined,
  targetType: IrType,
  targetContainer: ContainerTypeInfo | undefined,
): boolean {
  if (sourceType !== targetType) return false;
  if (targetType === "math") return sourceContainer?.mathKind === targetContainer?.mathKind;
  if (targetType === "packed") return sourceContainer?.packedKind === targetContainer?.packedKind;
  if (targetType === "class") return sourceContainer?.className === targetContainer?.className;
  return true;
}

function useVariantAs(
  kind: "Int" | "Float" | "String" | "Bool",
  deps: DictConversionDeps | undefined,
): void {
  if (deps === undefined) return;
  deps.containerType("Variant");
  switch (kind) {
    case "Int":
      deps.variantAsInt?.();
      break;
    case "Float":
      deps.variantAsFloat?.();
      break;
    case "String":
      deps.variantAsString?.();
      break;
    case "Bool":
      deps.variantAsBool?.();
      break;
  }
}

function numericConversion(
  sourceType: IrType,
  targetType: IrType,
  raw: string,
  deps: DictConversionDeps | undefined,
): string | undefined {
  if (targetType === "float") {
    if (sourceType === "int" || sourceType === "float") return raw;
    if (sourceType === "bool") {
      deps?.runtime("gdFloatFromBool");
      return `gdFloatFromBool((${raw}) as never as boolean)`;
    }
    return undefined;
  }
  if (targetType === "int") {
    if (sourceType === "int" || sourceType === "enum") return raw;
    if (sourceType === "float") {
      if (!int64LiteralEnabled()) deps?.runtime("gdIntFromFloat");
      return int64LiteralEnabled() ? `$gdIntFromFloat((${raw}) as never as number)` : `gdIntFromFloat((${raw}) as never as number)`;
    }
    if (sourceType === "bool") {
      deps?.runtime("gdIntFromBool");
      return `gdIntFromBool((${raw}) as never as boolean)`;
    }
    return undefined;
  }
  return undefined;
}

function boxVariantPrimitive(
  sourceType: IrType,
  raw: string,
  deps: DictConversionDeps | undefined,
): string | undefined {
  switch (sourceType) {
    case "int":
    case "enum":
      deps?.containerValue("variantInt");
      return `variantInt((${raw}) as never as number)`;
    case "float":
      deps?.containerValue("variantFloat");
      return `variantFloat((${raw}) as never as number)`;
    case "string":
    case "stringName":
    case "nodePath":
      deps?.containerValue("variantString");
      return `variantString((${raw}) as never as string)`;
    case "bool":
      deps?.containerValue("variantBool");
      return `variantBool((${raw}) as never as boolean)`;
    case "null":
      deps?.containerValue("variantNull");
      return "variantNull()";
    default:
      return undefined;
  }
}

function unboxVariantPrimitive(
  targetType: IrType,
  raw: string,
  deps: DictConversionDeps | undefined,
): string | undefined {
  switch (targetType) {
    case "int":
    case "enum":
      useVariantAs("Int", deps);
      return `$variantAsInt((${raw}) as never as Variant)`;
    case "float":
      useVariantAs("Float", deps);
      return `$variantAsFloat((${raw}) as never as Variant)`;
    case "string":
    case "stringName":
    case "nodePath":
      useVariantAs("String", deps);
      return `$variantAsString((${raw}) as never as Variant)`;
    case "bool":
      useVariantAs("Bool", deps);
      return `$variantAsBool((${raw}) as never as Variant)`;
    default:
      return undefined;
  }
}

export function convertDictKeyArgument(
  raw: string,
  sourceType: IrType,
  sourceContainer: ContainerTypeInfo | undefined,
  targetType: IrType,
  targetContainer: ContainerTypeInfo | undefined,
  deps?: DictConversionDeps,
): string | undefined {
  if (targetType === "variant") {
    const boxedKey = convertDictValueArgument(raw, sourceType, sourceContainer, "variant", undefined, deps);
    if (boxedKey === undefined) return undefined;
    return `$untypedDictKey((${boxedKey}) as never)`;
  }
  if (targetType === "float" && (sourceType === "int" || sourceType === "enum")) {
    return raw;
  }
  if ((targetType === "int" || targetType === "enum") && sourceType === "float") {
    if (!int64LiteralEnabled()) deps?.runtime("gdIntFromFloat");
    return int64LiteralEnabled() ? `$gdIntFromFloat((${raw}) as never as number)` : `gdIntFromFloat((${raw}) as never as number)`;
  }
  if (targetType === "bool" && (sourceType === "int" || sourceType === "float")) {
    return `Boolean((${raw}) as never)`;
  }
  if (targetType === "packed") {
    if (sourceType === "packed" && sourceContainer?.packedKind === targetContainer?.packedKind) {
      return `$packedDictKey((${raw}) as never, ${JSON.stringify(targetContainer?.packedKind ?? "")})`;
    }
    return undefined;
  }
  if (targetType === "math") {
    if (sourceType !== "math" || sourceContainer?.mathKind !== targetContainer?.mathKind) return undefined;
    const kind = targetContainer?.mathKind ?? "";
    deps?.encodeDictMathKey?.(kind);
    return `$encodeDictKey_${kind}((${raw}) as never as ${mathClass(targetContainer?.mathKind)})`;
  }
  if (targetType === "class" || targetType === "callable" || targetType === "signal") {
    if (!sameDictStorageType(sourceType, sourceContainer, targetType, targetContainer) && sourceType !== "variant") {
      return undefined;
    }
    return `((${raw}) as never)`;
  }
  if (targetType === "string" || targetType === "stringName" || targetType === "nodePath") {
    if (sourceType === "string" || sourceType === "stringName" || sourceType === "nodePath") return raw;
    if (sourceType === "variant") {
      useVariantAs("String", deps);
      return `$variantAsString((${raw}) as never as Variant)`;
    }
    return undefined;
  }
  if (targetType === "bool") {
    if (sourceType === "bool") return raw;
    if (sourceType === "variant") {
      useVariantAs("Bool", deps);
      return `$variantAsBool((${raw}) as never as Variant)`;
    }
    return undefined;
  }
  if (sourceType === "variant") {
    if (targetType === "int" || targetType === "enum") {
      useVariantAs("Int", deps);
      return `$variantAsInt((${raw}) as never as Variant)`;
    }
    if (targetType === "float") {
      useVariantAs("Float", deps);
      return `$variantAsFloat((${raw}) as never as Variant)`;
    }
    return undefined;
  }
  return numericConversion(sourceType, targetType, raw, deps);
}

export function convertDictValueArgument(
  raw: string,
  sourceType: IrType,
  sourceContainer: ContainerTypeInfo | undefined,
  targetType: IrType,
  targetContainer: ContainerTypeInfo | undefined,
  deps?: DictConversionDeps,
): string | undefined {
  if (targetType === "variant") {
    if (sourceType === "variant") return raw;
    const boxed = boxVariantPrimitive(sourceType, raw, deps);
    if (boxed !== undefined) return boxed;
    if (sourceType === "math") {
      return `({ kind: ${JSON.stringify(sourceContainer?.mathKind ?? "")} as const, value: ${raw} })`;
    }
    if (sourceType === "packed") {
      return `({ kind: "packed" as const, packedKind: ${JSON.stringify(sourceContainer?.packedKind ?? "")}, value: ${raw} })`;
    }
    if (sourceType === "array") {
      return `({ kind: "array" as const, value: ${raw} })`;
    }
    if (sourceType === "dict") {
      return `({ kind: "dict" as const, value: ${raw} })`;
    }
    if (sourceType === "callable") {
      return `({ kind: "json", printValue: "<anonymous lambda>(lambda)", jsonValue: "null", rawValue: null, $variantType: "callable", $typeCode: 25, $callable: ${raw} } as never)`;
    }
    if (sourceType === "signal") {
      return `({ kind: "json", printValue: "[signal]", jsonValue: "null", rawValue: null, $variantType: "signal", $typeCode: 26, $signal: ${raw} } as never)`;
    }
    if (sourceType === "class") {
      deps?.godotObjectFormat?.();
      return `({ kind: "json", printValue: $formatGodotObject((${raw}) as never as object), jsonValue: "null", rawValue: null, $variantType: "object", $typeCode: 24, $object: ${raw} } as never)`;
    }
    return undefined;
  }
  if (targetType === "math") {
    if (sourceType === "math" && sameDictStorageType(sourceType, sourceContainer, targetType, targetContainer)) {
      return `({ kind: ${JSON.stringify(targetContainer?.mathKind ?? "")} as const, value: ${raw} })`;
    }
    if (sourceType === "variant") return `((${raw}) as never)`;
    return undefined;
  }
  if (targetType === "packed" || targetType === "array" || targetType === "dict") {
    if (sourceType === targetType && sameDictStorageType(sourceType, sourceContainer, targetType, targetContainer)) {
      if (targetType === "packed") {
        return `({ kind: "packed" as const, packedKind: ${JSON.stringify(targetContainer?.packedKind ?? "")}, value: ${raw} })`;
      }
      return `({ kind: ${JSON.stringify(targetType)} as const, value: ${raw} })`;
    }
    if (sourceType === "variant") return `((${raw}) as never)`;
    return undefined;
  }
  if (targetType === "class" || targetType === "callable" || targetType === "signal") {
    if (sourceType === "variant") return `((${raw}) as never)`;
    if (!sameDictStorageType(sourceType, sourceContainer, targetType, targetContainer)) return undefined;
    return raw;
  }
  if (sourceType === "variant") {
    const unboxed = unboxVariantPrimitive(targetType, raw, deps);
    if (unboxed !== undefined) return unboxed;
    return undefined;
  }
  if (sourceType === targetType) {
    if (targetType === "string" || targetType === "stringName" || targetType === "nodePath") return raw;
    return raw;
  }
  if (
    (sourceType === "string" || sourceType === "stringName" || sourceType === "nodePath") &&
    (targetType === "string" || targetType === "stringName" || targetType === "nodePath")
  ) {
    return raw;
  }
  return numericConversion(sourceType, targetType, raw, deps);
}

export function convertDictKeyStorage(
  raw: string,
  sourceType: IrType,
  sourceContainer: ContainerTypeInfo | undefined,
  targetType: IrType,
  targetContainer: ContainerTypeInfo | undefined,
  deps?: DictConversionDeps,
): string | undefined {
  if (targetType === "variant") {
    if (sourceType === "variant") return raw;
    if (sourceType === "int" || sourceType === "float" || sourceType === "string" || sourceType === "stringName" || sourceType === "nodePath" || sourceType === "bool") {
      return raw;
    }
    if (sourceType === "class" || sourceType === "callable" || sourceType === "signal") {
      return `((${raw}) as never)`;
    }
    return undefined;
  }
  if (targetType === "math") {
    if (sourceType !== "math" || sourceContainer?.mathKind !== targetContainer?.mathKind) return undefined;
    return raw;
  }
  if (targetType === "class" || targetType === "callable" || targetType === "signal") {
    if (sourceType === "variant") return `((${raw}) as never)`;
    if (!sameDictStorageType(sourceType, sourceContainer, targetType, targetContainer)) return undefined;
    return `((${raw}) as never)`;
  }
  if (targetType === "string" || targetType === "stringName" || targetType === "nodePath") {
    if (sourceType === "string" || sourceType === "stringName" || sourceType === "nodePath") return raw;
    if (sourceType === "variant") return `String((${raw}) as never)`;
    if (sourceType === "int" || sourceType === "float" || sourceType === "bool") return `String((${raw}) as never)`;
    return undefined;
  }
  if (targetType === "bool") {
    if (sourceType === "bool") return raw;
    if (sourceType === "variant" || sourceType === "int" || sourceType === "float") {
      return `Boolean((${raw}) as never)`;
    }
    return undefined;
  }
  if (sourceType === "variant") {
    if (targetType === "int" || targetType === "enum") {
      if (!int64LiteralEnabled()) deps?.runtime("gdIntFromFloat");
      deps?.runtime("gdIntFromString");
      return int64LiteralEnabled() ? `(typeof (${raw}) === "number" ? $gdIntFromFloat((${raw}) as never as number) : gdIntFromString(String((${raw}) as never)))` : `(typeof (${raw}) === "number" ? gdIntFromFloat((${raw}) as never as number) : gdIntFromString(String((${raw}) as never)))`;
    }
    if (targetType === "float") {
      return `Number((${raw}) as never)`;
    }
    return undefined;
  }
  const numeric = numericConversion(sourceType, targetType, raw, deps);
  if (numeric !== undefined) return numeric;
  return undefined;
}

export function convertDictValueStorage(
  raw: string,
  sourceType: IrType,
  sourceContainer: ContainerTypeInfo | undefined,
  targetType: IrType,
  targetContainer: ContainerTypeInfo | undefined,
  deps?: DictConversionDeps,
): string | undefined {
  if (targetType === "variant") {
    if (sourceType === "variant") return raw;
    const boxed = boxVariantPrimitive(sourceType, raw, deps);
    if (boxed !== undefined) return boxed;
    if (sourceType === "math" || sourceType === "packed" || sourceType === "array" || sourceType === "dict") {
      return `((${raw}) as never)`;
    }
    if (sourceType === "callable") {
      return `({ kind: "json", printValue: "<anonymous lambda>(lambda)", jsonValue: "null", rawValue: null, $variantType: "callable", $typeCode: 25, $callable: ${raw} } as never)`;
    }
    if (sourceType === "signal") {
      return `({ kind: "json", printValue: "[signal]", jsonValue: "null", rawValue: null, $variantType: "signal", $typeCode: 26, $signal: ${raw} } as never)`;
    }
    if (sourceType === "class") {
      deps?.godotObjectFormat?.();
      return `({ kind: "json", printValue: $formatGodotObject((${raw}) as never as object), jsonValue: "null", rawValue: null, $variantType: "object", $typeCode: 24, $object: ${raw} } as never)`;
    }
    return undefined;
  }
  if (targetType === "math" || targetType === "packed" || targetType === "array" || targetType === "dict") {
    if (sourceType === "variant") return `((${raw}) as never)`;
    if (!sameDictStorageType(sourceType, sourceContainer, targetType, targetContainer)) return undefined;
    return `((${raw}) as never)`;
  }
  if (targetType === "class" || targetType === "callable" || targetType === "signal") {
    if (sourceType === "variant") return `((${raw}) as never)`;
    if (!sameDictStorageType(sourceType, sourceContainer, targetType, targetContainer)) return undefined;
    return raw;
  }
  if (sourceType === "variant") {
    return unboxVariantPrimitive(targetType, raw, deps);
  }
  if (sourceType === targetType) return raw;
  if (
    (sourceType === "string" || sourceType === "stringName" || sourceType === "nodePath") &&
    (targetType === "string" || targetType === "stringName" || targetType === "nodePath")
  ) {
    return raw;
  }
  return numericConversion(sourceType, targetType, raw, deps);
}

export function customMathVariantInfo(
  kind: string | undefined,
): { readonly variantType: string; readonly typeCode: number; readonly field: string } | undefined {
  switch (kind) {
    case "transform2d":
      return { variantType: "transform2d", typeCode: 11, field: "$transform2d" };
    case "transform3d":
      return { variantType: "transform3d", typeCode: 18, field: "$mathValue" };
    case "basis":
      return { variantType: "basis", typeCode: 17, field: "$mathValue" };
    case "aabb":
      return { variantType: "aabb", typeCode: 16, field: "$mathValue" };
    case "projection":
      return { variantType: "projection", typeCode: 19, field: "$mathValue" };
    default:
      return undefined;
  }
}

export function elementTypeSignature(container: ContainerTypeInfo): string {
  const elementType = container.elementType ?? "variant";
  const nested = container.elementContainer;
  switch (elementType) {
    case "math":
      return `math:${nested?.mathKind ?? ""}`;
    case "packed":
      return `packed:${nested?.packedKind ?? ""}`;
    case "class":
      return `class:${nested?.className ?? ""}`;
    case "array":
      return `array:${nested?.elementType ?? "variant"}`;
    case "dict":
      return `dict:${nested?.keyType ?? "variant"}:${nested?.valueType ?? "variant"}`;
    default:
      return elementType;
  }
}

export function deepComparableContainer(type: IrType, container: ContainerTypeInfo): boolean {
  if (type === "array") {
    return !["class", "callable", "signal"].includes(container.elementType ?? "");
  }
  if (type === "dict") {
    return !["class", "callable", "signal"].includes(container.valueType ?? "");
  }
  return false;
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
    case "callable":
      return 25;
    case "signal":
      return 26;
    case "class":
    case "file":
    case "dir":
      return 24;
    case "enum":
      return 2;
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
        case "transform2d":
          return 11;
        case "transform3d":
          return 18;
        case "basis":
          return 17;
        case "aabb":
          return 16;
        case "projection":
          return 19;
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

