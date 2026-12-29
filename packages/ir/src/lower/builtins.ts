import { isIntegerMathKind, isRectMathKind, mathContainer, mathKindOf } from "../helpers/math.ts";
import { packedAcceptsArgument, packedAcceptsElement, packedContainer, packedElementResolved, packedElementType, packedKindOf, packedMathKind } from "../helpers/packed.ts";
import { isNumeric, sameType } from "../helpers/type-utils.ts";
import { NO_CONTAINER } from "../types.ts";
import { TypeLowering } from "./types.ts";
import { UnsupportedError } from "@gd2js/common";
import type { IrExpression, IrMathKind } from "../types.ts";
import type { ResolvedType } from "./state.ts";
import type { SourceSpan } from "@gd2js/common";
export abstract class BuiltinLowering extends TypeLowering {
  protected builtinResult(name: string, args: readonly IrExpression[], span: SourceSpan): ResolvedType {
    const first = args[0];
    switch (name) {
      case "print":
      case "assert":
      case "printerr":
      case "printraw":
      case "prints":
      case "printt":
        return { type: "void", container: NO_CONTAINER };
      case "Vector2":
      case "Vector2i":
      case "Vector3":
      case "Vector3i": {
        const kind = mathKindOf(name, span);
        const arity = name === "Vector3" || name === "Vector3i" ? 3 : 2;
        if (args.length === 0) {
          return { type: "math", container: mathContainer(kind) };
        }
        if (args.length === 1) {
          const source = args[0];
          const sourceKind = source?.type === "math" ? source.container.mathKind : undefined;
          const compatible =
            arity === 2 ? sourceKind === "vector2" || sourceKind === "vector2i" : sourceKind === "vector3" || sourceKind === "vector3i";
          if (!compatible) {
            throw new UnsupportedError(
              `${name} expects a ${arity === 2 ? "Vector2 or Vector2i" : "Vector3 or Vector3i"} argument`,
              span,
            );
          }
          return { type: "math", container: mathContainer(kind) };
        }
        if (args.length === arity) {
          if (args.some((argument) => !isNumeric(argument.type))) {
            throw new UnsupportedError(`${name} expects ${String(arity)} numeric arguments`, span);
          }
          return { type: "math", container: mathContainer(kind) };
        }
        throw new UnsupportedError(`${name} takes zero, one or ${String(arity)} arguments`, span);
      }
      case "Vector4":
      case "Vector4i": {
        const kind = mathKindOf(name, span);
        const result: ResolvedType = { type: "math", container: mathContainer(kind) };
        if (args.length === 0) {
          return result;
        }
        if (args.length === 1) {
          const sourceKind = args[0]?.type === "math" ? args[0].container.mathKind : undefined;
          if (sourceKind !== "vector4" && sourceKind !== "vector4i") {
            throw new UnsupportedError(`${name} expects a Vector4 or Vector4i argument`, span);
          }
          return result;
        }
        if (args.length === 4) {
          if (args.some((argument) => !isNumeric(argument.type))) {
            throw new UnsupportedError(`${name} expects four numeric arguments`, span);
          }
          return result;
        }
        throw new UnsupportedError(`${name} takes zero, one or four arguments`, span);
      }
      case "Plane": {
        const result: ResolvedType = { type: "math", container: mathContainer(mathKindOf(name, span)) };
        const mathKindAt = (index: number): IrMathKind | undefined => {
          const argument = args[index];
          return argument?.type === "math" ? argument.container.mathKind : undefined;
        };
        if (args.length === 0) {
          return result;
        }
        if (args.length === 1) {
          if (mathKindAt(0) === "plane") {
            return result;
          }
          throw new UnsupportedError("Plane expects a Plane, (Vector3, float), (Vector3, Vector3), three Vector3 or four numeric arguments", span);
        }
        if (args.length === 2) {
          const second = args[1];
          const secondOk = mathKindAt(1) === "vector3" || second?.type === "int" || second?.type === "float";
          if (mathKindAt(0) === "vector3" && secondOk) {
            return result;
          }
          throw new UnsupportedError("Plane expects a Vector3 normal and a float or Vector3 argument", span);
        }
        if (args.length === 3) {
          if (args.every((argument) => argument.type === "math" && argument.container.mathKind === "vector3")) {
            return result;
          }
          throw new UnsupportedError("Plane with three arguments expects three Vector3 points", span);
        }
        if (args.length === 4) {
          if (args.every((argument) => isNumeric(argument.type))) {
            return result;
          }
          throw new UnsupportedError("Plane expects four numeric arguments", span);
        }
        throw new UnsupportedError("Plane takes zero to four arguments", span);
      }
      case "Quaternion": {
        const result: ResolvedType = { type: "math", container: mathContainer(mathKindOf(name, span)) };
        const mathKindAt = (index: number): IrMathKind | undefined => {
          const argument = args[index];
          return argument?.type === "math" ? argument.container.mathKind : undefined;
        };
        if (args.length === 0) {
          return result;
        }
        if (args.length === 1) {
          if (mathKindAt(0) === "quaternion") {
            return result;
          }
          throw new UnsupportedError("Quaternion expects a Quaternion, (Vector3, float), (Vector3, Vector3) or four numeric arguments", span);
        }
        if (args.length === 2) {
          const second = args[1];
          const secondOk = mathKindAt(1) === "vector3" || second?.type === "int" || second?.type === "float";
          if (mathKindAt(0) === "vector3" && secondOk) {
            return result;
          }
          throw new UnsupportedError("Quaternion expects a Vector3 axis and an angle or Vector3 arc", span);
        }
        if (args.length === 4) {
          if (args.every((argument) => isNumeric(argument.type))) {
            return result;
          }
          throw new UnsupportedError("Quaternion expects four numeric arguments", span);
        }
        throw new UnsupportedError("Quaternion takes zero, one, two or four arguments", span);
      }
      case "Rect2":
      case "Rect2i": {
        const kind = mathKindOf(name, span);
        if (args.length === 0) {
          return { type: "math", container: mathContainer(kind) };
        }
        if (args.length === 1) {
          const sourceKind = args[0]?.type === "math" ? args[0].container.mathKind : undefined;
          if (sourceKind !== "rect2" && sourceKind !== "rect2i") {
            throw new UnsupportedError(`${name} expects a Rect2 or Rect2i argument`, span);
          }
          return { type: "math", container: mathContainer(kind) };
        }
        if (args.length === 2) {
          const vectorKind = kind === "rect2" ? "vector2" : "vector2i";
          const valid = args.every((argument) => argument.type === "math" && argument.container.mathKind === vectorKind);
          if (!valid) {
            throw new UnsupportedError(
              `${name} expects a position and size ${vectorKind === "vector2" ? "Vector2" : "Vector2i"}`,
              span,
            );
          }
          return { type: "math", container: mathContainer(kind) };
        }
        if (args.length === 4) {
          if (args.some((argument) => !isNumeric(argument.type))) {
            throw new UnsupportedError(`${name} expects four numeric arguments`, span);
          }
          return { type: "math", container: mathContainer(kind) };
        }
        throw new UnsupportedError(`${name} takes zero, one, two or four arguments`, span);
      }
      case "Color": {
        const result: ResolvedType = { type: "math", container: mathContainer(mathKindOf(name, span)) };
        const isColorArg = (argument: IrExpression | undefined): boolean =>
          argument !== undefined && argument.type === "math" && argument.container.mathKind === "color";
        if (args.length === 0) {
          return result;
        }
        if (args.length === 1) {
          if (isColorArg(args[0]) || args[0]?.type === "string") {
            return result;
          }
          throw new UnsupportedError("Color expects a Color or String argument", span);
        }
        if (args.length === 2) {
          const first = args[0];
          const second = args[1];
          if ((isColorArg(first) || first?.type === "string") && second !== undefined && isNumeric(second.type)) {
            return result;
          }
          throw new UnsupportedError("Color with two arguments expects a Color/String and a numeric alpha", span);
        }
        if (args.length === 3 || args.length === 4) {
          if (args.every((argument) => isNumeric(argument.type))) {
            return result;
          }
          throw new UnsupportedError("Color expects numeric channels", span);
        }
        throw new UnsupportedError("Color takes zero to four arguments", span);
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
        const kind = packedKindOf(name, span);
        if (args.length > 1) {
          throw new UnsupportedError(`${name} takes at most one array argument`, span);
        }
        const source = args[0];
        if (source !== undefined) {
          const samePacked = source.type === "packed" && source.container.packedKind === kind;
          const mathKind = packedMathKind(kind);
          let fromArray = false;
          if (mathKind !== undefined) {
            fromArray = source.kind === "mathList" && source.container.mathKind === mathKind;
          } else {
            fromArray = source.type === "array" && packedAcceptsElement(kind, source.container.elementType);
          }
          if (!samePacked && !fromArray) {
            throw new UnsupportedError(`${name} expects an Array of ${String(mathKind ?? packedElementType(kind))} or another ${name}`, span);
          }
        }
        return { type: "packed", container: packedContainer(kind) };
      }
      case "range":
        return { type: "array", container: { elementType: "int", keyType: undefined, valueType: undefined } };
      case "type_string": {
        if (args.length !== 1 || args[0]?.type !== "int") {
          throw new UnsupportedError("type_string expects one int argument", span);
        }
        return { type: "string", container: NO_CONTAINER };
      }
      case "is_same": {
        if (args.length !== 2 || args[0]?.type === "void" || args[1]?.type === "void") {
          throw new UnsupportedError("is_same expects two arguments", span);
        }
        return { type: "bool", container: NO_CONTAINER };
      }
      case "Array": {
        const input = args[0];
        if (args.length > 1 || (input !== undefined && input.type !== "array")) {
          throw new UnsupportedError("Array expects zero or one Array argument", span);
        }
        return input === undefined
          ? {
              type: "array",
              container: { elementType: "variant", keyType: undefined, valueType: undefined },
            }
          : { type: "array", container: input.container };
      }
      case "Dictionary": {
        const input = args[0];
        if (args.length > 1 || (input !== undefined && input.type !== "dict")) {
          throw new UnsupportedError("Dictionary expects zero or one Dictionary argument", span);
        }
        return input === undefined
          ? {
              type: "dict",
              container: { elementType: undefined, keyType: "variant", valueType: "variant" },
            }
          : { type: "dict", container: input.container };
      }
      case "StringName": {
        if (args.length > 1 || (args[0] !== undefined && args[0].type !== "string" && args[0].type !== "stringName")) {
          throw new UnsupportedError("StringName expects zero or one String argument", span);
        }
        return { type: "stringName", container: NO_CONTAINER };
      }
      case "NodePath": {
        if (
          args.length > 1 ||
          (args[0] !== undefined && args[0].type !== "string" && args[0].type !== "stringName" && args[0].type !== "nodePath")
        ) {
          throw new UnsupportedError("NodePath expects zero or one String argument", span);
        }
        return { type: "nodePath", container: NO_CONTAINER };
      }
      case "str":
        return { type: "string", container: NO_CONTAINER };
      case "int":
        return { type: "int", container: NO_CONTAINER };
      case "float":
        return { type: "float", container: NO_CONTAINER };
      case "typeof":
        return { type: "int", container: NO_CONTAINER };
      case "var_to_str": {
        if (args.length !== 1 || args[0] === undefined) {
          throw new UnsupportedError("var_to_str expects one argument", span);
        }
        const argument = args[0];
        const supported =
          argument.type === "int" ||
          argument.type === "float" ||
          argument.type === "string" ||
          argument.type === "bool" ||
          argument.type === "null" ||
          argument.type === "math" ||
          argument.type === "packed" ||
          argument.type === "array" ||
          argument.type === "dict" ||
          argument.type === "variant";
        if (!supported) {
          throw new UnsupportedError("var_to_str supports int, float, String, bool, null, math values, Packed arrays, Array, Dictionary and Variant", span);
        }
        return { type: "string", container: NO_CONTAINER };
      }
      case "str_to_var":
        if (args.length !== 1 || args[0]?.type !== "string") {
          throw new UnsupportedError("str_to_var expects one String argument", span);
        }
        return { type: "variant", container: NO_CONTAINER };
      case "var_to_bytes": {
        if (args.length !== 1 || args[0] === undefined) {
          throw new UnsupportedError("var_to_bytes expects one argument", span);
        }
        const argument = args[0];
        const supported =
          argument.type === "int" ||
          argument.type === "float" ||
          argument.type === "string" ||
          argument.type === "bool" ||
          argument.type === "null" ||
          argument.type === "math" ||
          argument.type === "packed" ||
          argument.type === "array" ||
          argument.type === "dict" ||
          argument.type === "variant";
        if (!supported) {
          throw new UnsupportedError("var_to_bytes supports int, float, String, bool, null, math values, Packed arrays, Array, Dictionary and Variant", span);
        }
        return { type: "packed", container: packedContainer("byte") };
      }
      case "bytes_to_var":
        if (args.length !== 1 || args[0]?.type !== "packed" || args[0]?.container.packedKind !== "byte") {
          throw new UnsupportedError("bytes_to_var expects one PackedByteArray argument", span);
        }
        return { type: "variant", container: NO_CONTAINER };
      case "hash": {
        if (args.length !== 1 || args[0] === undefined) {
          throw new UnsupportedError("hash expects one argument", span);
        }
        const argument = args[0];
        const supported =
          argument.type === "int" ||
          argument.type === "float" ||
          argument.type === "string" ||
          argument.type === "bool" ||
          argument.type === "null" ||
          argument.type === "math" ||
          argument.type === "array" ||
          argument.type === "dict" ||
          argument.type === "packed" ||
          argument.type === "variant";
        if (!supported) {
          throw new UnsupportedError("hash supports primitives, math values, Arrays, Dictionaries, Packed arrays and Variants", span);
        }
        return { type: "int", container: NO_CONTAINER };
      }
      case "abs":
      case "sign":
      case "clamp":
      case "min":
      case "max":
        if (first === undefined || (first.type !== "int" && first.type !== "float")) {
          throw new UnsupportedError(`${name} expects numeric arguments`, span);
        }
        return { type: first.type, container: NO_CONTAINER };
      case "is_nan":
      case "is_inf":
        return { type: "bool", container: NO_CONTAINER };
      case "floor":
      case "ceil":
      case "round":
      case "pow":
      case "sqrt":
      case "lerp":
      case "deg_to_rad":
      case "rad_to_deg":
      case "snapped":
        return { type: "float", container: NO_CONTAINER };
      case "randomize":
      case "seed":
        return { type: "void", container: NO_CONTAINER };
      case "randi":
      case "randi_range":
        return { type: "int", container: NO_CONTAINER };
      case "randf":
      case "randf_range":
      case "PI":
      case "TAU":
      case "INF":
      case "NAN":
        return { type: "float", container: NO_CONTAINER };
      case "absi":
      case "ceili":
      case "floori":
      case "roundi":
      case "signi":
      case "clampi":
      case "mini":
      case "maxi":
      case "snappedi":
      case "posmod":
      case "wrap":
      case "wrapi":
      case "nearest_po2":
      case "step_decimals":
        return { type: "int", container: NO_CONTAINER };
      case "absf":
      case "ceilf":
      case "floorf":
      case "roundf":
      case "signf":
      case "clampf":
      case "minf":
      case "maxf":
      case "snappedf":
      case "fposmod":
      case "wrapf":
      case "sin":
      case "cos":
      case "tan":
      case "asin":
      case "acos":
      case "atan":
      case "atan2":
      case "sinh":
      case "cosh":
      case "tanh":
      case "asinh":
      case "acosh":
      case "atanh":
      case "exp":
      case "log":
      case "lerpf":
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
        return { type: "float", container: NO_CONTAINER };
      case "is_finite":
      case "is_equal_approx":
      case "is_zero_approx":
        return { type: "bool", container: NO_CONTAINER };
      default:
        throw new UnsupportedError(`builtin '${name}' is not on the P7 whitelist`, span);
    }
  }

