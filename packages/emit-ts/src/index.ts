import { UnsupportedError, type SourceSpan } from "@gd2js/common";
import type {
  ContainerTypeInfo,
  IrClassDecl,
  IrEnumDecl,
  IrExpression,
  IrFunction,
  IrIndex,
  IrProgram,
  IrStatement,
  IrType,
} from "@gd2js/ir";

const COMPARISON_OPS: readonly string[] = ["==", "!=", "<", "<=", ">", ">="];
const EMPTY_CONTAINER: ContainerTypeInfo = { elementType: undefined, keyType: undefined, valueType: undefined };

const PACKED_CLASS_NAMES: Readonly<Record<string, string>> = {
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

const PACKED_TYPE_CODES: Readonly<Record<string, number>> = {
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

const MATH_CLASS_NAMES: Readonly<Record<string, string>> = {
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

const MATH_TYPE_CODES: Readonly<Record<string, number>> = {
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

function mathClass(kind: string | undefined): string {
  if (kind === undefined) {
    throw new UnsupportedError("math type is missing its kind");
  }
  const name = MATH_CLASS_NAMES[kind];
  if (name === undefined) {
    throw new UnsupportedError(`unsupported math kind '${kind}'`);
  }
  return name;
}

function packedClass(kind: string | undefined): string {
  if (kind === undefined) {
    throw new UnsupportedError("packed type is missing its kind");
  }
  const name = PACKED_CLASS_NAMES[kind];
  if (name === undefined) {
    throw new UnsupportedError(`unsupported packed kind '${kind}'`);
  }
  return name;
}

function emitType(type: IrType, container: ContainerTypeInfo): string {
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
      const params = container.callableParams ?? [];
      const names = container.callableParamNames ?? params.map((_, index) => `arg${String(index)}`);
      const required = container.callableRequired ?? params.length;
      const returnType = container.callableReturn ?? "void";
      const parameterList = params.map(
        (param, index) =>
          `${names[index] ?? `arg${String(index)}`}${index >= required ? "?" : ""}: ${emitType(param, EMPTY_CONTAINER)}`,
      );
      if (container.callableRest === true) {
        parameterList.push("...args: Variant[]");
      }
      return `((${parameterList.join(", ")}) => ${emitType(returnType, EMPTY_CONTAINER)})`;
    }
  }
}

function elementKind(type: IrType | undefined): string {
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
      return "Variant";
    default:
      throw new UnsupportedError(`unsupported container element type '${type}'`);
  }
}

function asType(value: string, type: IrType, container: ContainerTypeInfo): string {
  return `(${value} as ${emitType(type, container)})`;
}

function emitFloat(value: number): string {
  return Number.isInteger(value) ? `${String(value)}.0` : String(value);
}

function emitBox(expression: IrExpression): string {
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
      return `({ kind: "${kind}" as const, value: ${value} })`;
    }
    case "packed": {
      const kind = expression.value.container.packedKind;
      if (kind === undefined) {
        throw new UnsupportedError("packed value is missing its kind", expression.span);
      }
      return `({ kind: "packed" as const, packedKind: "${kind}", value: ${value} })`;
    }
    default:
      throw new UnsupportedError(`cannot box '${expression.sourceType}' into Variant`, expression.span);
  }
}

function emitVariantOperand(expression: IrExpression): string {
  return expression.type === "variant"
    ? emitExpression(expression)
    : emitBox({ kind: "box", value: expression, sourceType: expression.type, type: "variant", container: EMPTY_CONTAINER, span: expression.span });
}

function emitValueArgument(expression: IrExpression): string {
  const value = emitExpression(expression);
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
    case "array":
    case "dict":
      return `gdValueToPrint(${value})`;
    case "packed":
      return `${value}.toPrintString()`;
    case "math":
      return `${value}.toPrintString()`;
    case "file":
    case "dir":
    case "class":
    case "enum":
    case "callable":
    case "signal":
    case "void":
      throw new UnsupportedError("cannot print a void, file, dir, class, enum, callable or signal value", expression.span);
  }
}

