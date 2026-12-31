import { mathContainer, mathKindOf } from "../helpers/math.ts";
import { packedAcceptsElement, packedContainer, packedElementType, packedKindOf, packedMathKind } from "../helpers/packed.ts";
import { isNumeric } from "../helpers/type-utils.ts";
import { NO_CONTAINER } from "../types.ts";
import { TypeLowering } from "./types.ts";
import { UnsupportedError } from "@gd2js/common";
import type { IrExpression, IrMathKind } from "../types.ts";
import type { ResolvedType } from "./state.ts";
import type { SourceSpan } from "@gd2js/common";
export abstract class BuiltinsLowering extends TypeLowering {
  protected builtinResult(name: string, args: readonly IrExpression[], span: SourceSpan): ResolvedType {
    const first = args[0];
    switch (name) {
      case "print":
      case "assert":
      case "printerr":
      case "printraw":
      case "prints":
      case "printt":
      case "print_rich":
      case "print_verbose":
      case "push_error":
      case "push_warning":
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
      case "Transform2D": {
        const result: ResolvedType = { type: "math", container: mathContainer(mathKindOf(name, span)) };
        const mathKindAt = (index: number): IrMathKind | undefined => {
          const argument = args[index];
          return argument?.type === "math" ? argument.container.mathKind : undefined;
        };
        if (args.length === 0) {
          return result;
        }
        if (args.length === 1) {
          if (mathKindAt(0) === "transform2d") {
            return result;
          }
          throw new UnsupportedError("Transform2D expects a Transform2D argument", span);
        }
        if (args.length === 2) {
          if (isNumeric(args[0]?.type ?? "void") && mathKindAt(1) === "vector2") {
            return result;
          }
          throw new UnsupportedError("Transform2D expects a rotation and a Vector2 position", span);
        }
        if (args.length === 3) {
          if (args.every((argument) => argument.type === "math" && argument.container.mathKind === "vector2")) {
            return result;
          }
          throw new UnsupportedError("Transform2D expects three Vector2 arguments", span);
        }
        if (args.length === 4) {
          if (
            isNumeric(args[0]?.type ?? "void") &&
            mathKindAt(1) === "vector2" &&
            isNumeric(args[2]?.type ?? "void") &&
            mathKindAt(3) === "vector2"
          ) {
            return result;
          }
          throw new UnsupportedError("Transform2D expects a rotation, scale, skew and Vector2 position", span);
        }
        throw new UnsupportedError("Transform2D takes zero to four arguments", span);
      }
      case "Basis": {
        const result: ResolvedType = { type: "math", container: mathContainer(mathKindOf(name, span)) };
        const mathKindAt = (index: number): IrMathKind | undefined => {
          const argument = args[index];
          return argument?.type === "math" ? argument.container.mathKind : undefined;
        };
        if (args.length === 0) return result;
        if (args.length === 1) {
          if (mathKindAt(0) === "basis") return result;
          throw new UnsupportedError("Basis expects a Basis argument", span);
        }
        if (args.length === 2) {
          if (mathKindAt(0) === "vector3" && isNumeric(args[1]?.type ?? "void")) return result;
          throw new UnsupportedError("Basis expects a Vector3 axis and a numeric angle", span);
        }
        if (args.length === 3) {
          if (args.every((argument) => argument.type === "math" && argument.container.mathKind === "vector3")) return result;
          throw new UnsupportedError("Basis expects three Vector3 axis arguments", span);
        }
        throw new UnsupportedError("Basis takes zero, one, two or three arguments", span);
      }
      case "Transform3D": {
        const result: ResolvedType = { type: "math", container: mathContainer(mathKindOf(name, span)) };
        const mathKindAt = (index: number): IrMathKind | undefined => {
          const argument = args[index];
          return argument?.type === "math" ? argument.container.mathKind : undefined;
        };
        if (args.length === 0) return result;
        if (args.length === 1) {
          if (mathKindAt(0) === "transform3d") return result;
          throw new UnsupportedError("Transform3D expects a Transform3D argument", span);
        }
        if (args.length === 2) {
          if (mathKindAt(0) === "basis" && mathKindAt(1) === "vector3") return result;
          throw new UnsupportedError("Transform3D expects a Basis and a Vector3 origin", span);
        }
        if (args.length === 4) {
          if (
            mathKindAt(0) === "vector3" &&
            mathKindAt(1) === "vector3" &&
            mathKindAt(2) === "vector3" &&
            mathKindAt(3) === "vector3"
          ) {
            return result;
          }
          throw new UnsupportedError("Transform3D expects three Vector3 axes and a Vector3 origin", span);
        }
        throw new UnsupportedError("Transform3D takes zero, one, two or four arguments", span);
      }
      case "AABB": {
        const result: ResolvedType = { type: "math", container: mathContainer(mathKindOf(name, span)) };
        const mathKindAt = (index: number): IrMathKind | undefined => {
          const argument = args[index];
          return argument?.type === "math" ? argument.container.mathKind : undefined;
        };
        if (args.length === 0) return result;
        if (args.length === 1) {
          if (mathKindAt(0) === "aabb") return result;
          throw new UnsupportedError("AABB expects an AABB argument", span);
        }
        if (args.length === 2) {
          if (mathKindAt(0) === "vector3" && mathKindAt(1) === "vector3") return result;
          throw new UnsupportedError("AABB expects a Vector3 position and size", span);
        }
        throw new UnsupportedError("AABB takes zero, one or two arguments", span);
      }
      case "Projection": {
        const result: ResolvedType = { type: "math", container: mathContainer(mathKindOf(name, span)) };
        const mathKindAt = (index: number): IrMathKind | undefined => {
          const argument = args[index];
          return argument?.type === "math" ? argument.container.mathKind : undefined;
        };
        if (args.length === 0) return result;
        if (args.length === 1) {
          if (mathKindAt(0) === "projection") return result;
          throw new UnsupportedError("Projection expects a Projection argument", span);
        }
        if (args.length === 4) {
          if (args.every((argument) => argument.type === "math" && argument.container.mathKind === "vector4")) return result;
          throw new UnsupportedError("Projection expects four Vector4 columns", span);
        }
        throw new UnsupportedError("Projection takes zero, one or four arguments", span);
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
      case "Color8": {
        if (args.length < 3 || args.length > 4 || args.some((argument) => !isNumeric(argument.type))) {
          throw new UnsupportedError("Color8 expects three or four numeric arguments", span);
        }
        return { type: "math", container: mathContainer("color") };
      }
      case "error_string":
        if (args.length !== 1 || args[0]?.type !== "int") {
          throw new UnsupportedError("error_string expects one int argument", span);
        }
        return { type: "string", container: NO_CONTAINER };
      case "rand_from_seed":
        if (args.length !== 1 || args[0]?.type !== "int") {
          throw new UnsupportedError("rand_from_seed expects one int argument", span);
        }
        return { type: "packed", container: packedContainer("int64") };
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
      case "type_convert":
        if (args.length !== 2 || args[0] === undefined || args[0].type === "void" || args[1]?.type !== "int") {
          throw new UnsupportedError("type_convert expects a value and an int type argument", span);
        }
        return { type: "variant", container: NO_CONTAINER };
      case "weakref":
        if (args.length !== 1 || args[0] === undefined || args[0].type === "void") {
          throw new UnsupportedError("weakref expects one value argument", span);
        }
        return { type: "variant", container: NO_CONTAINER };
      case "is_instance_valid":
        if (args.length !== 1 || args[0] === undefined || args[0].type === "void") {
          throw new UnsupportedError("is_instance_valid expects one value argument", span);
        }
        return { type: "bool", container: NO_CONTAINER };
      case "instance_from_id":
        if (args.length !== 1 || args[0]?.type !== "int") {
          throw new UnsupportedError("instance_from_id expects one int argument", span);
        }
        return { type: "variant", container: NO_CONTAINER };
      case "is_instance_id_valid":
        if (args.length !== 1 || args[0]?.type !== "int") {
          throw new UnsupportedError("is_instance_id_valid expects one int argument", span);
        }
        return { type: "bool", container: NO_CONTAINER };
      case "rid_allocate_id":
        if (args.length !== 0) {
          throw new UnsupportedError("rid_allocate_id takes no arguments", span);
        }
        return { type: "int", container: NO_CONTAINER };
      case "rid_from_int64":
        if (args.length !== 1 || args[0]?.type !== "int") {
          throw new UnsupportedError("rid_from_int64 expects one int argument", span);
        }
        return { type: "variant", container: NO_CONTAINER };
      case "RID":
        if (args.length !== 0) {
          throw new UnsupportedError("RID takes no arguments", span);
        }
        return { type: "variant", container: NO_CONTAINER };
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
      case "var_to_bytes":
      case "var_to_bytes_with_objects": {
        if (args.length !== 1 || args[0] === undefined) {
          throw new UnsupportedError(`${name} expects one argument`, span);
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
          throw new UnsupportedError(`${name} supports int, float, String, bool, null, math values, Packed arrays, Array, Dictionary and Variant`, span);
        }
        return { type: "packed", container: packedContainer("byte") };
      }
      case "bytes_to_var":
      case "bytes_to_var_with_objects":
        if (args.length !== 1 || args[0]?.type !== "packed" || args[0]?.container.packedKind !== "byte") {
          throw new UnsupportedError(`${name} expects one PackedByteArray argument`, span);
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
      case "angle_difference":
      case "lerp_angle":
      case "rotate_toward":
      case "linear_to_db":
      case "db_to_linear":
      case "fmod":
        return { type: "float", container: NO_CONTAINER };
      case "is_finite":
      case "is_equal_approx":
      case "is_zero_approx":
        return { type: "bool", container: NO_CONTAINER };
      case "len": {
        if (args.length !== 1) {
          throw new UnsupportedError("len expects one argument", span);
        }
        const argument = args[0];
        if (
          argument === undefined ||
          !["string", "stringName", "nodePath", "array", "dict", "packed", "variant"].includes(argument.type)
        ) {
          throw new UnsupportedError("len expects a String, Array, Dictionary, packed array or Variant", span);
        }
        return { type: "int", container: NO_CONTAINER };
      }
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
      "angle_difference",
      "lerp_angle",
      "rotate_toward",
      "linear_to_db",
      "db_to_linear",
      "fmod",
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
      angle_difference: 2,
      lerp_angle: 3,
      rotate_toward: 3,
      linear_to_db: 1,
      db_to_linear: 1,
      fmod: 2,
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
    const requireMath = (index: number, kind: IrMathKind): void => {
      const argument = args[index];
      if (argument?.type !== "math" || argument.container.mathKind !== kind) {
        throw new UnsupportedError(`${namespace}.${method} expects a ${kind} argument`, span);
      }
    };
    const requirePacked = (index: number, kind: string): void => {
      const argument = args[index];
      if (argument?.type !== "packed" || argument.container.packedKind !== kind) {
        throw new UnsupportedError(`${namespace}.${method} expects a Packed ${kind} array argument`, span);
      }
    };
    const requireNumber = (index: number): void => {
      const argument = args[index];
      if (argument?.type !== "int" && argument?.type !== "float") {
        throw new UnsupportedError(`${namespace}.${method} expects a numeric argument`, span);
      }
    };
    const intDict: ResolvedType = {
      type: "dict",
      container: { elementType: undefined, keyType: "string", valueType: "int" },
    };
    const variantArray: ResolvedType = {
      type: "array",
      container: { elementType: "variant", keyType: undefined, valueType: undefined },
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
      case "FileAccess.get_modified_time":
      case "FileAccess.get_access_time":
      case "FileAccess.get_unix_permissions":
        requireCount(1);
        requireString();
        return { type: "int", container: NO_CONTAINER };
      case "FileAccess.get_open_error":
        requireCount(0);
        return { type: "int", container: NO_CONTAINER };
      case "FileAccess.set_unix_permissions":
        requireCount(2);
        requireString();
        if (args[1]?.type !== "int") {
          throw new UnsupportedError("FileAccess.set_unix_permissions expects a String path and an int mode", span);
        }
        return { type: "int", container: NO_CONTAINER };
      case "FileAccess.get_extended_attributes_list":
        requireCount(1);
        requireString();
        return { type: "packed", container: packedContainer("string") };
      case "FileAccess.get_extended_attribute":
        requireCount(2);
        requireString();
        if (args[1]?.type !== "string") {
          throw new UnsupportedError("FileAccess.get_extended_attribute expects two String arguments", span);
        }
        return { type: "packed", container: packedContainer("byte") };
      case "FileAccess.set_extended_attribute":
        if (
          args.length !== 3 ||
          args[0]?.type !== "string" ||
          args[1]?.type !== "string" ||
          args[2]?.type !== "packed" ||
          args[2].container.packedKind !== "byte"
        ) {
          throw new UnsupportedError("FileAccess.set_extended_attribute expects two String arguments and a PackedByteArray", span);
        }
        return { type: "int", container: NO_CONTAINER };
      case "FileAccess.get_extended_attribute_string":
        if (args.length !== 2 || args[0]?.type !== "string" || args[1]?.type !== "string") {
          throw new UnsupportedError("FileAccess.get_extended_attribute_string expects two String arguments", span);
        }
        return { type: "string", container: NO_CONTAINER };
      case "FileAccess.set_extended_attribute_string":
        if (args.length !== 3 || args[0]?.type !== "string" || args[1]?.type !== "string" || args[2]?.type !== "string") {
          throw new UnsupportedError("FileAccess.set_extended_attribute_string expects three String arguments", span);
        }
        return { type: "int", container: NO_CONTAINER };
      case "FileAccess.remove_extended_attribute":
        if (args.length !== 2 || args[0]?.type !== "string" || args[1]?.type !== "string") {
          throw new UnsupportedError("FileAccess.remove_extended_attribute expects two String arguments", span);
        }
        return { type: "int", container: NO_CONTAINER };
      case "FileAccess.create_temp":
        if (
          args.length > 4 ||
          (args[0] !== undefined && args[0].type !== "int") ||
          (args[1] !== undefined && args[1].type !== "string") ||
          (args[2] !== undefined && args[2].type !== "string") ||
          (args[3] !== undefined && args[3].type !== "bool")
        ) {
          throw new UnsupportedError("FileAccess.create_temp expects an optional int mode, String prefix, String extension and bool keep", span);
        }
        return { type: "file", container: NO_CONTAINER };
      case "FileAccess.get_file_as_string":
      case "FileAccess.get_md5":
      case "FileAccess.get_sha256":
        requireCount(1);
        requireString();
        return { type: "string", container: NO_CONTAINER };
      case "FileAccess.get_file_as_bytes":
        requireCount(1);
        requireString();
        return { type: "packed", container: packedContainer("byte") };
      case "DirAccess.get_files_at":
      case "DirAccess.get_directories_at":
        requireCount(1);
        requireString();
        return { type: "packed", container: packedContainer("string") };
      case "DirAccess.dir_exists_absolute":
        requireCount(1);
        requireString();
        return { type: "bool", container: NO_CONTAINER };
      case "DirAccess.make_dir_absolute":
      case "DirAccess.make_dir_recursive_absolute":
      case "DirAccess.remove_absolute":
        requireCount(1);
        requireString();
        return { type: "int", container: NO_CONTAINER };
      case "DirAccess.rename_absolute":
        requireCount(2);
        requireString();
        if (args[1]?.type !== "string") {
          throw new UnsupportedError("DirAccess.rename_absolute expects two String arguments", span);
        }
        return { type: "int", container: NO_CONTAINER };
      case "DirAccess.copy_absolute":
        if (
          args.length < 2 ||
          args.length > 3 ||
          args[0]?.type !== "string" ||
          args[1]?.type !== "string" ||
          (args[2] !== undefined && args[2].type !== "int")
        ) {
          throw new UnsupportedError("DirAccess.copy_absolute expects two String arguments and an optional int chmod_flags", span);
        }
        return { type: "int", container: NO_CONTAINER };
      case "FileAccess.get_hidden_attribute":
      case "FileAccess.get_read_only_attribute":
        requireCount(1);
        requireString();
        return { type: "bool", container: NO_CONTAINER };
      case "FileAccess.set_hidden_attribute":
      case "FileAccess.set_read_only_attribute":
        requireCount(2);
        requireString();
        if (args[1]?.type !== "bool") {
          throw new UnsupportedError(`${namespace}.${method} expects a String and a bool argument`, span);
        }
        return { type: "int", container: NO_CONTAINER };
      case "DirAccess.open":
        requireCount(1);
        requireString();
        return { type: "dir", container: NO_CONTAINER };
      case "DirAccess.create_temp":
        if (
          args.length > 2 ||
          (args[0] !== undefined && args[0].type !== "string") ||
          (args[1] !== undefined && args[1].type !== "bool")
        ) {
          throw new UnsupportedError("DirAccess.create_temp expects an optional String prefix and bool keep", span);
        }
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
      case "OS.set_environment":
        requireCount(2);
        requireString();
        if (args[1]?.type !== "string") {
          throw new UnsupportedError("OS.set_environment expects two String arguments", span);
        }
        return { type: "void", container: NO_CONTAINER };
      case "OS.unset_environment":
        requireCount(1);
        requireString();
        return { type: "void", container: NO_CONTAINER };
      case "OS.get_version":
      case "OS.get_version_alias":
      case "OS.get_locale":
      case "OS.get_locale_language":
      case "OS.get_temp_dir":
      case "OS.get_user_data_dir":
      case "OS.get_cache_dir":
      case "OS.get_config_dir":
      case "OS.get_data_dir":
      case "OS.get_unique_id":
      case "OS.get_distribution_name":
      case "OS.get_processor_name":
      case "OS.get_model_name":
      case "OS.get_executable_path":
      case "OS.get_system_ca_certificates":
        requireCount(0);
        return { type: "string", container: NO_CONTAINER };
      case "OS.get_video_adapter_driver_info":
      case "OS.get_system_fonts":
        requireCount(0);
        return { type: "packed", container: packedContainer("string") };
      case "OS.get_system_font_path":
        if (
          args.length < 1 ||
          args.length > 4 ||
          args[0]?.type !== "string" ||
          (args[1] !== undefined && args[1].type !== "int") ||
          (args[2] !== undefined && args[2].type !== "int") ||
          (args[3] !== undefined && args[3].type !== "bool")
        ) {
          throw new UnsupportedError(
            "OS.get_system_font_path expects a String and optional int, int and bool arguments",
            span,
          );
        }
        return { type: "string", container: NO_CONTAINER };
      case "OS.get_system_font_path_for_text":
        if (
          args.length < 2 ||
          args.length > 7 ||
          args[0]?.type !== "string" ||
          args[1]?.type !== "string" ||
          (args[2] !== undefined && args[2].type !== "string") ||
          (args[3] !== undefined && args[3].type !== "string") ||
          (args[4] !== undefined && args[4].type !== "int") ||
          (args[5] !== undefined && args[5].type !== "int") ||
          (args[6] !== undefined && args[6].type !== "bool")
        ) {
          throw new UnsupportedError(
            "OS.get_system_font_path_for_text expects two Strings and optional String, String, int, int and bool arguments",
            span,
          );
        }
        return { type: "packed", container: packedContainer("string") };
      case "OS.read_string_from_stdin":
        if (args.length > 1 || (args[0] !== undefined && args[0].type !== "int")) {
          throw new UnsupportedError("OS.read_string_from_stdin expects an optional int buffer size", span);
        }
        return { type: "string", container: NO_CONTAINER };
      case "OS.read_buffer_from_stdin":
        if (args.length > 1 || (args[0] !== undefined && args[0].type !== "int")) {
          throw new UnsupportedError("OS.read_buffer_from_stdin expects an optional int buffer size", span);
        }
        return { type: "packed", container: packedContainer("byte") };
      case "OS.request_permission":
        requireCount(1);
        requireString();
        return { type: "bool", container: NO_CONTAINER };
      case "OS.request_permissions":
        requireCount(0);
        return { type: "bool", container: NO_CONTAINER };
      case "OS.revoke_granted_permissions":
        requireCount(0);
        return { type: "void", container: NO_CONTAINER };
      case "OS.get_memory_info":
        requireCount(0);
        return {
          type: "dict",
          container: { elementType: undefined, keyType: "string", valueType: "variant" },
        };
      case "OS.is_debug_build":
        requireCount(0);
        return { type: "bool", container: NO_CONTAINER };
      case "OS.get_processor_count":
      case "OS.get_process_id":
      case "OS.get_main_thread_id":
      case "OS.get_thread_caller_id":
      case "OS.get_static_memory_usage":
      case "OS.get_static_memory_peak_usage":
        requireCount(0);
        return { type: "int", container: NO_CONTAINER };
      case "OS.is_process_running":
        requireCount(1);
        if (args[0]?.type !== "int") {
          throw new UnsupportedError("OS.is_process_running expects one int pid", span);
        }
        return { type: "bool", container: NO_CONTAINER };
      case "OS.get_process_exit_code":
        requireCount(1);
        if (args[0]?.type !== "int") {
          throw new UnsupportedError("OS.get_process_exit_code expects one int pid", span);
        }
        return { type: "int", container: NO_CONTAINER };
      case "OS.get_entropy":
        requireCount(1);
        if (args[0]?.type !== "int") {
          throw new UnsupportedError("OS.get_entropy expects one int size argument", span);
        }
        return { type: "packed", container: packedContainer("byte") };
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
      case "OS.is_userfs_persistent":
      case "OS.is_stdout_verbose":
      case "OS.is_sandboxed":
      case "OS.is_in_low_processor_usage_mode":
      case "OS.is_delta_smoothing_enabled":
      case "OS.is_restart_on_exit_set":
        requireCount(0);
        return { type: "bool", container: NO_CONTAINER };
      case "OS.get_low_processor_usage_mode_sleep_usec":
        requireCount(0);
        return { type: "int", container: NO_CONTAINER };
      case "OS.get_connected_midi_inputs":
      case "OS.get_granted_permissions":
      case "OS.get_cmdline_args":
      case "OS.get_cmdline_user_args":
      case "OS.get_restart_on_exit_arguments":
        requireCount(0);
        return { type: "packed", container: packedContainer("string") };
      case "OS.set_thread_name":
        requireCount(1);
        requireString();
        return { type: "int", container: NO_CONTAINER };
      case "OS.set_use_file_access_save_and_swap":
        requireCount(1);
        if (args[0]?.type !== "bool") {
          throw new UnsupportedError("OS.set_use_file_access_save_and_swap expects one bool argument", span);
        }
        return { type: "void", container: NO_CONTAINER };
      case "OS.open_midi_inputs":
      case "OS.close_midi_inputs":
        requireCount(0);
        return { type: "void", container: NO_CONTAINER };
      case "OS.delay_msec":
      case "OS.delay_usec":
        requireCount(1);
        if (args[0]?.type !== "int") {
          throw new UnsupportedError(`${namespace}.${method} expects one int argument`, span);
        }
        return { type: "void", container: NO_CONTAINER };
      case "OS.set_low_processor_usage_mode":
      case "OS.set_delta_smoothing":
        requireCount(1);
        if (args[0]?.type !== "bool") {
          throw new UnsupportedError(`${namespace}.${method} expects one bool argument`, span);
        }
        return { type: "void", container: NO_CONTAINER };
      case "OS.set_low_processor_usage_mode_sleep_usec":
        requireCount(1);
        if (args[0]?.type !== "int") {
          throw new UnsupportedError("OS.set_low_processor_usage_mode_sleep_usec expects one int argument", span);
        }
        return { type: "void", container: NO_CONTAINER };
      case "OS.set_restart_on_exit":
        if (
          args.length < 1 ||
          args.length > 2 ||
          args[0]?.type !== "bool" ||
          (args[1] !== undefined &&
            (args[1].type !== "packed" || args[1].container.packedKind !== "string"))
        ) {
          throw new UnsupportedError("OS.set_restart_on_exit expects a bool and an optional PackedStringArray", span);
        }
        return { type: "void", container: NO_CONTAINER };
      case "OS.get_keycode_string":
        requireCount(1);
        if (args[0]?.type !== "int") {
          throw new UnsupportedError("OS.get_keycode_string expects one int keycode", span);
        }
        return { type: "string", container: NO_CONTAINER };
      case "OS.is_keycode_unicode":
        requireCount(1);
        if (args[0]?.type !== "int") {
          throw new UnsupportedError("OS.is_keycode_unicode expects one int keycode", span);
        }
        return { type: "bool", container: NO_CONTAINER };
      case "OS.find_keycode_from_string":
        requireCount(1);
        requireString();
        return { type: "int", container: NO_CONTAINER };
      case "OS.get_stdin_type":
      case "OS.get_stdout_type":
      case "OS.get_stderr_type":
        requireCount(0);
        return { type: "int", container: NO_CONTAINER };
      case "Node.new":
      case "Node2D.new":
      case "WeakRef.new":
      case "XMLParser.new":
      case "ResourcePreloader.new":
      case "Mutex.new":
      case "Semaphore.new":
      case "AStar2D.new":
      case "AStar3D.new":
      case "AStarGrid2D.new":
      case "Curve.new":
      case "Curve2D.new":
      case "Curve3D.new":
      case "Gradient.new":
      case "CurveTexture.new":
      case "CurveXYZTexture.new":
      case "GradientTexture1D.new":
      case "GradientTexture2D.new":
      case "Image.new":
      case "PackedScene.new":
      case "Resource.new":
      case "RegExMatch.new":
      case "HashingContext.new":
      case "HMACContext.new":
      case "AESContext.new":
      case "Crypto.new":
      case "AudioStreamWAV.new":
      case "AudioStreamMP3.new":
      case "AudioStreamOggVorbis.new":
        requireCount(0);
        return { type: "variant", container: NO_CONTAINER };
      case "Engine.get_version_info":
      case "Engine.get_author_info":
      case "Engine.get_donor_info":
        requireCount(0);
        return {
          type: "dict",
          container: { elementType: undefined, keyType: "string", valueType: "variant" },
        };
      case "Engine.get_copyright_info":
        requireCount(0);
        return {
          type: "array",
          container: {
            elementType: "dict",
            keyType: undefined,
            valueType: undefined,
            elementContainer: { elementType: undefined, keyType: "string", valueType: "variant" },
          },
        };
      case "Engine.get_license_info":
        requireCount(0);
        return {
          type: "dict",
          container: { elementType: undefined, keyType: "string", valueType: "string" },
        };
      case "Engine.get_license_text":
        requireCount(0);
        return { type: "string", container: NO_CONTAINER };
      case "Engine.get_write_movie_path":
        requireCount(0);
        return { type: "string", container: NO_CONTAINER };
      case "Engine.get_main_loop":
        requireCount(0);
        return { type: "variant", container: NO_CONTAINER };
      case "Engine.is_in_physics_frame":
        requireCount(0);
        return { type: "bool", container: NO_CONTAINER };
      case "Engine.get_physics_ticks_per_second":
      case "Engine.get_max_physics_steps_per_frame":
      case "Engine.get_max_fps":
      case "Engine.get_frames_drawn":
      case "Engine.get_physics_frames":
      case "Engine.get_process_frames":
      case "Engine.get_script_language_count":
        requireCount(0);
        return { type: "int", container: NO_CONTAINER };
      case "Engine.get_physics_jitter_fix":
      case "Engine.get_physics_interpolation_fraction":
      case "Engine.get_time_scale":
        requireCount(0);
        return { type: "float", container: NO_CONTAINER };
      case "Engine.is_embedded_in_editor":
      case "Engine.is_printing_to_stdout":
      case "Engine.is_printing_error_messages":
      case "Engine.is_editor_hint":
        requireCount(0);
        return { type: "bool", container: NO_CONTAINER };
      case "Engine.get_frames_per_second":
        requireCount(0);
        return { type: "float", container: NO_CONTAINER };
      case "Engine.get_architecture_name":
        requireCount(0);
        return { type: "string", container: NO_CONTAINER };
      case "Engine.get_singleton_list":
        requireCount(0);
        return { type: "packed", container: packedContainer("string") };
      case "Engine.has_singleton":
      case "Engine.get_singleton":
        requireCount(1);
        if (args[0]?.type !== "string" && args[0]?.type !== "stringName") {
          throw new UnsupportedError(`${namespace}.${method} expects a String argument`, span);
        }
        return { type: method === "has_singleton" ? "bool" : "variant", container: NO_CONTAINER };
      case "Engine.register_singleton":
        requireCount(2);
        if ((args[0]?.type !== "string" && args[0]?.type !== "stringName") || args[1]?.type === "void") {
          throw new UnsupportedError("Engine.register_singleton expects a String name and an object argument", span);
        }
        return { type: "void", container: NO_CONTAINER };
      case "Engine.unregister_singleton":
        requireCount(1);
        if (args[0]?.type !== "string" && args[0]?.type !== "stringName") {
          throw new UnsupportedError("Engine.unregister_singleton expects a String argument", span);
        }
        return { type: "void", container: NO_CONTAINER };
      case "Engine.set_physics_ticks_per_second":
      case "Engine.set_max_physics_steps_per_frame":
      case "Engine.set_max_fps":
        requireCount(1);
        if (args[0]?.type !== "int") {
          throw new UnsupportedError(`${namespace}.${method} expects an int argument`, span);
        }
        return { type: "void", container: NO_CONTAINER };
      case "Engine.set_physics_jitter_fix":
      case "Engine.set_time_scale":
        requireCount(1);
        if (args[0]?.type !== "int" && args[0]?.type !== "float") {
          throw new UnsupportedError(`${namespace}.${method} expects a numeric argument`, span);
        }
        return { type: "void", container: NO_CONTAINER };
      case "Engine.set_print_to_stdout":
      case "Engine.set_print_error_messages":
        requireCount(1);
        if (args[0]?.type !== "bool") {
          throw new UnsupportedError(`${namespace}.${method} expects a bool argument`, span);
        }
        return { type: "void", container: NO_CONTAINER };
      case "ProjectSettings.get_setting":
        if (
          args.length < 1 ||
          args.length > 2 ||
          args[0]?.type !== "string" ||
          (args[1] !== undefined && args[1].type === "void")
        ) {
          throw new UnsupportedError("ProjectSettings.get_setting expects a String and an optional default value", span);
        }
        return { type: "variant", container: NO_CONTAINER };
      case "ProjectSettings.set_setting":
        if (
          args.length !== 2 ||
          args[0]?.type !== "string" ||
          args[1] === undefined ||
          args[1].type === "void"
        ) {
          throw new UnsupportedError("ProjectSettings.set_setting expects a String and a value", span);
        }
        return { type: "void", container: NO_CONTAINER };
      case "ProjectSettings.has_setting":
      case "ProjectSettings.clear":
      case "ProjectSettings.get_order":
        requireCount(1);
        requireString();
        return {
          type: method === "has_setting" ? "bool" : method === "get_order" ? "int" : "void",
          container: NO_CONTAINER,
        };
      case "ProjectSettings.set_order":
        requireCount(2);
        requireString();
        if (args[1]?.type !== "int") {
          throw new UnsupportedError("ProjectSettings.set_order expects a String and an int", span);
        }
        return { type: "void", container: NO_CONTAINER };
      case "ProjectSettings.localize_path":
        requireCount(1);
        requireString();
        return { type: "string", container: NO_CONTAINER };
      case "ProjectSettings.globalize_path":
        requireCount(1);
        requireString();
        return { type: "string", container: NO_CONTAINER };
      case "ProjectSettings.get_setting_with_override":
        requireCount(1);
        requireString();
        return { type: "variant", container: NO_CONTAINER };
      case "ProjectSettings.save":
        requireCount(0);
        return { type: "int", container: NO_CONTAINER };
      case "ProjectSettings.save_custom":
        requireCount(1);
        requireString();
        return { type: "int", container: NO_CONTAINER };
      case "ProjectSettings.get_changed_settings":
        requireCount(0);
        return { type: "packed", container: packedContainer("string") };
      case "ProjectSettings.check_changed_settings_in_group":
        requireCount(1);
        requireString();
        return { type: "bool", container: NO_CONTAINER };
      case "ProjectSettings.get_setting_with_override_and_custom_features":
        if (
          args.length !== 2 ||
          args[0]?.type !== "string" ||
          args[1]?.type !== "packed" ||
          args[1].container.packedKind !== "string"
        ) {
          throw new UnsupportedError(
            "ProjectSettings.get_setting_with_override_and_custom_features expects a String and a PackedStringArray",
            span,
          );
        }
        return { type: "variant", container: NO_CONTAINER };
      case "ProjectSettings.set_initial_value":
        requireCount(2);
        requireString();
        if (args[1] === undefined || args[1].type === "void") {
          throw new UnsupportedError("ProjectSettings.set_initial_value expects a String and a value", span);
        }
        return { type: "void", container: NO_CONTAINER };
      case "ProjectSettings.get_global_class_list":
        requireCount(0);
        return {
          type: "array",
          container: {
            elementType: "dict",
            keyType: undefined,
            valueType: undefined,
            elementContainer: { elementType: undefined, keyType: "string", valueType: "variant" },
          },
        };
      case "ProjectSettings.set_as_basic":
      case "ProjectSettings.set_as_internal":
      case "ProjectSettings.set_restart_if_changed":
        requireCount(2);
        requireString();
        if (args[1]?.type !== "bool") {
          throw new UnsupportedError(`${namespace}.${method} expects a String and a bool`, span);
        }
        return { type: "void", container: NO_CONTAINER };
      case "ProjectSettings.add_property_info":
        requireCount(1);
        if (args[0]?.type !== "dict") {
          throw new UnsupportedError("ProjectSettings.add_property_info expects one Dictionary argument", span);
        }
        return { type: "void", container: NO_CONTAINER };
      case "ClassDB.get_class_list":
        requireCount(0);
        return { type: "packed", container: packedContainer("string") };
      case "ClassDB.instantiate":
        requireCount(1);
        requireString();
        return { type: "variant", container: NO_CONTAINER };
      case "ClassDB.class_call_static":
        if (
          args.length < 2 ||
          (args[0]?.type !== "string" && args[0]?.type !== "stringName") ||
          (args[1]?.type !== "string" && args[1]?.type !== "stringName") ||
          args.slice(2).some((argument) => argument.type === "void")
        ) {
          throw new UnsupportedError("ClassDB.class_call_static expects a class and method name plus optional arguments", span);
        }
        return { type: "variant", container: NO_CONTAINER };
      case "ClassDB.class_get_property":
        if (
          args.length !== 2 ||
          args[0] === undefined ||
          (args[0].type !== "variant" && args[0].type !== "class" && args[0].type !== "file" && args[0].type !== "dir" && args[0].type !== "null") ||
          (args[1]?.type !== "string" && args[1]?.type !== "stringName")
        ) {
          throw new UnsupportedError("ClassDB.class_get_property expects an Object and a StringName property", span);
        }
        return { type: "variant", container: NO_CONTAINER };
      case "ClassDB.class_set_property":
        if (
          args.length !== 3 ||
          args[0] === undefined ||
          (args[0].type !== "variant" && args[0].type !== "class" && args[0].type !== "file" && args[0].type !== "dir" && args[0].type !== "null") ||
          (args[1]?.type !== "string" && args[1]?.type !== "stringName") ||
          args[2] === undefined ||
          args[2].type === "void"
        ) {
          throw new UnsupportedError("ClassDB.class_set_property expects an Object, a StringName property and a value", span);
        }
        return { type: "void", container: NO_CONTAINER };
      case "ClassDB.class_exists":
      case "ClassDB.can_instantiate":
      case "ClassDB.is_class_enabled":
        requireCount(1);
        requireString();
        return { type: "bool", container: NO_CONTAINER };
      case "ClassDB.get_parent_class":
        requireCount(1);
        requireString();
        return { type: "string", container: NO_CONTAINER };
      case "ClassDB.get_inheriters_from_class":
        requireCount(1);
        requireString();
        return { type: "packed", container: packedContainer("string") };
      case "ClassDB.is_parent_class":
      case "ClassDB.class_has_signal":
        if (args.length !== 2 || args[0]?.type !== "string" || args[1]?.type !== "string") {
          throw new UnsupportedError(`${namespace}.${method} expects two String arguments`, span);
        }
        return { type: "bool", container: NO_CONTAINER };
      case "ClassDB.class_get_api_type":
      case "ClassDB.class_get_integer_constant":
        requireCount(method === "class_get_integer_constant" ? 2 : 1);
        requireString();
        if (method === "class_get_integer_constant" && args[1]?.type !== "string") {
          throw new UnsupportedError("ClassDB.class_get_integer_constant expects two String arguments", span);
        }
        return { type: "int", container: NO_CONTAINER };
      case "ClassDB.class_get_signal":
        if (args.length !== 2 || args[0]?.type !== "string" || args[1]?.type !== "string") {
          throw new UnsupportedError("ClassDB.class_get_signal expects two String arguments", span);
        }
        return {
          type: "dict",
          container: { elementType: undefined, keyType: "string", valueType: "variant" },
        };
      case "ClassDB.class_get_signal_list":
      case "ClassDB.class_get_property_list":
      case "ClassDB.class_get_method_list":
        if (
          args.length < 1 ||
          args.length > 2 ||
          args[0]?.type !== "string" ||
          (args[1] !== undefined && args[1].type !== "bool")
        ) {
          throw new UnsupportedError(`${namespace}.${method} expects a String and an optional bool`, span);
        }
        return {
          type: "array",
          container: {
            elementType: "dict",
            keyType: undefined,
            valueType: undefined,
            elementContainer: { elementType: undefined, keyType: "string", valueType: "variant" },
          },
        };
      case "ClassDB.class_get_property_getter":
      case "ClassDB.class_get_property_setter":
        if (args.length !== 2 || args[0]?.type !== "string" || args[1]?.type !== "string") {
          throw new UnsupportedError(`${namespace}.${method} expects two String arguments`, span);
        }
        return { type: "string", container: NO_CONTAINER };
      case "ClassDB.class_get_property_default_value":
        if (args.length !== 2 || args[0]?.type !== "string" || args[1]?.type !== "string") {
          throw new UnsupportedError("ClassDB.class_get_property_default_value expects two String arguments", span);
        }
        return { type: "variant", container: NO_CONTAINER };
      case "ClassDB.class_has_method":
      case "ClassDB.class_get_method_argument_count":
      case "ClassDB.class_has_enum":
      case "ClassDB.class_get_enum_constants":
      case "ClassDB.class_get_integer_constant_enum":
      case "ClassDB.is_class_enum_bitfield":
        if (
          args.length < 2 ||
          args.length > 3 ||
          args[0]?.type !== "string" ||
          args[1]?.type !== "string" ||
          (args[2] !== undefined && args[2].type !== "bool")
        ) {
          throw new UnsupportedError(`${namespace}.${method} expects two Strings and an optional bool`, span);
        }
        if (method === "class_get_enum_constants") return { type: "packed", container: packedContainer("string") };
        if (method === "class_get_integer_constant_enum") return { type: "string", container: NO_CONTAINER };
        return { type: method === "class_get_method_argument_count" ? "int" : "bool", container: NO_CONTAINER };
      case "ClassDB.class_get_integer_constant_list":
      case "ClassDB.class_get_enum_list":
        if (
          args.length < 1 ||
          args.length > 2 ||
          args[0]?.type !== "string" ||
          (args[1] !== undefined && args[1].type !== "bool")
        ) {
          throw new UnsupportedError(`${namespace}.${method} expects a String and an optional bool`, span);
        }
        return { type: "packed", container: packedContainer("string") };
      case "ClassDB.class_has_integer_constant":
        if (args.length !== 2 || args[0]?.type !== "string" || args[1]?.type !== "string") {
          throw new UnsupportedError("ClassDB.class_has_integer_constant expects two String arguments", span);
        }
        return { type: "bool", container: NO_CONTAINER };
      case "ResourceLoader.exists":
        if (
          args.length < 1 ||
          args.length > 2 ||
          args[0]?.type !== "string" ||
          (args[1] !== undefined && args[1].type !== "string")
        ) {
          throw new UnsupportedError("ResourceLoader.exists expects a String path and an optional String type hint", span);
        }
        return { type: "bool", container: NO_CONTAINER };
      case "ResourceLoader.has_cached":
        requireCount(1);
        requireString();
        return { type: "bool", container: NO_CONTAINER };
      case "ResourceLoader.get_recognized_extensions_for_type":
        requireCount(1);
        requireString();
        return { type: "packed", container: packedContainer("string") };
      case "ResourceLoader.get_resource_uid":
        requireCount(1);
        requireString();
        return { type: "int", container: NO_CONTAINER };
      case "ResourceLoader.get_dependencies":
      case "ResourceLoader.list_directory":
        requireCount(1);
        requireString();
        return { type: "packed", container: packedContainer("string") };
      case "ResourceLoader.get_cached_ref":
        requireCount(1);
        requireString();
        return { type: "variant", container: NO_CONTAINER };
      case "AudioStreamWAV.load_from_buffer":
      case "AudioStreamMP3.load_from_buffer":
      case "AudioStreamOggVorbis.load_from_buffer":
        requireCount(1);
        requirePacked(0, "byte");
        return { type: "variant", container: NO_CONTAINER };
      case "AudioStreamWAV.load_from_file":
      case "AudioStreamMP3.load_from_file":
      case "AudioStreamOggVorbis.load_from_file":
        requireCount(1);
        requireString();
        return { type: "variant", container: NO_CONTAINER };
      case "ResourceLoader.load":
        if (
          args.length < 1 ||
          args.length > 3 ||
          args[0]?.type !== "string" ||
          (args[1] !== undefined && args[1].type !== "string") ||
          (args[2] !== undefined && args[2].type !== "int")
        ) {
          throw new UnsupportedError("ResourceLoader.load expects a String path and optional String and int arguments", span);
        }
        return { type: "variant", container: NO_CONTAINER };
      case "ResourceLoader.load_threaded_request":
        if (
          args.length < 1 ||
          args.length > 4 ||
          args[0]?.type !== "string" ||
          (args[1] !== undefined && args[1].type !== "string") ||
          (args[2] !== undefined && args[2].type !== "bool") ||
          (args[3] !== undefined && args[3].type !== "int")
        ) {
          throw new UnsupportedError(
            "ResourceLoader.load_threaded_request expects a String path and optional String, bool and int arguments",
            span,
          );
        }
        return { type: "int", container: NO_CONTAINER };
      case "ResourceLoader.load_threaded_get_status":
        if (
          args.length < 1 ||
          args.length > 2 ||
          args[0]?.type !== "string" ||
          (args[1] !== undefined && args[1].type !== "array")
        ) {
          throw new UnsupportedError(
            "ResourceLoader.load_threaded_get_status expects a String path and an optional Array progress argument",
            span,
          );
        }
        return { type: "int", container: NO_CONTAINER };
      case "ResourceLoader.load_threaded_get":
        requireCount(1);
        requireString();
        return { type: "variant", container: NO_CONTAINER };
      case "ResourceLoader.set_abort_on_missing_resources":
        requireCount(1);
        if (args[0]?.type !== "bool") {
          throw new UnsupportedError("ResourceLoader.set_abort_on_missing_resources expects one bool argument", span);
        }
        return { type: "void", container: NO_CONTAINER };
      case "ResourceUID.id_to_text":
      case "ResourceUID.get_id_path":
        requireCount(1);
        if (args[0]?.type !== "int") {
          throw new UnsupportedError(`${namespace}.${method} expects one int argument`, span);
        }
        return { type: "string", container: NO_CONTAINER };
      case "ResourceUID.text_to_id":
        requireCount(1);
        requireString();
        return { type: "int", container: NO_CONTAINER };
      case "ResourceUID.uid_to_path":
      case "ResourceUID.path_to_uid":
      case "ResourceUID.ensure_path":
        requireCount(1);
        requireString();
        return { type: "string", container: NO_CONTAINER };
      case "ResourceUID.create_id":
        requireCount(0);
        return { type: "int", container: NO_CONTAINER };
      case "ResourceUID.create_id_for_path":
        requireCount(1);
        requireString();
        return { type: "int", container: NO_CONTAINER };
      case "ResourceUID.has_id":
        requireCount(1);
        if (args[0]?.type !== "int") {
          throw new UnsupportedError("ResourceUID.has_id expects one int argument", span);
        }
        return { type: "bool", container: NO_CONTAINER };
      case "ResourceUID.add_id":
      case "ResourceUID.set_id":
        requireCount(2);
        if (args[0]?.type !== "int" || args[1]?.type !== "string") {
          throw new UnsupportedError(`${namespace}.${method} expects an int and a String argument`, span);
        }
        return { type: "void", container: NO_CONTAINER };
      case "ResourceUID.remove_id":
        requireCount(1);
        if (args[0]?.type !== "int") {
          throw new UnsupportedError("ResourceUID.remove_id expects one int argument", span);
        }
        return { type: "void", container: NO_CONTAINER };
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
          !(
            (args[0].container.keyType === "string" && args[0].container.valueType === "int") ||
            (args[0].container.keyType === "variant" && args[0].container.valueType === "variant")
          )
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
      case "Time.get_datetime_dict_from_datetime_string":
        requireCount(2);
        requireString();
        if (args[1]?.type !== "bool") {
          throw new UnsupportedError("Time.get_datetime_dict_from_datetime_string expects a String and a bool", span);
        }
        return intDict;
      case "Time.get_datetime_string_from_datetime_dict":
        requireCount(2);
        if (
          args[0]?.type !== "dict" ||
          !(
            (args[0].container.keyType === "string" && args[0].container.valueType === "int") ||
            (args[0].container.keyType === "variant" && args[0].container.valueType === "variant")
          )
        ) {
          throw new UnsupportedError("Time.get_datetime_string_from_datetime_dict expects a Dictionary[String, int]", span);
        }
        if (args[1]?.type !== "bool") {
          throw new UnsupportedError("Time.get_datetime_string_from_datetime_dict expects a bool use_space", span);
        }
        return { type: "string", container: NO_CONTAINER };
      case "Time.get_unix_time_from_datetime_string":
        requireCount(1);
        requireString();
        return { type: "int", container: NO_CONTAINER };
      case "Time.get_offset_string_from_offset_minutes":
        requireCount(1);
        if (args[0]?.type !== "int") {
          throw new UnsupportedError("Time.get_offset_string_from_offset_minutes expects one int argument", span);
        }
        return { type: "string", container: NO_CONTAINER };
      case "Time.get_time_zone_from_system":
        requireCount(0);
        return {
          type: "dict",
          container: { elementType: undefined, keyType: "string", valueType: "variant" },
        };
      case "Image.create":
      case "Image.create_empty":
        requireCount(4);
        if (args[0]?.type !== "int" || args[1]?.type !== "int" || args[2]?.type !== "bool" || args[3]?.type !== "int") {
          throw new UnsupportedError("Image.create expects width int, height int, mipmaps bool and format int", span);
        }
        return { type: "variant", container: NO_CONTAINER };
      case "Image.create_from_data":
        requireCount(5);
        if (args[0]?.type !== "int" || args[1]?.type !== "int" || args[2]?.type !== "bool" || args[3]?.type !== "int") {
          throw new UnsupportedError("Image.create_from_data expects width int, height int, mipmaps bool, format int and data", span);
        }
        if (args[4]?.type !== "packed" || args[4]?.container.packedKind !== "byte") {
          throw new UnsupportedError("Image.create_from_data expects a PackedByteArray argument", span);
        }
        return { type: "variant", container: NO_CONTAINER };
      case "Geometry2D.is_point_in_circle":
        requireCount(3);
        requireMath(0, "vector2");
        requireMath(1, "vector2");
        requireNumber(2);
        return { type: "bool", container: NO_CONTAINER };
      case "Geometry2D.segment_intersects_circle":
        requireCount(4);
        requireMath(0, "vector2");
        requireMath(1, "vector2");
        requireMath(2, "vector2");
        requireNumber(3);
        return { type: "float", container: NO_CONTAINER };
      case "Geometry2D.segment_intersects_segment":
      case "Geometry2D.line_intersects_line":
        requireCount(4);
        requireMath(0, "vector2");
        requireMath(1, "vector2");
        requireMath(2, "vector2");
        requireMath(3, "vector2");
        return { type: "variant", container: NO_CONTAINER };
      case "Geometry2D.get_closest_points_between_segments":
        requireCount(4);
        for (let index = 0; index < 4; index += 1) requireMath(index, "vector2");
        return { type: "packed", container: packedContainer("vector2") };
      case "Geometry2D.get_closest_point_to_segment":
      case "Geometry2D.get_closest_point_to_segment_uncapped":
        requireCount(3);
        requireMath(0, "vector2");
        requireMath(1, "vector2");
        requireMath(2, "vector2");
        return { type: "math", container: mathContainer("vector2") };
      case "Geometry2D.point_is_inside_triangle":
        requireCount(4);
        for (let index = 0; index < 4; index += 1) requireMath(index, "vector2");
        return { type: "bool", container: NO_CONTAINER };
      case "Geometry2D.is_polygon_clockwise":
        requireCount(1);
        requirePacked(0, "vector2");
        return { type: "bool", container: NO_CONTAINER };
      case "Geometry2D.is_point_in_polygon":
        requireCount(2);
        requireMath(0, "vector2");
        requirePacked(1, "vector2");
        return { type: "bool", container: NO_CONTAINER };
      case "Geometry2D.triangulate_polygon":
        requireCount(1);
        requirePacked(0, "vector2");
        return { type: "packed", container: packedContainer("int32") };
      case "Geometry2D.convex_hull":
        requireCount(1);
        requirePacked(0, "vector2");
        return { type: "packed", container: packedContainer("vector2") };
      case "Geometry2D.bresenham_line":
        requireCount(2);
        requireMath(0, "vector2i");
        requireMath(1, "vector2i");
        return variantArray;
      case "Geometry3D.get_closest_points_between_segments":
        requireCount(4);
        for (let index = 0; index < 4; index += 1) requireMath(index, "vector3");
        return { type: "packed", container: packedContainer("vector3") };
      case "Geometry3D.get_closest_point_to_segment":
      case "Geometry3D.get_closest_point_to_segment_uncapped":
        requireCount(3);
        requireMath(0, "vector3");
        requireMath(1, "vector3");
        requireMath(2, "vector3");
        return { type: "math", container: mathContainer("vector3") };
      case "Geometry3D.get_triangle_barycentric_coords":
        requireCount(4);
        for (let index = 0; index < 4; index += 1) requireMath(index, "vector3");
        return { type: "math", container: mathContainer("vector3") };
      case "Geometry3D.ray_intersects_triangle":
      case "Geometry3D.segment_intersects_triangle":
        requireCount(5);
        for (let index = 0; index < 5; index += 1) requireMath(index, "vector3");
        return { type: "variant", container: NO_CONTAINER };
      case "Geometry3D.segment_intersects_sphere":
        requireCount(4);
        requireMath(0, "vector3");
        requireMath(1, "vector3");
        requireMath(2, "vector3");
        requireNumber(3);
        return { type: "packed", container: packedContainer("vector3") };
      case "Geometry3D.build_box_planes":
        requireCount(1);
        requireMath(0, "vector3");
        return variantArray;
      case "Marshalls.utf8_to_base64":
      case "Marshalls.base64_to_utf8":
      case "Marshalls.base64_to_raw":
        requireCount(1);
        requireString();
        return `${namespace}.${method}` === "Marshalls.base64_to_raw"
          ? { type: "packed", container: packedContainer("byte") }
          : { type: "string", container: NO_CONTAINER };
      case "Marshalls.raw_to_base64":
        requireCount(1);
        if (args[0]?.type !== "packed" || args[0]?.container.packedKind !== "byte") {
          throw new UnsupportedError("Marshalls.raw_to_base64 expects one PackedByteArray", span);
        }
        return { type: "string", container: NO_CONTAINER };
      case "Marshalls.variant_to_base64": {
        if (args.length < 1 || args.length > 2 || args[0] === undefined || args[0].type === "void") {
          throw new UnsupportedError("Marshalls.variant_to_base64 expects a value and an optional bool", span);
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
        if (!supported || (args[1] !== undefined && args[1].type !== "bool")) {
          throw new UnsupportedError("Marshalls.variant_to_base64 expects a serializable value and an optional bool", span);
        }
        return { type: "string", container: NO_CONTAINER };
      }
      case "Marshalls.base64_to_variant":
        if (
          args.length < 1 ||
          args.length > 2 ||
          args[0]?.type !== "string" ||
          (args[1] !== undefined && args[1].type !== "bool")
        ) {
          throw new UnsupportedError("Marshalls.base64_to_variant expects a String and an optional bool", span);
        }
        return { type: "variant", container: NO_CONTAINER };
      case "JSON.from_native":
      case "JSON.to_native": {
        if (
          args.length < 1 ||
          args.length > 2 ||
          args[0] === undefined ||
          args[0].type === "void" ||
          (args[1] !== undefined && args[1].type !== "bool")
        ) {
          throw new UnsupportedError(`${namespace}.${method} expects a value and an optional bool`, span);
        }
        return { type: "variant", container: NO_CONTAINER };
      }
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
      case "RegEx.create_from_string":
        requireCount(1);
        requireString();
        return { type: "variant", container: NO_CONTAINER };
      case "ResourceSaver.save":
        if (
          args.length < 1 ||
          args.length > 3 ||
          args[0] === undefined ||
          args[0].type === "void" ||
          (args[1] !== undefined && args[1].type !== "string") ||
          (args[2] !== undefined && args[2].type !== "int" && args[2].type !== "enum")
        ) {
          throw new UnsupportedError("ResourceSaver.save expects a resource and optional String path and int flags", span);
        }
        return { type: "int", container: NO_CONTAINER };
      case "ResourceSaver.get_recognized_extensions":
        requireCount(1);
        if (args[0]?.type === "void") {
          throw new UnsupportedError("ResourceSaver.get_recognized_extensions expects a resource", span);
        }
        return { type: "packed", container: packedContainer("string") };
      case "TranslationServer.set_locale":
        requireCount(1);
        requireString();
        return { type: "void", container: NO_CONTAINER };
      case "TranslationServer.get_locale":
      case "TranslationServer.get_tool_locale":
        requireCount(0);
        return { type: "string", container: NO_CONTAINER };
      case "TranslationServer.add_translation":
      case "TranslationServer.remove_translation":
        requireCount(1);
        if (args[0]?.type === "void") throw new UnsupportedError(`${namespace}.${method} expects a translation argument`, span);
        return { type: "void", container: NO_CONTAINER };
      case "TranslationServer.has_translation":
        requireCount(1);
        if (args[0]?.type === "void") throw new UnsupportedError(`${namespace}.${method} expects a translation argument`, span);
        return { type: "bool", container: NO_CONTAINER };
      case "TranslationServer.get_translations":
        requireCount(0);
        return { type: "array", container: { elementType: "variant", keyType: undefined, valueType: undefined } };
      case "TranslationServer.find_translations":
        if (args.length < 1 || args.length > 2 || args[0]?.type !== "string") {
          throw new UnsupportedError(`${namespace}.${method} expects a String locale and an optional bool`, span);
        }
        optionalBool(1);
        return { type: "array", container: { elementType: "variant", keyType: undefined, valueType: undefined } };
      case "TranslationServer.has_translation_for_locale":
        if (args.length < 1 || args.length > 2 || args[0]?.type !== "string") {
          throw new UnsupportedError(`${namespace}.${method} expects a String locale and an optional bool`, span);
        }
        optionalBool(1);
        return { type: "bool", container: NO_CONTAINER };
      case "TranslationServer.get_translation_object":
        requireCount(1);
        requireString();
        return { type: "variant", container: NO_CONTAINER };
      case "TranslationServer.translate":
        if (args.length < 1 || args.length > 2 || args[0]?.type !== "string" || (args[1] !== undefined && args[1].type !== "string")) {
          throw new UnsupportedError(`${namespace}.${method} expects a String message and an optional String context`, span);
        }
        return { type: "string", container: NO_CONTAINER };
      case "TranslationServer.translate_plural":
        if (
          args.length < 3 ||
          args.length > 4 ||
          args[0]?.type !== "string" ||
          args[1]?.type !== "string" ||
          args[2]?.type !== "int" ||
          (args[3] !== undefined && args[3].type !== "string")
        ) {
          throw new UnsupportedError(`${namespace}.${method} expects two Strings, an int and an optional String`, span);
        }
        return { type: "string", container: NO_CONTAINER };
      case "TranslationServer.get_loaded_locales":
        requireCount(0);
        return { type: "packed", container: packedContainer("string") };
      case "TranslationServer.has_domain":
        requireCount(1);
        requireString();
        return { type: "bool", container: NO_CONTAINER };
      case "TranslationServer.get_or_add_domain":
        requireCount(1);
        requireString();
        return { type: "variant", container: NO_CONTAINER };
      case "TranslationServer.remove_domain":
        requireCount(1);
        requireString();
        return { type: "void", container: NO_CONTAINER };
      case "TranslationServer.clear":
        requireCount(0);
        return { type: "void", container: NO_CONTAINER };
      case "ResourceSaver.get_resource_id_for_path":
        if (
          args.length < 1 ||
          args.length > 2 ||
          args[0]?.type !== "string" ||
          (args[1] !== undefined && args[1].type !== "bool")
        ) {
          throw new UnsupportedError("ResourceSaver.get_resource_id_for_path expects a String path and optional bool", span);
        }
        return { type: "int", container: NO_CONTAINER };
      case "AudioServer.get_bus_count":
      case "AudioServer.get_bus_channels":
      case "AudioServer.get_bus_effect_count":
      case "AudioServer.get_speaker_mode":
      case "AudioServer.get_input_device_active":
      case "AudioServer.get_input_frames_available":
      case "AudioServer.get_input_buffer_length_frames":
        if (method !== "get_bus_count" && method !== "get_speaker_mode") {
          requireCount(1);
          if (args[0]?.type !== "int" && args[0]?.type !== "enum") {
            throw new UnsupportedError(`${namespace}.${method} expects one int argument`, span);
          }
        } else {
          requireCount(0);
        }
        return { type: "int", container: NO_CONTAINER };
      case "AudioServer.set_bus_count":
      case "AudioServer.remove_bus":
      case "AudioServer.set_playback_speed_scale":
        requireCount(1);
        if (method === "set_playback_speed_scale") requireNumber(0);
        else if (args[0]?.type !== "int" && args[0]?.type !== "enum") {
          throw new UnsupportedError(`${namespace}.${method} expects one int argument`, span);
        }
        return { type: "void", container: NO_CONTAINER };
      case "AudioServer.add_bus":
        if (args.length > 1 || (args[0] !== undefined && args[0].type !== "int" && args[0].type !== "enum")) {
          throw new UnsupportedError("AudioServer.add_bus expects an optional int position", span);
        }
        return { type: "void", container: NO_CONTAINER };
      case "AudioServer.move_bus":
        requireCount(2);
        if ((args[0]?.type !== "int" && args[0]?.type !== "enum") || (args[1]?.type !== "int" && args[1]?.type !== "enum")) {
          throw new UnsupportedError("AudioServer.move_bus expects two int arguments", span);
        }
        return { type: "void", container: NO_CONTAINER };
      case "AudioServer.set_bus_name":
      case "AudioServer.set_bus_send":
        requireCount(2);
        if ((args[0]?.type !== "int" && args[0]?.type !== "enum") || (args[1]?.type !== "string" && args[1]?.type !== "stringName")) {
          throw new UnsupportedError(`${namespace}.${method} expects an int bus index and a String`, span);
        }
        return { type: "void", container: NO_CONTAINER };
      case "AudioServer.get_bus_name":
      case "AudioServer.get_bus_send":
        requireCount(1);
        if (args[0]?.type !== "int" && args[0]?.type !== "enum") {
          throw new UnsupportedError(`${namespace}.${method} expects one int bus index`, span);
        }
        return { type: "string", container: NO_CONTAINER };
      case "AudioServer.get_bus_index":
        requireCount(1);
        if (args[0]?.type !== "string" && args[0]?.type !== "stringName") {
          throw new UnsupportedError("AudioServer.get_bus_index expects one String bus name", span);
        }
        return { type: "int", container: NO_CONTAINER };
      case "AudioServer.set_bus_volume_db":
      case "AudioServer.set_bus_volume_linear":
        requireCount(2);
        if (args[0]?.type !== "int" && args[0]?.type !== "enum") {
          throw new UnsupportedError(`${namespace}.${method} expects an int bus index`, span);
        }
        requireNumber(1);
        return { type: "void", container: NO_CONTAINER };
      case "AudioServer.get_bus_volume_db":
      case "AudioServer.get_bus_volume_linear":
      case "AudioServer.get_bus_peak_volume_left_db":
      case "AudioServer.get_bus_peak_volume_right_db":
        if (method === "get_bus_volume_db" || method === "get_bus_volume_linear") {
          requireCount(1);
          if (args[0]?.type !== "int" && args[0]?.type !== "enum") {
            throw new UnsupportedError(`${namespace}.${method} expects one int bus index`, span);
          }
        } else {
          requireCount(2);
          if ((args[0]?.type !== "int" && args[0]?.type !== "enum") || (args[1]?.type !== "int" && args[1]?.type !== "enum")) {
            throw new UnsupportedError(`${namespace}.${method} expects two int arguments`, span);
          }
        }
        return { type: "float", container: NO_CONTAINER };
      case "AudioServer.set_bus_solo":
      case "AudioServer.set_bus_mute":
      case "AudioServer.set_bus_bypass_effects":
        requireCount(2);
        if ((args[0]?.type !== "int" && args[0]?.type !== "enum") || args[1]?.type !== "bool") {
          throw new UnsupportedError(`${namespace}.${method} expects an int bus index and a bool`, span);
        }
        return { type: "void", container: NO_CONTAINER };
      case "AudioServer.is_bus_solo":
      case "AudioServer.is_bus_mute":
      case "AudioServer.is_bus_bypassing_effects":
        requireCount(1);
        if (args[0]?.type !== "int" && args[0]?.type !== "enum") {
          throw new UnsupportedError(`${namespace}.${method} expects one int bus index`, span);
        }
        return { type: "bool", container: NO_CONTAINER };
      case "AudioServer.add_bus_effect":
        if (
          args.length < 2 ||
          args.length > 3 ||
          (args[0]?.type !== "int" && args[0]?.type !== "enum") ||
          args[1] === undefined ||
          args[1].type === "void" ||
          (args[2] !== undefined && args[2].type !== "int" && args[2].type !== "enum")
        ) {
          throw new UnsupportedError("AudioServer.add_bus_effect expects a bus index an AudioEffect and an optional int position", span);
        }
        return { type: "void", container: NO_CONTAINER };
      case "AudioServer.remove_bus_effect":
      case "AudioServer.set_bus_effect_enabled":
        if (method === "remove_bus_effect") {
          requireCount(2);
          if ((args[0]?.type !== "int" && args[0]?.type !== "enum") || (args[1]?.type !== "int" && args[1]?.type !== "enum")) {
            throw new UnsupportedError("AudioServer.remove_bus_effect expects two int arguments", span);
          }
        } else {
          requireCount(3);
          if (
            (args[0]?.type !== "int" && args[0]?.type !== "enum") ||
            (args[1]?.type !== "int" && args[1]?.type !== "enum") ||
            args[2]?.type !== "bool"
          ) {
            throw new UnsupportedError("AudioServer.set_bus_effect_enabled expects two ints and a bool", span);
          }
        }
        return { type: "void", container: NO_CONTAINER };
      case "AudioServer.is_bus_effect_enabled":
        requireCount(2);
        if ((args[0]?.type !== "int" && args[0]?.type !== "enum") || (args[1]?.type !== "int" && args[1]?.type !== "enum")) {
          throw new UnsupportedError("AudioServer.is_bus_effect_enabled expects two int arguments", span);
        }
        return { type: "bool", container: NO_CONTAINER };
      case "AudioServer.get_bus_effect":
        requireCount(2);
        if ((args[0]?.type !== "int" && args[0]?.type !== "enum") || (args[1]?.type !== "int" && args[1]?.type !== "enum")) {
          throw new UnsupportedError("AudioServer.get_bus_effect expects two int arguments", span);
        }
        return { type: "variant", container: NO_CONTAINER };
      case "AudioServer.get_bus_effect_instance":
        if (
          args.length < 2 ||
          args.length > 3 ||
          (args[0]?.type !== "int" && args[0]?.type !== "enum") ||
          (args[1]?.type !== "int" && args[1]?.type !== "enum") ||
          (args[2] !== undefined && args[2].type !== "int" && args[2].type !== "enum")
        ) {
          throw new UnsupportedError("AudioServer.get_bus_effect_instance expects two ints and an optional int channel", span);
        }
        return { type: "variant", container: NO_CONTAINER };
      case "AudioServer.swap_bus_effects":
        requireCount(3);
        if (
          (args[0]?.type !== "int" && args[0]?.type !== "enum") ||
          (args[1]?.type !== "int" && args[1]?.type !== "enum") ||
          (args[2]?.type !== "int" && args[2]?.type !== "enum")
        ) {
          throw new UnsupportedError("AudioServer.swap_bus_effects expects three int arguments", span);
        }
        return { type: "void", container: NO_CONTAINER };
      case "AudioServer.get_playback_speed_scale":
      case "AudioServer.get_mix_rate":
      case "AudioServer.get_input_mix_rate":
      case "AudioServer.get_time_to_next_mix":
      case "AudioServer.get_time_since_last_mix":
      case "AudioServer.get_output_latency":
        requireCount(0);
        return { type: "float", container: NO_CONTAINER };
      case "AudioServer.lock":
      case "AudioServer.unlock":
        requireCount(0);
        return { type: "void", container: NO_CONTAINER };
      case "AudioServer.get_driver_name":
      case "AudioServer.get_output_device":
      case "AudioServer.get_input_device":
        requireCount(0);
        return { type: "string", container: NO_CONTAINER };
      case "AudioServer.get_output_device_list":
      case "AudioServer.get_input_device_list":
        requireCount(0);
        return { type: "packed", container: packedContainer("string") };
      case "AudioServer.set_output_device":
      case "AudioServer.set_input_device":
        requireCount(1);
        if (args[0]?.type !== "string" && args[0]?.type !== "stringName") {
          throw new UnsupportedError(`${namespace}.${method} expects one String argument`, span);
        }
        return { type: "void", container: NO_CONTAINER };
      case "AudioServer.set_input_device_active":
        requireCount(1);
        if (args[0]?.type !== "bool") {
          throw new UnsupportedError("AudioServer.set_input_device_active expects one bool argument", span);
        }
        return { type: "int", container: NO_CONTAINER };
      case "AudioServer.get_input_frames":
        requireCount(1);
        if (args[0]?.type !== "int" && args[0]?.type !== "enum") {
          throw new UnsupportedError("AudioServer.get_input_frames expects one int argument", span);
        }
        return { type: "packed", container: packedContainer("vector2") };
      case "AudioServer.set_bus_layout":
        requireCount(1);
        if (args[0] === undefined || args[0].type === "void") {
          throw new UnsupportedError("AudioServer.set_bus_layout expects an AudioBusLayout", span);
        }
        return { type: "void", container: NO_CONTAINER };
      case "AudioServer.generate_bus_layout":
        requireCount(0);
        return { type: "variant", container: NO_CONTAINER };
      case "AudioServer.set_enable_tagging_used_audio_streams":
        requireCount(1);
        if (args[0]?.type !== "bool") {
          throw new UnsupportedError("AudioServer.set_enable_tagging_used_audio_streams expects one bool argument", span);
        }
        return { type: "void", container: NO_CONTAINER };
      case "AudioServer.is_stream_registered_as_sample":
        requireCount(1);
        if (args[0]?.type === "void") throw new UnsupportedError("AudioServer.is_stream_registered_as_sample expects a stream", span);
        return { type: "bool", container: NO_CONTAINER };
      case "AudioServer.register_stream_as_sample":
        requireCount(1);
        if (args[0]?.type === "void") throw new UnsupportedError("AudioServer.register_stream_as_sample expects a stream", span);
        return { type: "void", container: NO_CONTAINER };
      case "InputMap.add_action":
        if (
          args.length < 1 ||
          args.length > 2 ||
          (args[0]?.type !== "string" && args[0]?.type !== "stringName") ||
          (args[1] !== undefined && args[1].type !== "int" && args[1].type !== "float")
        ) {
          throw new UnsupportedError("InputMap.add_action expects a String action and an optional numeric deadzone", span);
        }
        return { type: "void", container: NO_CONTAINER };
      case "InputMap.erase_action":
      case "InputMap.has_action":
        requireCount(1);
        if (args[0]?.type !== "string" && args[0]?.type !== "stringName") {
          throw new UnsupportedError(`${namespace}.${method} expects a String action`, span);
        }
        return { type: method === "has_action" ? "bool" : "void", container: NO_CONTAINER };
      case "InputMap.get_actions":
      case "InputMap.load_from_project_settings":
        requireCount(0);
        return method === "get_actions"
          ? { type: "packed", container: packedContainer("string") }
          : { type: "void", container: NO_CONTAINER };
      case "InputMap.action_add_event":
      case "InputMap.action_erase_event":
      case "InputMap.action_has_event":
        requireCount(2);
        if (args[0]?.type !== "string" && args[0]?.type !== "stringName") {
          throw new UnsupportedError(`${namespace}.${method} expects a String action`, span);
        }
        if (args[1] === undefined || args[1].type === "void") {
          throw new UnsupportedError(`${namespace}.${method} expects an InputEvent`, span);
        }
        return { type: method === "action_has_event" ? "bool" : "void", container: NO_CONTAINER };
      case "InputMap.action_erase_events":
      case "InputMap.action_get_events":
      case "InputMap.action_get_deadzone":
        requireCount(1);
        if (args[0]?.type !== "string" && args[0]?.type !== "stringName") {
          throw new UnsupportedError(`${namespace}.${method} expects a String action`, span);
        }
        if (method === "action_get_events") return { type: "array", container: { elementType: "variant", keyType: undefined, valueType: undefined } };
        if (method === "action_get_deadzone") return { type: "float", container: NO_CONTAINER };
        return { type: "void", container: NO_CONTAINER };
      case "InputMap.action_set_deadzone":
        requireCount(2);
        if ((args[0]?.type !== "string" && args[0]?.type !== "stringName") || (args[1]?.type !== "int" && args[1]?.type !== "float")) {
          throw new UnsupportedError("InputMap.action_set_deadzone expects a String action and a numeric deadzone", span);
        }
        return { type: "void", container: NO_CONTAINER };
      case "InputMap.event_is_action":
        if (
          args.length < 2 ||
          args.length > 3 ||
          args[0] === undefined ||
          args[0].type === "void" ||
          (args[1]?.type !== "string" && args[1]?.type !== "stringName") ||
          (args[2] !== undefined && args[2].type !== "bool")
        ) {
          throw new UnsupportedError("InputMap.event_is_action expects an InputEvent String action and optional bool exact_match", span);
        }
        return { type: "bool", container: NO_CONTAINER };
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

}