  protected normalizeBuiltinArgs(name: string, args: readonly IrExpression[], span: SourceSpan): readonly IrExpression[] {
    const numericNames: readonly string[] = [
      "abs",
      "sign",
      "clamp",
      "min",
      "max",
      "floor",
      "ceil",
      "round",
      "pow",
      "sqrt",
      "lerp",
      "deg_to_rad",
      "rad_to_deg",
      "snapped",
      "is_nan",
      "is_inf",
      "randomize",
      "seed",
      "randi",
      "randf",
      "randi_range",
      "randf_range",
      "absf",
      "absi",
      "ceilf",
      "ceili",
      "floorf",
      "floori",
      "roundf",
      "roundi",
      "signf",
      "signi",
      "clampf",
      "clampi",
      "minf",
      "mini",
      "maxf",
      "maxi",
      "snappedf",
      "snappedi",
      "posmod",
      "fposmod",
      "wrap",
      "wrapf",
      "wrapi",
      "nearest_po2",
      "step_decimals",
      "sin",
      "cos",
      "tan",
      "asin",
      "acos",
      "atan",
      "atan2",
      "sinh",
      "cosh",
      "tanh",
      "asinh",
      "acosh",
      "atanh",
      "exp",
      "log",
      "lerpf",
      "inverse_lerp",
      "smoothstep",
      "move_toward",
      "remap",
      "pingpong",
      "ease",
      "bezier_interpolate",
      "bezier_derivative",
      "cubic_interpolate",
      "cubic_interpolate_angle",
      "cubic_interpolate_in_time",
      "cubic_interpolate_angle_in_time",
      "is_finite",
      "is_equal_approx",
      "is_zero_approx",
      "randfn",
      "PI",
      "TAU",
      "INF",
      "NAN",
    ];
    if (!numericNames.includes(name)) {
      return args;
    }
    const expectedCounts: Readonly<Record<string, number>> = {
      abs: 1,
      sign: 1,
      clamp: 3,
      min: 2,
      max: 2,
      floor: 1,
      ceil: 1,
      round: 1,
      pow: 2,
      sqrt: 1,
      lerp: 3,
      deg_to_rad: 1,
      rad_to_deg: 1,
      snapped: 2,
      is_nan: 1,
      is_inf: 1,
      randomize: 0,
      seed: 1,
      randi: 0,
      randf: 0,
      randi_range: 2,
      randf_range: 2,
      absf: 1,
      absi: 1,
      ceilf: 1,
      ceili: 1,
      floorf: 1,
      floori: 1,
      roundf: 1,
      roundi: 1,
      signf: 1,
      signi: 1,
      clampf: 3,
      clampi: 3,
      minf: 2,
      mini: 2,
      maxf: 2,
      maxi: 2,
      snappedf: 2,
      snappedi: 2,
      posmod: 2,
      fposmod: 2,
      wrap: 3,
      wrapf: 3,
      wrapi: 3,
      nearest_po2: 1,
      step_decimals: 1,
      sin: 1,
      cos: 1,
      tan: 1,
      asin: 1,
      acos: 1,
      atan: 1,
      atan2: 2,
      sinh: 1,
      cosh: 1,
      tanh: 1,
      asinh: 1,
      acosh: 1,
      atanh: 1,
      exp: 1,
      log: 1,
      lerpf: 3,
      inverse_lerp: 3,
      smoothstep: 3,
      move_toward: 3,
      remap: 5,
      pingpong: 2,
      ease: 2,
      bezier_interpolate: 5,
      bezier_derivative: 5,
      cubic_interpolate: 5,
      cubic_interpolate_angle: 5,
      cubic_interpolate_in_time: 8,
      cubic_interpolate_angle_in_time: 8,
      is_finite: 1,
      is_equal_approx: 2,
      is_zero_approx: 1,
      randfn: 2,
      PI: 0,
      TAU: 0,
      INF: 0,
      NAN: 0,
    };
    const expected = expectedCounts[name];
    if (expected !== undefined && args.length !== expected) {
      throw new UnsupportedError(`${name} expects ${String(expected)} argument(s)`, span);
    }
    const asFloat = (value: IrExpression): IrExpression => {
      if (value.type === "float") return value;
      if (value.type === "int") {
        return { kind: "call", callee: "float", args: [value], builtin: true, type: "float", container: NO_CONTAINER, span };
      }
      throw new UnsupportedError(`${name} expects numeric arguments`, span);
    };
    const intArgNames: readonly string[] = [
      "absi",
      "signi",
      "clampi",
      "mini",
      "maxi",
      "posmod",
      "wrap",
      "wrapi",
      "nearest_po2",
      "seed",
      "randi_range",
    ];
    if (intArgNames.includes(name)) {
      if (args.some((arg) => arg.type !== "int")) {
        throw new UnsupportedError(`${name} expects int arguments`, span);
      }
      return args;
    }
    if (name === "snappedi") {
      const value = args[0];
      if (value === undefined || (value.type !== "int" && value.type !== "float")) {
        throw new UnsupportedError("snappedi expects a float value and an int step", span);
      }
      if (args[1]?.type !== "int") {
        throw new UnsupportedError("snappedi expects a float value and an int step", span);
      }
      return [asFloat(value), args[1]];
    }
    if (name === "PI" || name === "TAU" || name === "INF" || name === "NAN") {
      return args;
    }
    if (name === "randomize" || name === "randi" || name === "randf") {
      return args;
    }
    if (name === "seed") {
      if (args[0]?.type !== "int") {
        throw new UnsupportedError("seed expects one int argument", span);
      }
      return args;
    }
    if (name === "randi_range") {
      if (args.some((arg) => arg.type !== "int")) {
        throw new UnsupportedError("randi_range expects two int arguments", span);
      }
      return args;
    }
    if (name === "randf_range") {
      return args.map(asFloat);
    }
    if (name === "abs" || name === "sign") {
      const value = args[0];
      if (value === undefined || (value.type !== "int" && value.type !== "float")) {
        throw new UnsupportedError(`${name} expects one int or float argument`, span);
      }
      return [value];
    }
    if (name === "clamp" || name === "min" || name === "max") {
      const first = args[0];
      if (first === undefined || (first.type !== "int" && first.type !== "float")) {
        throw new UnsupportedError(`${name} expects numeric arguments`, span);
      }
      if (!args.every((arg) => arg.type === first.type)) {
        throw new UnsupportedError(`${name} expects all arguments to have the same numeric type`, span);
      }
      return args;
    }
    return args.map(asFloat);
  }

  protected staticHostCallResult(namespace: string, method: string, args: readonly IrExpression[], span: SourceSpan): ResolvedType {
    const requireCount = (expected: number): void => {
      if (args.length !== expected) {
        throw new UnsupportedError(`${namespace}.${method} expects ${String(expected)} arguments`, span);
      }
    };
    const requireString = (): void => {
      if (args[0]?.type !== "string") {
        throw new UnsupportedError(`${namespace}.${method} expects a String argument`, span);
      }
    };
    const optionalBool = (index: number): void => {
      const argument = args[index];
      if (argument !== undefined && argument.type !== "bool") {
        throw new UnsupportedError(`${namespace}.${method} expects a bool argument`, span);
      }
    };
    const intDict: ResolvedType = {
      type: "dict",
      container: { elementType: undefined, keyType: "string", valueType: "int" },
    };
    switch (`${namespace}.${method}`) {
      case "FileAccess.open":
        requireCount(2);
        requireString();
        if (args[1]?.type !== "int") {
          throw new UnsupportedError("FileAccess.open expects an int mode", span);
        }
        return { type: "file", container: NO_CONTAINER };
      case "FileAccess.file_exists":
        requireCount(1);
        requireString();
        return { type: "bool", container: NO_CONTAINER };
      case "FileAccess.get_size":
        requireCount(1);
        requireString();
        return { type: "int", container: NO_CONTAINER };
      case "FileAccess.get_md5":
      case "FileAccess.get_sha256":
        requireCount(1);
        requireString();
        return { type: "string", container: NO_CONTAINER };
      case "DirAccess.get_files_at":
        requireCount(1);
        requireString();
        return { type: "array", container: { elementType: "string", keyType: undefined, valueType: undefined } };
      case "DirAccess.open":
        requireCount(1);
        requireString();
        return { type: "dir", container: NO_CONTAINER };
      case "DirAccess.get_open_error":
        requireCount(0);
        return { type: "int", container: NO_CONTAINER };
      case "OS.get_name":
        requireCount(0);
        return { type: "string", container: NO_CONTAINER };
      case "OS.get_environment":
        requireCount(1);
        requireString();
        return { type: "string", container: NO_CONTAINER };
      case "OS.has_environment":
        requireCount(1);
        requireString();
        return { type: "bool", container: NO_CONTAINER };
      case "OS.get_version":
      case "OS.get_version_alias":
      case "OS.get_locale":
      case "OS.get_locale_language":
      case "OS.get_temp_dir":
      case "OS.get_user_data_dir":
      case "OS.get_cache_dir":
      case "OS.get_config_dir":
        requireCount(0);
        return { type: "string", container: NO_CONTAINER };
      case "OS.is_debug_build":
        requireCount(0);
        return { type: "bool", container: NO_CONTAINER };
      case "OS.get_processor_count":
        requireCount(0);
        return { type: "int", container: NO_CONTAINER };
      case "OS.get_system_dir":
        if (args.length < 1 || args.length > 2 || args[0]?.type !== "int") {
          throw new UnsupportedError("OS.get_system_dir expects an int dir and an optional bool", span);
        }
        optionalBool(1);
        return { type: "string", container: NO_CONTAINER };
      case "OS.has_feature":
        requireCount(1);
        requireString();
        return { type: "bool", container: NO_CONTAINER };
      case "Time.get_ticks_msec":
      case "Time.get_ticks_usec":
        requireCount(0);
        return { type: "int", container: NO_CONTAINER };
      case "Time.get_unix_time_from_system":
        requireCount(0);
        return { type: "float", container: NO_CONTAINER };
      case "Time.get_unix_time_from_datetime_dict":
        requireCount(1);
        if (
          args[0]?.type !== "dict" ||
          args[0].container.keyType !== "string" ||
          args[0].container.valueType !== "int"
        ) {
          throw new UnsupportedError("Time.get_unix_time_from_datetime_dict expects a Dictionary[String, int]", span);
        }
        return { type: "int", container: NO_CONTAINER };
      case "Time.get_datetime_dict_from_unix_time":
      case "Time.get_date_dict_from_unix_time":
      case "Time.get_time_dict_from_unix_time":
        requireCount(1);
        if (args[0]?.type !== "int") {
          throw new UnsupportedError(`${namespace}.${method} expects one int argument`, span);
        }
        return intDict;
      case "Time.get_date_string_from_unix_time":
      case "Time.get_time_string_from_unix_time":
        requireCount(1);
        if (args[0]?.type !== "int") {
          throw new UnsupportedError(`${namespace}.${method} expects one int argument`, span);
        }
        return { type: "string", container: NO_CONTAINER };
      case "Time.get_datetime_string_from_unix_time":
        if (args.length < 1 || args.length > 2 || args[0]?.type !== "int") {
          throw new UnsupportedError("Time.get_datetime_string_from_unix_time expects an int and an optional bool", span);
        }
        optionalBool(1);
        return { type: "string", container: NO_CONTAINER };
      case "Time.get_datetime_dict_from_system":
        if (args.length > 1) {
          throw new UnsupportedError("Time.get_datetime_dict_from_system takes an optional bool", span);
        }
        optionalBool(0);
        return intDict;
      case "Time.get_date_dict_from_system":
      case "Time.get_time_dict_from_system":
        if (args.length > 1) {
          throw new UnsupportedError(`${namespace}.${method} takes an optional bool`, span);
        }
        optionalBool(0);
        return intDict;
      case "Time.get_date_string_from_system":
      case "Time.get_time_string_from_system":
        if (args.length > 1) {
          throw new UnsupportedError(`${namespace}.${method} takes an optional bool`, span);
        }
        optionalBool(0);
        return { type: "string", container: NO_CONTAINER };
      case "Time.get_datetime_string_from_system":
        if (args.length > 2) {
          throw new UnsupportedError("Time.get_datetime_string_from_system takes up to two bool arguments", span);
        }
        optionalBool(0);
        optionalBool(1);
        return { type: "string", container: NO_CONTAINER };
      case "Time.get_time_zone_from_system":
        requireCount(0);
        return {
          type: "dict",
          container: { elementType: undefined, keyType: "string", valueType: "variant" },
        };
      case "JSON.stringify": {
        if (args.length < 1 || args.length > 4) {
          throw new UnsupportedError("JSON.stringify expects one to four arguments", span);
        }
        if (args[0]?.type === "void") {
          throw new UnsupportedError("JSON.stringify cannot serialize void", span);
        }
        if (args[1] !== undefined && args[1].type !== "string") {
          throw new UnsupportedError("JSON.stringify expects a String indent", span);
        }
        if (args.slice(2).some((argument) => argument.type !== "bool")) {
          throw new UnsupportedError("JSON.stringify expects bool sort_keys and full_precision", span);
        }
        return { type: "string", container: NO_CONTAINER };
      }
      case "JSON.parse_string":
        requireCount(1);
        requireString();
        return { type: "variant", container: NO_CONTAINER };
      default:
        throw new UnsupportedError(`static API '${namespace}.${method}' is outside P14`, span);
    }
  }