const TYPE_CODES: Record<IrType, number> = {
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

function gdVarKindName(type: IrType | undefined, span: IrExpression["span"]): string {
  switch (type) {
    case "int":
      return "int";
    case "float":
      return "float";
    case "string":
      return "String";
    case "bool":
      return "bool";
    case "null":
      return "null";
    case "variant":
      return "Variant";
    default:
      throw new UnsupportedError(`unsupported var_to_str element type '${String(type)}'`, span);
  }
}

function varToStrKind(expression: IrExpression, span: IrExpression["span"]): string {
  switch (expression.type) {
    case "int":
      return "int";
    case "float":
      return "float";
    case "string":
      return "String";
    case "bool":
      return "bool";
    case "null":
      return "null";
    case "variant":
      return "Variant";
    case "math": {
      const kind = expression.container.mathKind;
      if (kind === undefined) {
        throw new UnsupportedError("var_to_str math type is missing its kind", span);
      }
      return kind;
    }
    case "packed": {
      const kind = expression.container.packedKind;
      if (kind === undefined) {
        throw new UnsupportedError("var_to_str packed type is missing its kind", span);
      }
      return `packed:${kind}`;
    }
    case "array":
      return `array:${gdVarKindName(expression.container.elementType, span)}`;
    case "dict":
      return `dict:${gdVarKindName(expression.container.keyType, span)}:${gdVarKindName(expression.container.valueType, span)}`;
    default:
      throw new UnsupportedError("var_to_str supports primitives, math values, Arrays and Dictionaries", span);
  }
}

function hashKindSpec(expression: IrExpression, span: IrExpression["span"]): string {
  switch (expression.type) {
    case "int":
      return "int";
    case "float":
      return "float";
    case "string":
      return "String";
    case "bool":
      return "bool";
    case "null":
      return "null";
    case "math": {
      const kind = expression.container.mathKind;
      if (kind === undefined) {
        throw new UnsupportedError("hash math type is missing its kind", span);
      }
      return kind;
    }
    case "packed":
      return `packed:${expression.container.packedKind ?? ""}`;
    case "array":
      return `array:${gdVarKindName(expression.container.elementType, span)}`;
    case "dict":
      return `dict:${gdVarKindName(expression.container.keyType, span)}:${gdVarKindName(expression.container.valueType, span)}`;
    case "variant":
      return "Variant";
    default:
      throw new UnsupportedError("hash supports primitives, math values, Arrays, Dictionaries, Packed arrays and Variants", span);
  }
}

function emitBuiltinCall(expression: Extract<IrExpression, { kind: "call" }>): string {
  const args = expression.args;
  const classNew = /^([A-Za-z_][A-Za-z0-9_]*)\.(new|new_init)$/.exec(expression.callee);
  if (classNew !== null) {
    const className = classNew[1] ?? "Object";
    if (classNew[2] === "new_init") {
      const callArgs = ["host", ...args.map(emitExpression)].join(", ");
      return `(() => { const $instance = new ${className}(); $instance._init(${callArgs}); return $instance; })()`;
    }
    return `new ${className}()`;
  }
  if (expression.callee === "Callable.call") {
    const callable = args[0];
    if (callable === undefined) {
      throw new UnsupportedError("Callable.call is missing its target", expression.span);
    }
    return `${emitExpression(callable)}(${args.slice(1).map(emitExpression).join(", ")})`;
  }
  if (expression.callee === "Callable.bind") {
    const callable = args[0];
    if (callable === undefined) {
      throw new UnsupportedError("Callable.bind is missing its target", expression.span);
    }
    const boundArgs = args.slice(1);
    if (boundArgs.length === 0) {
      return emitExpression(callable);
    }
    const remainingParams = expression.container.callableParams ?? [];
    const remainingNames = expression.container.callableParamNames ?? remainingParams.map((_, index) => `arg${String(index)}`);
    const remainingParamText = remainingParams
      .map((paramType, index) => `${remainingNames[index] ?? `arg${String(index)}`}: ${emitType(paramType, EMPTY_CONTAINER)}`)
      .join(", ");
    const originalTypes = [...remainingParams, ...boundArgs.map((argument) => argument.type)];
    const originalNames = [...remainingNames, ...boundArgs.map((_, index) => `$b${String(index)}`)];
    const callableType = emitType("callable", {
      elementType: undefined,
      keyType: undefined,
      valueType: undefined,
      callableParams: originalTypes,
      callableParamNames: originalNames,
      ...(expression.container.callableReturn === undefined ? {} : { callableReturn: expression.container.callableReturn }),
    });
    const iifeParameters = [
      `$callable: ${callableType}`,
      ...boundArgs.map((argument, index) => `$b${String(index)}: ${emitType(argument.type, argument.container)}`),
    ].join(", ");
    const callValues = [...remainingNames, ...boundArgs.map((_, index) => `$b${String(index)}`)].join(", ");
    return `((${iifeParameters}) => ((${remainingParamText}) => $callable(${callValues})))(${[[callable, ...boundArgs].map(emitExpression)].flat().join(", ")})`;
  }
  if (expression.callee === "Callable.callv") {
    const callable = args[0];
    const values = args[1];
    if (callable === undefined || values === undefined) {
      throw new UnsupportedError("Callable.callv expects a callable and an Array", expression.span);
    }
    const resultType = emitType(expression.type, expression.container);
    return `((((${emitExpression(callable)}) as never) as (...args: never[]) => ${resultType})(...(((${emitExpression(values)}).values()) as never[])))`;
  }
  if (expression.callee.startsWith("Variant.")) {
    switch (expression.callee) {
      case "Variant.arraySize":
        return `$variantArraySize(${args.map(emitExpression).join(", ")})`;
      case "Variant.arrayElement":
        return `$variantArrayElementAt(${args.map(emitExpression).join(", ")})`;
      case "Variant.dictSize":
        return `$variantDictSize(${args.map(emitExpression).join(", ")})`;
      case "Variant.dictHas":
        return `$variantDictHas(${args.map(emitExpression).join(", ")})`;
      case "Variant.dictGet":
        return `$variantDictGet(${args.map(emitExpression).join(", ")})`;
      default:
        throw new UnsupportedError(`unknown internal function '${expression.callee}'`, expression.span);
    }
  }
  switch (expression.callee) {
    case "print":
      return `gdPrint(host, [${args.map(emitValueArgument).join(", ")}])`;
    case "printerr":
      return `gdPrinterr(host, [${args.map(emitValueArgument).join(", ")}])`;
    case "printraw":
      return `gdPrintraw(host, [${args.map(emitValueArgument).join(", ")}])`;
    case "prints":
      return `gdPrints(host, [${args.map(emitValueArgument).join(", ")}])`;
    case "printt":
      return `gdPrintt(host, [${args.map(emitValueArgument).join(", ")}])`;
    case "assert": {
      const argument = args[0];
      if (argument === undefined) {
        throw new UnsupportedError("assert is missing its argument", expression.span);
      }
      if (args.length === 1) {
        return `gdAssert(${emitCondition(argument)})`;
      }
      const message = args[1];
      if (message === undefined || args.length > 2) {
        throw new UnsupportedError("assert expects a bool or Variant condition and an optional String message", expression.span);
      }
      return `(${emitCondition(argument)} || (() => { throw new Error(${emitExpression(message)}); })())`;
    }
    case "range": {
      if (args.length < 1 || args.length > 3 || !args.every((argument) => argument.type === "int")) {
        throw new UnsupportedError("range expects one to three int arguments", expression.span);
      }
      const emitted = args.map(emitExpression);
      while (emitted.length < 3) {
        emitted.push("undefined");
      }
      return `gdRange(${emitted.join(", ")})`;
    }
    case "Array": {
      const argument = args[0];
      if (argument === undefined) {
        return 'new GdArray([], "Variant")';
      }
      const from = emitExpression(argument);
      const elementType = argument.container.elementType ?? "null";
      return `new GdArray((${from}).values(), "${elementKind(elementType)}")`;
    }
    case "Dictionary": {
      const argument = args[0];
      if (argument === undefined) {
        return 'new GdDict([], "Variant")';
      }
      const from = emitExpression(argument);
      const valueType = argument.container.valueType ?? "null";
      return `(() => { const $copy = new GdDict([], "${elementKind(valueType)}"); for (const $key of (${from}).keys()) { $copy.set($key, (${from}).get($key)); } return $copy; })()`;
    }
    case "type_string": {
      const argument = args[0];
      if (argument === undefined) {
        throw new UnsupportedError("type_string is missing its argument", expression.span);
      }
      return `$typeString(${emitExpression(argument)})`;
    }
    case "is_same": {
      const left = args[0];
      const right = args[1];
      if (left === undefined || right === undefined) {
        throw new UnsupportedError("is_same expects two arguments", expression.span);
      }
      const stringLike = (type: IrType): boolean => type === "string" || type === "stringName" || type === "nodePath";
      if (stringLike(left.type) || stringLike(right.type)) {
        return left.type === right.type
          ? `(${emitExpression(left)} === ${emitExpression(right)})`
          : "false";
      }
      return `$isSameVariant(${emitVariantOperand(left)}, ${emitVariantOperand(right)})`;
    }
    case "StringName":
    case "NodePath": {
      const argument = args[0];
      return argument === undefined ? '""' : emitExpression(argument);
    }
    case "str":
      return args.length === 0 ? '""' : args.map(emitValueArgument).join(" + ");
    case "int": {
      const argument = args[0];
      if (argument === undefined) {
        throw new UnsupportedError("int is missing its argument", expression.span);
      }
      const value = emitExpression(argument);
      switch (argument.type) {
        case "int":
          return value;
        case "float":
          return `gdIntFromFloat(${value})`;
        case "string":
          return `gdIntFromString(${value})`;
        case "bool":
          return `gdIntFromBool(${value})`;
        default:
          throw new UnsupportedError(`int() cannot take ${argument.type}`, expression.span);
      }
    }
    case "float": {
      const argument = args[0];
      if (argument === undefined) {
        throw new UnsupportedError("float is missing its argument", expression.span);
      }
      const value = emitExpression(argument);
      switch (argument.type) {
        case "int":
          return `gdFloatFromInt(${value})`;
        case "float":
          return value;
        case "string":
          return `gdFloatFromString(${value})`;
        case "bool":
          return `gdFloatFromBool(${value})`;
        default:
          throw new UnsupportedError(`float() cannot take ${argument.type}`, expression.span);
      }
    }
    case "var_to_str": {
      const argument = args[0];
      if (argument === undefined) {
        throw new UnsupportedError("var_to_str is missing its argument", expression.span);
      }
      return `gdVarToStr(${emitExpression(argument)}, ${JSON.stringify(varToStrKind(argument, expression.span))})`;
    }
    case "str_to_var": {
      const argument = args[0];
      if (argument === undefined) {
        throw new UnsupportedError("str_to_var is missing its argument", expression.span);
      }
      return `gdStrToVar(${emitExpression(argument)})`;
    }
    case "var_to_bytes": {
      const argument = args[0];
      if (argument === undefined) {
        throw new UnsupportedError("var_to_bytes is missing its argument", expression.span);
      }
      return `new GdPackedByteArray(gdVarToBytes(${emitExpression(argument)}, ${JSON.stringify(varToStrKind(argument, expression.span))}))`;
    }
    case "bytes_to_var": {
      const argument = args[0];
      if (argument === undefined) {
        throw new UnsupportedError("bytes_to_var is missing its argument", expression.span);
      }
      return `gdBytesToVar(${emitExpression(argument)})`;
    }
    case "hash": {
      const argument = args[0];
      if (argument === undefined) {
        throw new UnsupportedError("hash is missing its argument", expression.span);
      }
      return `gdHashValue(${emitExpression(argument)}, ${JSON.stringify(hashKindSpec(argument, expression.span))})`;
    }
    case "typeof": {
      const argument = args[0];
      if (argument === undefined) {
        throw new UnsupportedError("typeof is missing its argument", expression.span);
      }
      if (argument.type === "variant") {
        return `variantTypeCode(${emitExpression(argument)})`;
      }
      if (argument.type === "packed") {
        const code = PACKED_TYPE_CODES[argument.container.packedKind ?? ""];
        if (code === undefined) {
          throw new UnsupportedError("packed type is missing its kind", expression.span);
        }
        return String(code);
      }
      if (argument.type === "math") {
        const code = MATH_TYPE_CODES[argument.container.mathKind ?? ""];
        if (code === undefined) {
          throw new UnsupportedError("math type is missing its kind", expression.span);
        }
        return String(code);
      }
      return String(TYPE_CODES[argument.type]);
    }
    case "abs":
    case "sign":
    case "floor":
    case "ceil":
    case "sqrt":
    case "deg_to_rad":
    case "rad_to_deg": {
      const argument = args[0];
      if (argument === undefined) {
        throw new UnsupportedError(`${expression.callee} is missing its argument`, expression.span);
      }
      const value = emitExpression(argument);
      const methods: Record<string, string> = {
        abs: "Math.abs",
        sign: "Math.sign",
        floor: "Math.floor",
        ceil: "Math.ceil",
        sqrt: "Math.sqrt",
      };
      const method = methods[expression.callee];
      if (method !== undefined) return `${method}(${value})`;
      if (expression.callee === "deg_to_rad") return `((${value} * Math.PI) / 180)`;
      return `((${value} * 180) / Math.PI)`;
    }
    case "round": {
      const argument = args[0];
      if (argument === undefined) throw new UnsupportedError("round is missing its argument", expression.span);
      return `gdFloatRound(${emitExpression(argument)})`;
    }
    case "clamp": {
      const value = args.map(emitExpression);
      if (value.length !== 3) throw new UnsupportedError("clamp expects three arguments", expression.span);
      return `Math.min(Math.max(${value[0]}, ${value[1]}), ${value[2]})`;
    }
    case "min":
    case "max": {
      const value = args.map(emitExpression);
      if (value.length !== 2) throw new UnsupportedError(`${expression.callee} expects two arguments`, expression.span);
      const method = expression.callee === "min" ? "Math.min" : "Math.max";
      return `${method}(${value[0]}, ${value[1]})`;
    }
    case "pow": {
      const base = args[0];
      const exponent = args[1];
      if (base === undefined || exponent === undefined) throw new UnsupportedError("pow expects two arguments", expression.span);
      return `Math.pow(${emitExpression(base)}, ${emitExpression(exponent)})`;
    }
    case "lerp": {
      const from = args[0];
      const to = args[1];
      const weight = args[2];
      if (from === undefined || to === undefined || weight === undefined) {
        throw new UnsupportedError("lerp expects three arguments", expression.span);
      }
      return `(${emitExpression(from)} + (${emitExpression(to)} - ${emitExpression(from)}) * ${emitExpression(weight)})`;
    }
    case "snapped": {
      const value = args[0];
      const step = args[1];
      if (value === undefined || step === undefined) throw new UnsupportedError("snapped expects two arguments", expression.span);
      return `(gdFloatRound(${emitExpression(value)} / ${emitExpression(step)}) * ${emitExpression(step)})`;
    }
    case "is_nan": {
      const argument = args[0];
      if (argument === undefined) throw new UnsupportedError("is_nan is missing its argument", expression.span);
      return `Number.isNaN(${emitExpression(argument)})`;
    }
    case "is_inf": {
      const argument = args[0];
      if (argument === undefined) throw new UnsupportedError("is_inf is missing its argument", expression.span);
      const value = emitExpression(argument);
      return `(!Number.isFinite(${value}) && !Number.isNaN(${value}))`;
    }
    case "randomize":
      return "gdRandomize()";
    case "seed": {
      const argument = args[0];
      if (argument === undefined) throw new UnsupportedError("seed is missing its argument", expression.span);
      return `gdSeed(${emitExpression(argument)})`;
    }
    case "randi":
      return "gdRandi()";
    case "randf":
      return "gdRandf()";
    case "randi_range": {
      const from = args[0];
      const to = args[1];
      if (from === undefined || to === undefined) throw new UnsupportedError("randi_range expects two arguments", expression.span);
      return `gdRandiRange(${emitExpression(from)}, ${emitExpression(to)})`;
    }
    case "randf_range": {
      const from = args[0];
      const to = args[1];
      if (from === undefined || to === undefined) throw new UnsupportedError("randf_range expects two arguments", expression.span);
      return `gdRandfRange(${emitExpression(from)}, ${emitExpression(to)})`;
    }
    case "PI":
      return "gdPI";
    case "TAU":
      return "gdTAU";
    case "INF":
      return "gdINF";
    case "NAN":
      return "gdNAN";
    case "absf":
    case "absi":
    case "ceilf":
    case "ceili":
    case "floorf":
    case "floori":
    case "signf":
    case "signi":
    case "sin":
    case "cos":
    case "tan":
    case "asin":
    case "acos":
    case "atan":
    case "sinh":
    case "cosh":
    case "tanh":
    case "asinh":
    case "acosh":
    case "atanh":
    case "exp":
    case "log": {
      const value = args[0];
      if (value === undefined) throw new UnsupportedError(`${expression.callee} is missing its argument`, expression.span);
      const callee: Readonly<Record<string, string>> = {
        absf: "Math.abs",
        absi: "Math.abs",
        ceilf: "Math.ceil",
        ceili: "Math.ceil",
        floorf: "Math.floor",
        floori: "Math.floor",
        signf: "Math.sign",
        signi: "Math.sign",
        sin: "Math.sin",
        cos: "Math.cos",
        tan: "Math.tan",
        asin: "Math.asin",
        acos: "Math.acos",
        atan: "Math.atan",
        sinh: "Math.sinh",
        cosh: "Math.cosh",
        tanh: "Math.tanh",
        asinh: "Math.asinh",
        acosh: "Math.acosh",
        atanh: "Math.atanh",
        exp: "Math.exp",
        log: "Math.log",
      };
      const method = callee[expression.callee];
      if (method === undefined) throw new UnsupportedError(`unknown unary builtin ${expression.callee}`, expression.span);
      return `${method}(${emitExpression(value)})`;
    }
    case "roundf":
    case "roundi": {
      const value = args[0];
      if (value === undefined) throw new UnsupportedError(`${expression.callee} is missing its argument`, expression.span);
      return `gdFloatRound(${emitExpression(value)})`;
    }
    case "clampf":
    case "clampi": {
      const values = args.map(emitExpression);
      if (values.length !== 3) throw new UnsupportedError(`${expression.callee} expects three arguments`, expression.span);
      return `Math.min(Math.max(${values[0]}, ${values[1]}), ${values[2]})`;
    }
    case "minf":
    case "mini":
    case "maxf":
    case "maxi": {
      const values = args.map(emitExpression);
      if (values.length !== 2) throw new UnsupportedError(`${expression.callee} expects two arguments`, expression.span);
      return `${expression.callee.startsWith("min") ? "Math.min" : "Math.max"}(${values[0]}, ${values[1]})`;
    }
    case "snappedf":
    case "snappedi": {
      const values = args.map(emitExpression);
      if (values.length !== 2) throw new UnsupportedError(`${expression.callee} expects two arguments`, expression.span);
      return `gd${expression.callee === "snappedf" ? "Snappedf" : "Snappedi"}(${values[0]}, ${values[1]})`;
    }
    case "posmod":
    case "fposmod": {
      const values = args.map(emitExpression);
      if (values.length !== 2) throw new UnsupportedError(`${expression.callee} expects two arguments`, expression.span);
      return `gd${expression.callee === "posmod" ? "Posmod" : "Fposmod"}(${values[0]}, ${values[1]})`;
    }
    case "wrap":
    case "wrapi":
    case "wrapf": {
      const values = args.map(emitExpression);
      if (values.length !== 3) throw new UnsupportedError(`${expression.callee} expects three arguments`, expression.span);
      const helper = expression.callee === "wrapf" ? "gdWrapf" : expression.callee === "wrapi" ? "gdWrapi" : "gdWrap";
      return `${helper}(${values[0]}, ${values[1]}, ${values[2]})`;
    }
    case "nearest_po2":
    case "step_decimals": {
      const value = args[0];
      if (value === undefined) throw new UnsupportedError(`${expression.callee} is missing its argument`, expression.span);
      const helper = expression.callee === "nearest_po2" ? "gdNearestPo2" : "gdStepDecimals";
      return `${helper}(${emitExpression(value)})`;
    }
    case "is_finite": {
      const value = args[0];
      if (value === undefined) throw new UnsupportedError("is_finite is missing its argument", expression.span);
      return `Number.isFinite(${emitExpression(value)})`;
    }
    case "is_zero_approx":
    case "is_equal_approx": {
      const helper = expression.callee === "is_zero_approx" ? "gdIsZeroApprox" : "gdIsEqualApprox";
      const values = args.map(emitExpression);
      return `${helper}(${values.join(", ")})`;
    }
    case "atan2": {
      const values = args.map(emitExpression);
      if (values.length !== 2) throw new UnsupportedError("atan2 expects two arguments", expression.span);
      return `Math.atan2(${values[0]}, ${values[1]})`;
    }
    case "lerpf": {
      const values = args.map(emitExpression);
      if (values.length !== 3) throw new UnsupportedError("lerpf expects three arguments", expression.span);
      return `(${values[0]} + (${values[1]} - ${values[0]}) * ${values[2]})`;
    }
    case "inverse_lerp":
    case "smoothstep":
    case "move_toward":
    case "remap":
    case "pingpong":
    case "ease":
    case "bezier_interpolate":
    case "bezier_derivative":
    case "cubic_interpolate":
    case "cubic_interpolate_angle":
    case "cubic_interpolate_in_time":
    case "cubic_interpolate_angle_in_time":
    case "randfn": {
      const map: Readonly<Record<string, string>> = {
        inverse_lerp: "gdInverseLerp",
        smoothstep: "gdSmoothstep",
        move_toward: "gdMoveToward",
        remap: "gdRemap",
        pingpong: "gdPingpong",
        ease: "gdEase",
        bezier_interpolate: "gdBezierInterpolate",
        bezier_derivative: "gdBezierDerivative",
        cubic_interpolate: "gdCubicInterpolate",
        cubic_interpolate_angle: "gdCubicInterpolateAngle",
        cubic_interpolate_in_time: "gdCubicInterpolateInTime",
        cubic_interpolate_angle_in_time: "gdCubicInterpolateAngleInTime",
        randfn: "gdRandfn",
      };
      const helper = map[expression.callee];
      if (helper === undefined) throw new UnsupportedError(`unknown builtin ${expression.callee}`, expression.span);
      return `${helper}(${args.map(emitExpression).join(", ")})`;
    }
    case "Vector2":
    case "Vector2i":
    case "Vector3":
    case "Vector3i":
    case "Vector4":
    case "Vector4i":
    case "Plane":
    case "Quaternion":
    case "Rect2":
    case "Rect2i":
    case "Color": {
      const className = mathClass(expression.container.mathKind);
      const rendered = args.map(emitExpression);
      return `new ${className}(${rendered.join(", ")})`;
    }
    case "PackedStringArray":
    case "PackedInt32Array":
    case "PackedFloat32Array":
    case "PackedByteArray":
    case "PackedInt64Array":
    case "PackedFloat64Array":
    case "PackedVector2Array":
    case "PackedVector3Array":
    case "PackedVector4Array":
    case "PackedColorArray": {
      const className = packedClass(expression.container.packedKind);
      const source = args[0];
      if (source === undefined) {
        return `new ${className}()`;
      }
      if (source.kind === "mathList") {
        return `new ${className}([${source.items.map(emitExpression).join(", ")}])`;
      }
      if (source.type === "array") {
        return `new ${className}(gdArrayValues(${emitExpression(source)}))`;
      }
      if (source.type === "packed") {
        return `new ${className}(${emitExpression(source)}.values())`;
      }
      throw new UnsupportedError(`${expression.callee} expects an array argument`, expression.span);
    }
    case "Color.hex":
    case "Color.hex64":
    case "Color.html": {
      const argument = args[0];
      if (argument === undefined) {
        throw new UnsupportedError(`${expression.callee} is missing its argument`, expression.span);
      }
      const method = expression.callee === "Color.hex" ? "hex" : expression.callee === "Color.hex64" ? "hex64" : "html";
      return `GdColor.${method}(${emitExpression(argument)})`;
    }
    case "Color.from_string": {
      const text = args[0];
      const fallback = args[1];
      if (text === undefined || fallback === undefined) {
        throw new UnsupportedError("Color.from_string expects two arguments", expression.span);
      }
      return `GdColor.fromString(${emitExpression(text)}, ${emitExpression(fallback)})`;
    }
    case "Color.from_rgba8": {
      return `GdColor.fromRgba8(${args.map(emitExpression).join(", ")})`;
    }
    case "Color.html_is_valid": {
      const text = args[0];
      if (text === undefined) {
        throw new UnsupportedError("Color.html_is_valid is missing its argument", expression.span);
      }
      return `GdColor.htmlIsValid(${emitExpression(text)})`;
    }
    case "Color.from_hsv": {
      return `GdColor.fromHsv(${args.map(emitExpression).join(", ")})`;
    }
    case "Color.from_rgbe9995": {
      const value = args[0];
      if (value === undefined) {
        throw new UnsupportedError("Color.from_rgbe9995 is missing its argument", expression.span);
      }
      return `GdColor.fromRgbe9995(${emitExpression(value)})`;
    }
    case "Color.from_ok_hsl": {
      return `GdColor.fromOkHsl(${args.map(emitExpression).join(", ")})`;
    }
    case "Vector3.octahedron_decode": {
      const oct = args[0];
      if (oct === undefined) {
        throw new UnsupportedError("Vector3.octahedron_decode is missing its argument", expression.span);
      }
      return `gdVector3OctahedronDecode(${emitExpression(oct)})`;
    }
    case "String.chr": {
      const code = args[0];
      if (code === undefined) {
        throw new UnsupportedError("String.chr is missing its argument", expression.span);
      }
      return `gdStringChr(${emitExpression(code)})`;
    }
    case "String.num": {
      const numberValue = args[0];
      if (numberValue === undefined) {
        throw new UnsupportedError("String.num is missing its number", expression.span);
      }
      const decimals = args[1];
      return `gdStringNum(${emitExpression(numberValue)}, ${decimals === undefined ? "-1" : emitExpression(decimals)})`;
    }
    case "String.num_int64":
    case "String.num_uint64": {
      const numberValue = args[0];
      if (numberValue === undefined) {
        throw new UnsupportedError(`${expression.callee} is missing its number`, expression.span);
      }
      const base = args[1];
      const capitalize = args[2];
      const helper = expression.callee === "String.num_int64" ? "gdStringNumInt64" : "gdStringNumUint64";
      return `${helper}(${emitExpression(numberValue)}, ${base === undefined ? "10" : emitExpression(base)}, ${capitalize === undefined ? "false" : emitExpression(capitalize)})`;
    }
    case "String.num_scientific": {
      const numberValue = args[0];
      if (numberValue === undefined) {
        throw new UnsupportedError("String.num_scientific is missing its number", expression.span);
      }
      return `gdStringNumScientific(${emitExpression(numberValue)})`;
    }
    case "String.humanize_size": {
      const size = args[0];
      if (size === undefined) {
        throw new UnsupportedError("String.humanize_size is missing its size", expression.span);
      }
      return `gdStringHumanizeSize(${emitExpression(size)})`;
    }
    case "Vector2.from_angle": {
      const angle = args[0];
      if (angle === undefined) {
        throw new UnsupportedError("Vector2.from_angle is missing its angle", expression.span);
      }
      return `gdVector2FromAngle(${emitExpression(angle)})`;
    }
    case "Quaternion.from_euler": {
      const euler = args[0];
      if (euler === undefined) {
        throw new UnsupportedError("Quaternion.from_euler is missing its argument", expression.span);
      }
      return `gdQuaternionFromEuler(${emitExpression(euler)})`;
    }
    case "FileAccess.open": {
      const path = args[0];
      const mode = args[1];
      if (path === undefined || mode === undefined) {
        throw new UnsupportedError("FileAccess.open is missing its arguments", expression.span);
      }
      return `host.fs.open(${emitExpression(path)}, gdFileMode(${emitExpression(mode)}))`;
    }
    case "FileAccess.file_exists": {
      const path = args[0];
      if (path === undefined) throw new UnsupportedError("FileAccess.file_exists is missing its path", expression.span);
      return `host.fs.exists(${emitExpression(path)})`;
    }
    case "FileAccess.get_size": {
      const path = args[0];
      if (path === undefined) throw new UnsupportedError("FileAccess.get_size is missing its path", expression.span);
      return `host.fs.getSize(${emitExpression(path)})`;
    }
    case "FileAccess.get_md5":
    case "FileAccess.get_sha256": {
      const path = args[0];
      if (path === undefined) throw new UnsupportedError(`${expression.callee} is missing its path`, expression.span);
      const helper = expression.callee === "FileAccess.get_md5" ? "gdFileMd5Text" : "gdFileSha256Text";
      return `${helper}(host, ${emitExpression(path)})`;
    }
    case "DirAccess.get_files_at": {
      const path = args[0];
      if (path === undefined) throw new UnsupportedError("DirAccess.get_files_at is missing its path", expression.span);
      return `new GdArray(host.fs.list(${emitExpression(path)}), "String")`;
    }
    case "DirAccess.open": {
      const path = args[0];
      if (path === undefined) throw new UnsupportedError("DirAccess.open is missing its path", expression.span);
      return `host.fs.openDir(${emitExpression(path)})`;
    }
    case "DirAccess.get_open_error":
      return "host.fs.getDirOpenError()";
    case "OS.get_name":
      return "host.os.getName()";
    case "OS.get_version":
      return "host.os.getVersion()";
    case "OS.get_version_alias":
      return "host.os.getVersionAlias()";
    case "OS.is_debug_build":
      return "host.os.isDebugBuild()";
    case "OS.get_processor_count":
      return "host.os.getProcessorCount()";
    case "OS.get_locale":
      return "host.os.getLocale()";
    case "OS.get_locale_language":
      return "host.os.getLocaleLanguage()";
    case "OS.get_temp_dir":
      return "host.os.getTempDir()";
    case "OS.get_user_data_dir":
      return "host.os.getUserDataDir()";
    case "OS.get_cache_dir":
      return "host.os.getCacheDir()";
    case "OS.get_config_dir":
      return "host.os.getConfigDir()";
    case "OS.get_system_dir": {
      const dir = args[0];
      const shared = args[1];
      if (dir === undefined) throw new UnsupportedError("OS.get_system_dir is missing its dir", expression.span);
      return `host.os.getSystemDir(${emitExpression(dir)}, ${shared === undefined ? "true" : emitExpression(shared)})`;
    }
    case "OS.has_feature": {
      const tag = args[0];
      if (tag === undefined) throw new UnsupportedError("OS.has_feature is missing its tag", expression.span);
      return `host.os.hasFeature(${emitExpression(tag)})`;
    }
    case "Time.get_ticks_usec":
      return "host.os.ticksUsec()";
    case "Time.get_unix_time_from_datetime_dict":
    case "Time.get_datetime_dict_from_unix_time":
    case "Time.get_date_dict_from_unix_time":
    case "Time.get_time_dict_from_unix_time":
    case "Time.get_date_string_from_unix_time":
    case "Time.get_time_string_from_unix_time":
    case "Time.get_datetime_string_from_unix_time": {
      const map: Readonly<Record<string, string>> = {
        "Time.get_unix_time_from_datetime_dict": "gdTimeUnixFromDatetimeDict",
        "Time.get_datetime_dict_from_unix_time": "gdTimeDatetimeDictFromUnix",
        "Time.get_date_dict_from_unix_time": "gdTimeDateDictFromUnix",
        "Time.get_time_dict_from_unix_time": "gdTimeTimeDictFromUnix",
        "Time.get_date_string_from_unix_time": "gdTimeDateStringFromUnix",
        "Time.get_time_string_from_unix_time": "gdTimeTimeStringFromUnix",
        "Time.get_datetime_string_from_unix_time": "gdTimeDatetimeStringFromUnix",
      };
      const helper = map[expression.callee];
      if (helper === undefined) throw new UnsupportedError(`cannot emit ${expression.callee}`, expression.span);
      if (expression.callee === "Time.get_datetime_string_from_unix_time") {
        const value = args[0];
        if (value === undefined) throw new UnsupportedError("Time.get_datetime_string_from_unix_time is missing its time", expression.span);
        return `${helper}(${emitExpression(value)}, ${args[1] === undefined ? "false" : emitExpression(args[1])})`;
      }
      const rendered = args.map(emitExpression);
      return `${helper}(${rendered.join(", ")})`;
    }
    case "Time.get_datetime_dict_from_system":
    case "Time.get_date_dict_from_system":
    case "Time.get_time_dict_from_system":
    case "Time.get_date_string_from_system":
    case "Time.get_time_string_from_system":
    case "Time.get_datetime_string_from_system": {
      const map: Readonly<Record<string, string>> = {
        "Time.get_datetime_dict_from_system": "gdTimeDatetimeDictFromSystem",
        "Time.get_date_dict_from_system": "gdTimeDateDictFromSystem",
        "Time.get_time_dict_from_system": "gdTimeTimeDictFromSystem",
        "Time.get_date_string_from_system": "gdTimeDateStringFromSystem",
        "Time.get_time_string_from_system": "gdTimeTimeStringFromSystem",
        "Time.get_datetime_string_from_system": "gdTimeDatetimeStringFromSystem",
      };
      const helper = map[expression.callee];
      if (helper === undefined) throw new UnsupportedError(`cannot emit ${expression.callee}`, expression.span);
      const utc = args[0] === undefined ? "false" : emitExpression(args[0]);
      if (expression.callee === "Time.get_datetime_string_from_system") {
        const useSpace = args[1] === undefined ? "false" : emitExpression(args[1]);
        return `${helper}(host, ${utc}, ${useSpace})`;
      }
      return `${helper}(host, ${utc})`;
    }
    case "Time.get_time_zone_from_system":
      return "gdTimeZoneFromSystem(host)";
    case "OS.get_environment": {
      const key = args[0];
      if (key === undefined) throw new UnsupportedError("OS.get_environment is missing its key", expression.span);
      return `host.os.getEnvironment(${emitExpression(key)})`;
    }
    case "OS.has_environment": {
      const key = args[0];
      if (key === undefined) throw new UnsupportedError("OS.has_environment is missing its key", expression.span);
      return `host.os.hasEnvironment(${emitExpression(key)})`;
    }
    case "Time.get_ticks_msec":
      return "host.os.ticksMsec()";
    case "Time.get_unix_time_from_system":
      return "host.os.unixTime()";
    case "JSON.stringify": {
      const values = args.map(emitExpression);
      while (values.length < 4) {
        values.push(values.length === 1 ? '""' : values.length === 2 ? "true" : "false");
      }
      return `gdJsonStringify(${values.join(", ")})`;
    }
    case "JSON.parse_string": {
      const text = args[0];
      if (text === undefined) throw new UnsupportedError("JSON.parse_string is missing its text", expression.span);
      return `gdJsonParse(${emitExpression(text)})`;
    }
    default:
      throw new UnsupportedError(`cannot emit builtin '${expression.callee}'`, expression.span);
  }
}

function emitMemberCall(expression: Extract<IrExpression, { kind: "memberCall" }>): string {
  const object = emitExpression(expression.object);
  const args = expression.args.map(emitExpression);
  const first = args[0] ?? "";
  const second = args[1] ?? "";
  const method = expression.method;
  if (expression.object.type === "math") {
    const methodMap: Readonly<Record<string, string>> = {
      abs: "abs",
      angle: "angle",
      angle_to: "angleTo",
      angle_to_point: "angleToPoint",
      aspect: "aspect",
      bezier_derivative: "bezierDerivative",
      bezier_interpolate: "bezierInterpolate",
      blend: "blend",
      bounce: "bounce",
      ceil: "ceil",
      clamp: "clamp",
      clampf: "clampf",
      clampi: "clampi",
      cross: "cross",
      cubic_interpolate: "cubicInterpolate",
      cubic_interpolate_in_time: "cubicInterpolateInTime",
      darkened: "darkened",
      direction_to: "directionTo",
      distance_squared_to: "distanceSquaredTo",
      distance_to: "distanceTo",
      dot: "dot",
      encloses: "encloses",
      exp: "exp",
      floor: "floor",
      expand: "expand",
      get_angle: "getAngle",
      get_area: "getArea",
      get_euler: "getEuler",
      get_axis: "getAxis",
      get_center: "getCenter",
      get_luminance: "getLuminance",
      grow: "grow",
      grow_individual: "growIndividual",
      grow_side: "growSide",
      has_area: "hasArea",
      has_point: "hasPoint",
      intersection: "intersection",
      intersects: "intersects",
      intersect_3: "intersect3",
      intersects_ray: "intersectsRay",
      intersects_segment: "intersectsSegment",
      inverse: "inverse",
      inverted: "inverted",
      is_equal_approx: "isEqualApprox",
      is_finite: "isFinite",
      is_normalized: "isNormalized",
      is_point_over: "isPointOver",
      is_zero_approx: "isZeroApprox",
      length: "length",
      length_squared: "lengthSquared",
      lerp: "lerp",
      lightened: "lightened",
      limit_length: "limitLength",
      log: "log",
      linear_to_srgb: "linearToSrgb",
      max: "max",
      maxf: "maxf",
      maxi: "maxi",
      max_axis_index: "maxAxisIndex",
      merge: "merge",
      min: "min",
      minf: "minf",
      mini: "mini",
      min_axis_index: "minAxisIndex",
      move_toward: "moveToward",
      normalized: "normalized",
      octahedron_encode: "octahedronEncode",
      orthogonal: "orthogonal",
      posmod: "posmod",
      posmodv: "posmodv",
      project: "project",
      reflect: "reflect",
      rotated: "rotated",
      round: "round",
      signed_angle_to: "signedAngleTo",
      sign: "sign",
      slide: "slide",
      slerp: "slerp",
      slerpni: "slerpni",
      spherical_cubic_interpolate: "sphericalCubicInterpolate",
      spherical_cubic_interpolate_in_time: "sphericalCubicInterpolateInTime",
      snapped: "snapped",
      snappedf: "snappedf",
      snappedi: "snappedi",
      srgb_to_linear: "srgbToLinear",
      to_html: "toHtml",
      to_rgba32: "toRgba32",
      to_argb32: "toArgb32",
      to_abgr32: "toAbgr32",
      to_rgba64: "toRgba64",
      to_argb64: "toArgb64",
      to_abgr64: "toAbgr64",
    };
    const emittedMethod = methodMap[method];
    if (emittedMethod === undefined) {
      throw new UnsupportedError(`cannot emit math method '${method}'`, expression.span);
    }
    return asType(`${object}.${emittedMethod}(${args.join(", ")})`, expression.type, expression.container);
  }
  if (expression.object.type === "packed") {
    if (method === "encode_var") {
      const offset = args[0];
      const valueExpression = expression.args[1];
      if (offset === undefined || valueExpression === undefined) {
        throw new UnsupportedError("PackedByteArray.encode_var is missing its arguments", expression.span);
      }
      const kindSpec = varToStrKind(valueExpression, expression.span);
      const allowObjects = args[2];
      return `${object}.encodeVar(${offset}, ${args[1]}, ${JSON.stringify(kindSpec)}${allowObjects === undefined ? "" : `, ${allowObjects}`})`;
    }
    const methodMap: Readonly<Record<string, string>> = {
      append: "append",
      append_array: "appendArray",
      bsearch: "bsearch",
      clear: "clear",
      count: "count",
      duplicate: "duplicate",
      erase: "erase",
      fill: "fill",
      find: "find",
      get: "get",
      has: "has",
      insert: "insert",
      is_empty: "isEmpty",
      push_back: "pushBack",
      remove_at: "removeAt",
      resize: "resize",
      reverse: "reverse",
      rfind: "rfind",
      set: "set",
      size: "size",
      slice: "slice",
      sort: "sort",
      to_byte_array: "toByteArray",
      hex_encode: "hexEncode",
      get_string_from_utf8: "getStringFromUtf8",
      encode_u8: "encodeU8",
      encode_u16: "encodeU16",
      encode_u32: "encodeU32",
      encode_s8: "encodeS8",
      encode_s16: "encodeS16",
      encode_s32: "encodeS32",
      decode_u8: "decodeU8",
      decode_u16: "decodeU16",
      decode_u32: "decodeU32",
      decode_s8: "decodeS8",
      decode_s16: "decodeS16",
      decode_s32: "decodeS32",
      to_int32_array: "toInt32Array",
      to_float32_array: "toFloat32Array",
      encode_float: "encodeFloat",
      encode_double: "encodeDouble",
      encode_half: "encodeHalf",
      encode_s64: "encodeS64",
      encode_u64: "encodeU64",
      decode_float: "decodeFloat",
      decode_double: "decodeDouble",
      decode_half: "decodeHalf",
      decode_s64: "decodeS64",
      decode_u64: "decodeU64",
      bswap16: "bswap16",
      bswap32: "bswap32",
      bswap64: "bswap64",
      get_string_from_ascii: "getStringFromAscii",
      get_string_from_utf16: "getStringFromUtf16",
      get_string_from_utf32: "getStringFromUtf32",
      get_string_from_wchar: "getStringFromWchar",
      to_int64_array: "toInt64Array",
      to_float64_array: "toFloat64Array",
      to_vector2_array: "toVector2Array",
      to_vector3_array: "toVector3Array",
      to_vector4_array: "toVector4Array",
      to_color_array: "toColorArray",
      decode_var: "decodeVar",
      decode_var_size: "decodeVarSize",
      has_encoded_var: "hasEncodedVar",
    };
    const emittedMethod = methodMap[method];
    if (emittedMethod === undefined) {
      throw new UnsupportedError(`cannot emit packed array method '${method}'`, expression.span);
    }
    const raw = `${object}.${emittedMethod}(${args.join(", ")})`;
    return expression.type === "void" ? raw : asType(raw, expression.type, expression.container);
  }
  if (expression.object.type === "nodePath") {
    switch (method) {
      case "get_name":
        return `$npName(${object}, ${first})`;
      case "get_name_count":
        return `$npNameCount(${object})`;
      case "get_subname":
        return `$npSubname(${object}, ${first})`;
      case "get_subname_count":
        return `$npSubnameCount(${object})`;
      case "get_concatenated_names":
        return `$npConcatenatedNames(${object})`;
      case "get_concatenated_subnames":
        return `$npConcatenatedSubnames(${object})`;
      case "is_absolute":
        return `$npIsAbsolute(${object})`;
      case "is_empty":
        return `$npIsEmpty(${object})`;
      case "slice":
        return args.length >= 2 ? `$npSlice(${object}, ${first}, ${second})` : `$npSlice(${object}, ${first}, 2147483647)`;
      case "get_as_property_path":
        return `$npPropertyPath(${object})`;
      default:
        throw new UnsupportedError(`cannot emit NodePath method '${method}'`, expression.span);
    }
  }
  if (expression.object.type === "string" || expression.object.type === "stringName") {
    switch (method) {
      case "length":
        return `${object}.length`;
      case "to_upper":
        return `gdStringUpper(${object})`;
      case "to_lower":
        return `gdStringLower(${object})`;
      case "substr":
        return `gdStringSubstr(${object}, ${first}, ${second === "" ? "-1" : second})`;
      case "replace":
        return `gdStringReplace(${object}, ${first}, ${second})`;
      case "find":
        return `gdStringFind(${object}, ${first})`;
      case "contains":
        return `gdStringContains(${object}, ${first})`;
      case "split":
        return `new GdArray(${object}.split(${first}), "String")`;
      case "begins_with":
        return `gdStringBeginsWith(${object}, ${first})`;
      case "ends_with":
        return `gdStringEndsWith(${object}, ${first})`;
      case "count":
        return `gdStringCount(${object}, ${first}, ${args[1] ?? "0"}, ${args[2] ?? "0"})`;
      case "countn":
        return `gdStringCountN(${object}, ${first}, ${args[1] ?? "0"}, ${args[2] ?? "0"})`;
      case "rfind":
        return `gdStringRfind(${object}, ${first}, ${args[1] ?? "-1"})`;
      case "rfindn":
        return `gdStringRfindN(${object}, ${first}, ${args[1] ?? "-1"})`;
      case "get_slice":
        return `gdStringGetSlice(${object}, ${first}, ${second})`;
      case "get_slice_count":
        return `gdStringGetSliceCount(${object}, ${first})`;
      case "trim_prefix":
        return `gdStringTrimPrefix(${object}, ${first})`;
      case "trim_suffix":
        return `gdStringTrimSuffix(${object}, ${first})`;
      case "left":
        return `gdStringLeft(${object}, ${first})`;
      case "right":
        return `gdStringRight(${object}, ${first})`;
      case "lpad":
        return `gdStringLpad(${object}, ${first}, ${args[1] ?? '" "'})`;
      case "rpad":
        return `gdStringRpad(${object}, ${first}, ${args[1] ?? '" "'})`;
      case "strip_edges":
        return `gdStringStripEdges(${object}, ${args[0] ?? "true"}, ${args[1] ?? "true"})`;
      case "lstrip":
        return `gdStringLstrip(${object}, ${first})`;
      case "rstrip":
        return `gdStringRstrip(${object}, ${first})`;
      case "pad_decimals":
        return `gdStringPadDecimals(${object}, ${first})`;
      case "pad_zeros":
        return `gdStringPadZeros(${object}, ${first})`;
      case "repeat":
        return `gdStringRepeat(${object}, ${first})`;
      case "reverse":
        return `gdStringReverse(${object})`;
      case "to_int":
        return `gdStringToInt(${object})`;
      case "to_float":
        return `gdStringToFloat(${object})`;
      case "is_empty":
        return `gdStringIsEmpty(${object})`;
      case "join":
        return `gdStringJoin(${object}, ${first}.values())`;
      case "split_floats":
        return `new GdPackedFloat64Array(gdStringSplitFloats(${object}, ${first}, ${args[1] ?? "true"}))`;
      case "hex_decode":
        return `new GdPackedByteArray(gdStringHexDecode(${object}))`;
      case "to_utf8_buffer":
        return `new GdPackedByteArray(gdStringToUtf8Buffer(${object}))`;
      case "uri_encode":
        return `gdStringUriEncode(${object})`;
      case "uri_decode":
        return `gdStringUriDecode(${object})`;
      case "md5_buffer":
        return `new GdPackedByteArray(gdStringMd5Bytes(${object}))`;
      case "md5_text":
        return `gdStringMd5Text(${object})`;
      case "sha1_buffer":
        return `new GdPackedByteArray(gdStringSha1Bytes(${object}))`;
      case "sha1_text":
        return `gdStringSha1Text(${object})`;
      case "sha256_buffer":
        return `new GdPackedByteArray(gdStringSha256Bytes(${object}))`;
      case "sha256_text":
        return `gdStringSha256Text(${object})`;
      case "format":
        return `gdStringFormat(${object}, ${first}, ${args[1] ?? '"{_}"'})`;
      case "hash":
        return `gdStringHash(${object})`;
      case "hex_to_int":
        return `gdStringHexToInt(${object})`;
      case "bin_to_int":
        return `gdStringBinToInt(${object})`;
      case "is_valid_hex_number":
        return `gdStringIsValidHexNumber(${object}, ${args[0] ?? "false"})`;
      case "to_ascii_buffer":
        return `new GdPackedByteArray(gdStringToAsciiBuffer(${object}))`;
      case "to_utf16_buffer":
        return `new GdPackedByteArray(gdStringToUtf16Buffer(${object}))`;
      case "to_utf32_buffer":
        return `new GdPackedByteArray(gdStringToUtf32Buffer(${object}))`;
      case "to_wchar_buffer":
        return `new GdPackedByteArray(gdStringToWcharBuffer(${object}))`;
      case "c_escape":
        return `gdStringCEscape(${object})`;
      case "c_unescape":
        return `gdStringCUnescape(${object})`;
      case "json_escape":
        return `gdStringJsonEscape(${object})`;
      case "xml_escape":
        return `gdStringXmlEscape(${object}, ${args[0] ?? "false"})`;
      case "xml_unescape":
        return `gdStringXmlUnescape(${object})`;
      case "strip_escapes":
        return `gdStringStripEscapes(${object})`;
      case "containsn":
        return `gdStringContainsN(${object}, ${first})`;
      case "findn":
        return `gdStringFindN(${object}, ${first}, ${args[1] ?? "0"})`;
      case "replacen":
        return `gdStringReplaceN(${object}, ${first}, ${args[1]})`;
      case "rsplit":
        return `new GdPackedStringArray(gdStringRsplit(${object}, ${args[0] ?? '""'}, ${args[1] ?? "true"}, ${args[2] ?? "0"}))`;
      case "get_slicec":
        return `gdStringGetSliceC(${object}, ${first}, ${args[1]})`;
      case "erase":
        return `gdStringErase(${object}, ${first}, ${args[1] ?? "1"})`;
      case "insert":
        return `gdStringInsert(${object}, ${first}, ${args[1]})`;
      case "remove_char":
        return `gdStringRemoveChar(${object}, ${first})`;
      case "remove_chars":
        return `gdStringRemoveChars(${object}, ${first})`;
      case "replace_char":
        return `gdStringReplaceChar(${object}, ${first}, ${args[1]})`;
      case "replace_chars":
        return `gdStringReplaceChars(${object}, ${first}, ${args[1]})`;
      case "unicode_at":
        return `gdStringUnicodeAt(${object}, ${first})`;
      case "match":
        return `gdStringMatch(${object}, ${first}, true)`;
      case "matchn":
        return `gdStringMatch(${object}, ${first}, false)`;
      case "bigrams":
        return `new GdPackedStringArray(gdStringBigrams(${object}))`;
      case "dedent":
        return `gdStringDedent(${object})`;
      case "indent":
        return `gdStringIndent(${object}, ${first})`;
      case "is_subsequence_of":
        return `gdStringIsSubsequenceOf(${object}, ${first}, false)`;
      case "is_subsequence_ofn":
        return `gdStringIsSubsequenceOf(${object}, ${first}, true)`;
      case "similarity":
        return `gdStringSimilarity(${object}, ${first})`;
      case "get_base_dir":
        return `gdStringGetBaseDir(${object})`;
      case "get_basename":
        return `gdStringGetBasename(${object})`;
      case "get_extension":
        return `gdStringGetExtension(${object})`;
      case "get_file":
        return `gdStringGetFile(${object})`;
      case "path_join":
        return `gdStringPathJoin(${object}, ${first})`;
      case "simplify_path":
        return `gdStringSimplifyPath(${object})`;
      case "is_absolute_path":
        return `gdStringIsAbsolutePath(${object})`;
      case "is_relative_path":
        return `gdStringIsRelativePath(${object})`;
      case "validate_node_name":
        return `gdStringValidateNodeName(${object})`;
      case "validate_filename":
        return `gdStringValidateFilename(${object})`;
      case "is_valid_filename":
        return `gdStringIsValidFilename(${object})`;
      case "is_valid_ascii_identifier":
      case "is_valid_identifier":
        return `gdStringIsValidAsciiIdentifier(${object})`;
      case "is_valid_html_color":
        return `gdStringIsValidHtmlColor(${object})`;
      case "uri_file_decode":
        return `gdStringUriFileDecode(${object})`;
      case "is_valid_unicode_identifier":
        return `gdStringIsValidUnicodeIdentifier(${object})`;
      case "is_valid_ip_address":
        return `gdStringIsValidIpAddress(${object})`;
      case "casecmp_to":
        return `gdStringCaseCompareTo(${object}, ${first}, false)`;
      case "nocasecmp_to":
        return `gdStringCaseCompareTo(${object}, ${first}, true)`;
      case "naturalcasecmp_to":
        return `gdStringNaturalCompare(${object}, ${first}, false, false)`;
      case "naturalnocasecmp_to":
        return `gdStringNaturalCompare(${object}, ${first}, true, false)`;
      case "filecasecmp_to":
        return `gdStringNaturalCompare(${object}, ${first}, false, true)`;
      case "filenocasecmp_to":
        return `gdStringNaturalCompare(${object}, ${first}, true, true)`;
      case "to_camel_case":
        return `gdStringToCamelCase(${object})`;
      case "to_pascal_case":
        return `gdStringToPascalCase(${object})`;
      case "to_snake_case":
        return `gdStringToSnakeCase(${object})`;
      case "to_kebab_case":
        return `gdStringToKebabCase(${object})`;
      case "capitalize":
        return `gdStringCapitalize(${object})`;
      case "is_valid_int":
        return `gdStringIsValidInt(${object})`;
      case "is_valid_float":
        return `gdStringIsValidFloat(${object})`;
    }
  }
  if (expression.object.type === "array") {
    const elementPositions: Readonly<Record<string, readonly number[]>> = {
      append: [0],
      push_front: [0],
      insert: [1],
      fill: [0],
      has: [0],
      erase: [0],
      count: [0],
      rfind: [0],
      bsearch: [0],
      bsearch_custom: [0],
    };
    const untyped = expression.object.container.elementType === "variant";
    const callbackArg = method === "bsearch_custom" ? expression.args[1] : expression.args[0];
    const callbackReturnsVariant =
      untyped && callbackArg?.type === "callable" && callbackArg.container.callableReturn === "variant";
    const elementArgs = elementPositions[method];
    const arrayArgs = expression.args.map((argument, index) => {
      if (untyped && elementArgs !== undefined && elementArgs.includes(index) && argument.type !== "variant") {
        return emitVariantOperand(argument);
      }
      return emitExpression(argument);
    });
    if (untyped && (method === "has" || method === "erase" || method === "count" || method === "rfind")) {
      const valueArg = arrayArgs[0];
      if (valueArg === undefined) {
        throw new UnsupportedError(`Array.${method} is missing its element argument`, expression.span);
      }
      switch (method) {
        case "has":
          return `$variantArrayHas(${object}, ${valueArg})`;
        case "erase":
          return `$variantArrayErase(${object}, ${valueArg})`;
        case "count":
          return `$variantArrayCount(${object}, ${valueArg})`;
        case "rfind":
          return `$variantArrayRfind(${object}, ${valueArg}, ${arrayArgs[1] ?? "undefined"})`;
      }
    }
    if (untyped && (method === "sort" || method === "min" || method === "max" || method === "bsearch")) {
      switch (method) {
        case "sort":
          return `$variantArraySort(${object})`;
        case "min":
          return `$variantArrayMin(${object}, false)`;
        case "max":
          return `$variantArrayMin(${object}, true)`;
        case "bsearch": {
          const valueArg = arrayArgs[0];
          if (valueArg === undefined) {
            throw new UnsupportedError("Array.bsearch is missing its element argument", expression.span);
          }
          return `$variantArrayBsearch(${object}, ${valueArg}, ${arrayArgs[1] ?? "true"})`;
        }
      }
    }
    const methodMap: Readonly<Record<string, string>> = {
      append: "append",
      size: "size",
      clear: "clear",
      has: "has",
      front: "front",
      back: "back",
      erase: "erase",
      sort: "sort",
      pop_back: "popBack",
      push_front: "pushFront",
      pop_front: "popFront",
      insert: "insert",
      remove_at: "removeAt",
      fill: "fill",
      resize: "resize",
      count: "count",
      rfind: "rfind",
      slice: "slice",
      duplicate: "duplicate",
      append_array: "appendArray",
      is_empty: "isEmpty",
      min: "min",
      max: "max",
      all: "all",
      any: "any",
      filter: "filter",
      map: "map",
      reduce: "reduce",
      bsearch: "bsearch",
      bsearch_custom: "bsearchCustom",
      sort_custom: "sortCustom",
      pick_random: "pickRandom",
      shuffle: "shuffle",
    };
    const emittedMethod = methodMap[method];
    if (emittedMethod !== undefined) {
      if (callbackReturnsVariant && (method === "all" || method === "any" || method === "filter")) {
        const fn = arrayArgs[0];
        if (fn !== undefined) {
          const raw = `${object}.${emittedMethod}((value: Variant) => $variantToBool((${fn})(value)))`;
          return expression.type === "void" ? raw : asType(raw, expression.type, expression.container);
        }
      }
      if (callbackReturnsVariant && method === "sort_custom") {
        const fn = arrayArgs[0];
        if (fn !== undefined) {
          return `${object}.sortCustom((left: Variant, right: Variant) => $variantToBool((${fn})(left, right)))`;
        }
      }
      if (callbackReturnsVariant && method === "bsearch_custom") {
        const valueArg = arrayArgs[0];
        const fn = arrayArgs[1];
        if (valueArg !== undefined && fn !== undefined) {
          const beforeArg = arrayArgs[2];
          const raw = `${object}.bsearchCustom(${valueArg}, (left: Variant, right: Variant) => $variantToBool((${fn})(left, right))${beforeArg === undefined ? "" : `, ${beforeArg}`})`;
          return expression.type === "void" ? raw : asType(raw, expression.type, expression.container);
        }
      }
      const raw = `${object}.${emittedMethod}(${arrayArgs.join(", ")})`;
      if (method === "reduce") {
        const callback = arrayArgs[0];
        const initial = arrayArgs[1];
        if (callback !== undefined && initial !== undefined) {
          return `(${object}.reduce((${callback} as never), ${initial}) as ${emitType(expression.type, expression.container)})`;
        }
      }
      if (method === "map") {
        const elementType = expression.container.elementType;
        if (elementType !== undefined && ["int", "float", "string", "bool", "null", "variant"].includes(elementType)) {
          return `new GdArray((${raw}).values(), "${elementKind(elementType)}")`;
        }
      }
      return expression.type === "void" ? raw : asType(raw, expression.type, expression.container);
    }
  }
  if (expression.object.type === "dict") {
    const untypedKey = expression.object.container.keyType === "variant";
    const untypedValue = expression.object.container.valueType === "variant";
    const dictArgs = expression.args.map((argument, index) => {
      if (untypedValue && method === "get" && index === 1 && argument.type !== "variant") {
        return emitVariantOperand(argument);
      }
      return emitExpression(argument);
    });
    if (untypedValue && method === "get") {
      const keyArg = dictArgs[0];
      if (keyArg === undefined) {
        throw new UnsupportedError("Dictionary.get is missing its key", expression.span);
      }
      return `$dictGetVariant(${object}, ${keyArg}, ${dictArgs[1] ?? "undefined"})`;
    }
    const methodMap: Readonly<Record<string, string>> = {
      keys: "keys",
      has: "has",
      values: "values",
      size: "size",
      get: "get",
      erase: "erase",
      is_empty: "isEmpty",
      merge: "merge",
      has_all: "hasAll",
      find_key: "findKey",
      duplicate: "duplicate",
      clear: "clear",
      get_or_add: "getOrAdd",
      merged: "merged",
      recursive_equal: "recursiveEqual",
      duplicate_deep: "duplicateDeep",
    };
    const emittedMethod = methodMap[method];
    if (emittedMethod !== undefined) {
      const raw = `${object}.${emittedMethod}(${dictArgs.join(", ")})`;
      if (method === "keys") {
        if (untypedKey) {
          return `new GdArray((${raw}).map((key) => $boxDictKey(key)), "Variant")`;
        }
        return `new GdArray(${raw}, "${elementKind(expression.container.elementType)}")`;
      }
      return expression.type === "void" ? raw : asType(raw, expression.type, expression.container);
    }
  }
  if (expression.object.type === "signal") {
    switch (method) {
      case "emit": {
        const params = expression.object.container.callableParams ?? [];
        const emittedArgs = expression.args.map((argument, index) => {
          const value =
            params[index] === "variant" && argument.type !== "variant"
              ? emitVariantOperand(argument)
              : emitExpression(argument);
          return `(${value} as never)`;
        });
        return `${object}.emit(${emittedArgs.join(", ")})`;
      }
      case "connect":
      case "disconnect":
      case "is_connected":
        return `${object}.${method}(${first} as never)`;
      default:
        throw new UnsupportedError(`cannot emit signal method '${method}'`, expression.span);
    }
  }
  if (expression.object.type === "class") {
    const callArgs = ["host", ...args].join(", ");
    return asType(`${object}.${method}(${callArgs})`, expression.type, expression.container);
  }
  if (expression.object.type === "file") {
    switch (method) {
      case "get_as_text":
        return `host.fs.readAll(${object})`;
      case "get_line":
        return `host.fs.readLine(${object})`;
      case "store_string":
        return `host.fs.storeString(${object}, ${first})`;
      case "close":
        return `host.fs.close(${object})`;
      case "get_length":
        return `host.fs.getLength(${object})`;
      case "eof_reached":
        return `host.fs.eofReached(${object})`;
      case "seek":
        return `host.fs.seek(${object}, ${first})`;
      case "seek_end":
        return `host.fs.seekEnd(${object}, ${args[0] ?? "0"})`;
      case "get_position":
        return `host.fs.getPosition(${object})`;
      case "flush":
        return `host.fs.flush(${object})`;
      case "get_error":
        return `host.fs.getError(${object})`;
      case "is_open":
        return `host.fs.isOpen(${object})`;
      case "get_path":
        return `host.fs.getPath(${object})`;
      case "get_path_absolute":
        return `host.fs.getPathAbsolute(${object})`;
      case "store_line":
        return `host.fs.storeLine(${object}, ${first})`;
      case "get_csv_line":
        return `new GdPackedStringArray(host.fs.readCsvLine(${object}, ${args[0] ?? '","'}))`;
      case "store_csv_line":
        return `host.fs.storeCsvLine(${object}, ${first}.values(), ${args[1] ?? '","'})`;
    }
  }
  if (expression.object.type === "dir") {
    switch (method) {
      case "dir_exists":
        return `host.fs.dirExists(${object}, ${first})`;
      case "file_exists":
        return `host.fs.dirFileExists(${object}, ${first})`;
      case "make_dir":
        return `host.fs.makeDir(${object}, ${first})`;
      case "make_dir_recursive":
        return `host.fs.makeDirRecursive(${object}, ${first})`;
      case "remove":
        return `host.fs.removeEntry(${object}, ${first})`;
      case "rename":
        return `host.fs.renameEntry(${object}, ${first}, ${second})`;
      case "get_files":
        return `new GdPackedStringArray(host.fs.listFiles(${object}))`;
      case "get_directories":
        return `new GdPackedStringArray(host.fs.listDirs(${object}))`;
      case "get_current_dir":
        return `host.fs.getCurrentDir(${object}, ${args[0] ?? "true"})`;
      case "current_is_dir":
        return `host.fs.currentIsDir(${object})`;
    }
  }
  throw new UnsupportedError(`cannot emit method '${method}'`, expression.span);
}

function emitComparand(expression: IrExpression): string {
  const value = emitExpression(expression);
  if (expression.type === "int" || expression.type === "float") {
    return `Number(${value})`;
  }
  return value;
}

function emitIndex(expression: IrIndex): string {
  if (expression.object.type === "dict" && expression.object.container.valueType === "variant") {
    return `$dictGetVariant(${emitExpression(expression.object)}, ${emitExpression(expression.index)}, undefined)`;
  }
  return asType(`${emitExpression(expression.object)}.get(${emitExpression(expression.index)})`, expression.type, expression.container);
}

function emitMathBinary(expression: Extract<IrExpression, { kind: "binary" }>): string {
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

function rectSetterName(member: string): string | undefined {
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

function godotTypeCode(type: IrType, container: ContainerTypeInfo): number | undefined {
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

interface FormatFlags {
  readonly left: boolean;
  readonly zero: boolean;
  readonly plus: boolean;
  readonly space: boolean;
}

type FormatSegment =
  | { readonly kind: "literal"; readonly text: string }
  | {
      readonly kind: "spec";
      readonly flags: FormatFlags;
      readonly width?: number;
      readonly precision?: number;
      readonly conversion: string;
    };

function parseStringFormat(format: string, span: SourceSpan): readonly FormatSegment[] {
  const segments: FormatSegment[] = [];
  let literal = "";
  let index = 0;
  while (index < format.length) {
    const char = format[index] ?? "";
    if (char !== "%") {
      literal += char;
      index += 1;
      continue;
    }
    if (format[index + 1] === "%") {
      literal += "%";
      index += 2;
      continue;
    }
    if (literal !== "") {
      segments.push({ kind: "literal", text: literal });
      literal = "";
    }
    index += 1;
    let left = false;
    let zero = false;
    let plus = false;
    let space = false;
    for (;;) {
      const flag = format[index];
      if (flag === "-") left = true;
      else if (flag === "0") zero = true;
      else if (flag === "+") plus = true;
      else if (flag === " ") space = true;
      else break;
      index += 1;
    }
    let widthText = "";
    while (/[0-9]/.test(format[index] ?? "")) {
      widthText += format[index];
      index += 1;
    }
    const width = widthText === "" ? undefined : Number(widthText);
    let precision: number | undefined;
    if (format[index] === ".") {
      index += 1;
      let precisionText = "";
      while (/[0-9]/.test(format[index] ?? "")) {
        precisionText += format[index];
        index += 1;
      }
      if (precisionText === "") {
        throw new UnsupportedError("invalid format precision", span);
      }
      precision = Number(precisionText);
    }
    const conversion = format[index];
    if (conversion === undefined) {
      throw new UnsupportedError("unterminated format specifier", span);
    }
    if (!["s", "d", "f", "x", "X", "o", "c"].includes(conversion)) {
      throw new UnsupportedError(`unsupported format specifier '%${conversion}'`, span);
    }
    index += 1;
    segments.push({
      kind: "spec",
      flags: { left, zero, plus, space },
      ...(width === undefined ? {} : { width }),
      ...(precision === undefined ? {} : { precision }),
      conversion,
    });
  }
  if (literal !== "") {
    segments.push({ kind: "literal", text: literal });
  }
  return segments;
}

function formatArgumentExpressions(right: IrExpression, count: number, span: SourceSpan): readonly IrExpression[] {
  if (right.type === "array") {
    if (right.kind === "arrayLiteral") {
      if (right.items.length !== count) {
        throw new UnsupportedError(`format string expects ${String(count)} argument(s), got ${String(right.items.length)}`, span);
      }
      return right.items;
    }
    const elementType = right.container.elementType ?? "null";
    const args: IrExpression[] = [];
    for (let index = 0; index < count; index += 1) {
      args.push({
        kind: "index",
        object: right,
        index: { kind: "intLiteral", value: index, type: "int", container: EMPTY_CONTAINER, span },
        type: elementType,
        container: EMPTY_CONTAINER,
        span,
      });
    }
    return args;
  }
  if (count === 0) {
    throw new UnsupportedError("format string has no conversions for a scalar argument", span);
  }
  if (count !== 1) {
    throw new UnsupportedError(`format string expects ${String(count)} arguments; pass an Array`, span);
  }
  return [right];
}

function emitStringFormat(expression: Extract<IrExpression, { kind: "binary" }>, span: SourceSpan): string {
  if (expression.left.kind !== "stringLiteral") {
    throw new UnsupportedError("String % formatting requires a literal format string", span);
  }
  const segments = parseStringFormat(expression.left.value, span);
  const specCount = segments.filter((segment) => segment.kind === "spec").length;
  const args = formatArgumentExpressions(expression.right, specCount, span);
  let argIndex = 0;
  const parts: string[] = [];
  for (const segment of segments) {
    if (segment.kind === "literal") {
      if (segment.text !== "") {
        parts.push(JSON.stringify(segment.text));
      }
      continue;
    }
    const arg = args[argIndex];
    argIndex += 1;
    if (arg === undefined) {
      throw new UnsupportedError("format string is missing an argument", span);
    }
    const emitted = emitExpression(arg);
    const sign = segment.flags.plus ? '"+"' : segment.flags.space ? '" "' : '""';
    let base: string;
    switch (segment.conversion) {
      case "s":
        base = emitValueArgument(arg);
        if (segment.precision !== undefined) {
          base = `(${base}).slice(0, ${String(segment.precision)})`;
        }
        break;
      case "d":
        if (arg.type !== "int" && arg.type !== "float") {
          throw new UnsupportedError("'%d' expects a numeric argument", span);
        }
        base = `$fmtInt(${emitted}, ${sign})`;
        break;
      case "f":
        if (arg.type !== "int" && arg.type !== "float") {
          throw new UnsupportedError("'%f' expects a numeric argument", span);
        }
        base = `$fmtFloat(${emitted}, ${String(segment.precision ?? 6)}, ${sign})`;
        break;
      case "x":
      case "X":
      case "o": {
        if (arg.type !== "int" && arg.type !== "float") {
          throw new UnsupportedError(`'%${segment.conversion}' expects a numeric argument`, span);
        }
        const radix = segment.conversion === "o" ? 8 : 16;
        const upper = segment.conversion === "X" ? "true" : "false";
        base = `$fmtRadix(${emitted}, ${String(radix)}, ${upper}, ${sign})`;
        break;
      }
      case "c":
        if (arg.type !== "int") {
          throw new UnsupportedError("'%c' expects an int argument", span);
        }
        base = `$fmtChar(${emitted})`;
        break;
      default:
        throw new UnsupportedError(`unsupported format specifier '%${segment.conversion}'`, span);
    }
    if (segment.width !== undefined) {
      const zero = segment.conversion !== "s" && segment.flags.zero && !segment.flags.left ? "true" : "false";
      const leftAlign = segment.flags.left ? "true" : "false";
      base = `$fmtPad(${base}, ${String(segment.width)}, ${zero}, ${leftAlign})`;
    }
    parts.push(base);
  }
  return parts.length === 0 ? '""' : `(${parts.join(" + ")})`;
}

function emitDynamicStringFormat(expression: Extract<IrExpression, { kind: "binary" }>): string {
  const format = emitExpression(expression.left);
  const right = expression.right;
  let args: string;
  if (right.type === "array") {
    if (right.kind === "arrayLiteral") {
      const items = right.items.map((item) => (item.type === "variant" ? emitExpression(item) : emitVariantOperand(item)));
      args = `[${items.join(", ")}]`;
    } else {
      args = `$toVariantArray(${emitExpression(right)})`;
    }
  } else {
    args = `[${right.type === "variant" ? emitExpression(right) : emitVariantOperand(right)}]`;
  }
  return `$formatPercent(${format}, ${args})`;
}

function emitExpression(expression: IrExpression): string {
  switch (expression.kind) {
    case "intLiteral":
      return String(expression.value);
    case "floatLiteral":
      return emitFloat(expression.value);
    case "stringLiteral":
      return JSON.stringify(expression.value);
    case "boolLiteral":
      return expression.value ? "true" : "false";
    case "nullLiteral":
      return "null";
    case "variableRef":
      if (expression.staticOwner !== undefined) {
        return `${expression.staticOwner}.${expression.name}`;
      }
      return expression.slot === -1 ? `this.${expression.name}` : expression.name;
    case "call":
      return expression.builtin ? emitBuiltinCall(expression) : `${expression.callee}(host${expression.args.length === 0 ? "" : `, ${expression.args.map(emitExpression).join(", ")}`})`;
    case "arrayLiteral": {
      const items =
        expression.container.elementType === "variant"
          ? expression.items.map((item) => (item.type === "variant" ? emitExpression(item) : emitVariantOperand(item)))
          : expression.items.map(emitExpression);
      return `new GdArray([${items.join(", ")}], "${elementKind(expression.container.elementType)}")`;
    }
    case "mathList":
      return `[${expression.items.map(emitExpression).join(", ")}]`;
    case "dictLiteral": {
      const valuesBoxed = expression.container.valueType === "variant";
      const entries = expression.entries
        .map((entry) => {
          const value =
            valuesBoxed && entry.value.type !== "variant" ? emitVariantOperand(entry.value) : emitExpression(entry.value);
          return `[${emitExpression(entry.key)}, ${value}]`;
        })
        .join(", ");
      return `new GdDict([${entries}], "${elementKind(expression.container.valueType)}")`;
    }
    case "index":
      return emitIndex(expression);
    case "memberCall":
      return emitMemberCall(expression);
    case "memberRef": {
      const object = emitExpression(expression.object);
      if (expression.object.type === "math") {
        const kind = expression.object.container.mathKind;
        if (kind === "rect2" || kind === "rect2i") {
          const capitalized = expression.member.charAt(0).toUpperCase() + expression.member.slice(1);
          return `${object}.get${capitalized}()`;
        }
      }
      return `${object}.${expression.member}`;
    }
    case "lambda": {
      const hasRest = expression.params.length > 0 && expression.params[expression.params.length - 1]?.rest === true;
      const restParam = hasRest ? expression.params[expression.params.length - 1] : undefined;
      const fixed = hasRest ? expression.params.slice(0, -1) : expression.params;
      const paramList = fixed.map(
        (param) =>
          `${param.name}: ${emitType(param.type, param.container)}${param.defaultValue === undefined ? "" : ` = ${emitExpression(param.defaultValue)}`}`,
      );
      if (restParam !== undefined) {
        paramList.push(`...$${restParam.name}: Variant[]`);
      }
      return [
        `((${paramList.join(", ")}): ${emitType(expression.returnType, EMPTY_CONTAINER)} => {`,
        ...(restParam === undefined
          ? []
          : [`  let ${restParam.name}: GdArray = new GdArray($${restParam.name}, "Variant");`]),
        ...emitStatements(expression.body, "  "),
        `})`,
      ].join("\n");
    }
    case "callableRef": {
      const hasRest = expression.params.length > 0 && expression.params[expression.params.length - 1]?.rest === true;
      const restParam = hasRest ? expression.params[expression.params.length - 1] : undefined;
      const fixed = hasRest ? expression.params.slice(0, -1) : expression.params;
      const paramList = fixed.map(
        (param) => `${param.name}${param.defaultValue === undefined ? "" : "?"}: ${emitType(param.type, param.container)}`,
      );
      const callArgList = ["host", ...fixed.map((param) => param.name)];
      if (restParam !== undefined) {
        paramList.push(`...${restParam.name}: Variant[]`);
        callArgList.push(`...${restParam.name}`);
      }
      const paramText = paramList.join(", ");
      const callArgs = callArgList.join(", ");
      if (expression.receiver === undefined) {
        const target = expression.className === undefined ? expression.name : `${expression.className}.${expression.name}`;
        return `((${paramText}) => ${target}(${callArgs}))`;
      }
      const receiver = emitExpression(expression.receiver);
      const receiverType = emitType(expression.receiver.type, expression.receiver.container);
      return `(($receiver: ${receiverType}) => ((${paramText}) => $receiver.${expression.name}(${callArgs})))(${receiver})`;
    }
    case "box":
      return emitBox(expression);
    case "copy":
      return `${emitExpression(expression.value)}.copy()`;
    case "unary": {
      const operand = emitExpression(expression.operand);
      if (expression.op === "await") {
        return operand;
      }
      if (expression.op === "not") {
        if (expression.operand.type === "variant") {
          return `(!$variantToBool(${operand}))`;
        }
        return `(!${operand})`;
      }
      if (expression.op === "~" && expression.operand.type !== "variant") {
        return `gdIntFromFloat(Number(~BigInt(${operand})))`;
      }
      if (expression.operand.type === "variant" && expression.op === "-") {
        return `$variantNeg(${operand})`;
      }
      if (expression.operand.type === "variant" && expression.op === "~") {
        return `$variantBitNot(${operand})`;
      }
      if (expression.operand.type === "math") {
        if (expression.op === "-") {
          return `${operand}.negate()`;
        }
        throw new UnsupportedError(`cannot emit unary '${expression.op}' on a math value`, expression.span);
      }
      return `(${expression.op}${operand})`;
    }
    case "binary": {
      if (expression.op === "%" && (expression.left.type === "string" || expression.left.type === "stringName")) {
        if (expression.left.kind === "stringLiteral") {
          return emitStringFormat(expression, expression.span);
        }
        return emitDynamicStringFormat(expression);
      }
      if (
        COMPARISON_OPS.includes(expression.op) &&
        (expression.left.type === "variant" || expression.right.type === "variant")
      ) {
        const left = emitVariantOperand(expression.left);
        const right = emitVariantOperand(expression.right);
        if (expression.op === "==") return `$variantEqualsValue(${left}, ${right})`;
        if (expression.op === "!=") return `(!$variantEqualsValue(${left}, ${right}))`;
        const compare = `$variantOrder(${left}, ${right})`;
        if (expression.op === "<") return `(${compare} < 0)`;
        if (expression.op === "<=") return `(${compare} <= 0)`;
        if (expression.op === ">") return `(${compare} > 0)`;
        return `(${compare} >= 0)`;
      }
      if (
        (expression.op === "and" || expression.op === "or") &&
        (expression.left.type === "variant" || expression.right.type === "variant")
      ) {
        const left = emitCondition(expression.left);
        const right = emitCondition(expression.right);
        return `((${left}) ${expression.op === "and" ? "&&" : "||"} (${right}))`;
      }
      if (
        (expression.op === "in" || expression.op === "not in") &&
        (expression.left.type === "variant" || expression.right.type === "variant")
      ) {
        const container = emitVariantOperand(expression.right);
        const value = emitVariantOperand(expression.left);
        const membership = `$variantIn(${container}, ${value})`;
        return expression.op === "in" ? membership : `(!${membership})`;
      }
      if (expression.op === "in" || expression.op === "not in") {
        const left = emitExpression(expression.left);
        const right = emitExpression(expression.right);
        const membership =
          expression.right.type === "string" ? `gdStringContains(${right}, ${left})` : `${right}.has(${left})`;
        return expression.op === "in" ? membership : `(!${membership})`;
      }
      if (expression.op === "**" && expression.type !== "variant") {
        const left = emitExpression(expression.left);
        const right = emitExpression(expression.right);
        if (expression.left.type === "int" && expression.right.type === "int") {
          return `gdIntFromFloat(Math.pow(${left}, ${right}))`;
        }
        return `Math.pow(${left}, ${right})`;
      }
      if (["&", "|", "^", "<<", ">>"].includes(expression.op) && expression.type !== "variant") {
        const left = emitExpression(expression.left);
        const right = emitExpression(expression.right);
        return `gdIntFromFloat(Number(BigInt(${left}) ${expression.op} BigInt(${right})))`;
      }
      if (expression.op !== "is" && expression.op !== "as" && (expression.left.type === "math" || expression.right.type === "math")) {
        return emitMathBinary(expression);
      }
      if (expression.left.type === "packed" && (expression.op === "==" || expression.op === "!=")) {
        const equals = `${emitExpression(expression.left)}.equals(${emitExpression(expression.right)})`;
        return expression.op === "==" ? equals : `(!${equals})`;
      }
      if (expression.op === "+" && expression.left.type === "packed") {
        return `${emitExpression(expression.left)}.concat(${emitExpression(expression.right)})`;
      }
      if (expression.op === "is" || expression.op === "as") {
        const value = emitExpression(expression.left);
        if (expression.right.type === "class") {
          const className = expression.right.container.className;
          if (className === undefined) {
            throw new UnsupportedError("type operator is missing its class", expression.span);
          }
          return expression.op === "is" ? `(${value} instanceof ${className})` : `(${value} as ${className})`;
        }
        if (expression.op === "is" && expression.left.type === "variant") {
          if (expression.right.type === "array") {
            const elementType = expression.right.container.elementType;
            if (elementType === undefined || elementType === "variant") {
              return `(variantTypeCode(${value}) === 28)`;
            }
            return `$variantIsTypedArray(${value}, "${elementKind(elementType)}")`;
          }
          if (expression.right.type === "dict") {
            const keyType = expression.right.container.keyType;
            const valueType = expression.right.container.valueType;
            const untypedKey = keyType === undefined || keyType === "variant";
            const untypedValue = valueType === undefined || valueType === "variant";
            if (untypedKey && untypedValue) {
              return `(variantTypeCode(${value}) === 27)`;
            }
            if (!untypedValue && valueType !== undefined) {
              return `$variantIsTypedDict(${value}, "${elementKind(valueType)}")`;
            }
            return `(variantTypeCode(${value}) === 27)`;
          }
          const code = godotTypeCode(expression.right.type, expression.right.container);
          if (code === undefined) {
            throw new UnsupportedError("cannot emit built-in type test for this type", expression.span);
          }
          return `(variantTypeCode(${value}) === ${String(code)})`;
        }
        if (expression.op === "as" && expression.left.type === "variant") {
          switch (expression.right.type) {
            case "int":
              return `$variantAsInt(${value})`;
            case "float":
              return `$variantAsFloat(${value})`;
            case "string":
              return `$variantAsString(${value})`;
            case "bool":
              return `$variantAsBool(${value})`;
            case "array":
              return `$variantAsArray(${value})`;
            case "dict":
              return `$variantAsDictionary(${value})`;
          }
        }
        throw new UnsupportedError("cannot emit this built-in type operator", expression.span);
      }
      if (expression.type === "variant") {
        const left = emitVariantOperand(expression.left);
        const right = emitVariantOperand(expression.right);
        switch (expression.op) {
          case "+":
            return `variantAdd(${left}, ${right})`;
          case "-":
            return `$variantSub(${left}, ${right})`;
          case "*":
            return `$variantMul(${left}, ${right})`;
          case "/":
            return `$variantDiv(${left}, ${right})`;
          case "%":
            return `$variantMod(${left}, ${right})`;
          case "**":
            return `$variantPow(${left}, ${right})`;
          case "&":
          case "|":
          case "^":
          case "<<":
          case ">>":
            return `$variantBitwise(${left}, ${right}, "${expression.op}")`;
          default:
            throw new UnsupportedError(`unsupported Variant binary operator '${expression.op}'`, expression.span);
        }
      }
      if (COMPARISON_OPS.includes(expression.op)) {
        const left = emitComparand(expression.left);
        const right = emitComparand(expression.right);
        const operator = expression.op === "==" ? "===" : expression.op === "!=" ? "!==" : expression.op;
        return `(${left} ${operator} ${right})`;
      }
      const left = emitExpression(expression.left);
      const right = emitExpression(expression.right);
      if (expression.left.type === "int" && expression.right.type === "int") {
        const helpers: Record<string, string> = { "+": "gdIntAdd", "-": "gdIntSub", "*": "gdIntMul", "/": "gdIntDiv" };
        const helper = helpers[expression.op];
        if (helper !== undefined) {
          return `${helper}(${left}, ${right})`;
        }
      }
      const operator = expression.op === "and" ? "&&" : expression.op === "or" ? "||" : expression.op;
      return `(${left} ${operator} ${right})`;
    }
    case "ternary":
      return `(${emitCondition(expression.condition)} ? ${emitExpression(expression.whenTrue)} : ${emitExpression(expression.whenFalse)})`;
  }
}

function emitCondition(expression: IrExpression): string {
  const value = emitExpression(expression);
  return expression.type === "variant" ? `$variantToBool(${value})` : value;
}

function emitStatements(statements: readonly IrStatement[], indent: string): string[] {
  const inner = `${indent}  `;
  const lines: string[] = [];
  for (const statement of statements) {
    switch (statement.kind) {
      case "expressionStatement":
        lines.push(`${indent}${emitExpression(statement.expression)};`);
        break;
      case "varDecl":
        if (statement.global === true) {
          if (statement.initializer !== undefined) {
            lines.push(`${indent}${statement.name} = ${emitExpression(statement.initializer)};`);
          }
        } else {
          lines.push(
            statement.initializer === undefined
              ? `${indent}let ${statement.name}: ${emitType(statement.type, statement.container)};`
              : `${indent}let ${statement.name}: ${emitType(statement.type, statement.container)} = ${emitExpression(statement.initializer)};`,
          );
        }
        break;
      case "constDecl":
        lines.push(`${indent}const ${statement.name}: ${emitType(statement.type, statement.container)} = ${emitExpression(statement.initializer)};`);
        break;
      case "assignment": {
        const value = emitExpression(statement.value);
        if (statement.target.kind === "variable") {
          if (statement.target.staticOwner !== undefined) {
            lines.push(`${indent}${statement.target.staticOwner}.${statement.target.name} = ${value};`);
          } else if (statement.target.slot === -1) {
            lines.push(`${indent}this.${statement.target.name} = ${value};`);
          } else {
            lines.push(`${indent}${statement.target.name} = ${value};`);
          }
        } else if (statement.target.kind === "member") {
          const object = emitExpression(statement.target.object);
          const objectKind = statement.target.object.type === "math" ? statement.target.object.container.mathKind : undefined;
          if (objectKind === "rect2" || objectKind === "rect2i") {
            const setter = rectSetterName(statement.target.member);
            if (setter === undefined) {
              throw new UnsupportedError(`cannot emit rect member assignment '${statement.target.member}'`, statement.span);
            }
            lines.push(`${indent}${object}.${setter}(${value});`);
          } else {
            let stored = value;
            if (statement.target.object.type === "math") {
              if (statement.target.type === "float") {
                stored = `gdFloat32(${value})`;
              } else if (statement.target.type === "int") {
                stored = `gdInt32(${value})`;
              }
            }
            lines.push(`${indent}${object}.${statement.target.member} = ${stored};`);
          }
        } else {
          lines.push(`${indent}${emitExpression(statement.target.object)}.set(${emitExpression(statement.target.index)}, ${value});`);
        }
        break;
      }
      case "if": {
        statement.branches.forEach((branch, index) => {
          const keyword = index === 0 ? "if" : "else if";
          lines.push(`${indent}${keyword} (${emitCondition(branch.condition)}) {`);
          lines.push(...emitStatements(branch.body, inner));
          lines.push(`${indent}}`);
        });
        if (statement.elseBody !== undefined) {
          lines.push(`${indent}else {`);
          lines.push(...emitStatements(statement.elseBody, inner));
          lines.push(`${indent}}`);
        }
        break;
      }
      case "while":
        lines.push(`${indent}while (${emitCondition(statement.condition)}) {`);
        lines.push(...emitStatements(statement.body, inner));
        lines.push(`${indent}}`);
        break;
      case "for": {
        const iterable = emitExpression(statement.iterable);
        if (statement.iterable.type === "int") {
          lines.push(`${indent}for (let ${statement.variable} = 0; ${statement.variable} < (${iterable}); ${statement.variable}++) {`);
        } else if (statement.iterable.type === "string") {
          lines.push(`${indent}for (const ${statement.variable} of (${iterable})) {`);
        } else {
          const raw =
            statement.iterable.type === "dict"
              ? statement.iterable.container.keyType === "variant"
                ? `gdDictKeys(${iterable}).map((key) => $boxDictKey(key))`
                : `gdDictKeys(${iterable})`
              : statement.iterable.type === "packed"
                ? `(${iterable}).values()`
                : statement.iterable.type === "variant"
                  ? `$variantIterable(${iterable})`
                  : `gdArrayValues(${iterable})`;
          const cast = `(${raw} as readonly ${emitType(statement.variableType, statement.container)}[])`;
          lines.push(`${indent}for (const ${statement.variable} of ${cast}) {`);
        }
        lines.push(...emitStatements(statement.body, inner));
        lines.push(`${indent}}`);
        break;
      }
      case "break":
        lines.push(`${indent}break;`);
        break;
      case "continue":
        lines.push(`${indent}continue;`);
        break;
      case "pass":
        lines.push(`${indent}// pass`);
        break;
      case "return":
        lines.push(statement.value === undefined ? `${indent}return;` : `${indent}return ${emitExpression(statement.value)};`);
        break;
    }
  }
  return lines;
}

function emitFunction(declaration: IrFunction, keyword = "function", indent = "", modifier = ""): string[] {
  const hasRest = declaration.params.length > 0 && declaration.params[declaration.params.length - 1]?.rest === true;
  const restParam = hasRest ? declaration.params[declaration.params.length - 1] : undefined;
  const fixed = hasRest ? declaration.params.slice(0, -1) : declaration.params;
  const params = [
    "host: Host",
    ...fixed.map((param) => {
      const base = `${param.name}: ${emitType(param.type, param.container)}`;
      return param.defaultValue === undefined ? base : `${base} = ${emitExpression(param.defaultValue)}`;
    }),
    ...(restParam === undefined ? [] : [`...$${restParam.name}: Variant[]`]),
  ];
  const prelude = [
    `${indent}  void host;`,
    ...(restParam === undefined
      ? []
      : [`${indent}  let ${restParam.name}: GdArray = new GdArray($${restParam.name}, "Variant");`]),
  ];
  return [
    `${indent}${modifier}${modifier === "" ? "" : " "}${keyword}${keyword === "" ? "" : " "}${declaration.name}(${params.join(", ")}): ${emitType(declaration.returnType, declaration.returnContainer)} {`,
    ...prelude,
    ...emitStatements(declaration.body, `${indent}  `),
    `${indent}}`,
    "",
  ];
}

function emitEnum(declaration: IrEnumDecl, indent = "", modifiers = ""): string[] {
  const entries = declaration.values.map((value) => `${value.name}: ${String(value.value)}`).join(", ");
  return [`${indent}${modifiers === "" ? "const " : modifiers}${declaration.name} = { ${entries} } as const;`, ""];
}

function emitClass(declaration: IrClassDecl): string[] {
  const classKeyword = declaration.abstract === true ? "abstract class" : "class";
  const header =
    declaration.extendsName === undefined
      ? `${classKeyword} ${declaration.name} {`
      : `${classKeyword} ${declaration.name} extends ${declaration.extendsName} {`;
  const fields = declaration.fields.map((field) => {
    const type = emitType(field.type, field.container);
    const modifier = field.constant === true ? "static readonly " : field.static === true ? "static " : "";
    if (field.initializer !== undefined) {
      return `  ${modifier}${field.name}: ${type} = ${emitExpression(field.initializer)};`;
    }
    const defaultValue =
      field.type === "int" || field.type === "float"
        ? "0"
        : field.type === "bool"
          ? "false"
          : field.type === "string"
            ? '""'
            : undefined;
    if (defaultValue === undefined) {
      return `  ${modifier}${field.name}!: ${type};`;
    }
    return `  ${modifier}${field.name}: ${type} = ${defaultValue};`;
  });
  const enums = declaration.enums.flatMap((item) => emitEnum(item, "  ", "static readonly "));
  const signals = declaration.signals.map((signal) => `  ${signal.name}: $GdSignal = new $GdSignal();`);
  const methods = declaration.methods.flatMap((method) => {
    if (method.abstract === true) {
      const modifiers = [
        "abstract",
        method.static === true ? "static" : "",
        method.override === true ? "override" : "",
      ].filter((item) => item !== "");
      const hasRest = method.params.length > 0 && method.params[method.params.length - 1]?.rest === true;
      const fixed = hasRest ? method.params.slice(0, -1) : method.params;
      const restParam = hasRest ? method.params[method.params.length - 1] : undefined;
      const params = [
        "host: Host",
        ...fixed.map((param) => {
          const base = `${param.name}${param.defaultValue === undefined ? "" : "?"}: ${emitType(param.type, param.container)}`;
          return base;
        }),
        ...(restParam === undefined ? [] : [`...${restParam.name}: Variant[]`]),
      ];
      return [`  ${modifiers.join(" ")} ${method.name}(${params.join(", ")}): ${emitType(method.returnType, method.returnContainer)};`];
    }
    const modifiers = [method.static === true ? "static" : "", method.override === true ? "override" : ""].filter(
      (item) => item !== "",
    );
    const lines = emitFunction(method, "", "  ", modifiers.join(" "));
    if (method.name === "_init" && declaration.extendsName !== undefined) {
      return ["  // @ts-ignore", ...lines];
    }
    return lines;
  });
  return [header, ...enums, ...signals, ...fields, ...methods, "}", ""];
}

interface ImportSets {
  readonly runtimeValues: Set<string>;
  readonly runtimeTypes: Set<string>;
  readonly containerValues: Set<string>;
  readonly containerTypes: Set<string>;
  nodePathHelpers: boolean;
  stringFormatHelpers: boolean;
  variantCastHelpers: boolean;
  variantFormatHelpers: boolean;
  variantArrayHelpers: boolean;
  variantDictHelpers: boolean;
  variantContainerHelpers: boolean;
  variantCompareHelpers: boolean;
  variantTruthHelpers: boolean;
  variantInHelpers: boolean;
  variantArithHelpers: boolean;
  variantMatchHelpers: boolean;
  variantIterHelpers: boolean;
  typeStringHelper: boolean;
  isSameHelper: boolean;
  signalType: boolean;
}

function addTypeHelpers(type: IrType, container: ContainerTypeInfo, sets: ImportSets): void {
  switch (type) {
    case "variant":
      sets.containerTypes.add("Variant");
      return;
    case "array":
      if (!sets.containerValues.has("GdArray")) {
        sets.containerTypes.add("GdArray");
      }
      if (container.elementType !== undefined) {
        addTypeHelpers(container.elementType, EMPTY_CONTAINER, sets);
      }
      return;
    case "dict":
      if (!sets.containerValues.has("GdDict")) {
        sets.containerTypes.add("GdDict");
      }
      if (container.keyType !== undefined) {
        addTypeHelpers(container.keyType, EMPTY_CONTAINER, sets);
      }
      if (container.valueType !== undefined) {
        addTypeHelpers(container.valueType, EMPTY_CONTAINER, sets);
      }
      return;
    case "file":
      sets.runtimeTypes.add("GdFileHandle");
      return;
    case "dir":
      sets.runtimeTypes.add("GdDirHandle");
      return;
    case "packed":
      sets.containerTypes.add(packedClass(container.packedKind));
      return;
    case "math":
      sets.containerTypes.add(mathClass(container.mathKind));
      return;
    case "signal":
      sets.signalType = true;
      return;
    default:
      return;
  }
}

function addBoxHelper(sourceType: IrType, sets: ImportSets): void {
  const helpers: Record<string, string> = {
    int: "variantInt",
    float: "variantFloat",
    string: "variantString",
    bool: "variantBool",
    null: "variantNull",
  };
  const helper = helpers[sourceType];
  if (helper !== undefined) {
    sets.containerValues.add(helper);
  }
}

function addValueArgumentHelpers(argument: IrExpression, sets: ImportSets): void {
  switch (argument.type) {
    case "int":
      sets.runtimeValues.add("gdFormatInt");
      break;
    case "float":
      sets.runtimeValues.add("gdFormatFloat");
      break;
    case "bool":
      sets.runtimeValues.add("gdFormatBool");
      break;
    case "null":
      sets.runtimeValues.add("gdFormatNull");
      break;
    case "variant":
      sets.containerValues.add("variantToPrint");
      break;
    case "array":
    case "dict":
      sets.containerValues.add("gdValueToPrint");
      break;
    case "string":
    case "void":
    case "packed":
    case "math":
      break;
  }
}

function collectExpressionHelpers(expression: IrExpression, sets: ImportSets): void {
  switch (expression.kind) {
    case "call":
      for (const argument of expression.args) {
        collectExpressionHelpers(argument, sets);
      }
      if (expression.builtin) {
        if (expression.callee.startsWith("Variant.")) {
          sets.variantMatchHelpers = true;
          sets.containerTypes.add("Variant");
          sets.containerValues.add("variantInt");
          sets.containerValues.add("variantFloat");
          sets.containerValues.add("variantString");
          sets.containerValues.add("variantBool");
          sets.containerValues.add("variantNull");
        }
        switch (expression.callee) {
          case "print":
          case "printerr":
          case "printraw":
          case "prints":
          case "printt":
            sets.runtimeValues.add(
              expression.callee === "print"
                ? "gdPrint"
                : expression.callee === "printerr"
                  ? "gdPrinterr"
                  : expression.callee === "printraw"
                    ? "gdPrintraw"
                    : expression.callee === "prints"
                      ? "gdPrints"
                      : "gdPrintt",
            );
            for (const argument of expression.args) {
              addValueArgumentHelpers(argument, sets);
            }
            break;
          case "type_string":
            sets.typeStringHelper = true;
            break;
          case "is_same":
            sets.isSameHelper = true;
            sets.containerTypes.add("Variant");
            for (const argument of expression.args) {
              if (argument.type !== "variant") {
                addBoxHelper(argument.type, sets);
              }
            }
            break;
          case "Array":
            sets.containerValues.add("GdArray");
            break;
          case "Dictionary":
            sets.containerValues.add("GdDict");
            break;
          case "str":
            for (const argument of expression.args) {
              addValueArgumentHelpers(argument, sets);
            }
            break;
          case "assert":
            if (expression.args.length === 1) {
              sets.runtimeValues.add("gdAssert");
            }
            if (expression.args[0]?.type === "variant") {
              sets.variantTruthHelpers = true;
              sets.containerTypes.add("Variant");
            }
            break;
          case "range":
            sets.containerValues.add("gdRange");
            break;
          case "int": {
            const argument = expression.args[0];
            if (argument?.type === "float") sets.runtimeValues.add("gdIntFromFloat");
            if (argument?.type === "string") sets.runtimeValues.add("gdIntFromString");
            if (argument?.type === "bool") sets.runtimeValues.add("gdIntFromBool");
            break;
          }
          case "float": {
            const argument = expression.args[0];
            if (argument?.type === "int") sets.runtimeValues.add("gdFloatFromInt");
            if (argument?.type === "string") sets.runtimeValues.add("gdFloatFromString");
            if (argument?.type === "bool") sets.runtimeValues.add("gdFloatFromBool");
            break;
          }
          case "typeof":
            if (expression.args[0]?.type === "variant") sets.containerValues.add("variantTypeCode");
            break;
          case "var_to_str":
            sets.containerValues.add("gdVarToStr");
            break;
          case "str_to_var":
            sets.containerValues.add("gdStrToVar");
            break;
          case "var_to_bytes":
            sets.containerValues.add("GdPackedByteArray");
            sets.containerValues.add("gdVarToBytes");
            break;
          case "bytes_to_var":
            sets.containerValues.add("gdBytesToVar");
            break;
          case "hash":
            sets.containerValues.add("gdHashValue");
            break;
          case "round":
          case "snapped":
            sets.runtimeValues.add("gdFloatRound");
            break;
          case "randomize":
          case "seed":
          case "randi":
          case "randf":
          case "randi_range":
          case "randf_range":
            sets.runtimeValues.add(
              expression.callee === "randomize"
                ? "gdRandomize"
                : expression.callee === "seed"
                  ? "gdSeed"
                  : expression.callee === "randi"
                    ? "gdRandi"
                    : expression.callee === "randf"
                      ? "gdRandf"
                      : expression.callee === "randi_range"
                        ? "gdRandiRange"
                        : "gdRandfRange",
            );
            break;
          case "PI":
          case "TAU":
          case "INF":
          case "NAN":
            sets.runtimeValues.add(`gd${expression.callee}`);
            break;
          case "roundf":
          case "roundi":
            sets.runtimeValues.add("gdFloatRound");
            break;
          case "snappedf":
          case "snappedi":
          case "posmod":
          case "fposmod":
          case "wrap":
          case "wrapf":
          case "wrapi":
          case "nearest_po2":
          case "step_decimals":
          case "is_zero_approx":
          case "is_equal_approx":
          case "inverse_lerp":
          case "smoothstep":
          case "move_toward":
          case "remap":
          case "pingpong":
          case "ease":
          case "bezier_interpolate":
          case "bezier_derivative":
          case "cubic_interpolate":
          case "cubic_interpolate_angle":
          case "cubic_interpolate_in_time":
          case "cubic_interpolate_angle_in_time":
          case "randfn":
            sets.runtimeValues.add(
              `gd${expression.callee
                .split("_")
                .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
                .join("")}`,
            );
            break;
          case "FileAccess.open":
            sets.runtimeValues.add("gdFileMode");
            break;
          case "FileAccess.get_md5":
            sets.runtimeValues.add("gdFileMd5Text");
            break;
          case "FileAccess.get_sha256":
            sets.runtimeValues.add("gdFileSha256Text");
            break;
          case "DirAccess.get_files_at":
            sets.containerValues.add("GdArray");
            break;
          case "Time.get_unix_time_from_datetime_dict":
          case "Time.get_datetime_dict_from_unix_time":
          case "Time.get_date_dict_from_unix_time":
          case "Time.get_time_dict_from_unix_time":
          case "Time.get_date_string_from_unix_time":
          case "Time.get_time_string_from_unix_time":
          case "Time.get_datetime_string_from_unix_time":
          case "Time.get_datetime_dict_from_system":
          case "Time.get_date_dict_from_system":
          case "Time.get_time_dict_from_system":
          case "Time.get_date_string_from_system":
          case "Time.get_time_string_from_system":
          case "Time.get_datetime_string_from_system":
          case "Time.get_time_zone_from_system": {
            const timeHelpers: Readonly<Record<string, string>> = {
              "Time.get_unix_time_from_datetime_dict": "gdTimeUnixFromDatetimeDict",
              "Time.get_datetime_dict_from_unix_time": "gdTimeDatetimeDictFromUnix",
              "Time.get_date_dict_from_unix_time": "gdTimeDateDictFromUnix",
              "Time.get_time_dict_from_unix_time": "gdTimeTimeDictFromUnix",
              "Time.get_date_string_from_unix_time": "gdTimeDateStringFromUnix",
              "Time.get_time_string_from_unix_time": "gdTimeTimeStringFromUnix",
              "Time.get_datetime_string_from_unix_time": "gdTimeDatetimeStringFromUnix",
              "Time.get_datetime_dict_from_system": "gdTimeDatetimeDictFromSystem",
              "Time.get_date_dict_from_system": "gdTimeDateDictFromSystem",
              "Time.get_time_dict_from_system": "gdTimeTimeDictFromSystem",
              "Time.get_date_string_from_system": "gdTimeDateStringFromSystem",
              "Time.get_time_string_from_system": "gdTimeTimeStringFromSystem",
              "Time.get_datetime_string_from_system": "gdTimeDatetimeStringFromSystem",
              "Time.get_time_zone_from_system": "gdTimeZoneFromSystem",
            };
            const helper = timeHelpers[expression.callee];
            if (helper !== undefined) {
              sets.containerValues.add(helper);
            }
            break;
          }
          case "JSON.stringify":
            sets.containerValues.add("gdJsonStringify");
            break;
          case "JSON.parse_string":
            sets.containerValues.add("gdJsonParse");
            break;
          case "Vector2":
          case "Vector2i":
          case "Vector3":
          case "Vector3i":
          case "Vector4":
          case "Vector4i":
          case "Plane":
          case "Quaternion":
          case "Rect2":
          case "Rect2i":
          case "Color":
            sets.containerValues.add(mathClass(expression.container.mathKind));
            break;
          case "Vector3.octahedron_decode":
            sets.containerValues.add("gdVector3OctahedronDecode");
            break;
          case "String.chr":
            sets.runtimeValues.add("gdStringChr");
            break;
          case "String.num":
            sets.runtimeValues.add("gdStringNum");
            break;
          case "String.num_int64":
            sets.runtimeValues.add("gdStringNumInt64");
            break;
          case "String.num_uint64":
            sets.runtimeValues.add("gdStringNumUint64");
            break;
          case "String.num_scientific":
            sets.runtimeValues.add("gdStringNumScientific");
            break;
          case "String.humanize_size":
            sets.runtimeValues.add("gdStringHumanizeSize");
            break;
          case "Vector2.from_angle":
            sets.containerValues.add("gdVector2FromAngle");
            break;
          case "Quaternion.from_euler":
            sets.containerValues.add("gdQuaternionFromEuler");
            sets.containerValues.add("GdQuaternion");
            break;
          case "Color.hex":
          case "Color.hex64":
          case "Color.html":
          case "Color.from_string":
          case "Color.from_rgba8":
          case "Color.html_is_valid":
          case "Color.from_hsv":
          case "Color.from_rgbe9995":
          case "Color.from_ok_hsl":
            sets.containerValues.add("GdColor");
            break;
          case "PackedStringArray":
          case "PackedInt32Array":
          case "PackedFloat32Array":
          case "PackedByteArray":
          case "PackedInt64Array":
          case "PackedFloat64Array":
          case "PackedVector2Array":
          case "PackedVector3Array":
          case "PackedVector4Array":
          case "PackedColorArray":
            sets.containerValues.add(packedClass(expression.container.packedKind));
            if (expression.args[0]?.type === "array" && expression.args[0]?.kind !== "mathList") {
              sets.containerValues.add("gdArrayValues");
            }
            break;
        }
      }
      break;
    case "arrayLiteral":
      sets.containerValues.add("GdArray");
      for (const item of expression.items) {
        if (expression.container.elementType === "variant" && item.type !== "variant") {
          addBoxHelper(item.type, sets);
        }
        collectExpressionHelpers(item, sets);
      }
      break;
    case "mathList":
      for (const item of expression.items) {
        collectExpressionHelpers(item, sets);
      }
      break;
    case "dictLiteral":
      sets.containerValues.add("GdDict");
      for (const entry of expression.entries) {
        collectExpressionHelpers(entry.key, sets);
        if (expression.container.valueType === "variant" && entry.value.type !== "variant") {
          addBoxHelper(entry.value.type, sets);
        }
        collectExpressionHelpers(entry.value, sets);
      }
      break;
    case "index":
      addTypeHelpers(expression.type, expression.container, sets);
      collectExpressionHelpers(expression.object, sets);
      collectExpressionHelpers(expression.index, sets);
      if (expression.object.type === "dict" && expression.object.container.valueType === "variant") {
        sets.variantDictHelpers = true;
        sets.containerValues.add("GdDict");
        sets.containerTypes.add("Variant");
        sets.containerValues.add("variantInt");
        sets.containerValues.add("variantString");
        sets.containerValues.add("variantNull");
      }
      break;
    case "memberCall":
      collectExpressionHelpers(expression.object, sets);
      for (const argument of expression.args) {
        collectExpressionHelpers(argument, sets);
      }
      if (expression.object.type === "array" && expression.object.container.elementType === "variant") {
        const positions: Readonly<Record<string, readonly number[]>> = {
          append: [0],
          push_front: [0],
          insert: [1],
          fill: [0],
          has: [0],
          erase: [0],
          count: [0],
          rfind: [0],
          bsearch: [0],
          bsearch_custom: [0],
        };
        const elementPositions = positions[expression.method];
        if (elementPositions !== undefined) {
          for (const index of elementPositions) {
            const argument = expression.args[index];
            if (argument !== undefined && argument.type !== "variant") {
              addBoxHelper(argument.type, sets);
            }
          }
        }
        if (
          expression.method === "has" ||
          expression.method === "erase" ||
          expression.method === "count" ||
          expression.method === "rfind" ||
          expression.method === "sort" ||
          expression.method === "min" ||
          expression.method === "max" ||
          expression.method === "bsearch"
        ) {
          sets.variantArrayHelpers = true;
          sets.containerTypes.add("Variant");
          sets.containerValues.add("GdArray");
          sets.containerValues.add("variantNull");
        }
        if (expression.method === "map") {
          const elementType = expression.container.elementType;
          if (elementType !== undefined && ["int", "float", "string", "bool", "null", "variant"].includes(elementType)) {
            sets.containerValues.add("GdArray");
          }
        }
        if (
          expression.method === "all" ||
          expression.method === "any" ||
          expression.method === "filter" ||
          expression.method === "sort_custom" ||
          expression.method === "bsearch_custom"
        ) {
          const callback = expression.method === "bsearch_custom" ? expression.args[1] : expression.args[0];
          if (callback?.type === "callable" && callback.container.callableReturn === "variant") {
            sets.variantTruthHelpers = true;
            sets.containerTypes.add("Variant");
          }
        }
      }
      if (expression.object.type === "signal" && expression.method === "emit") {
        const params = expression.object.container.callableParams ?? [];
        for (let index = 0; index < expression.args.length; index += 1) {
          const argument = expression.args[index];
          if (argument !== undefined && params[index] === "variant" && argument.type !== "variant") {
            addBoxHelper(argument.type, sets);
          }
        }
      }
      if (expression.object.type === "dict") {
        const untypedKey = expression.object.container.keyType === "variant";
        const untypedValue = expression.object.container.valueType === "variant";
        if (untypedKey && expression.method === "keys") {
          sets.variantDictHelpers = true;
          sets.containerTypes.add("Variant");
          sets.containerValues.add("variantInt");
          sets.containerValues.add("variantString");
          sets.containerValues.add("variantNull");
        }
        if (untypedValue && expression.method === "get") {
          sets.variantDictHelpers = true;
          sets.containerTypes.add("Variant");
          sets.containerValues.add("GdDict");
          sets.containerValues.add("variantInt");
          sets.containerValues.add("variantString");
          sets.containerValues.add("variantNull");
          const fallback = expression.args[1];
          if (fallback !== undefined && fallback.type !== "variant") {
            addBoxHelper(fallback.type, sets);
          }
        }
      }
      if (expression.object.type === "nodePath") {
        sets.nodePathHelpers = true;
      }
      if (expression.object.type === "string" || expression.object.type === "stringName") {
        const helpers: Record<string, string> = {
          to_upper: "gdStringUpper",
          to_lower: "gdStringLower",
          substr: "gdStringSubstr",
          replace: "gdStringReplace",
          find: "gdStringFind",
          contains: "gdStringContains",
          begins_with: "gdStringBeginsWith",
          ends_with: "gdStringEndsWith",
          count: "gdStringCount",
          countn: "gdStringCountN",
          rfind: "gdStringRfind",
          rfindn: "gdStringRfindN",
          get_slice: "gdStringGetSlice",
          get_slice_count: "gdStringGetSliceCount",
          trim_prefix: "gdStringTrimPrefix",
          trim_suffix: "gdStringTrimSuffix",
          left: "gdStringLeft",
          right: "gdStringRight",
          lpad: "gdStringLpad",
          rpad: "gdStringRpad",
          strip_edges: "gdStringStripEdges",
          lstrip: "gdStringLstrip",
          rstrip: "gdStringRstrip",
          pad_decimals: "gdStringPadDecimals",
          pad_zeros: "gdStringPadZeros",
          repeat: "gdStringRepeat",
          reverse: "gdStringReverse",
          to_int: "gdStringToInt",
          to_float: "gdStringToFloat",
          is_empty: "gdStringIsEmpty",
          join: "gdStringJoin",
          split_floats: "gdStringSplitFloats",
          hex_decode: "gdStringHexDecode",
          to_utf8_buffer: "gdStringToUtf8Buffer",
          uri_encode: "gdStringUriEncode",
          uri_decode: "gdStringUriDecode",
          md5_buffer: "gdStringMd5Bytes",
          md5_text: "gdStringMd5Text",
          sha1_buffer: "gdStringSha1Bytes",
          sha1_text: "gdStringSha1Text",
          sha256_buffer: "gdStringSha256Bytes",
          sha256_text: "gdStringSha256Text",
          hash: "gdStringHash",
          hex_to_int: "gdStringHexToInt",
          bin_to_int: "gdStringBinToInt",
          is_valid_hex_number: "gdStringIsValidHexNumber",
          to_ascii_buffer: "gdStringToAsciiBuffer",
          to_utf16_buffer: "gdStringToUtf16Buffer",
          to_utf32_buffer: "gdStringToUtf32Buffer",
          to_wchar_buffer: "gdStringToWcharBuffer",
          to_camel_case: "gdStringToCamelCase",
          to_pascal_case: "gdStringToPascalCase",
          to_snake_case: "gdStringToSnakeCase",
          to_kebab_case: "gdStringToKebabCase",
          capitalize: "gdStringCapitalize",
          is_valid_int: "gdStringIsValidInt",
          is_valid_float: "gdStringIsValidFloat",
          c_escape: "gdStringCEscape",
          c_unescape: "gdStringCUnescape",
          json_escape: "gdStringJsonEscape",
          xml_escape: "gdStringXmlEscape",
          xml_unescape: "gdStringXmlUnescape",
          strip_escapes: "gdStringStripEscapes",
          containsn: "gdStringContainsN",
          findn: "gdStringFindN",
          replacen: "gdStringReplaceN",
          rsplit: "gdStringRsplit",
          get_slicec: "gdStringGetSliceC",
          erase: "gdStringErase",
          insert: "gdStringInsert",
          remove_char: "gdStringRemoveChar",
          remove_chars: "gdStringRemoveChars",
          replace_char: "gdStringReplaceChar",
          replace_chars: "gdStringReplaceChars",
          unicode_at: "gdStringUnicodeAt",
          match: "gdStringMatch",
          matchn: "gdStringMatch",
          bigrams: "gdStringBigrams",
          dedent: "gdStringDedent",
          indent: "gdStringIndent",
          is_subsequence_of: "gdStringIsSubsequenceOf",
          is_subsequence_ofn: "gdStringIsSubsequenceOf",
          similarity: "gdStringSimilarity",
          get_base_dir: "gdStringGetBaseDir",
          get_basename: "gdStringGetBasename",
          get_extension: "gdStringGetExtension",
          get_file: "gdStringGetFile",
          path_join: "gdStringPathJoin",
          simplify_path: "gdStringSimplifyPath",
          is_absolute_path: "gdStringIsAbsolutePath",
          is_relative_path: "gdStringIsRelativePath",
          validate_node_name: "gdStringValidateNodeName",
          validate_filename: "gdStringValidateFilename",
          is_valid_filename: "gdStringIsValidFilename",
          is_valid_ascii_identifier: "gdStringIsValidAsciiIdentifier",
          is_valid_identifier: "gdStringIsValidAsciiIdentifier",
          is_valid_html_color: "gdStringIsValidHtmlColor",
          uri_file_decode: "gdStringUriFileDecode",
          is_valid_unicode_identifier: "gdStringIsValidUnicodeIdentifier",
          is_valid_ip_address: "gdStringIsValidIpAddress",
          casecmp_to: "gdStringCaseCompareTo",
          nocasecmp_to: "gdStringCaseCompareTo",
          naturalcasecmp_to: "gdStringNaturalCompare",
          naturalnocasecmp_to: "gdStringNaturalCompare",
          filecasecmp_to: "gdStringNaturalCompare",
          filenocasecmp_to: "gdStringNaturalCompare",
        };
        const helper = helpers[expression.method];
        if (helper !== undefined) sets.runtimeValues.add(helper);
        if (expression.method === "format") sets.containerValues.add("gdStringFormat");
        if (expression.method === "rsplit" || expression.method === "bigrams") sets.containerValues.add("GdPackedStringArray");
        if (expression.method === "split") sets.containerValues.add("GdArray");
        if (expression.method === "split_floats") sets.containerValues.add("GdPackedFloat64Array");
        if (
          expression.method === "hex_decode" ||
          expression.method === "to_utf8_buffer" ||
          expression.method === "to_ascii_buffer" ||
          expression.method === "to_utf16_buffer" ||
          expression.method === "to_utf32_buffer" ||
          expression.method === "to_wchar_buffer" ||
          expression.method === "md5_buffer" ||
          expression.method === "sha1_buffer" ||
          expression.method === "sha256_buffer"
        ) {
          sets.containerValues.add("GdPackedByteArray");
        }
      }
      if (expression.object.type === "dict" && expression.method === "keys") {
        sets.containerValues.add("GdArray");
      }
      if (expression.object.type === "packed" && expression.type === "packed") {
        addTypeHelpers(expression.type, expression.container, sets);
      }
      if (expression.object.type === "math") {
        addTypeHelpers(expression.type, expression.container, sets);
      }
      if (expression.object.type === "file" && expression.method === "get_csv_line") {
        sets.containerValues.add("GdPackedStringArray");
      }
      if (expression.object.type === "dir" && (expression.method === "get_files" || expression.method === "get_directories")) {
        sets.containerValues.add("GdPackedStringArray");
      }
      const castMethods: readonly string[] = [
        "front",
        "back",
        "pop_back",
        "pop_front",
        "min",
        "max",
        "slice",
        "duplicate",
        "filter",
        "map",
        "find_key",
        "values",
        "get",
        "pick_random",
        "get_or_add",
        "merged",
        "duplicate_deep",
      ];
      if (castMethods.includes(expression.method)) {
        addTypeHelpers(expression.type, expression.container, sets);
      }
      break;
    case "lambda":
      for (const param of expression.params) {
        addTypeHelpers(param.type, param.container, sets);
        if (param.defaultValue !== undefined) collectExpressionHelpers(param.defaultValue, sets);
      }
      if (expression.params.some((param) => param.rest === true)) sets.containerValues.add("GdArray");
      collectStatementHelpers(expression.body, sets);
      break;
    case "callableRef":
      if (expression.receiver !== undefined) {
        collectExpressionHelpers(expression.receiver, sets);
      }
      for (const param of expression.params) {
        addTypeHelpers(param.type, param.container, sets);
        if (param.defaultValue !== undefined) collectExpressionHelpers(param.defaultValue, sets);
      }
      break;
    case "box":
      addBoxHelper(expression.sourceType, sets);
      collectExpressionHelpers(expression.value, sets);
      break;
    case "copy":
      collectExpressionHelpers(expression.value, sets);
      break;
    case "unary":
      if (expression.op === "~") {
        sets.runtimeValues.add("gdIntFromFloat");
      }
      if (expression.operand.type === "variant") {
        if (expression.op === "not") {
          sets.variantTruthHelpers = true;
          sets.containerTypes.add("Variant");
        } else if (expression.op === "-" || expression.op === "~") {
          sets.variantArithHelpers = true;
          sets.containerTypes.add("Variant");
          sets.containerValues.add("variantInt");
          sets.containerValues.add("variantFloat");
        }
      }
      collectExpressionHelpers(expression.operand, sets);
      break;
    case "binary":
      if (expression.op === "%" && (expression.left.type === "string" || expression.left.type === "stringName")) {
        sets.stringFormatHelpers = true;
        if (expression.left.kind === "stringLiteral") {
          const segments = parseStringFormat(expression.left.value, expression.span);
          const specs = segments.filter(
            (segment): segment is Extract<FormatSegment, { kind: "spec" }> => segment.kind === "spec",
          );
          const args = formatArgumentExpressions(expression.right, specs.length, expression.span);
          let argIndex = 0;
          for (const spec of specs) {
            const arg = args[argIndex];
            argIndex += 1;
            if (arg === undefined) {
              continue;
            }
            if (spec.conversion === "s") {
              addValueArgumentHelpers(arg, sets);
            }
            collectExpressionHelpers(arg, sets);
          }
        } else {
          sets.variantFormatHelpers = true;
          sets.containerTypes.add("Variant");
          sets.containerValues.add("variantToPrint");
          sets.containerValues.add("GdArray");
          sets.containerValues.add("variantInt");
          sets.containerValues.add("variantFloat");
          sets.containerValues.add("variantString");
          sets.containerValues.add("variantBool");
          sets.containerValues.add("variantNull");
          const right = expression.right;
          if (right.type === "array" && right.kind === "arrayLiteral") {
            for (const item of right.items) {
              if (item.type !== "variant") {
                addBoxHelper(item.type, sets);
              }
              collectExpressionHelpers(item, sets);
            }
          } else if (right.type !== "array") {
            if (right.type !== "variant") {
              addBoxHelper(right.type, sets);
            }
            collectExpressionHelpers(right, sets);
          } else {
            collectExpressionHelpers(right, sets);
          }
        }
        break;
      }
      if (
        ["==", "!=", "<", "<=", ">", ">="].includes(expression.op) &&
        (expression.left.type === "variant" || expression.right.type === "variant")
      ) {
        sets.variantCompareHelpers = true;
        sets.containerTypes.add("Variant");
        if (expression.left.type !== "variant") {
          addBoxHelper(expression.left.type, sets);
        }
        if (expression.right.type !== "variant") {
          addBoxHelper(expression.right.type, sets);
        }
      }
      if (
        (expression.op === "and" || expression.op === "or") &&
        (expression.left.type === "variant" || expression.right.type === "variant")
      ) {
        if (expression.left.type === "variant" || expression.right.type === "variant") {
          sets.variantTruthHelpers = true;
          sets.containerTypes.add("Variant");
        }
      }
      if (
        (expression.op === "in" || expression.op === "not in") &&
        (expression.left.type === "variant" || expression.right.type === "variant")
      ) {
        sets.variantInHelpers = true;
        sets.containerTypes.add("Variant");
        sets.containerTypes.add("GdVector2");
        sets.containerTypes.add("GdVector3");
        sets.containerTypes.add("GdVector4");
        sets.containerTypes.add("GdColor");
        sets.containerValues.add("variantInt");
        sets.containerValues.add("variantFloat");
        sets.containerValues.add("variantString");
        if (expression.left.type !== "variant") {
          addBoxHelper(expression.left.type, sets);
        }
        if (expression.right.type !== "variant") {
          addBoxHelper(expression.right.type, sets);
        }
      }
      if ((expression.op === "is" || expression.op === "as") && expression.left.type === "variant" && expression.right.type !== "class") {
        sets.containerTypes.add("Variant");
        if (expression.op === "is") {
          const target = expression.right;
          let typedContainer = false;
          if (target.type === "array") {
            const elementType = target.container.elementType;
            typedContainer = elementType !== undefined && elementType !== "variant";
          } else if (target.type === "dict") {
            const valueType = target.container.valueType;
            typedContainer = valueType !== undefined && valueType !== "variant";
          }
          if (typedContainer) {
            sets.variantContainerHelpers = true;
            sets.containerValues.add("GdArray");
            sets.containerValues.add("GdDict");
          } else {
            sets.containerValues.add("variantTypeCode");
          }
        } else {
          const target = expression.right;
          if (target.type === "array" || target.type === "dict") {
            sets.variantContainerHelpers = true;
            sets.containerValues.add("GdArray");
            sets.containerValues.add("GdDict");
          } else {
            sets.variantCastHelpers = true;
          }
        }
      }
      if ((expression.op === "in" || expression.op === "not in") && expression.right.type === "string") {
        sets.runtimeValues.add("gdStringContains");
      }
      if (
        (expression.op === "**" && expression.left.type === "int" && expression.right.type === "int") ||
        ((expression.op === "&" ||
          expression.op === "|" ||
          expression.op === "^" ||
          expression.op === "<<" ||
          expression.op === ">>") &&
          expression.type !== "variant")
      ) {
        sets.runtimeValues.add("gdIntFromFloat");
      }
      if (expression.type === "variant") {
        if (expression.op === "+") {
          sets.containerValues.add("variantAdd");
        } else if (
          expression.op === "-" ||
          expression.op === "*" ||
          expression.op === "/" ||
          expression.op === "%" ||
          expression.op === "**" ||
          expression.op === "&" ||
          expression.op === "|" ||
          expression.op === "^" ||
          expression.op === "<<" ||
          expression.op === ">>"
        ) {
          sets.variantArithHelpers = true;
          sets.containerTypes.add("Variant");
          sets.containerValues.add("variantInt");
          sets.containerValues.add("variantFloat");
        }
        for (const operand of [expression.left, expression.right]) {
          if (operand.type !== "variant") {
            addBoxHelper(operand.type, sets);
          }
          collectExpressionHelpers(operand, sets);
        }
      } else {
        if (expression.left.type === "int" && expression.right.type === "int") {
          const helpers: Record<string, string> = { "+": "gdIntAdd", "-": "gdIntSub", "*": "gdIntMul", "/": "gdIntDiv" };
          const helper = helpers[expression.op];
          if (helper !== undefined) {
            sets.runtimeValues.add(helper);
          }
        }
        collectExpressionHelpers(expression.left, sets);
        collectExpressionHelpers(expression.right, sets);
      }
      break;
    case "ternary":
      if (expression.condition.type === "variant") {
        sets.variantTruthHelpers = true;
        sets.containerTypes.add("Variant");
      }
      collectExpressionHelpers(expression.condition, sets);
      collectExpressionHelpers(expression.whenTrue, sets);
      collectExpressionHelpers(expression.whenFalse, sets);
      break;
    case "intLiteral":
    case "floatLiteral":
    case "stringLiteral":
    case "boolLiteral":
    case "nullLiteral":
    case "variableRef":
      break;
  }
}

function collectStatementHelpers(statements: readonly IrStatement[], sets: ImportSets): void {
  for (const statement of statements) {
    switch (statement.kind) {
      case "expressionStatement":
        collectExpressionHelpers(statement.expression, sets);
        break;
      case "assignment":
        if (statement.target.kind === "index") {
          collectExpressionHelpers(statement.target.object, sets);
          collectExpressionHelpers(statement.target.index, sets);
        } else if (statement.target.kind === "member") {
          collectExpressionHelpers(statement.target.object, sets);
          const objectKind = statement.target.object.type === "math" ? statement.target.object.container.mathKind : undefined;
          if (objectKind !== "rect2" && objectKind !== "rect2i") {
            if (statement.target.type === "float") {
              sets.runtimeValues.add("gdFloat32");
            } else if (statement.target.type === "int") {
              sets.runtimeValues.add("gdInt32");
            }
          }
        }
        collectExpressionHelpers(statement.value, sets);
        break;
      case "varDecl":
      case "constDecl":
        addTypeHelpers(statement.type, statement.container, sets);
        if (statement.initializer !== undefined) {
          collectExpressionHelpers(statement.initializer, sets);
        }
        break;
      case "if":
        for (const branch of statement.branches) {
          if (branch.condition.type === "variant") {
            sets.variantTruthHelpers = true;
            sets.containerTypes.add("Variant");
          }
          collectExpressionHelpers(branch.condition, sets);
          collectStatementHelpers(branch.body, sets);
        }
        if (statement.elseBody !== undefined) {
          collectStatementHelpers(statement.elseBody, sets);
        }
        break;
      case "while":
        if (statement.condition.type === "variant") {
          sets.variantTruthHelpers = true;
          sets.containerTypes.add("Variant");
        }
        collectExpressionHelpers(statement.condition, sets);
        collectStatementHelpers(statement.body, sets);
        break;
      case "for":
        addTypeHelpers(statement.variableType, statement.container, sets);
        collectExpressionHelpers(statement.iterable, sets);
        if (statement.iterable.type === "array") {
          sets.containerValues.add("gdArrayValues");
        } else if (statement.iterable.type === "dict") {
          sets.containerValues.add("gdDictKeys");
          if (statement.iterable.container.keyType === "variant") {
            sets.variantDictHelpers = true;
            sets.containerTypes.add("Variant");
            sets.containerValues.add("variantInt");
            sets.containerValues.add("variantString");
            sets.containerValues.add("variantNull");
          }
        } else if (statement.iterable.type === "variant") {
          sets.variantIterHelpers = true;
          sets.containerTypes.add("Variant");
          sets.containerTypes.add("GdVector2");
          sets.containerTypes.add("GdVector3");
          sets.containerTypes.add("GdVector4");
          sets.containerTypes.add("GdColor");
          sets.containerValues.add("variantInt");
          sets.containerValues.add("variantFloat");
          sets.containerValues.add("variantString");
          sets.containerValues.add("variantBool");
          sets.containerValues.add("variantNull");
        }
        collectStatementHelpers(statement.body, sets);
        break;
      case "return":
        if (statement.value !== undefined) {
          collectExpressionHelpers(statement.value, sets);
        }
        break;
      case "break":
      case "continue":
      case "pass":
        break;
    }
  }
}

function importClause(values: Set<string>, types: Set<string>): string {
  const valueNames = [...values].sort();
  const typeNames = [...types].filter((name) => !values.has(name)).sort().map((name) => `type ${name}`);
  return [...valueNames, ...typeNames].join(", ");
}

export function emitTypeScript(program: IrProgram): string {
  const enums = program.enums.flatMap((declaration) => emitEnum(declaration));
  const classes = program.classes.flatMap(emitClass);
  const functions = program.functions.flatMap((declaration) => emitFunction(declaration));
  const sets: ImportSets = {
    runtimeValues: new Set<string>(),
    runtimeTypes: new Set<string>(["Host"]),
    containerValues: new Set<string>(),
    containerTypes: new Set<string>(),
    nodePathHelpers: false,
    stringFormatHelpers: false,
    variantCastHelpers: false,
    variantFormatHelpers: false,
    variantArrayHelpers: false,
    variantDictHelpers: false,
    variantContainerHelpers: false,
    variantCompareHelpers: false,
    variantTruthHelpers: false,
    variantInHelpers: false,
    variantArithHelpers: false,
    variantMatchHelpers: false,
    variantIterHelpers: false,
    typeStringHelper: false,
    isSameHelper: false,
    signalType: false,
  };
  for (const declaration of program.functions) {
    addTypeHelpers(declaration.returnType, declaration.returnContainer, sets);
    for (const param of declaration.params) {
      addTypeHelpers(param.type, param.container, sets);
    }
    if (declaration.params.some((param) => param.rest === true)) sets.containerValues.add("GdArray");
    collectStatementHelpers(declaration.body, sets);
  }
  for (const variable of program.scriptVars ?? []) {
    addTypeHelpers(variable.type, variable.container, sets);
    if (variable.initializer !== undefined) {
      collectExpressionHelpers(variable.initializer, sets);
    }
  }
  collectStatementHelpers(program.statements, sets);
  for (const declaration of program.classes) {
    for (const field of declaration.fields) {
      addTypeHelpers(field.type, field.container, sets);
      if (field.initializer !== undefined) {
        collectExpressionHelpers(field.initializer, sets);
      }
    }
    for (const method of declaration.methods) {
      addTypeHelpers(method.returnType, method.returnContainer, sets);
      for (const param of method.params) {
        addTypeHelpers(param.type, param.container, sets);
      }
      if (method.params.some((param) => param.rest === true)) sets.containerValues.add("GdArray");
      collectStatementHelpers(method.body, sets);
    }
  }

  const runtimeImport = `import { ${importClause(sets.runtimeValues, sets.runtimeTypes)} } from "@gd2js/runtime";`;
  const containerClause = importClause(sets.containerValues, sets.containerTypes);
  const containerImport = containerClause === "" ? [] : [`import { ${containerClause} } from "@gd2js/containers";`];
  const hasSignals =
    sets.signalType || program.classes.some((declaration) => declaration.signals.length > 0) || program.signals.length > 0;
  const signalHelper = hasSignals
    ? [
        "class $GdSignal {",
        "  private $listeners: Array<(...args: never[]) => void> = [];",
        "  connect(callable: (...args: never[]) => void): void {",
        "    this.$listeners.push(callable);",
        "  }",
        "  disconnect(callable: (...args: never[]) => void): void {",
        "    const index = this.$listeners.indexOf(callable);",
        "    if (index >= 0) {",
        "      this.$listeners.splice(index, 1);",
        "    }",
        "  }",
        "  is_connected(callable: (...args: never[]) => void): boolean {",
        "    return this.$listeners.includes(callable);",
        "  }",
        "  emit(...args: never[]): void {",
        "    for (const listener of [...this.$listeners]) {",
        "      listener(...args);",
        "    }",
        "  }",
        "}",
        "",
      ]
    : [];
  const variantFormatHelpers = sets.variantFormatHelpers
    ? [
        "function $toVariantArray(array: GdArray): Variant[] {",
        "  const kind = array.elementKind;",
        "  const values = array.values();",
        "  if (kind === \"Variant\") return values.map((item) => item as Variant);",
        "  if (kind === \"int\") return values.map((item) => variantInt(Number(item)));",
        "  if (kind === \"float\") return values.map((item) => variantFloat(Number(item)));",
        "  if (kind === \"String\") return values.map((item) => variantString(String(item)));",
        "  if (kind === \"bool\") return values.map((item) => variantBool(Boolean(item)));",
        "  if (kind === \"null\") return values.map(() => variantNull());",
        "  throw new Error(\"Unsupported array element kind for string formatting\");",
        "}",
        "function $fmtVariantNumber(value: Variant, truncate: boolean): number {",
        "  let number: number;",
        "  if (value.kind === \"int\" || value.kind === \"float\") {",
        "    number = value.value;",
        "  } else if (value.kind === \"bool\") {",
        "    number = value.value ? 1 : 0;",
        "  } else if (value.kind === \"string\") {",
        "    const parsed = Number(value.value.trim());",
        "    number = Number.isNaN(parsed) ? 0 : parsed;",
        "  } else {",
        "    throw new Error(\"Invalid numeric argument for format string\");",
        "  }",
        "  return truncate ? Math.trunc(number) : number;",
        "}",
        "function $formatPercent(format: string, args: readonly Variant[]): string {",
        "  let result = \"\";",
        "  let index = 0;",
        "  let argIndex = 0;",
        "  while (index < format.length) {",
        "    const char = format.charAt(index);",
        "    if (char !== \"%\") {",
        "      result += char;",
        "      index += 1;",
        "      continue;",
        "    }",
        "    if (format.charAt(index + 1) === \"%\") {",
        "      result += \"%\";",
        "      index += 2;",
        "      continue;",
        "    }",
        "    index += 1;",
        "    let left = false;",
        "    let zero = false;",
        "    let plus = false;",
        "    let space = false;",
        "    for (;;) {",
        "      const flag = format.charAt(index);",
        "      if (flag === \"-\") left = true;",
        "      else if (flag === \"0\") zero = true;",
        "      else if (flag === \"+\") plus = true;",
        "      else if (flag === \" \") space = true;",
        "      else break;",
        "      index += 1;",
        "    }",
        "    let widthText = \"\";",
        "    while (/[0-9]/.test(format.charAt(index))) {",
        "      widthText += format.charAt(index);",
        "      index += 1;",
        "    }",
        "    const width = widthText === \"\" ? 0 : Number(widthText);",
        "    let precision: number | undefined;",
        "    if (format.charAt(index) === \".\") {",
        "      index += 1;",
        "      let precisionText = \"\";",
        "      while (/[0-9]/.test(format.charAt(index))) {",
        "        precisionText += format.charAt(index);",
        "        index += 1;",
        "      }",
        "      precision = precisionText === \"\" ? 0 : Number(precisionText);",
        "    }",
        "    const conversion = format.charAt(index);",
        "    if (conversion === \"\") {",
        "      throw new Error(\"Unterminated format specifier\");",
        "    }",
        "    index += 1;",
        "    const arg = args[argIndex];",
        "    argIndex += 1;",
        "    if (arg === undefined) {",
        "      throw new Error(\"Not enough arguments for format string\");",
        "    }",
        "    const sign = plus ? \"+\" : space ? \" \" : \"\";",
        "    let text: string;",
        "    switch (conversion) {",
        "      case \"s\":",
        "        text = variantToPrint(arg);",
        "        if (precision !== undefined) text = text.slice(0, precision);",
        "        break;",
        "      case \"d\":",
        "        text = $fmtInt($fmtVariantNumber(arg, true), sign);",
        "        break;",
        "      case \"f\":",
        "        text = $fmtFloat($fmtVariantNumber(arg, false), precision ?? 6, sign);",
        "        break;",
        "      case \"x\":",
        "      case \"X\":",
        "      case \"o\": {",
        "        const radix = conversion === \"o\" ? 8 : 16;",
        "        text = $fmtRadix($fmtVariantNumber(arg, true), radix, conversion === \"X\", sign);",
        "        break;",
        "      }",
        "      case \"c\":",
        "        text = $fmtChar($fmtVariantNumber(arg, true));",
        "        break;",
        "      default:",
        "        throw new Error(\"Unsupported format conversion: \" + conversion);",
        "    }",
        "    if (width > 0) {",
        "      text = $fmtPad(text, width, zero && !left && conversion !== \"s\", left);",
        "    }",
        "    result += text;",
        "  }",
        "  if (argIndex !== args.length) {",
        "    throw new Error(\"Not all arguments converted during string formatting\");",
        "  }",
        "  return result;",
        "}",
        "",
      ]
    : [];
  const variantPackedBoxHelper = sets.variantIterHelpers || sets.variantInHelpers
    ? [
        "function $variantPackedBox(item: number | string | boolean | null | Variant | object, packedKind: string): Variant {",
        "  if (typeof item === \"number\") {",
        "    if (packedKind === \"float32\" || packedKind === \"float64\") return variantFloat(item);",
        "    return variantInt(Math.trunc(item));",
        "  }",
        "  if (typeof item === \"string\") return variantString(item);",
        "  if (packedKind === \"vector2\") return { kind: \"vector2\", value: item as GdVector2 };",
        "  if (packedKind === \"vector3\") return { kind: \"vector3\", value: item as GdVector3 };",
        "  if (packedKind === \"vector4\") return { kind: \"vector4\", value: item as GdVector4 };",
        "  if (packedKind === \"color\") return { kind: \"color\", value: item as GdColor };",
        "  throw new Error(\"Cannot box packed value: \" + packedKind);",
        "}",
        "",
      ]
    : [];
  const typeStringHelper = sets.typeStringHelper
    ? [
        "function $typeString(code: number): string {",
        "  const names = [\"Nil\", \"bool\", \"int\", \"float\", \"String\", \"Vector2\", \"Vector2i\", \"Rect2\", \"Rect2i\", \"Vector3\", \"Vector3i\", \"Transform2D\", \"Vector4\", \"Vector4i\", \"Plane\", \"Quaternion\", \"AABB\", \"Basis\", \"Transform3D\", \"Projection\", \"Color\", \"StringName\", \"NodePath\", \"RID\", \"Object\", \"Callable\", \"Signal\", \"Dictionary\", \"Array\", \"PackedByteArray\", \"PackedInt32Array\", \"PackedInt64Array\", \"PackedFloat32Array\", \"PackedFloat64Array\", \"PackedStringArray\", \"PackedVector2Array\", \"PackedVector3Array\", \"PackedColorArray\", \"PackedVector4Array\"];",
        "  return names[code] ?? \"<invalid type>\";",
        "}",
        "",
      ]
    : [];
  const isSameHelper = sets.isSameHelper
    ? [
        "function $isSameVariant(left: Variant, right: Variant): boolean {",
        "  if (left.kind !== right.kind) return false;",
        "  if (left.kind === \"int\" || left.kind === \"float\") {",
        "    return (left as { kind: \"int\" | \"float\"; value: number }).value === (right as { kind: \"int\" | \"float\"; value: number }).value;",
        "  }",
        "  if (left.kind === \"string\") {",
        "    return (left as { kind: \"string\"; value: string }).value === (right as { kind: \"string\"; value: string }).value;",
        "  }",
        "  if (left.kind === \"bool\") {",
        "    return (left as { kind: \"bool\"; value: boolean }).value === (right as { kind: \"bool\"; value: boolean }).value;",
        "  }",
        "  if (left.kind === \"null\") return true;",
        "  if (left.kind === \"vector2\" || left.kind === \"vector2i\" || left.kind === \"vector3\" || left.kind === \"vector3i\" || left.kind === \"vector4\" || left.kind === \"vector4i\" || left.kind === \"rect2\" || left.kind === \"rect2i\" || left.kind === \"color\" || left.kind === \"plane\" || left.kind === \"quaternion\") {",
        "    return (left as never as { readonly value: { toPrintString(): string } }).value.toPrintString() === (right as never as { readonly value: { toPrintString(): string } }).value.toPrintString();",
        "  }",
        "  if (left.kind === \"array\" || left.kind === \"dict\" || left.kind === \"packed\") {",
        "    return (left as never as { readonly value: object }).value === (right as never as { readonly value: object }).value;",
        "  }",
        "  return left === right;",
        "}",
        "",
      ]
    : [];
  const variantIterHelpers = sets.variantIterHelpers
    ? [
        "function $variantBoxIterValue(item: number | string | boolean | null | Variant | object, kind: string | undefined): Variant {",
        "  if (item === null) return variantNull();",
        "  if (typeof item === \"number\") {",
        "    if (kind === \"float\") return variantFloat(item);",
        "    if (kind === \"int\") return variantInt(item);",
        "    return Number.isInteger(item) ? variantInt(item) : variantFloat(item);",
        "  }",
        "  if (typeof item === \"string\") return variantString(item);",
        "  if (typeof item === \"boolean\") return variantBool(item);",
        "  if (\"kind\" in item) return item as Variant;",
        "  throw new Error(\"Cannot iterate over this Variant element\");",
        "}",
        "function $variantIterable(value: Variant): readonly Variant[] {",
        "  if (value.kind === \"int\") {",
        "    const result: Variant[] = [];",
        "    for (let index = 0; index < value.value; index += 1) result.push(variantInt(index));",
        "    return result;",
        "  }",
        "  if (value.kind === \"string\") {",
        "    const result: Variant[] = [];",
        "    for (const char of value.value) result.push(variantString(char));",
        "    return result;",
        "  }",
        "  if (value.kind === \"array\") {",
        "    const kind = value.value.elementKind;",
        "    return value.value.values().map((item) => $variantBoxIterValue(item, kind));",
        "  }",
        "  if (value.kind === \"dict\") {",
        "    return value.value.keys().map((key) => (typeof key === \"string\" ? variantString(key) : variantInt(key)));",
        "  }",
        "  if (value.kind === \"packed\") {",
        "    const packedKind = value.packedKind;",
        "    return value.value.values().map((item) => $variantPackedBox(item, packedKind));",
        "  }",
        "  throw new Error(\"Cannot iterate over Variant of kind \" + value.kind);",
        "}",
        "",
      ]
    : [];
  const variantMatchHelpers = sets.variantMatchHelpers
    ? [
        "function $variantBoxMatchValue(item: number | string | boolean | null | Variant | object, kind: string | undefined): Variant {",
        "  if (item === null) return variantNull();",
        "  if (typeof item === \"number\") {",
        "    if (kind === \"float\") return variantFloat(item);",
        "    if (kind === \"int\") return variantInt(item);",
        "    return Number.isInteger(item) ? variantInt(item) : variantFloat(item);",
        "  }",
        "  if (typeof item === \"string\") return variantString(item);",
        "  if (typeof item === \"boolean\") return variantBool(item);",
        "  if (\"kind\" in item) return item as Variant;",
        "  throw new Error(\"Cannot convert match value to Variant\");",
        "}",
        "function $variantArraySize(value: Variant): number {",
        "  if (value.kind !== \"array\") throw new Error(\"Expected Array\");",
        "  return value.value.size();",
        "}",
        "function $variantArrayElementAt(value: Variant, index: number): Variant {",
        "  if (value.kind !== \"array\") throw new Error(\"Expected Array\");",
        "  return $variantBoxMatchValue(value.value.get(index), value.value.elementKind);",
        "}",
        "function $variantDictSize(value: Variant): number {",
        "  if (value.kind !== \"dict\") throw new Error(\"Expected Dictionary\");",
        "  return value.value.size();",
        "}",
        "function $variantDictRawKey(key: Variant): number | string {",
        "  if (key.kind === \"string\") return key.value;",
        "  if (key.kind === \"int\" || key.kind === \"float\") return key.value;",
        "  throw new Error(\"Dictionary match key must be int or String\");",
        "}",
        "function $variantDictHas(value: Variant, key: Variant): boolean {",
        "  if (value.kind !== \"dict\") throw new Error(\"Expected Dictionary\");",
        "  return value.value.has($variantDictRawKey(key));",
        "}",
        "function $variantDictGet(value: Variant, key: Variant): Variant {",
        "  if (value.kind !== \"dict\") throw new Error(\"Expected Dictionary\");",
        "  return $variantBoxMatchValue(value.value.get($variantDictRawKey(key)), value.value.valueKind);",
        "}",
        "",
      ]
    : [];
  const variantArithHelpers = sets.variantArithHelpers
    ? [
        "function $variantNumber(value: Variant): number {",
        "  if (value.kind === \"int\" || value.kind === \"float\") return value.value;",
        "  throw new Error(\"Variant arithmetic requires numeric operands\");",
        "}",
        "function $variantSub(left: Variant, right: Variant): Variant {",
        "  const result = $variantNumber(left) - $variantNumber(right);",
        "  return left.kind === \"int\" && right.kind === \"int\" ? variantInt(result) : variantFloat(result);",
        "}",
        "function $variantMul(left: Variant, right: Variant): Variant {",
        "  const result = $variantNumber(left) * $variantNumber(right);",
        "  return left.kind === \"int\" && right.kind === \"int\" ? variantInt(result) : variantFloat(result);",
        "}",
        "function $variantDiv(left: Variant, right: Variant): Variant {",
        "  const dividend = $variantNumber(left);",
        "  const divisor = $variantNumber(right);",
        "  if (left.kind === \"int\" && right.kind === \"int\") {",
        "    if (divisor === 0) throw new Error(\"Division by zero\");",
        "    return variantInt(Math.trunc(dividend / divisor));",
        "  }",
        "  return variantFloat(dividend / divisor);",
        "}",
        "function $variantMod(left: Variant, right: Variant): Variant {",
        "  if (left.kind === \"int\" && right.kind === \"int\") {",
        "    if (right.value === 0) throw new Error(\"Division by zero\");",
        "    return variantInt(left.value % right.value);",
        "  }",
        "  throw new Error(\"Variant % requires int operands\");",
        "}",
        "function $variantNeg(value: Variant): Variant {",
        "  if (value.kind === \"int\") return variantInt(-value.value);",
        "  if (value.kind === \"float\") return variantFloat(-value.value);",
        "  throw new Error(\"Variant unary minus requires numeric operand\");",
        "}",
        "function $variantPow(left: Variant, right: Variant): Variant {",
        "  const base = $variantNumber(left);",
        "  const exponent = $variantNumber(right);",
        "  const result = Math.pow(base, exponent);",
        "  return left.kind === \"int\" && right.kind === \"int\" ? variantInt(result) : variantFloat(result);",
        "}",
        "function $variantBitwise(left: Variant, right: Variant, operator: string): Variant {",
        "  if (left.kind !== \"int\" || right.kind !== \"int\") throw new Error(\"Variant bitwise operators require int operands\");",
        "  const first = BigInt(left.value);",
        "  const second = BigInt(right.value);",
        "  if (operator === \"&\") return variantInt(Number(first & second));",
        "  if (operator === \"|\") return variantInt(Number(first | second));",
        "  if (operator === \"^\") return variantInt(Number(first ^ second));",
        "  if (operator === \"<<\") return variantInt(Number(first << second));",
        "  return variantInt(Number(first >> second));",
        "}",
        "function $variantBitNot(value: Variant): Variant {",
        "  if (value.kind !== \"int\") throw new Error(\"Variant bitwise not requires an int operand\");",
        "  return variantInt(Number(~BigInt(value.value)));",
        "}",
        "",
      ]
    : [];
  const variantInHelpers = sets.variantInHelpers
    ? [
        "function $variantInEquals(left: Variant, right: Variant): boolean {",
        "  if ((left.kind === \"int\" || left.kind === \"float\") && (right.kind === \"int\" || right.kind === \"float\")) {",
        "    return left.value === right.value;",
        "  }",
        "  if (left.kind !== right.kind) return false;",
        "  if (left.kind === \"string\") {",
        "    return (left as { kind: \"string\"; value: string }).value === (right as { kind: \"string\"; value: string }).value;",
        "  }",
        "  if (left.kind === \"bool\") {",
        "    return (left as { kind: \"bool\"; value: boolean }).value === (right as { kind: \"bool\"; value: boolean }).value;",
        "  }",
        "  if (left.kind === \"null\") return true;",
        "  if (left.kind === \"vector2\" || left.kind === \"vector2i\" || left.kind === \"vector3\" || left.kind === \"vector3i\" || left.kind === \"vector4\" || left.kind === \"vector4i\" || left.kind === \"rect2\" || left.kind === \"rect2i\" || left.kind === \"color\" || left.kind === \"plane\" || left.kind === \"quaternion\") {",
        "    return (left as never as { readonly value: { toPrintString(): string } }).value.toPrintString() === (right as never as { readonly value: { toPrintString(): string } }).value.toPrintString();",
        "  }",
        "  return left === right;",
        "}",
        "function $variantIn(container: Variant, value: Variant): boolean {",
        "  if (container.kind === \"array\") {",
        "    for (const item of container.value.values()) {",
        "      if (item === null) {",
        "        if (value.kind === \"null\") return true;",
        "      } else if (typeof item === \"number\") {",
        "        if ((value.kind === \"int\" || value.kind === \"float\") && value.value === item) return true;",
        "      } else if (typeof item === \"string\") {",
        "        if (value.kind === \"string\" && value.value === item) return true;",
        "      } else if (typeof item === \"boolean\") {",
        "        if (value.kind === \"bool\" && value.value === item) return true;",
        "      } else if (\"kind\" in item) {",
        "        if ($variantInEquals(item as Variant, value)) return true;",
        "      }",
        "    }",
        "    return false;",
        "  }",
        "  if (container.kind === \"dict\") {",
        "    for (const key of container.value.keys()) {",
        "      if (typeof key === \"string\") {",
        "        if (value.kind === \"string\" && value.value === key) return true;",
        "      } else if ((value.kind === \"int\" || value.kind === \"float\") && value.value === key) {",
        "        return true;",
        "      }",
        "    }",
        "    return false;",
        "  }",
        "  if (container.kind === \"string\") {",
        "    return value.kind === \"string\" && container.value.includes(value.value);",
        "  }",
        "  if (container.kind === \"packed\") {",
        "    const packedKind = container.packedKind;",
        "    for (const item of container.value.values()) {",
        "      if ($variantInEquals($variantPackedBox(item, packedKind), value)) return true;",
        "    }",
        "    return false;",
        "  }",
        "  throw new Error(\"'in' requires an Array, Dictionary, String or packed array\");",
        "}",
        "",
      ]
    : [];
  const variantTruthHelpers = sets.variantTruthHelpers
    ? [
        "function $variantToBool(value: Variant): boolean {",
        "  if (value.kind === \"null\") return false;",
        "  if (value.kind === \"bool\") return value.value;",
        "  if (value.kind === \"int\" || value.kind === \"float\") return value.value !== 0;",
        "  if (value.kind === \"string\") return value.value !== \"\";",
        "  if (value.kind === \"array\") return !value.value.isEmpty();",
        "  if (value.kind === \"dict\") return value.value.size() > 0;",
        "  if (value.kind === \"vector2\" || value.kind === \"vector2i\") return value.value.x !== 0 || value.value.y !== 0;",
        "  if (value.kind === \"vector3\" || value.kind === \"vector3i\") return value.value.x !== 0 || value.value.y !== 0 || value.value.z !== 0;",
        "  if (value.kind === \"vector4\" || value.kind === \"vector4i\") return value.value.x !== 0 || value.value.y !== 0 || value.value.z !== 0 || value.value.w !== 0;",
        "  return true;",
        "}",
        "",
      ]
    : [];
  const variantCompareHelpers = sets.variantCompareHelpers
    ? [
        "function $variantEqualsValue(left: Variant, right: Variant): boolean {",
        "  if ((left.kind === \"int\" || left.kind === \"float\") && (right.kind === \"int\" || right.kind === \"float\")) {",
        "    return left.value === right.value;",
        "  }",
        "  if (left.kind === \"null\" || right.kind === \"null\") return left.kind === right.kind;",
        "  if (left.kind !== right.kind) throw new Error(\"Invalid operands in Variant comparison\");",
        "  const kind = left.kind;",
        "  if (kind === \"string\") {",
        "    return (left as { kind: \"string\"; value: string }).value === (right as { kind: \"string\"; value: string }).value;",
        "  }",
        "  if (kind === \"bool\") {",
        "    return (left as { kind: \"bool\"; value: boolean }).value === (right as { kind: \"bool\"; value: boolean }).value;",
        "  }",
        "  return left === right;",
        "}",
        "function $variantOrder(left: Variant, right: Variant): number {",
        "  if ((left.kind === \"int\" || left.kind === \"float\") && (right.kind === \"int\" || right.kind === \"float\")) {",
        "    return left.value < right.value ? -1 : left.value > right.value ? 1 : 0;",
        "  }",
        "  if (left.kind === \"string\" && right.kind === \"string\") {",
        "    return left.value < right.value ? -1 : left.value > right.value ? 1 : 0;",
        "  }",
        "  if (left.kind === \"bool\" && right.kind === \"bool\") {",
        "    return left.value === right.value ? 0 : left.value ? 1 : -1;",
        "  }",
        "  if (left.kind === \"null\" && right.kind === \"null\") return 0;",
        "  throw new Error(\"Cannot compare Variants of different types\");",
        "}",
        "",
      ]
    : [];
  const variantContainerHelpers = sets.variantContainerHelpers
    ? [
        "function $variantIsTypedArray(value: Variant, kind: string): boolean {",
        "  return value.kind === \"array\" && value.value.elementKind === kind;",
        "}",
        "function $variantIsTypedDict(value: Variant, kind: string): boolean {",
        "  return value.kind === \"dict\" && value.value.valueKind === kind;",
        "}",
        "function $variantAsArray(value: Variant): GdArray {",
        "  if (value.kind === \"array\") return value.value;",
        "  throw new Error(\"Invalid cast to Array\");",
        "}",
        "function $variantAsDictionary(value: Variant): GdDict {",
        "  if (value.kind === \"dict\") return value.value;",
        "  throw new Error(\"Invalid cast to Dictionary\");",
        "}",
        "",
      ]
    : [];
  const variantDictHelpers = sets.variantDictHelpers
    ? [
        "function $boxDictKey(key: number | string): Variant {",
        "  return typeof key === \"string\" ? variantString(key) : variantInt(key);",
        "}",
        "function $dictGetVariant(dict: GdDict, key: number | string, fallback: Variant | undefined): Variant {",
        "  if (dict.has(key)) return dict.get(key) as Variant;",
        "  return fallback === undefined ? variantNull() : fallback;",
        "}",
        "",
      ]
    : [];
  const variantArrayHelpers = sets.variantArrayHelpers
    ? [
        "function $isVariant(value: object | number | string | boolean | null): value is Variant {",
        "  return typeof value === \"object\" && value !== null && \"kind\" in value;",
        "}",
        "function $variantEquals(left: Variant, right: Variant): boolean {",
        "  const kind = left.kind;",
        "  if (kind !== right.kind) return false;",
        "  if (kind === \"int\" || kind === \"float\") {",
        "    return (left as { kind: \"int\" | \"float\"; value: number }).value === (right as { kind: \"int\" | \"float\"; value: number }).value;",
        "  }",
        "  if (kind === \"string\") {",
        "    return (left as { kind: \"string\"; value: string }).value === (right as { kind: \"string\"; value: string }).value;",
        "  }",
        "  if (kind === \"bool\") {",
        "    return (left as { kind: \"bool\"; value: boolean }).value === (right as { kind: \"bool\"; value: boolean }).value;",
        "  }",
        "  if (kind === \"null\") return true;",
        "  return left === right;",
        "}",
        "function $variantArrayHas(array: GdArray, value: Variant): boolean {",
        "  for (const item of array.values()) {",
        "    if ($isVariant(item) && $variantEquals(item, value)) return true;",
        "  }",
        "  return false;",
        "}",
        "function $variantArrayErase(array: GdArray, value: Variant): void {",
        "  const values = array.values();",
        "  for (let index = 0; index < values.length; index += 1) {",
        "    const item = values[index];",
        "    if ($isVariant(item) && $variantEquals(item, value)) {",
        "      array.removeAt(index);",
        "      return;",
        "    }",
        "  }",
        "}",
        "function $variantArrayCount(array: GdArray, value: Variant): number {",
        "  let count = 0;",
        "  for (const item of array.values()) {",
        "    if ($isVariant(item) && $variantEquals(item, value)) count += 1;",
        "  }",
        "  return count;",
        "}",
        "function $variantArrayRfind(array: GdArray, value: Variant, from: number | undefined): number {",
        "  const values = array.values();",
        "  let start = from === undefined ? values.length - 1 : from < 0 ? values.length + from : from;",
        "  if (start >= values.length) start = values.length - 1;",
        "  for (let index = start; index >= 0; index -= 1) {",
        "    const item = values[index];",
        "    if ($isVariant(item) && $variantEquals(item, value)) return index;",
        "  }",
        "  return -1;",
        "}",
        "function $variantCompare(left: Variant, right: Variant): number | undefined {",
        "  if ((left.kind === \"int\" || left.kind === \"float\") && (right.kind === \"int\" || right.kind === \"float\")) {",
        "    return left.value < right.value ? -1 : left.value > right.value ? 1 : 0;",
        "  }",
        "  if (left.kind === \"string\" && right.kind === \"string\") {",
        "    return left.value < right.value ? -1 : left.value > right.value ? 1 : 0;",
        "  }",
        "  if (left.kind === \"bool\" && right.kind === \"bool\") {",
        "    return left.value === right.value ? 0 : left.value ? 1 : -1;",
        "  }",
        "  if (left.kind === \"null\" && right.kind === \"null\") return 0;",
        "  return undefined;",
        "}",
        "function $variantArraySort(array: GdArray): void {",
        "  const values = array.values().slice();",
        "  for (let i = 0; i < values.length; i += 1) {",
        "    for (let j = i + 1; j < values.length; j += 1) {",
        "      const left = values[i];",
        "      const right = values[j];",
        "      if (!$isVariant(left) || !$isVariant(right) || $variantCompare(left, right) === undefined) return;",
        "    }",
        "  }",
        "  values.sort((left, right) => (($isVariant(left) && $isVariant(right) ? $variantCompare(left, right) : undefined) ?? 0));",
        "  for (let i = 0; i < values.length; i += 1) {",
        "    const value = values[i];",
        "    if (value !== undefined) array.set(i, value);",
        "  }",
        "}",
        "function $variantArrayMin(array: GdArray, maximum: boolean): Variant {",
        "  const values = array.values();",
        "  if (values.length === 0) throw new RangeError(\"array is empty\");",
        "  let best: Variant | undefined;",
        "  for (const item of values) {",
        "    if (!$isVariant(item)) return variantNull();",
        "    if (best === undefined) {",
        "      best = item;",
        "      continue;",
        "    }",
        "    const cmp = $variantCompare(item, best);",
        "    if (cmp === undefined) return variantNull();",
        "    if (maximum ? cmp > 0 : cmp < 0) best = item;",
        "  }",
        "  return best ?? variantNull();",
        "}",
        "function $variantArrayBsearch(array: GdArray, value: Variant, before: boolean): number {",
        "  const values = array.values();",
        "  let lo = 0;",
        "  let hi = values.length;",
        "  while (lo < hi) {",
        "    const mid = Math.floor((lo + hi) / 2);",
        "    const item = values[mid];",
        "    if (item === undefined) break;",
        "    const cmp = $isVariant(item) ? $variantCompare(item, value) : undefined;",
        "    if (cmp === undefined) throw new Error(\"Cannot compare values in bsearch\");",
        "    if (before ? cmp < 0 : cmp <= 0) lo = mid + 1;",
        "    else hi = mid;",
        "  }",
        "  return lo;",
        "}",
        "",
      ]
    : [];
  const variantCastHelpers = sets.variantCastHelpers
    ? [
        "function $variantAsInt(value: Variant): number {",
        "  if (value.kind === \"int\" || value.kind === \"float\") return Math.trunc(value.value);",
        "  if (value.kind === \"bool\") return value.value ? 1 : 0;",
        "  if (value.kind === \"string\") {",
        "    const parsed = Number(value.value.trim());",
        "    return Number.isNaN(parsed) ? 0 : Math.trunc(parsed);",
        "  }",
        "  throw new Error(\"Invalid cast to int\");",
        "}",
        "function $variantAsFloat(value: Variant): number {",
        "  if (value.kind === \"int\" || value.kind === \"float\") return value.value;",
        "  if (value.kind === \"bool\") return value.value ? 1 : 0;",
        "  if (value.kind === \"string\") {",
        "    const parsed = Number(value.value.trim());",
        "    return Number.isNaN(parsed) ? 0 : parsed;",
        "  }",
        "  throw new Error(\"Invalid cast to float\");",
        "}",
        "function $variantAsString(value: Variant): string {",
        "  if (value.kind === \"string\") return value.value;",
        "  throw new Error(\"Invalid cast to String\");",
        "}",
        "function $variantAsBool(value: Variant): boolean {",
        "  if (value.kind === \"bool\") return value.value;",
        "  throw new Error(\"Invalid cast to bool\");",
        "}",
        "",
      ]
    : [];
  const stringFormatHelpers = sets.stringFormatHelpers
    ? [
        "function $fmtInt(value: number, sign: string): string {",
        "  const text = String(Math.trunc(value));",
        "  return value >= 0 && sign !== \"\" ? sign + text : text;",
        "}",
        "function $fmtFloat(value: number, precision: number, sign: string): string {",
        "  const text = value.toFixed(precision);",
        "  return value >= 0 && sign !== \"\" ? sign + text : text;",
        "}",
        "function $fmtRadix(value: number, radix: number, upper: boolean, sign: string): string {",
        "  const n = Math.trunc(value);",
        "  let text = Math.abs(n).toString(radix);",
        "  if (upper) text = text.toUpperCase();",
        "  if (n < 0) return \"-\" + text;",
        "  return sign === \"\" ? text : sign + text;",
        "}",
        "function $fmtChar(value: number): string { return String.fromCodePoint(Math.trunc(value)); }",
        "function $fmtPad(text: string, width: number, zero: boolean, left: boolean): string {",
        "  if (text.length >= width) return text;",
        "  if (left) return text.padEnd(width, \" \");",
        "  if (zero) {",
        "    const sign = text.startsWith(\"-\") || text.startsWith(\"+\") || text.startsWith(\" \") ? text.slice(0, 1) : \"\";",
        "    const body = sign === \"\" ? text : text.slice(1);",
        "    return sign + body.padStart(width - sign.length, \"0\");",
        "  }",
        "  return text.padStart(width, \" \");",
        "}",
        "",
      ]
    : [];
  const nodePathHelpers = sets.nodePathHelpers
    ? [
        "function $npParse(path: string): { names: string[]; subnames: string[]; absolute: boolean } {",
        "  const absolute = path.startsWith(\"/\");",
        "  const colon = path.indexOf(\":\");",
        "  const namePart = colon < 0 ? path : path.slice(0, colon);",
        "  const subPart = colon < 0 ? \"\" : path.slice(colon + 1);",
        "  const names = namePart.split(\"/\").filter((item) => item !== \"\");",
        "  const subnames = subPart === \"\" ? [] : subPart.split(\":\").filter((item) => item !== \"\");",
        "  return { names, subnames, absolute };",
        "}",
        "function $npNameCount(path: string): number { return $npParse(path).names.length; }",
        "function $npSubnameCount(path: string): number { return $npParse(path).subnames.length; }",
        "function $npName(path: string, index: number): string {",
        "  const names = $npParse(path).names;",
        "  return index >= 0 && index < names.length ? (names[index] ?? \"\") : \"\";",
        "}",
        "function $npSubname(path: string, index: number): string {",
        "  const subnames = $npParse(path).subnames;",
        "  return index >= 0 && index < subnames.length ? (subnames[index] ?? \"\") : \"\";",
        "}",
        "function $npConcatenatedNames(path: string): string { return $npParse(path).names.join(\"/\"); }",
        "function $npConcatenatedSubnames(path: string): string { return $npParse(path).subnames.join(\":\"); }",
        "function $npIsAbsolute(path: string): boolean { return path.startsWith(\"/\"); }",
        "function $npIsEmpty(path: string): boolean {",
        "  const parsed = $npParse(path);",
        "  return parsed.names.length === 0 && parsed.subnames.length === 0;",
        "}",
        "function $npSlice(path: string, begin: number, end: number): string {",
        "  const parsed = $npParse(path);",
        "  const names = parsed.names;",
        "  const subnames = parsed.subnames;",
        "  const total = names.length + subnames.length;",
        "  const normalize = (index: number): number => (index < 0 ? total + index : index);",
        "  const start = Math.max(0, Math.min(total, normalize(begin)));",
        "  const stop = Math.max(start, Math.min(total, normalize(end)));",
        "  const selected = [...names, ...subnames].slice(start, stop);",
        "  const nameCountInSlice = Math.max(0, Math.min(stop, names.length) - start);",
        "  const selectedNames = nameCountInSlice > 0 ? selected.slice(0, nameCountInSlice) : [];",
        "  const selectedSubs = selected.slice(nameCountInSlice);",
        "  const prefix = parsed.absolute && start === 0 && selectedNames.length > 0 ? \"/\" : \"\";",
        "  const namePart = prefix + selectedNames.join(\"/\");",
        "  const subPart = selectedSubs.join(\":\");",
        "  if (subPart === \"\") return namePart;",
        "  return `${namePart}:${subPart}`;",
        "}",
        "function $npPropertyPath(path: string): string {",
        "  if (path === \"\") return \"\";",
        "  if (path.startsWith(\":\")) return path;",
        "  return \":\" + path.replace(/^\\/+/, \"\");",
        "}",
        "",
      ]
    : [];
  const programSignals = program.signals.map((signal) => `const ${signal.name}: $GdSignal = new $GdSignal();`);
  const scriptVarDeclarations = (program.scriptVars ?? []).map(
    (variable) => `let ${variable.name}: ${emitType(variable.type, variable.container)};`,
  );
  const scriptVarInitializers = (program.scriptVars ?? [])
    .filter((variable): variable is typeof variable & { initializer: NonNullable<typeof variable.initializer> } => variable.initializer !== undefined)
    .map((variable) => `  ${variable.name} = ${emitExpression(variable.initializer)};`);
  const classStaticInitCalls = program.classes
    .filter((declaration) => declaration.methods.some((method) => method.name === "_static_init" && method.static === true))
    .map((declaration) => `  ${declaration.name}._static_init(host);`);
  const scriptHasStaticInit = program.functions.some(
    (declaration) => declaration.name === "_static_init" && declaration.static === true,
  );
  let staticInitSplit = 0;
  while (staticInitSplit < program.statements.length) {
    const kind = program.statements[staticInitSplit]?.kind;
    if (kind !== "varDecl" && kind !== "constDecl") break;
    staticInitSplit += 1;
  }
  const statementsBeforeStaticInit = emitStatements(program.statements.slice(0, staticInitSplit), "  ");
  const statementsAfterStaticInit = emitStatements(program.statements.slice(staticInitSplit), "  ");

  return [
    "// generated by gds2js; do not edit",
    runtimeImport,
    ...containerImport,
    "",
    ...signalHelper,
    ...programSignals,
    ...(programSignals.length > 0 ? [""] : []),
    ...nodePathHelpers,
    ...stringFormatHelpers,
    ...variantPackedBoxHelper,
    ...typeStringHelper,
    ...isSameHelper,
    ...variantIterHelpers,
    ...variantMatchHelpers,
    ...variantArithHelpers,
    ...variantInHelpers,
    ...variantTruthHelpers,
    ...variantCompareHelpers,
    ...variantContainerHelpers,
    ...variantDictHelpers,
    ...variantArrayHelpers,
    ...variantCastHelpers,
    ...variantFormatHelpers,
    ...scriptVarDeclarations,
    ...(scriptVarDeclarations.length > 0 ? [""] : []),
    ...enums,
    ...classes,
    ...functions,
    "export function main(host: Host): void {",
    ...classStaticInitCalls,
    ...scriptVarInitializers,
    ...statementsBeforeStaticInit,
    ...(scriptHasStaticInit ? ["  _static_init(host);"] : []),
    ...statementsAfterStaticInit,
    "}",
    "",
  ].join("\n");
}
