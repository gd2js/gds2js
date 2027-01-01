import { emitExpression } from "./expressions.ts";
import { EMPTY_CONTAINER, customMathVariantInfo, dictKeyClassName, dictObjectPrintHelperName, dictValueFormatKind, int64LiteralEnabled } from "./type-mapping.ts";
import { UnsupportedError } from "@gd2js/common";
import type { IrExpression } from "@gd2js/ir";
export function emitBox(expression: IrExpression): string {
  if (expression.kind !== "box") {
    throw new UnsupportedError("expected a box expression", expression.span);
  }
  const value = emitExpression(expression.value);
  switch (expression.sourceType) {
    case "int":
      return `variantInt(${value})`;
    case "float":
      return `variantFloat(${value})`;
    case "string":
      return `variantString(${value})`;
    case "stringName":
      return `({ kind: "string" as const, value: ${value}, $stringKind: "stringName" } as never)`;
    case "nodePath":
      return `({ kind: "string" as const, value: ${value}, $stringKind: "nodePath" } as never)`;
    case "bool":
      return `variantBool(${value})`;
    case "null":
      return "variantNull()";
    case "variant":
      return value;
    case "array":
      return `({ kind: "array" as const, value: ${value} })`;
    case "dict":
      return `({ kind: "dict" as const, value: ${value} })`;
    case "math": {
      const kind = expression.value.container.mathKind;
      if (kind === undefined) {
        throw new UnsupportedError("math value is missing its kind", expression.span);
      }
      const custom = customMathVariantInfo(kind);
      if (custom !== undefined) {
        return `({ kind: "json", printValue: (${value}).toPrintString(), jsonValue: "null", rawValue: null, $variantType: ${JSON.stringify(custom.variantType)}, $typeCode: ${String(custom.typeCode)}, ${custom.field}: ${value} } as never)`;
      }
      return `({ kind: "${kind}" as const, value: ${value} })`;
    }
    case "packed": {
      const kind = expression.value.container.packedKind;
      if (kind === undefined) {
        throw new UnsupportedError("packed value is missing its kind", expression.span);
      }
      return `({ kind: "packed" as const, packedKind: "${kind}", value: ${value} })`;
    }
    case "callable":
      return `({ kind: "json", printValue: "<anonymous lambda>(lambda)", jsonValue: "null", rawValue: null, $variantType: "callable", $typeCode: 25, $callable: ${value} } as never)`;
    case "signal":
      return `({ kind: "json", printValue: "[signal]", jsonValue: "null", rawValue: null, $variantType: "signal", $typeCode: 26, $signal: ${value} } as never)`;
    case "class":
      return `({ kind: "json", printValue: gdFormatGodotObject(${value}), jsonValue: "null", rawValue: null, $variantType: "object", $typeCode: 24, $object: ${value} } as never)`;
    default:
      throw new UnsupportedError(`cannot box '${expression.sourceType}' into Variant`, expression.span);
  }
}

export function emitVariantOperand(expression: IrExpression): string {
  return expression.type === "variant"
    ? emitExpression(expression)
    : emitBox({ kind: "box", value: expression, sourceType: expression.type, type: "variant", container: EMPTY_CONTAINER, span: expression.span });
}

export function emitValueArgument(expression: IrExpression): string {
  const value = emitExpression(expression);
  if (int64LiteralEnabled() && (expression.type === "array" || expression.type === "dict")) {
    return `$gdExactValueToPrint(${value})`;
  }
  if (expression.type === "dict" && expression.container.keyType === "float") {
    const formatKind = dictValueFormatKind(expression.container.valueType);
    return `$printFloatKeyDict_${formatKind}(${value})`;
  }
  if (expression.type === "dict" && expression.container.keyType === "math") {
    const keyKind = expression.container.keyContainer?.mathKind ?? "";
    const formatKind = dictValueFormatKind(expression.container.valueType);
    return `$printMathKeyDict_${keyKind}_${formatKind}(${value})`;
  }
  if (
    expression.type === "dict" &&
    (expression.container.keyType === "class" ||
      expression.container.keyType === "callable" ||
      expression.container.keyType === "signal")
  ) {
    const keyKind = expression.container.keyType;
    const className = keyKind === "class" ? dictKeyClassName(expression.container.keyContainer) : "";
    const formatKind = dictValueFormatKind(expression.container.valueType);
    return `${dictObjectPrintHelperName(keyKind, className, formatKind)}(${value})`;
  }
  if (expression.type === "dict") {
    const valueType = expression.container.valueType;
    if (valueType === "class" || valueType === "callable" || valueType === "signal") {
      return `$printTypedValueDict_${valueType}(${value})`;
    }
  }
  switch (expression.type) {
    case "int":
      return `gdFormatInt(${value})`;
    case "float":
      return `gdFormatFloat(${value})`;
    case "bool":
      return `gdFormatBool(${value})`;
    case "null":
      return "gdFormatNull()";
    case "string":
    case "stringName":
    case "nodePath":
      return value;
    case "variant":
      return `variantToPrint(${value})`;
    case "array": {
      const elementType = expression.container.elementType;
      if (elementType === "class" || elementType === "callable" || elementType === "signal") {
        const className = elementType === "class" ? expression.container.elementContainer?.className ?? "" : "";
        return `$printTypedArray_${elementType}_${className}(${value})`;
      }
      if (elementType === "stringName") {
        return `$printTypedArray_stringName_(${value})`;
      }
      return `gdValueToPrint(${value})`;
    }
    case "dict":
      return `gdValueToPrint(${value})`;
    case "packed":
      return `${value}.toPrintString()`;
    case "math":
      return `${value}.toPrintString()`;
    case "class":
      return `gdFormatGodotObject(${value})`;
    case "enum":
      return `gdFormatInt(${value})`;
    case "callable":
      return `$formatDictKey_callable(((${value}) as never as object))`;
    case "signal":
      return `$formatDictKey_signal(${value})`;
    case "file":
    case "dir":
    case "void":
      throw new UnsupportedError("cannot print a void, file or dir value", expression.span);
  }
}