  protected mathStaticResult(name: string, args: readonly IrExpression[], span: SourceSpan): ResolvedType {
    const color: ResolvedType = { type: "math", container: mathContainer("color") };
    switch (name) {
      case "hex":
      case "hex64":
        if (args.length !== 1 || args[0]?.type !== "int") {
          throw new UnsupportedError(`Color.${name} expects one int argument`, span);
        }
        return color;
      case "html":
        if (args.length !== 1 || args[0]?.type !== "string") {
          throw new UnsupportedError("Color.html expects one String argument", span);
        }
        return color;
      case "from_string":
        if (
          args.length !== 2 ||
          args[0]?.type !== "string" ||
          args[1]?.type !== "math" ||
          args[1]?.container.mathKind !== "color"
        ) {
          throw new UnsupportedError("Color.from_string expects a String and a Color", span);
        }
        return color;
      case "from_rgba8":
        if ((args.length !== 3 && args.length !== 4) || args.some((argument) => argument.type !== "int")) {
          throw new UnsupportedError("Color.from_rgba8 expects three or four int arguments", span);
        }
        return color;
      case "html_is_valid":
        if (args.length !== 1 || args[0]?.type !== "string") {
          throw new UnsupportedError("Color.html_is_valid expects one String argument", span);
        }
        return { type: "bool", container: NO_CONTAINER };
      case "from_hsv":
        if (
          args.length < 3 ||
          args.length > 4 ||
          args.some((argument) => argument.type !== "int" && argument.type !== "float")
        ) {
          throw new UnsupportedError("Color.from_hsv expects three or four numeric arguments", span);
        }
        return color;
      case "from_rgbe9995":
        if (args.length !== 1 || args[0]?.type !== "int") {
          throw new UnsupportedError("Color.from_rgbe9995 expects one int argument", span);
        }
        return color;
      case "from_ok_hsl":
        if (
          args.length < 3 ||
          args.length > 4 ||
          args.some((argument) => argument.type !== "int" && argument.type !== "float")
        ) {
          throw new UnsupportedError("Color.from_ok_hsl expects three or four numeric arguments", span);
        }
        return color;
      default:
        throw new UnsupportedError(`static method 'Color.${name}' is outside P13g`, span);
    }
  }

  protected memberCallResult(object: IrExpression, method: string, args: readonly IrExpression[], span: SourceSpan): ResolvedType {
    if (object.type === "nodePath") {
      switch (method) {
        case "get_name_count":
        case "get_subname_count":
          if (args.length !== 0) throw new UnsupportedError(`NodePath.${method} takes no arguments`, span);
          return { type: "int", container: NO_CONTAINER };
        case "get_name":
          if (args.length !== 1 || args[0]?.type !== "int") {
            throw new UnsupportedError("NodePath.get_name expects one int index", span);
          }
          return { type: "stringName", container: NO_CONTAINER };
        case "get_subname":
          if (args.length !== 1 || args[0]?.type !== "int") {
            throw new UnsupportedError("NodePath.get_subname expects one int index", span);
          }
          return { type: "string", container: NO_CONTAINER };
        case "get_concatenated_names":
          if (args.length !== 0) throw new UnsupportedError("NodePath.get_concatenated_names takes no arguments", span);
          return { type: "stringName", container: NO_CONTAINER };
        case "get_concatenated_subnames":
          if (args.length !== 0) throw new UnsupportedError("NodePath.get_concatenated_subnames takes no arguments", span);
          return { type: "string", container: NO_CONTAINER };
        case "is_absolute":
        case "is_empty":
          if (args.length !== 0) throw new UnsupportedError(`NodePath.${method} takes no arguments`, span);
          return { type: "bool", container: NO_CONTAINER };
        case "slice":
          if (args.length < 1 || args.length > 2 || !args.every((argument) => argument.type === "int")) {
            throw new UnsupportedError("NodePath.slice expects one or two int arguments", span);
          }
          return { type: "nodePath", container: NO_CONTAINER };
        case "get_as_property_path":
          if (args.length !== 0) throw new UnsupportedError("NodePath.get_as_property_path takes no arguments", span);
          return { type: "nodePath", container: NO_CONTAINER };
        default:
          throw new UnsupportedError(`NodePath method '${method}' is not supported`, span);
      }
    }
    if (object.type === "string" || object.type === "stringName") {
      switch (method) {
        case "length":
          if (args.length !== 0) throw new UnsupportedError("String.length takes no arguments", span);
          return { type: "int", container: NO_CONTAINER };
        case "to_upper":
        case "to_lower":
          if (args.length !== 0) throw new UnsupportedError(`String.${method} takes no arguments`, span);
          return { type: "string", container: NO_CONTAINER };
        case "substr":
          if (args.length < 1 || args.length > 2 || !args.every((argument) => argument.type === "int")) {
            throw new UnsupportedError("String.substr expects one or two int arguments", span);
          }
          return { type: "string", container: NO_CONTAINER };
        case "replace":
          if (args.length !== 2 || !args.every((argument) => argument.type === "string")) {
            throw new UnsupportedError("String.replace expects two String arguments", span);
          }
          return { type: "string", container: NO_CONTAINER };
        case "find":
          if (args.length !== 1 || args[0]?.type !== "string") {
            throw new UnsupportedError("String.find expects one String argument", span);
          }
          return { type: "int", container: NO_CONTAINER };
        case "contains":
          if (args.length !== 1 || args[0]?.type !== "string") {
            throw new UnsupportedError("String.contains expects one String argument", span);
          }
          return { type: "bool", container: NO_CONTAINER };
        case "split":
          if (args.length !== 1 || args[0]?.type !== "string") {
            throw new UnsupportedError("String.split expects one String delimiter", span);
          }
          return { type: "array", container: { elementType: "string", keyType: undefined, valueType: undefined } };
        case "begins_with":
        case "ends_with":
          if (args.length !== 1 || args[0]?.type !== "string") {
            throw new UnsupportedError(`String.${method} expects one String argument`, span);
          }
          return { type: "bool", container: NO_CONTAINER };
        case "count":
        case "countn":
          if (
            args.length < 1 ||
            args.length > 3 ||
            args[0]?.type !== "string" ||
            args.slice(1).some((argument) => argument.type !== "int")
          ) {
            throw new UnsupportedError(`String.${method} expects one String and up to two int arguments`, span);
          }
          return { type: "int", container: NO_CONTAINER };
        case "rfind":
        case "rfindn":
          if (
            args.length < 1 ||
            args.length > 2 ||
            args[0]?.type !== "string" ||
            args.slice(1).some((argument) => argument.type !== "int")
          ) {
            throw new UnsupportedError(`String.${method} expects one String and an optional int`, span);
          }
          return { type: "int", container: NO_CONTAINER };
        case "get_slice_count":
          if (args.length !== 1 || args[0]?.type !== "string") {
            throw new UnsupportedError("String.get_slice_count expects one String delimiter", span);
          }
          return { type: "int", container: NO_CONTAINER };
        case "get_slice":
          if (args.length !== 2 || args[0]?.type !== "string" || args[1]?.type !== "int") {
            throw new UnsupportedError("String.get_slice expects a String delimiter and an int index", span);
          }
          return { type: "string", container: NO_CONTAINER };
        case "trim_prefix":
        case "trim_suffix":
        case "lstrip":
        case "rstrip":
          if (args.length !== 1 || args[0]?.type !== "string") {
            throw new UnsupportedError(`String.${method} expects one String argument`, span);
          }
          return { type: "string", container: NO_CONTAINER };
        case "left":
        case "right":
        case "pad_decimals":
        case "pad_zeros":
        case "repeat":
          if (args.length !== 1 || args[0]?.type !== "int") {
            throw new UnsupportedError(`String.${method} expects one int argument`, span);
          }
          return { type: "string", container: NO_CONTAINER };
        case "lpad":
        case "rpad":
          if (
            args.length < 1 ||
            args.length > 2 ||
            args[0]?.type !== "int" ||
            args.slice(1).some((argument) => argument.type !== "string")
          ) {
            throw new UnsupportedError(`String.${method} expects an int length and an optional String character`, span);
          }
          return { type: "string", container: NO_CONTAINER };
        case "strip_edges":
          if (args.length > 2 || args.some((argument) => argument.type !== "bool")) {
            throw new UnsupportedError("String.strip_edges expects up to two bool arguments", span);
          }
          return { type: "string", container: NO_CONTAINER };
        case "reverse":
          if (args.length !== 0) throw new UnsupportedError("String.reverse takes no arguments", span);
          return { type: "string", container: NO_CONTAINER };
        case "is_empty":
          if (args.length !== 0) throw new UnsupportedError("String.is_empty takes no arguments", span);
          return { type: "bool", container: NO_CONTAINER };
        case "to_int":
          if (args.length !== 0) throw new UnsupportedError("String.to_int takes no arguments", span);
          return { type: "int", container: NO_CONTAINER };
        case "to_float":
          if (args.length !== 0) throw new UnsupportedError("String.to_float takes no arguments", span);
          return { type: "float", container: NO_CONTAINER };
        case "join":
          if (args.length !== 1 || args[0]?.type !== "packed" || args[0].container.packedKind !== "string") {
            throw new UnsupportedError("String.join expects one PackedStringArray argument", span);
          }
          return { type: "string", container: NO_CONTAINER };
        case "split_floats":
          if (
            args.length < 1 ||
            args.length > 2 ||
            args[0]?.type !== "string" ||
            (args[1] !== undefined && args[1].type !== "bool")
          ) {
            throw new UnsupportedError("String.split_floats expects a String delimiter and an optional bool", span);
          }
          return { type: "packed", container: packedContainer("float64") };
        case "hex_decode":
        case "to_utf8_buffer":
        case "to_ascii_buffer":
        case "to_utf16_buffer":
        case "to_utf32_buffer":
        case "md5_buffer":
        case "sha1_buffer":
        case "sha256_buffer":
          if (args.length !== 0) throw new UnsupportedError(`String.${method} takes no arguments`, span);
          return { type: "packed", container: packedContainer("byte") };
        case "hash":
        case "hex_to_int":
        case "bin_to_int":
          if (args.length !== 0) throw new UnsupportedError(`String.${method} takes no arguments`, span);
          return { type: "int", container: NO_CONTAINER };
        case "is_valid_hex_number":
          if (args.length > 1 || (args[0] !== undefined && args[0].type !== "bool")) {
            throw new UnsupportedError("String.is_valid_hex_number takes an optional bool", span);
          }
          return { type: "bool", container: NO_CONTAINER };
        case "is_valid_int":
        case "is_valid_float":
          if (args.length !== 0) throw new UnsupportedError(`String.${method} takes no arguments`, span);
          return { type: "bool", container: NO_CONTAINER };
        case "to_camel_case":
        case "to_pascal_case":
        case "to_snake_case":
        case "to_kebab_case":
        case "capitalize":
          if (args.length !== 0) throw new UnsupportedError(`String.${method} takes no arguments`, span);
          return { type: "string", container: NO_CONTAINER };
        case "to_wchar_buffer":
          if (args.length !== 0) throw new UnsupportedError("String.to_wchar_buffer takes no arguments", span);
          return { type: "packed", container: packedContainer("byte") };
        case "md5_text":
        case "sha1_text":
        case "sha256_text":
          if (args.length !== 0) throw new UnsupportedError(`String.${method} takes no arguments`, span);
          return { type: "string", container: NO_CONTAINER };
        case "uri_encode":
        case "uri_decode":
          if (args.length !== 0) throw new UnsupportedError(`String.${method} takes no arguments`, span);
          return { type: "string", container: NO_CONTAINER };
        case "format": {
          if (args.length < 1 || args.length > 2) {
            throw new UnsupportedError("String.format expects an Array or Dictionary and an optional String placeholder", span);
          }
          const target = args[0];
          if (target === undefined || (target.type !== "array" && target.type !== "dict")) {
            throw new UnsupportedError("String.format expects an Array or Dictionary argument", span);
          }
          if (args[1] !== undefined && args[1].type !== "string") {
            throw new UnsupportedError("String.format placeholder must be a String", span);
          }
          return { type: "string", container: NO_CONTAINER };
        }
        case "c_escape":
        case "c_unescape":
        case "json_escape":
        case "xml_unescape":
        case "strip_escapes":
          if (args.length !== 0) throw new UnsupportedError(`String.${method} takes no arguments`, span);
          return { type: "string", container: NO_CONTAINER };
        case "xml_escape":
          if (args.length > 1 || (args[0] !== undefined && args[0].type !== "bool")) {
            throw new UnsupportedError("String.xml_escape takes an optional bool", span);
          }
          return { type: "string", container: NO_CONTAINER };
        case "containsn":
          if (args.length !== 1 || args[0]?.type !== "string") {
            throw new UnsupportedError("String.containsn expects one String argument", span);
          }
          return { type: "bool", container: NO_CONTAINER };
        case "findn":
          if (
            args.length < 1 ||
            args.length > 2 ||
            args[0]?.type !== "string" ||
            (args[1] !== undefined && args[1].type !== "int")
          ) {
            throw new UnsupportedError("String.findn expects a String and an optional int from", span);
          }
          return { type: "int", container: NO_CONTAINER };
        case "replacen":
          if (args.length !== 2 || args[0]?.type !== "string" || args[1]?.type !== "string") {
            throw new UnsupportedError("String.replacen expects two String arguments", span);
          }
          return { type: "string", container: NO_CONTAINER };
        case "rsplit":
          if (args.length > 3) {
            throw new UnsupportedError("String.rsplit takes at most three arguments", span);
          }
          if (args[0] !== undefined && args[0].type !== "string") {
            throw new UnsupportedError("String.rsplit delimiter must be a String", span);
          }
          if (args[1] !== undefined && args[1].type !== "bool") {
            throw new UnsupportedError("String.rsplit allow_empty must be a bool", span);
          }
          if (args[2] !== undefined && args[2].type !== "int") {
            throw new UnsupportedError("String.rsplit maxsplit must be an int", span);
          }
          return { type: "packed", container: packedContainer("string") };
        case "get_slicec":
          if (args.length !== 2 || args[0]?.type !== "int" || args[1]?.type !== "int") {
            throw new UnsupportedError("String.get_slicec expects a delimiter int and a slice int", span);
          }
          return { type: "string", container: NO_CONTAINER };
        case "erase":
          if (
            args.length < 1 ||
            args.length > 2 ||
            args[0]?.type !== "int" ||
            (args[1] !== undefined && args[1].type !== "int")
          ) {
            throw new UnsupportedError("String.erase expects a position int and an optional chars int", span);
          }
          return { type: "string", container: NO_CONTAINER };
        case "insert":
          if (args.length !== 2 || args[0]?.type !== "int" || args[1]?.type !== "string") {
            throw new UnsupportedError("String.insert expects an int position and a String", span);
          }
          return { type: "string", container: NO_CONTAINER };
        case "remove_char":
          if (args.length !== 1 || args[0]?.type !== "int") {
            throw new UnsupportedError("String.remove_char expects one int character", span);
          }
          return { type: "string", container: NO_CONTAINER };
        case "remove_chars":
          if (args.length !== 1 || args[0]?.type !== "string") {
            throw new UnsupportedError("String.remove_chars expects one String", span);
          }
          return { type: "string", container: NO_CONTAINER };
        case "replace_char":
          if (args.length !== 2 || args[0]?.type !== "int" || args[1]?.type !== "int") {
            throw new UnsupportedError("String.replace_char expects two int characters", span);
          }
          return { type: "string", container: NO_CONTAINER };
        case "replace_chars":
          if (args.length !== 2 || args[0]?.type !== "string" || args[1]?.type !== "int") {
            throw new UnsupportedError("String.replace_chars expects a String and an int", span);
          }
          return { type: "string", container: NO_CONTAINER };
        case "unicode_at":
          if (args.length !== 1 || args[0]?.type !== "int") {
            throw new UnsupportedError("String.unicode_at expects one int index", span);
          }
          return { type: "int", container: NO_CONTAINER };
        case "match":
        case "matchn":
          if (args.length !== 1 || args[0]?.type !== "string") {
            throw new UnsupportedError(`String.${method} expects one String pattern`, span);
          }
          return { type: "bool", container: NO_CONTAINER };
        case "bigrams":
          if (args.length !== 0) throw new UnsupportedError("String.bigrams takes no arguments", span);
          return { type: "packed", container: packedContainer("string") };
        case "dedent":
          if (args.length !== 0) throw new UnsupportedError("String.dedent takes no arguments", span);
          return { type: "string", container: NO_CONTAINER };
        case "indent":
          if (args.length !== 1 || args[0]?.type !== "string") {
            throw new UnsupportedError("String.indent expects one String prefix", span);
          }
          return { type: "string", container: NO_CONTAINER };
        case "is_subsequence_of":
        case "is_subsequence_ofn":
          if (args.length !== 1 || args[0]?.type !== "string") {
            throw new UnsupportedError(`String.${method} expects one String argument`, span);
          }
          return { type: "bool", container: NO_CONTAINER };
        case "similarity":
          if (args.length !== 1 || args[0]?.type !== "string") {
            throw new UnsupportedError("String.similarity expects one String argument", span);
          }
          return { type: "float", container: NO_CONTAINER };
        case "get_base_dir":
        case "get_basename":
        case "get_extension":
        case "get_file":
        case "simplify_path":
        case "uri_file_decode":
        case "validate_node_name":
        case "validate_filename":
          if (args.length !== 0) throw new UnsupportedError(`String.${method} takes no arguments`, span);
          return { type: "string", container: NO_CONTAINER };
        case "path_join":
          if (args.length !== 1 || args[0]?.type !== "string") {
            throw new UnsupportedError("String.path_join expects one String argument", span);
          }
          return { type: "string", container: NO_CONTAINER };
        case "is_absolute_path":
        case "is_relative_path":
        case "is_valid_ascii_identifier":
        case "is_valid_identifier":
        case "is_valid_filename":
        case "is_valid_html_color":
        case "is_valid_unicode_identifier":
        case "is_valid_ip_address":
          if (args.length !== 0) throw new UnsupportedError(`String.${method} takes no arguments`, span);
          return { type: "bool", container: NO_CONTAINER };
        case "casecmp_to":
        case "nocasecmp_to":
        case "naturalcasecmp_to":
        case "naturalnocasecmp_to":
        case "filecasecmp_to":
        case "filenocasecmp_to":
          if (args.length !== 1 || args[0]?.type !== "string") {
            throw new UnsupportedError(`String.${method} expects one String argument`, span);
          }
          return { type: "int", container: NO_CONTAINER };
        default:
          throw new UnsupportedError(`String method '${method}' is outside P3/P11/P15`, span);
      }
    }
    if (object.type === "array") {
      const elementType = object.container.elementType ?? "null";
      const untypedElement = object.container.elementType === "variant";
      const matchesElement = (): boolean => {
        const argument = args[0];
        return argument !== undefined && argument.type !== "void" && (untypedElement || sameType(argument, elementType, NO_CONTAINER));
      };
      const matchesElementAt = (index: number): boolean => {
        const argument = args[index];
        return argument !== undefined && argument.type !== "void" && (untypedElement || sameType(argument, elementType, NO_CONTAINER));
      };
      const arrayOfElement = (argument: IrExpression | undefined): boolean =>
        argument !== undefined &&
        argument.type === "array" &&
        (untypedElement || argument.container.elementType === elementType);
      const callableInfo = (argument: IrExpression | undefined) =>
        argument?.type === "callable" ? argument.container : undefined;

      const predicateReturningBool = (argument: IrExpression | undefined): boolean => {
        const info = callableInfo(argument);
        return (
          info !== undefined &&
          info.callableParams?.length === 1 &&
          info.callableParams[0] === elementType &&
          (info.callableReturn === "bool" || (untypedElement && info.callableReturn === "variant"))
        );
      };
      switch (method) {
        case "append":
          if (args.length !== 1 || !matchesElement()) {
            throw new UnsupportedError("Array.append expects one element of the array type", span);
          }
          return { type: "void", container: NO_CONTAINER };
        case "size":
        case "clear":
        case "sort":
          if (args.length !== 0) throw new UnsupportedError(`Array.${method} takes no arguments`, span);
          return { type: method === "size" ? "int" : "void", container: NO_CONTAINER };
        case "has":
        case "erase":
          if (args.length !== 1 || !matchesElement()) {
            throw new UnsupportedError(`Array.${method} expects one element of the array type`, span);
          }
          return { type: method === "has" ? "bool" : "void", container: NO_CONTAINER };
        case "front":
        case "back":
        case "pop_back":
          if (args.length !== 0) throw new UnsupportedError(`Array.${method} takes no arguments`, span);
          return { type: elementType, container: NO_CONTAINER };
        case "push_front":
        case "fill":
          if (args.length !== 1 || !matchesElement()) {
            throw new UnsupportedError(`Array.${method} expects one element of the array type`, span);
          }
          return { type: "void", container: NO_CONTAINER };
        case "pop_front":
        case "min":
        case "max":
          if (args.length !== 0) throw new UnsupportedError(`Array.${method} takes no arguments`, span);
          return { type: elementType, container: NO_CONTAINER };
        case "insert":
          if (args.length !== 2 || args[0]?.type !== "int" || !matchesElementAt(1)) {
            throw new UnsupportedError("Array.insert expects an int position and one element", span);
          }
          return { type: "int", container: NO_CONTAINER };
        case "remove_at":
          if (args.length !== 1 || args[0]?.type !== "int") {
            throw new UnsupportedError("Array.remove_at expects one int argument", span);
          }
          return { type: "void", container: NO_CONTAINER };
        case "resize":
          if (args.length !== 1 || args[0]?.type !== "int") {
            throw new UnsupportedError("Array.resize expects one int argument", span);
          }
          return { type: "int", container: NO_CONTAINER };
        case "count":
          if (args.length !== 1 || !matchesElement()) {
            throw new UnsupportedError("Array.count expects one element of the array type", span);
          }
          return { type: "int", container: NO_CONTAINER };
        case "rfind":
          if (
            args.length < 1 ||
            args.length > 2 ||
            !matchesElementAt(0) ||
            args.slice(1).some((argument) => argument.type !== "int")
          ) {
            throw new UnsupportedError("Array.rfind expects one element and an optional int", span);
          }
          return { type: "int", container: NO_CONTAINER };
        case "slice":
          if (
            args.length < 1 ||
            args.length > 4 ||
            args[0]?.type !== "int" ||
            args.slice(1, 3).some((argument) => argument.type !== "int" && argument.type !== undefined) ||
            (args[3] !== undefined && args[3].type !== "bool")
          ) {
            throw new UnsupportedError("Array.slice expects int indices and an optional bool", span);
          }
          return { type: "array", container: { elementType, keyType: undefined, valueType: undefined } };
        case "duplicate":
          if (args.length > 1 || args.some((argument) => argument.type !== "bool")) {
            throw new UnsupportedError("Array.duplicate expects an optional bool", span);
          }
          return { type: "array", container: { elementType, keyType: undefined, valueType: undefined } };
        case "append_array":
          if (args.length !== 1 || !arrayOfElement(args[0])) {
            throw new UnsupportedError("Array.append_array expects an Array of the same element type", span);
          }
          return { type: "void", container: NO_CONTAINER };
        case "is_empty":
          if (args.length !== 0) throw new UnsupportedError("Array.is_empty takes no arguments", span);
          return { type: "bool", container: NO_CONTAINER };
        case "all":
        case "any":
        case "filter":
          if (args.length !== 1 || !predicateReturningBool(args[0])) {
            throw new UnsupportedError(`Array.${method} expects a Callable(element: T) -> bool`, span);
          }
          return {
            type: method === "filter" ? "array" : "bool",
            container: method === "filter" ? { elementType, keyType: undefined, valueType: undefined } : NO_CONTAINER,
          };
        case "map": {
          const info = callableInfo(args[0]);
          const returnType = info?.callableReturn;
          if (
            args.length !== 1 ||
            info === undefined ||
            info.callableParams?.length !== 1 ||
            info.callableParams[0] !== elementType ||
            returnType === undefined ||
            returnType === "void"
          ) {
            throw new UnsupportedError("Array.map expects a Callable(element: T) -> V", span);
          }
          return { type: "array", container: { elementType: returnType, keyType: undefined, valueType: undefined } };
        }
        case "reduce": {
          const info = callableInfo(args[0]);
          const accumulatorType = info?.callableParams?.[0];
          if (
            args.length !== 2 ||
            info === undefined ||
            info.callableParams?.length !== 2 ||
            accumulatorType === undefined ||
            info.callableParams[1] !== elementType ||
            info.callableReturn !== accumulatorType ||
            args[1]?.type !== accumulatorType
          ) {
            throw new UnsupportedError("Array.reduce expects a Callable(accumulator, element) and an initial value", span);
          }
          return { type: accumulatorType, container: NO_CONTAINER };
        }
        case "bsearch":
          if (
            args.length < 1 ||
            args.length > 2 ||
            !matchesElement() ||
            (args[1] !== undefined && args[1].type !== "bool")
          ) {
            throw new UnsupportedError("Array.bsearch expects one element and an optional bool", span);
          }
          return { type: "int", container: NO_CONTAINER };
        case "bsearch_custom": {
          const info = callableInfo(args[1]);
          if (
            args.length < 2 ||
            args.length > 3 ||
            !matchesElement() ||
            info === undefined ||
            info.callableParams?.length !== 2 ||
            info.callableParams[0] !== elementType ||
            info.callableParams[1] !== elementType ||
            (info.callableReturn !== "bool" && !(untypedElement && info.callableReturn === "variant")) ||
            (args[2] !== undefined && args[2].type !== "bool")
          ) {
            throw new UnsupportedError(
              "Array.bsearch_custom expects one element, a Callable(element, element) -> bool and an optional bool",
              span,
            );
          }
          return { type: "int", container: NO_CONTAINER };
        }
        case "sort_custom": {
          const info = callableInfo(args[0]);
          if (
            args.length !== 1 ||
            info === undefined ||
            info.callableParams?.length !== 2 ||
            info.callableParams[0] !== elementType ||
            info.callableParams[1] !== elementType ||
            (info.callableReturn !== "bool" && !(untypedElement && info.callableReturn === "variant"))
          ) {
            throw new UnsupportedError("Array.sort_custom expects a Callable(element, element) -> bool", span);
          }
          return { type: "void", container: NO_CONTAINER };
        }
        case "pick_random":
          if (args.length !== 0) throw new UnsupportedError("Array.pick_random takes no arguments", span);
          return { type: elementType, container: NO_CONTAINER };
        case "shuffle":
          if (args.length !== 0) throw new UnsupportedError("Array.shuffle takes no arguments", span);
          return { type: "void", container: NO_CONTAINER };
        default:
          throw new UnsupportedError(`Array method '${method}' is outside P3/P12/P15`, span);
      }
    }
    if (object.type === "dict") {
      const keyType = object.container.keyType ?? "null";
      const valueType = object.container.valueType ?? "null";
      const untypedKey = keyType === "variant";
      const untypedValue = valueType === "variant";
      if (
        (untypedKey || untypedValue) &&
        ["merge", "has_all", "find_key", "get_or_add", "merged", "recursive_equal", "duplicate_deep"].includes(method)
      ) {
        throw new UnsupportedError(`Dictionary.${method} on an untyped Dictionary is not supported yet`, span);
      }
      const matchesKey = (): boolean => {
        const argument = args[0];
        if (argument === undefined) {
          return false;
        }
        if (untypedKey) {
          return ["int", "string", "stringName", "nodePath"].includes(argument.type);
        }
        return sameType(argument, keyType, NO_CONTAINER);
      };
      const matchesValue = (argument: IrExpression | undefined): boolean => {
        if (argument === undefined) {
          return false;
        }
        if (untypedValue) {
          return ["int", "float", "string", "bool", "null", "variant"].includes(argument.type);
        }
        return sameType(argument, valueType, NO_CONTAINER);
      };
      const arrayOfKeys = (argument: IrExpression | undefined): boolean =>
        argument !== undefined && argument.type === "array" && argument.container.elementType === keyType;
      const sameDictionary = (argument: IrExpression | undefined): boolean =>
        argument !== undefined &&
        argument.type === "dict" &&
        argument.container.keyType === keyType &&
        argument.container.valueType === valueType;
      switch (method) {
        case "keys":
          if (args.length !== 0) throw new UnsupportedError("Dictionary.keys takes no arguments", span);
          return { type: "array", container: { elementType: keyType, keyType: undefined, valueType: undefined } };
        case "values":
          if (args.length !== 0) throw new UnsupportedError("Dictionary.values takes no arguments", span);
          return { type: "array", container: { elementType: valueType, keyType: undefined, valueType: undefined } };
        case "has":
          if (args.length !== 1 || !matchesKey()) {
            throw new UnsupportedError("Dictionary.has expects one key", span);
          }
          return { type: "bool", container: NO_CONTAINER };
        case "get":
          if (
            args.length < 1 ||
            args.length > 2 ||
            !matchesKey() ||
            (args[1] !== undefined && !matchesValue(args[1]))
          ) {
            throw new UnsupportedError("Dictionary.get expects one key and an optional default value", span);
          }
          return { type: valueType, container: NO_CONTAINER };
        case "erase":
          if (args.length !== 1 || !matchesKey()) {
            throw new UnsupportedError("Dictionary.erase expects one key", span);
          }
          return { type: "void", container: NO_CONTAINER };
        case "size":
          if (args.length !== 0) throw new UnsupportedError("Dictionary.size takes no arguments", span);
          return { type: "int", container: NO_CONTAINER };
        case "is_empty":
          if (args.length !== 0) throw new UnsupportedError("Dictionary.is_empty takes no arguments", span);
          return { type: "bool", container: NO_CONTAINER };
        case "merge":
          if (
            args.length < 1 ||
            args.length > 2 ||
            !sameDictionary(args[0]) ||
            (args[1] !== undefined && args[1].type !== "bool")
          ) {
            throw new UnsupportedError("Dictionary.merge expects a Dictionary and an optional bool", span);
          }
          return { type: "void", container: NO_CONTAINER };
        case "has_all":
          if (args.length !== 1 || !arrayOfKeys(args[0])) {
            throw new UnsupportedError("Dictionary.has_all expects an Array of keys", span);
          }
          return { type: "bool", container: NO_CONTAINER };
        case "find_key":
          if (args.length !== 1 || !matchesValue(args[0])) {
            throw new UnsupportedError("Dictionary.find_key expects one value of the dictionary value type", span);
          }
          return { type: keyType, container: NO_CONTAINER };
        case "duplicate":
          if (args.length > 1 || args.some((argument) => argument.type !== "bool")) {
            throw new UnsupportedError("Dictionary.duplicate expects an optional bool", span);
          }
          return { type: "dict", container: { elementType: undefined, keyType, valueType } };
        case "clear":
          if (args.length !== 0) throw new UnsupportedError("Dictionary.clear takes no arguments", span);
          return { type: "void", container: NO_CONTAINER };
        case "get_or_add":
          if (
            args.length < 1 ||
            args.length > 2 ||
            !matchesKey() ||
            (args[1] !== undefined && !matchesValue(args[1])) ||
            (args.length === 1 && valueType !== "null" && valueType !== "variant")
          ) {
            throw new UnsupportedError("Dictionary.get_or_add expects a key and a default value of the dictionary value type", span);
          }
          return { type: valueType, container: NO_CONTAINER };
        case "merged":
          if (
            args.length < 1 ||
            args.length > 2 ||
            !sameDictionary(args[0]) ||
            (args[1] !== undefined && args[1].type !== "bool")
          ) {
            throw new UnsupportedError("Dictionary.merged expects a Dictionary and an optional bool", span);
          }
          return { type: "dict", container: { elementType: undefined, keyType, valueType } };
        case "recursive_equal":
          if (args.length !== 2 || !sameDictionary(args[0]) || args[1]?.type !== "int") {
            throw new UnsupportedError("Dictionary.recursive_equal expects a Dictionary and an int recursion count", span);
          }
          return { type: "bool", container: NO_CONTAINER };
        case "duplicate_deep":
          if (args.length > 1 || (args[0] !== undefined && args[0].type !== "int")) {
            throw new UnsupportedError("Dictionary.duplicate_deep expects an optional int argument", span);
          }
          return { type: "dict", container: { elementType: undefined, keyType, valueType } };
        default:
          throw new UnsupportedError(`Dictionary method '${method}' is outside P3/P12/P15`, span);
      }
    }
    if (object.type === "math") {
      const kind = object.container.mathKind;
      if (kind === undefined) {
        throw new UnsupportedError("math type is missing its kind", span);
      }
      const returnsSelf: ResolvedType = { type: "math", container: mathContainer(kind) };
      const expectCount = (count: number): void => {
        if (args.length !== count) {
          throw new UnsupportedError(`math value ${method} expects ${String(count)} arguments`, span);
        }
      };
      const expectSameKind = (index: number): void => {
        const argument = args[index];
        if (argument === undefined || argument.type !== "math" || argument.container.mathKind !== kind) {
          throw new UnsupportedError(`math value ${method} expects a ${kind} argument`, span);
        }
      };
      const expectInt = (index: number): void => {
        if (args[index]?.type !== "int") {
          throw new UnsupportedError(`math value ${method} expects an int argument`, span);
        }
      };
      if (kind === "color") {
        const expectColor = (index: number): void => {
          const argument = args[index];
          if (argument === undefined || argument.type !== "math" || argument.container.mathKind !== "color") {
            throw new UnsupportedError(`Color method ${method} expects a Color argument`, span);
          }
        };
        const expectNumeric = (index: number): void => {
          const argument = args[index];
          if (argument === undefined || !isNumeric(argument.type)) {
            throw new UnsupportedError(`Color method ${method} expects a numeric argument`, span);
          }
        };
        switch (method) {
          case "inverted":
          case "srgb_to_linear":
          case "linear_to_srgb":
            expectCount(0);
            return returnsSelf;
          case "is_equal_approx":
            expectCount(1);
            expectColor(0);
            return { type: "bool", container: NO_CONTAINER };
          case "to_rgba32":
          case "to_argb32":
          case "to_abgr32":
          case "to_rgba64":
          case "to_argb64":
          case "to_abgr64":
            expectCount(0);
            return { type: "int", container: NO_CONTAINER };
          case "get_luminance":
            expectCount(0);
            return { type: "float", container: NO_CONTAINER };
          case "blend":
            expectCount(1);
            expectColor(0);
            return returnsSelf;
          case "lerp":
            expectCount(2);
            expectColor(0);
            expectNumeric(1);
            return returnsSelf;
          case "lightened":
          case "darkened":
            expectCount(1);
            expectNumeric(0);
            return returnsSelf;
          case "clamp":
            if (args.length > 2) {
              throw new UnsupportedError("Color.clamp takes zero, one or two Color arguments", span);
            }
            if (args[0] !== undefined) expectColor(0);
            if (args[1] !== undefined) expectColor(1);
            return returnsSelf;
          case "to_html":
            if (args.length > 1 || (args[0] !== undefined && args[0].type !== "bool")) {
              throw new UnsupportedError("Color.to_html takes an optional bool", span);
            }
            return { type: "string", container: NO_CONTAINER };
          default:
            throw new UnsupportedError(`Color method '${method}' is outside P13g`, span);
        }
      }
      if (kind === "plane") {
        const expectPoint = (index: number): void => {
          const argument = args[index];
          if (argument === undefined || argument.type !== "math" || argument.container.mathKind !== "vector3") {
            throw new UnsupportedError(`Plane method ${method} expects a Vector3 argument`, span);
          }
        };
        switch (method) {
          case "distance_to":
            expectCount(1);
            expectPoint(0);
            return { type: "float", container: NO_CONTAINER };
          case "get_center":
            expectCount(0);
            return { type: "math", container: mathContainer("vector3") };
          case "has_point":
            if (args.length < 1 || args.length > 2) {
              throw new UnsupportedError("Plane.has_point expects a Vector3 and an optional float tolerance", span);
            }
            expectPoint(0);
            if (args[1] !== undefined && !isNumeric(args[1].type)) {
              throw new UnsupportedError("Plane.has_point tolerance must be numeric", span);
            }
            return { type: "bool", container: NO_CONTAINER };
          case "is_equal_approx":
            expectCount(1);
            expectSameKind(0);
            return { type: "bool", container: NO_CONTAINER };
          case "is_finite":
            expectCount(0);
            return { type: "bool", container: NO_CONTAINER };
          case "is_point_over":
            expectCount(1);
            expectPoint(0);
            return { type: "bool", container: NO_CONTAINER };
          case "normalized":
            expectCount(0);
            return returnsSelf;
          case "project":
            expectCount(1);
            expectPoint(0);
            return { type: "math", container: mathContainer("vector3") };
          case "intersect_3":
            expectCount(2);
            expectSameKind(0);
            expectSameKind(1);
            return { type: "variant", container: NO_CONTAINER };
          case "intersects_ray":
          case "intersects_segment":
            expectCount(2);
            expectPoint(0);
            expectPoint(1);
            return { type: "variant", container: NO_CONTAINER };
          default:
            throw new UnsupportedError(`Plane method '${method}' is outside P17/P27`, span);
        }
      }
      if (kind === "quaternion") {
        const expectQuat = (index: number): void => {
          const argument = args[index];
          if (argument === undefined || argument.type !== "math" || argument.container.mathKind !== "quaternion") {
            throw new UnsupportedError(`Quaternion method ${method} expects a Quaternion argument`, span);
          }
        };
        switch (method) {
          case "angle_to":
            expectCount(1);
            expectQuat(0);
            return { type: "float", container: NO_CONTAINER };
          case "dot":
            expectCount(1);
            expectQuat(0);
            return { type: "float", container: NO_CONTAINER };
          case "inverse":
          case "normalized":
            expectCount(0);
            return returnsSelf;
          case "length":
          case "length_squared":
          case "get_angle":
            expectCount(0);
            return { type: "float", container: NO_CONTAINER };
          case "is_normalized":
          case "is_finite":
            expectCount(0);
            return { type: "bool", container: NO_CONTAINER };
          case "is_equal_approx":
            expectCount(1);
            expectQuat(0);
            return { type: "bool", container: NO_CONTAINER };
          case "get_axis":
            expectCount(0);
            return { type: "math", container: mathContainer("vector3") };
          case "get_euler":
            if (args.length > 1 || (args[0] !== undefined && args[0].type !== "int")) {
              throw new UnsupportedError("Quaternion.get_euler expects an optional int Euler order", span);
            }
            return { type: "math", container: mathContainer("vector3") };
          case "slerp":
            if (args.length !== 2) {
              throw new UnsupportedError("Quaternion.slerp expects a Quaternion and a float weight", span);
            }
            expectQuat(0);
            if (args[1] === undefined || !isNumeric(args[1].type)) {
              throw new UnsupportedError("Quaternion.slerp expects a numeric weight", span);
            }
            return returnsSelf;
          case "log":
          case "exp":
            expectCount(0);
            return returnsSelf;
          case "slerpni":
            if (args.length !== 2) {
              throw new UnsupportedError("Quaternion.slerpni expects a Quaternion and a float weight", span);
            }
            expectQuat(0);
            if (args[1] === undefined || !isNumeric(args[1].type)) {
              throw new UnsupportedError("Quaternion.slerpni expects a numeric weight", span);
            }
            return returnsSelf;
          case "spherical_cubic_interpolate":
            if (args.length !== 4) {
              throw new UnsupportedError("Quaternion.spherical_cubic_interpolate expects three Quaternions and a float weight", span);
            }
            expectQuat(0);
            expectQuat(1);
            expectQuat(2);
            if (args[3] === undefined || !isNumeric(args[3].type)) {
              throw new UnsupportedError("Quaternion.spherical_cubic_interpolate expects a numeric weight", span);
            }
            return returnsSelf;
          case "spherical_cubic_interpolate_in_time":
            if (args.length !== 7) {
              throw new UnsupportedError(
                "Quaternion.spherical_cubic_interpolate_in_time expects three Quaternions and four numeric arguments",
                span,
              );
            }
            expectQuat(0);
            expectQuat(1);
            expectQuat(2);
            for (let index = 3; index < 7; index += 1) {
              const argument = args[index];
              if (argument === undefined || !isNumeric(argument.type)) {
                throw new UnsupportedError(
                  "Quaternion.spherical_cubic_interpolate_in_time expects numeric weights and times",
                  span,
                );
              }
            }
            return returnsSelf;
          default:
            throw new UnsupportedError(`Quaternion method '${method}' is outside P17/P25`, span);
        }
      }
      if (isRectMathKind(kind)) {
        const pointKind: IrMathKind = kind === "rect2" ? "vector2" : "vector2i";
        const pointLabel = kind === "rect2" ? "Vector2" : "Vector2i";
        const expectPoint = (index: number): void => {
          const argument = args[index];
          if (argument === undefined || argument.type !== "math" || argument.container.mathKind !== pointKind) {
            throw new UnsupportedError(`Rect method ${method} expects a ${pointLabel} argument`, span);
          }
        };
        const expectNumeric = (index: number): void => {
          const argument = args[index];
          if (argument === undefined || !isNumeric(argument.type)) {
            throw new UnsupportedError(`Rect method ${method} expects a numeric argument`, span);
          }
        };
        switch (method) {
          case "abs":
            expectCount(0);
            return returnsSelf;
          case "get_area":
            expectCount(0);
            return { type: kind === "rect2" ? "float" : "int", container: NO_CONTAINER };
          case "get_center":
            expectCount(0);
            return { type: "math", container: mathContainer(pointKind) };
          case "has_area":
            expectCount(0);
            return { type: "bool", container: NO_CONTAINER };
          case "encloses":
            expectCount(1);
            expectSameKind(0);
            return { type: "bool", container: NO_CONTAINER };
          case "intersection":
          case "merge":
            expectCount(1);
            expectSameKind(0);
            return returnsSelf;
          case "expand":
            expectCount(1);
            expectPoint(0);
            return returnsSelf;
          case "has_point":
            expectCount(1);
            expectPoint(0);
            return { type: "bool", container: NO_CONTAINER };
          case "grow":
            expectCount(1);
            expectNumeric(0);
            return returnsSelf;
          case "grow_individual":
            expectCount(4);
            expectNumeric(0);
            expectNumeric(1);
            expectNumeric(2);
            expectNumeric(3);
            return returnsSelf;
          case "grow_side":
            expectCount(2);
            expectInt(0);
            expectNumeric(1);
            return returnsSelf;
          case "intersects":
            if (kind === "rect2i") {
              expectCount(1);
              expectSameKind(0);
            } else {
              if (args.length < 1 || args.length > 2) {
                throw new UnsupportedError("Rect2.intersects expects a Rect2 and an optional bool", span);
              }
              expectSameKind(0);
              if (args[1] !== undefined && args[1].type !== "bool") {
                throw new UnsupportedError("Rect2.intersects optional include_borders must be bool", span);
              }
            }
            return { type: "bool", container: NO_CONTAINER };
          default:
            throw new UnsupportedError(`rect method '${method}' is outside P13f`, span);
        }
      }
      switch (method) {
        case "abs":
        case "sign":
          expectCount(0);
          return returnsSelf;
        case "length":
          expectCount(0);
          return { type: "float", container: NO_CONTAINER };
        case "length_squared":
          expectCount(0);
          return { type: isIntegerMathKind(kind) ? "int" : "float", container: NO_CONTAINER };
        case "max_axis_index":
        case "min_axis_index":
          expectCount(0);
          return { type: "int", container: NO_CONTAINER };
        case "distance_to":
          expectCount(1);
          expectSameKind(0);
          return { type: "float", container: NO_CONTAINER };
        case "distance_squared_to":
          expectCount(1);
          expectSameKind(0);
          return { type: isIntegerMathKind(kind) ? "int" : "float", container: NO_CONTAINER };
        case "max":
        case "min":
        case "snapped":
          expectCount(1);
          expectSameKind(0);
          return returnsSelf;
        case "clamp":
          expectCount(2);
          expectSameKind(0);
          expectSameKind(1);
          return returnsSelf;
        case "clampi":
          if (!isIntegerMathKind(kind)) {
            throw new UnsupportedError("math value clampi is only on integer vectors", span);
          }
          expectCount(2);
          expectInt(0);
          expectInt(1);
          return returnsSelf;
        case "mini":
        case "maxi":
          if (!isIntegerMathKind(kind)) {
            throw new UnsupportedError(`math value ${method} is only on integer vectors`, span);
          }
          expectCount(1);
          expectInt(0);
          return returnsSelf;
        case "snappedi":
          if (!isIntegerMathKind(kind)) {
            throw new UnsupportedError("math value snappedi is only on integer vectors", span);
          }
          expectCount(1);
          expectInt(0);
          return returnsSelf;
        case "dot":
          if (isIntegerMathKind(kind)) {
            throw new UnsupportedError("math value dot is only on float vectors", span);
          }
          expectCount(1);
          expectSameKind(0);
          return { type: "float", container: NO_CONTAINER };
        case "cross":
          if (kind === "vector2") {
            expectCount(1);
            expectSameKind(0);
            return { type: "float", container: NO_CONTAINER };
          }
          if (kind === "vector3") {
            expectCount(1);
            expectSameKind(0);
            return returnsSelf;
          }
          throw new UnsupportedError("cross is only supported on Vector2 and Vector3", span);
        case "normalized":
          if (isIntegerMathKind(kind)) {
            throw new UnsupportedError("math value normalized is only on float vectors", span);
          }
          expectCount(0);
          return returnsSelf;
        case "is_normalized":
          if (isIntegerMathKind(kind)) {
            throw new UnsupportedError("math value is_normalized is only on float vectors", span);
          }
          expectCount(0);
          return { type: "bool", container: NO_CONTAINER };
        case "is_equal_approx":
          if (isIntegerMathKind(kind)) {
            throw new UnsupportedError("math value is_equal_approx is only on float vectors", span);
          }
          expectCount(1);
          expectSameKind(0);
          return { type: "bool", container: NO_CONTAINER };
        case "is_finite":
        case "is_zero_approx":
          if (isIntegerMathKind(kind)) {
            throw new UnsupportedError(`math value ${method} is only on float vectors`, span);
          }
          expectCount(0);
          return { type: "bool", container: NO_CONTAINER };
        case "lerp":
          if (isIntegerMathKind(kind)) {
            throw new UnsupportedError("math value lerp is only on float vectors", span);
          }
          expectCount(2);
          expectSameKind(0);
          if (args[1] === undefined || !isNumeric(args[1].type)) {
            throw new UnsupportedError("math value lerp expects a numeric weight", span);
          }
          return returnsSelf;
        case "clampf":
          if (isIntegerMathKind(kind)) {
            throw new UnsupportedError("math value clampf is only on float vectors", span);
          }
          expectCount(2);
          if (args[0] === undefined || !isNumeric(args[0].type) || args[1] === undefined || !isNumeric(args[1].type)) {
            throw new UnsupportedError("math value clampf expects two numeric bounds", span);
          }
          return returnsSelf;
        case "maxf":
        case "minf":
        case "snappedf":
          if (isIntegerMathKind(kind)) {
            throw new UnsupportedError(`math value ${method} is only on float vectors`, span);
          }
          expectCount(1);
          if (args[0] === undefined || !isNumeric(args[0].type)) {
            throw new UnsupportedError(`math value ${method} expects a numeric argument`, span);
          }
          return returnsSelf;
        case "floor":
        case "ceil":
        case "round":
          if (isIntegerMathKind(kind)) {
            throw new UnsupportedError(`math value ${method} is only on float vectors`, span);
          }
          expectCount(0);
          return returnsSelf;
        case "direction_to":
          if (isIntegerMathKind(kind)) {
            throw new UnsupportedError("math value direction_to is only on float vectors", span);
          }
          expectCount(1);
          expectSameKind(0);
          return returnsSelf;
        case "angle":
          if (kind !== "vector2") {
            throw new UnsupportedError("angle is only supported on Vector2", span);
          }
          expectCount(0);
          return { type: "float", container: NO_CONTAINER };
        case "angle_to":
          if (kind !== "vector2" && kind !== "vector3") {
            throw new UnsupportedError("angle_to is only supported on Vector2 and Vector3", span);
          }
          expectCount(1);
          expectSameKind(0);
          return { type: "float", container: NO_CONTAINER };
        case "angle_to_point":
          if (kind !== "vector2") {
            throw new UnsupportedError("angle_to_point is only supported on Vector2", span);
          }
          expectCount(1);
          expectSameKind(0);
          return { type: "float", container: NO_CONTAINER };
        case "aspect":
          if (kind !== "vector2") {
            throw new UnsupportedError("aspect is only supported on Vector2", span);
          }
          expectCount(0);
          return { type: "float", container: NO_CONTAINER };
        case "orthogonal":
          if (kind !== "vector2") {
            throw new UnsupportedError("orthogonal is only supported on Vector2", span);
          }
          expectCount(0);
          return returnsSelf;
        case "rotated":
          if (kind === "vector2") {
            expectCount(1);
            if (args[0] === undefined || !isNumeric(args[0].type)) {
              throw new UnsupportedError("Vector2.rotated expects a numeric angle", span);
            }
            return returnsSelf;
          }
          if (kind === "vector3") {
            expectCount(2);
            expectSameKind(0);
            if (args[1] === undefined || !isNumeric(args[1].type)) {
              throw new UnsupportedError("Vector3.rotated expects a Vector3 axis and a numeric angle", span);
            }
            return returnsSelf;
          }
          throw new UnsupportedError("rotated is only supported on Vector2 and Vector3", span);
        case "slerp":
          if (kind !== "vector2" && kind !== "vector3") {
            throw new UnsupportedError("slerp is only supported on Vector2 and Vector3", span);
          }
          expectCount(2);
          expectSameKind(0);
          if (args[1] === undefined || !isNumeric(args[1].type)) {
            throw new UnsupportedError("math value slerp expects a numeric weight", span);
          }
          return returnsSelf;
        case "cubic_interpolate":
          if (isIntegerMathKind(kind)) {
            throw new UnsupportedError("math value cubic_interpolate is only on float vectors", span);
          }
          expectCount(4);
          expectSameKind(0);
          expectSameKind(1);
          expectSameKind(2);
          if (args[3] === undefined || !isNumeric(args[3].type)) {
            throw new UnsupportedError("math value cubic_interpolate expects a numeric weight", span);
          }
          return returnsSelf;
        case "cubic_interpolate_in_time":
          if (isIntegerMathKind(kind)) {
            throw new UnsupportedError("math value cubic_interpolate_in_time is only on float vectors", span);
          }
          expectCount(7);
          expectSameKind(0);
          expectSameKind(1);
          expectSameKind(2);
          for (let index = 3; index < 7; index += 1) {
            const argument = args[index];
            if (argument === undefined || !isNumeric(argument.type)) {
              throw new UnsupportedError("math value cubic_interpolate_in_time expects numeric weights and times", span);
            }
          }
          return returnsSelf;
        case "bezier_interpolate":
        case "bezier_derivative":
          if (kind !== "vector2" && kind !== "vector3") {
            throw new UnsupportedError(`${method} is only supported on Vector2 and Vector3`, span);
          }
          expectCount(4);
          expectSameKind(0);
          expectSameKind(1);
          expectSameKind(2);
          if (args[3] === undefined || !isNumeric(args[3].type)) {
            throw new UnsupportedError(`math value ${method} expects a numeric t`, span);
          }
          return returnsSelf;
        case "octahedron_encode":
          if (kind !== "vector3") {
            throw new UnsupportedError("octahedron_encode is only supported on Vector3", span);
          }
          expectCount(0);
          return { type: "math", container: mathContainer("vector2") };
        case "reflect":
        case "slide":
        case "bounce":
          if (kind !== "vector2" && kind !== "vector3") {
            throw new UnsupportedError(`${method} is only supported on Vector2 and Vector3`, span);
          }
          expectCount(1);
          expectSameKind(0);
          return returnsSelf;
        case "project":
          if (kind !== "vector2" && kind !== "vector3") {
            throw new UnsupportedError("project is only supported on Vector2 and Vector3", span);
          }
          expectCount(1);
          expectSameKind(0);
          return returnsSelf;
        case "limit_length":
          if (kind !== "vector2" && kind !== "vector3") {
            throw new UnsupportedError("limit_length is only supported on Vector2 and Vector3", span);
          }
          if (args.length > 1 || (args[0] !== undefined && !isNumeric(args[0].type))) {
            throw new UnsupportedError("math value limit_length expects an optional numeric length", span);
          }
          return returnsSelf;
        case "move_toward":
          if (kind !== "vector2" && kind !== "vector3") {
            throw new UnsupportedError("move_toward is only supported on Vector2 and Vector3", span);
          }
          expectCount(2);
          expectSameKind(0);
          if (args[1] === undefined || !isNumeric(args[1].type)) {
            throw new UnsupportedError("math value move_toward expects a numeric delta", span);
          }
          return returnsSelf;
        case "posmod":
          if (isIntegerMathKind(kind)) {
            throw new UnsupportedError("math value posmod is only on float vectors", span);
          }
          expectCount(1);
          if (args[0] === undefined || !isNumeric(args[0].type)) {
            throw new UnsupportedError("math value posmod expects a numeric modulus", span);
          }
          return returnsSelf;
        case "posmodv":
          if (isIntegerMathKind(kind)) {
            throw new UnsupportedError("math value posmodv is only on float vectors", span);
          }
          expectCount(1);
          expectSameKind(0);
          return returnsSelf;
        case "inverse":
          if (kind !== "vector3" && kind !== "vector4") {
            throw new UnsupportedError("inverse is only supported on Vector3 and Vector4", span);
          }
          expectCount(0);
          return returnsSelf;
        case "signed_angle_to":
          if (kind !== "vector3") {
            throw new UnsupportedError("signed_angle_to is only supported on Vector3", span);
          }
          expectCount(2);
          expectSameKind(0);
          expectSameKind(1);
          return { type: "float", container: NO_CONTAINER };
        default:
          throw new UnsupportedError(`math value method '${method}' is outside P13/P22/P24`, span);
      }
    }
    if (object.type === "packed") {
      const kind = object.container.packedKind;
      if (kind === undefined) {
        throw new UnsupportedError("packed type is missing its kind", span);
      }
      const elementType = packedElementType(kind);
      const elementResolved = packedElementResolved(kind);
      const returnsPacked: ResolvedType = { type: "packed", container: packedContainer(kind) };
      const matchesElement = (argument: IrExpression | undefined): boolean => packedAcceptsArgument(kind, argument);
      const samePackedSource = (argument: IrExpression | undefined): boolean =>
        argument !== undefined && argument.type === "packed" && argument.container.packedKind === kind;
      const expectCount = (count: number): void => {
        if (args.length !== count) {
          throw new UnsupportedError(`packed array ${method} expects ${String(count)} arguments`, span);
        }
      };
      const expectElement = (): void => {
        if (!matchesElement(args[0])) {
          throw new UnsupportedError(`packed array ${method} expects one ${elementType} value`, span);
        }
      };
      switch (method) {
        case "append":
        case "push_back":
          expectCount(1);
          expectElement();
          return { type: "bool", container: NO_CONTAINER };
        case "append_array":
          expectCount(1);
          if (!samePackedSource(args[0])) {
            throw new UnsupportedError("packed array append_array expects the same packed array type", span);
          }
          return { type: "void", container: NO_CONTAINER };
        case "bsearch":
          if (args.length < 1 || args.length > 2 || !matchesElement(args[0]) || (args[1] !== undefined && args[1].type !== "bool")) {
            throw new UnsupportedError("packed array bsearch expects a value and an optional bool", span);
          }
          return { type: "int", container: NO_CONTAINER };
        case "clear":
        case "reverse":
        case "sort":
          expectCount(0);
          return { type: "void", container: NO_CONTAINER };
        case "count":
        case "has":
          expectCount(1);
          expectElement();
          return { type: method === "count" ? "int" : "bool", container: NO_CONTAINER };
        case "duplicate":
          expectCount(0);
          return returnsPacked;
        case "erase":
          expectCount(1);
          expectElement();
          return { type: "bool", container: NO_CONTAINER };
        case "fill":
          expectCount(1);
          expectElement();
          return { type: "void", container: NO_CONTAINER };
        case "find":
        case "rfind":
          if (args.length < 1 || args.length > 2 || !matchesElement(args[0]) || (args[1] !== undefined && args[1].type !== "int")) {
            throw new UnsupportedError(`packed array ${method} expects a value and an optional int`, span);
          }
          return { type: "int", container: NO_CONTAINER };
        case "get":
          expectCount(1);
          if (args[0]?.type !== "int") {
            throw new UnsupportedError("packed array get expects one int index", span);
          }
          return elementResolved;
        case "insert":
          expectCount(2);
          if (args[0]?.type !== "int" || !matchesElement(args[1])) {
            throw new UnsupportedError("packed array insert expects an int index and a value", span);
          }
          return { type: "int", container: NO_CONTAINER };
        case "is_empty":
          expectCount(0);
          return { type: "bool", container: NO_CONTAINER };
        case "remove_at":
          expectCount(1);
          if (args[0]?.type !== "int") {
            throw new UnsupportedError("packed array remove_at expects one int index", span);
          }
          return { type: "void", container: NO_CONTAINER };
        case "resize":
          expectCount(1);
          if (args[0]?.type !== "int") {
            throw new UnsupportedError("packed array resize expects one int argument", span);
          }
          return { type: "int", container: NO_CONTAINER };
        case "set":
          expectCount(2);
          if (args[0]?.type !== "int" || !matchesElement(args[1])) {
            throw new UnsupportedError("packed array set expects an int index and a value", span);
          }
          return { type: "void", container: NO_CONTAINER };
        case "size":
          expectCount(0);
          return { type: "int", container: NO_CONTAINER };
        case "slice":
          if (args.length < 1 || args.length > 2 || args.some((argument) => argument.type !== "int")) {
            throw new UnsupportedError("packed array slice expects one or two int arguments", span);
          }
          return returnsPacked;
        case "to_byte_array":
          if (kind === "byte") {
            throw new UnsupportedError("PackedByteArray has no to_byte_array method", span);
          }
          expectCount(0);
          return { type: "packed", container: packedContainer("byte") };
        case "hex_encode":
        case "get_string_from_utf8":
          if (kind !== "byte") {
            throw new UnsupportedError(`packed array method '${method}' is only on PackedByteArray`, span);
          }
          expectCount(0);
          return { type: "string", container: NO_CONTAINER };
        case "encode_u8":
        case "encode_u16":
        case "encode_u32":
        case "encode_s8":
        case "encode_s16":
        case "encode_s32":
        case "encode_s64":
        case "encode_u64":
          if (kind !== "byte") {
            throw new UnsupportedError(`packed array method '${method}' is only on PackedByteArray`, span);
          }
          expectCount(2);
          if (args[0]?.type !== "int" || args[1]?.type !== "int") {
            throw new UnsupportedError(`PackedByteArray ${method} expects two int arguments`, span);
          }
          return { type: "void", container: NO_CONTAINER };
        case "encode_float":
        case "encode_double":
        case "encode_half":
          if (kind !== "byte") {
            throw new UnsupportedError(`packed array method '${method}' is only on PackedByteArray`, span);
          }
          expectCount(2);
          if (args[0]?.type !== "int" || (args[1]?.type !== "int" && args[1]?.type !== "float")) {
            throw new UnsupportedError(`PackedByteArray ${method} expects an int offset and a numeric value`, span);
          }
          return { type: "void", container: NO_CONTAINER };
        case "decode_u8":
        case "decode_u16":
        case "decode_u32":
        case "decode_s8":
        case "decode_s16":
        case "decode_s32":
        case "decode_s64":
        case "decode_u64":
          if (kind !== "byte") {
            throw new UnsupportedError(`packed array method '${method}' is only on PackedByteArray`, span);
          }
          expectCount(1);
          if (args[0]?.type !== "int") {
            throw new UnsupportedError(`PackedByteArray ${method} expects one int argument`, span);
          }
          return { type: "int", container: NO_CONTAINER };
        case "decode_float":
        case "decode_double":
        case "decode_half":
          if (kind !== "byte") {
            throw new UnsupportedError(`packed array method '${method}' is only on PackedByteArray`, span);
          }
          expectCount(1);
          if (args[0]?.type !== "int") {
            throw new UnsupportedError(`PackedByteArray ${method} expects one int argument`, span);
          }
          return { type: "float", container: NO_CONTAINER };
        case "bswap16":
        case "bswap32":
        case "bswap64":
          if (kind !== "byte") {
            throw new UnsupportedError(`packed array method '${method}' is only on PackedByteArray`, span);
          }
          if (args.length > 2 || args.some((argument) => argument.type !== "int")) {
            throw new UnsupportedError(`PackedByteArray ${method} expects an optional int offset and count`, span);
          }
          return { type: "void", container: NO_CONTAINER };
        case "get_string_from_ascii":
        case "get_string_from_utf16":
        case "get_string_from_utf32":
        case "get_string_from_wchar":
          if (kind !== "byte") {
            throw new UnsupportedError(`packed array method '${method}' is only on PackedByteArray`, span);
          }
          expectCount(0);
          return { type: "string", container: NO_CONTAINER };
        case "to_int32_array":
          if (kind !== "byte") {
            throw new UnsupportedError("to_int32_array is only on PackedByteArray", span);
          }
          expectCount(0);
          return { type: "packed", container: packedContainer("int32") };
        case "to_float32_array":
          if (kind !== "byte") {
            throw new UnsupportedError("to_float32_array is only on PackedByteArray", span);
          }
          expectCount(0);
          return { type: "packed", container: packedContainer("float32") };
        case "to_int64_array":
          if (kind !== "byte") {
            throw new UnsupportedError("to_int64_array is only on PackedByteArray", span);
          }
          expectCount(0);
          return { type: "packed", container: packedContainer("int64") };
        case "to_float64_array":
          if (kind !== "byte") {
            throw new UnsupportedError("to_float64_array is only on PackedByteArray", span);
          }
          expectCount(0);
          return { type: "packed", container: packedContainer("float64") };
        case "to_vector2_array":
          if (kind !== "byte") {
            throw new UnsupportedError("to_vector2_array is only on PackedByteArray", span);
          }
          expectCount(0);
          return { type: "packed", container: packedContainer("vector2") };
        case "to_vector3_array":
          if (kind !== "byte") {
            throw new UnsupportedError("to_vector3_array is only on PackedByteArray", span);
          }
          expectCount(0);
          return { type: "packed", container: packedContainer("vector3") };
        case "to_vector4_array":
          if (kind !== "byte") {
            throw new UnsupportedError("to_vector4_array is only on PackedByteArray", span);
          }
          expectCount(0);
          return { type: "packed", container: packedContainer("vector4") };
        case "to_color_array":
          if (kind !== "byte") {
            throw new UnsupportedError("to_color_array is only on PackedByteArray", span);
          }
          expectCount(0);
          return { type: "packed", container: packedContainer("color") };
        case "encode_var": {
          if (kind !== "byte") {
            throw new UnsupportedError("encode_var is only on PackedByteArray", span);
          }
          if (args.length < 2 || args.length > 3 || args[0]?.type !== "int") {
            throw new UnsupportedError("PackedByteArray.encode_var expects an int offset, a value and an optional bool", span);
          }
          const value = args[1];
          const serializable =
            value !== undefined &&
            (value.type === "int" ||
              value.type === "float" ||
              value.type === "string" ||
              value.type === "bool" ||
              value.type === "null" ||
              value.type === "math" ||
              value.type === "packed" ||
              value.type === "array" ||
              value.type === "dict" ||
              value.type === "variant");
          if (!serializable) {
            throw new UnsupportedError("PackedByteArray.encode_var got an unsupported value type", span);
          }
          if (args[2] !== undefined && args[2].type !== "bool") {
            throw new UnsupportedError("PackedByteArray.encode_var allow_objects must be a bool", span);
          }
          return { type: "int", container: NO_CONTAINER };
        }
        case "decode_var":
        case "decode_var_size":
        case "has_encoded_var": {
          if (kind !== "byte") {
            throw new UnsupportedError(`${method} is only on PackedByteArray`, span);
          }
          if (args.length < 1 || args.length > 2 || args[0]?.type !== "int") {
            throw new UnsupportedError(`PackedByteArray.${method} expects an int offset and an optional bool`, span);
          }
          if (args[1] !== undefined && args[1].type !== "bool") {
            throw new UnsupportedError(`PackedByteArray.${method} allow_objects must be a bool`, span);
          }
          if (method === "decode_var") return { type: "variant", container: NO_CONTAINER };
          if (method === "decode_var_size") return { type: "int", container: NO_CONTAINER };
          return { type: "bool", container: NO_CONTAINER };
        }
        default:
          throw new UnsupportedError(`packed array method '${method}' is outside P13`, span);
      }
    }
    if (object.type === "file") {
      const packedString: ResolvedType = { type: "packed", container: packedContainer("string") };
      switch (method) {
        case "get_as_text":
        case "get_line":
          if (args.length !== 0) throw new UnsupportedError(`FileAccess.${method} takes no arguments`, span);
          return { type: "string", container: NO_CONTAINER };
        case "store_string":
          if (args.length !== 1 || args[0]?.type !== "string") {
            throw new UnsupportedError("FileAccess.store_string expects one String argument", span);
          }
          return { type: "void", container: NO_CONTAINER };
        case "close":
          if (args.length !== 0) throw new UnsupportedError("FileAccess.close takes no arguments", span);
          return { type: "void", container: NO_CONTAINER };
        case "get_length":
        case "get_position":
        case "get_error":
          if (args.length !== 0) throw new UnsupportedError(`FileAccess.${method} takes no arguments`, span);
          return { type: "int", container: NO_CONTAINER };
        case "is_open":
        case "eof_reached":
          if (args.length !== 0) throw new UnsupportedError(`FileAccess.${method} takes no arguments`, span);
          return { type: "bool", container: NO_CONTAINER };
        case "flush":
          if (args.length !== 0) throw new UnsupportedError("FileAccess.flush takes no arguments", span);
          return { type: "void", container: NO_CONTAINER };
        case "get_path":
        case "get_path_absolute":
          if (args.length !== 0) throw new UnsupportedError(`FileAccess.${method} takes no arguments`, span);
          return { type: "string", container: NO_CONTAINER };
        case "seek":
          if (args.length !== 1 || args[0]?.type !== "int") {
            throw new UnsupportedError("FileAccess.seek expects one int position", span);
          }
          return { type: "void", container: NO_CONTAINER };
        case "seek_end":
          if (args.length > 1 || (args[0] !== undefined && args[0].type !== "int")) {
            throw new UnsupportedError("FileAccess.seek_end expects an optional int position", span);
          }
          return { type: "void", container: NO_CONTAINER };
        case "store_line":
          if (args.length !== 1 || args[0]?.type !== "string") {
            throw new UnsupportedError("FileAccess.store_line expects one String argument", span);
          }
          return { type: "bool", container: NO_CONTAINER };
        case "get_csv_line":
          if (args.length > 1 || (args[0] !== undefined && args[0].type !== "string")) {
            throw new UnsupportedError("FileAccess.get_csv_line expects an optional String delimiter", span);
          }
          return packedString;
        case "store_csv_line": {
          const first = args[0];
          const isPackedString =
            first !== undefined && first.type === "packed" && first.container.packedKind === "string";
          if (
            first === undefined ||
            !isPackedString ||
            args.length > 2 ||
            (args[1] !== undefined && args[1].type !== "string")
          ) {
            throw new UnsupportedError("FileAccess.store_csv_line expects a PackedStringArray and an optional String delimiter", span);
          }
          return { type: "bool", container: NO_CONTAINER };
        }
        default:
          throw new UnsupportedError(`FileAccess method '${method}' is outside P4/P14`, span);
      }
    }
    if (object.type === "dir") {
      const packedString: ResolvedType = { type: "packed", container: packedContainer("string") };
      const requireOneString = (): void => {
        if (args.length !== 1 || args[0]?.type !== "string") {
          throw new UnsupportedError(`DirAccess.${method} expects one String argument`, span);
        }
      };
      switch (method) {
        case "dir_exists":
        case "file_exists":
          requireOneString();
          return { type: "bool", container: NO_CONTAINER };
        case "make_dir":
        case "make_dir_recursive":
        case "remove":
          requireOneString();
          return { type: "int", container: NO_CONTAINER };
        case "rename":
          if (args.length !== 2 || args[0]?.type !== "string" || args[1]?.type !== "string") {
            throw new UnsupportedError("DirAccess.rename expects two String arguments", span);
          }
          return { type: "int", container: NO_CONTAINER };
        case "get_files":
        case "get_directories":
          if (args.length !== 0) throw new UnsupportedError(`DirAccess.${method} takes no arguments`, span);
          return packedString;
        case "get_current_dir":
          if (args.length > 1 || (args[0] !== undefined && args[0].type !== "bool")) {
            throw new UnsupportedError("DirAccess.get_current_dir expects an optional bool", span);
          }
          return { type: "string", container: NO_CONTAINER };
        case "current_is_dir":
          if (args.length !== 0) throw new UnsupportedError("DirAccess.current_is_dir takes no arguments", span);
          return { type: "bool", container: NO_CONTAINER };
        default:
          throw new UnsupportedError(`DirAccess method '${method}' is outside P14`, span);
      }
    }
    if (object.type === "signal") {
      const params = object.container.callableParams;
      switch (method) {
        case "emit": {
          if (params !== undefined) {
            if (args.length !== params.length) {
              throw new UnsupportedError(`signal emit expects ${String(params.length)} arguments`, span);
            }
            for (let index = 0; index < args.length; index += 1) {
              const expected = params[index];
              const actual = args[index];
              if (
                expected === undefined ||
                actual === undefined ||
                actual.type === "void" ||
                (expected !== "variant" && !sameType(actual, expected, NO_CONTAINER))
              ) {
                throw new UnsupportedError(`signal emit argument ${String(index + 1)} has the wrong type`, span);
              }
            }
          } else if (args.some((argument) => argument.type === "void")) {
            throw new UnsupportedError("signal emit argument cannot be void", span);
          }
          return { type: "void", container: NO_CONTAINER };
        }
        case "connect":
        case "disconnect":
          if (args.length !== 1 || args[0]?.type !== "callable") {
            throw new UnsupportedError(`signal ${method} expects one Callable`, span);
          }
          return { type: "void", container: NO_CONTAINER };
        case "is_connected":
          if (args.length !== 1 || args[0]?.type !== "callable") {
            throw new UnsupportedError("signal is_connected expects one Callable", span);
          }
          return { type: "bool", container: NO_CONTAINER };
        default:
          throw new UnsupportedError(`signal method '${method}' is not supported`, span);
      }
    }
    if (object.type === "class") {
      const className = object.container.className;
      if (className === undefined) {
        throw new UnsupportedError("class type is missing its name", span);
      }
      const resolved = this.lookupMethod(className, method);
      if (resolved === undefined) {
        throw new UnsupportedError(`class '${className}' has no method '${method}'`, span);
      }
      const methodFixed = this.fixedParams(resolved.params);
      const methodHasRest = this.hasRestParam(resolved.params);
      const requiredArgs = methodFixed.filter((param) => param.defaultValue === undefined).length;
      if (args.length < requiredArgs || (!methodHasRest && args.length > methodFixed.length)) {
        throw new UnsupportedError(
          `method '${method}' expects ${String(requiredArgs)}-${methodHasRest ? "*" : String(methodFixed.length)} arguments`,
          span,
        );
      }
      for (let index = 0; index < args.length; index += 1) {
        const expected = methodFixed[index];
        const actual = args[index];
        if (expected === undefined) {
          if (methodHasRest) continue;
          throw new UnsupportedError(`argument ${String(index + 1)} has the wrong type for '${method}'`, span);
        }
        if (actual === undefined || !sameType(actual, expected.type, expected.container)) {
          throw new UnsupportedError(`argument ${String(index + 1)} has the wrong type for '${method}'`, span);
        }
      }
      return { type: resolved.returnType, container: resolved.returnContainer };
    }
    if (object.type === "callable") {
      const expected = object.container.callableParams ?? [];
      const callableRest = object.container.callableRest === true;
      if (method === "call") {
        const required = object.container.callableRequired ?? expected.length;
        if (args.length < required || (!callableRest && args.length > expected.length)) {
          throw new UnsupportedError(
            `Callable.call expects ${String(required)}-${callableRest ? "*" : String(expected.length)} arguments`,
            span,
          );
        }
        for (let index = 0; index < args.length; index += 1) {
          const expectedType = expected[index];
          if (expectedType === undefined) {
            if (callableRest) continue;
            throw new UnsupportedError(`argument ${String(index + 1)} has the wrong type for Callable.call`, span);
          }
          if (expectedType !== "variant" && args[index]?.type !== expectedType) {
            throw new UnsupportedError(`argument ${String(index + 1)} has the wrong type for Callable.call`, span);
          }
        }
        return { type: object.container.callableReturn ?? "void", container: NO_CONTAINER };
      }
      if (method === "bind") {
        if (callableRest) {
          throw new UnsupportedError("Callable.bind is not supported for variadic callables", span);
        }
        if (args.length > expected.length) {
          throw new UnsupportedError(`Callable.bind can bind at most ${String(expected.length)} arguments`, span);
        }
        const bindStart = expected.length - args.length;
        for (let index = 0; index < args.length; index += 1) {
          if (expected[bindStart + index] !== "variant" && args[index]?.type !== expected[bindStart + index]) {
            throw new UnsupportedError(`argument ${String(index + 1)} has the wrong type for Callable.bind`, span);
          }
        }
        const remaining = expected.slice(0, bindStart);
        const names = (object.container.callableParamNames ?? expected.map((_, index) => `arg${String(index)}`)).slice(0, bindStart);
        const remainingRequired = Math.min(object.container.callableRequired ?? bindStart, bindStart);
        return {
          type: "callable",
          container: {
            elementType: undefined,
            keyType: undefined,
            valueType: undefined,
            callableParams: remaining,
            callableParamNames: names,
            ...(remainingRequired < remaining.length ? { callableRequired: remainingRequired } : {}),
            ...(object.container.callableReturn === undefined ? {} : { callableReturn: object.container.callableReturn }),
          },
        };
      }
      if (method === "callv") {
        if (args.length !== 1 || args[0]?.type !== "array") {
          throw new UnsupportedError("Callable.callv expects one Array argument", span);
        }
        return { type: object.container.callableReturn ?? "void", container: NO_CONTAINER };
      }
      throw new UnsupportedError(`Callable method '${method}' is outside P5`, span);
    }
    throw new UnsupportedError(`member calls on '${object.type}' are outside P5`, span);
  }

}
