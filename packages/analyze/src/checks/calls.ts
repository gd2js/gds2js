import { UnsupportedError } from "@gd2js/common";
import { functionSignature, PACKED_TYPE_NAMES, type IrExpression, type IrProgram } from "@gd2js/ir";
import { packedSourceAllowed } from "./packed.ts";

export function checkCall(
  expression: Extract<IrExpression, { kind: "call" }>,
  program: IrProgram,
  checkExpr: (expression: IrExpression, program: IrProgram) => void,
): void {
      if (expression.builtin) {
        const classNew = /^([A-Za-z_][A-Za-z0-9_]*)\.(?:new|new_init)$/.exec(expression.callee);
        if (classNew !== null) {
          for (const argument of expression.args) checkExpr(argument, program);
          return;
        }
        if (
          expression.callee === "Callable.call" ||
          expression.callee === "Callable.bind" ||
          expression.callee === "Callable.bindv" ||
          expression.callee === "Callable.callv"
        ) {
          if (expression.args.length === 0) {
            throw new UnsupportedError(`${expression.callee} expects a target`, expression.span);
          }
          for (const argument of expression.args) checkExpr(argument, program);
          return;
        }
        if (expression.callee.startsWith("Variant.")) {
          for (const argument of expression.args) checkExpr(argument, program);
          return;
        }
        if (expression.callee.startsWith("Geometry2D.") || expression.callee.startsWith("Geometry3D.") || expression.callee.startsWith("Image.") || expression.callee.startsWith("AudioServer.")) {
          for (const argument of expression.args) checkExpr(argument, program);
          return;
        }
        switch (expression.callee) {
          case "assert": {
            const argument = expression.args[0];
            const message = expression.args[1];
            if (
              expression.args.length < 1 ||
              expression.args.length > 2 ||
              (argument?.type !== "bool" && argument?.type !== "variant") ||
              (message !== undefined && message.type !== "string")
            ) {
              throw new UnsupportedError("assert expects a bool or Variant condition and an optional String message", expression.span);
            }
            break;
          }
          case "print":
          case "printerr":
          case "printraw":
          case "prints":
          case "printt":
          case "print_rich":
          case "print_verbose":
          case "push_error":
          case "push_warning":
          case "str":
            if (expression.args.some((argument) => argument.type === "void")) {
              throw new UnsupportedError(`${expression.callee} cannot take a void value`, expression.span);
            }
            break;
          case "type_string":
            if (expression.args.length !== 1 || expression.args[0]?.type !== "int") {
              throw new UnsupportedError("type_string expects one int argument", expression.span);
            }
            checkExpr(expression.args[0], program);
            break;
          case "is_same":
            if (expression.args.length !== 2) {
              throw new UnsupportedError("is_same expects two arguments", expression.span);
            }
            for (const argument of expression.args) checkExpr(argument, program);
            break;
          case "Array":
            if (
              expression.args.length > 1 ||
              (expression.args[0] !== undefined && expression.args[0].type !== "array")
            ) {
              throw new UnsupportedError("Array expects zero or one Array argument", expression.span);
            }
            for (const argument of expression.args) checkExpr(argument, program);
            break;
          case "Dictionary":
            if (
              expression.args.length > 1 ||
              (expression.args[0] !== undefined && expression.args[0].type !== "dict")
            ) {
              throw new UnsupportedError("Dictionary expects zero or one Dictionary argument", expression.span);
            }
            for (const argument of expression.args) checkExpr(argument, program);
            break;
          case "StringName":
            if (
              expression.args.length > 1 ||
              (expression.args[0] !== undefined && expression.args[0].type !== "string" && expression.args[0].type !== "stringName")
            ) {
              throw new UnsupportedError("StringName expects zero or one String argument", expression.span);
            }
            break;
          case "NodePath":
            if (
              expression.args.length > 1 ||
              (expression.args[0] !== undefined &&
                expression.args[0].type !== "string" &&
                expression.args[0].type !== "stringName" &&
                expression.args[0].type !== "nodePath")
            ) {
              throw new UnsupportedError("NodePath expects zero or one String argument", expression.span);
            }
            break;
          case "range":
            if (expression.args.length < 1 || expression.args.length > 3 || expression.args.some((argument) => argument.type !== "int")) {
              throw new UnsupportedError("range expects one to three int arguments", expression.span);
            }
            break;
          case "int":
          case "float": {
            const argument = expression.args[0];
            const convertible = argument !== undefined && ["int", "float", "string", "bool"].includes(argument.type);
            if (expression.args.length !== 1 || !convertible) {
              throw new UnsupportedError(`${expression.callee} expects one int, float, String or bool argument`, expression.span);
            }
            break;
          }
          case "typeof": {
            const argument = expression.args[0];
            if (expression.args.length !== 1 || argument === undefined || argument.type === "void") {
              throw new UnsupportedError("typeof expects one value argument", expression.span);
            }
            break;
          }
          case "type_convert": {
            const value = expression.args[0];
            if (expression.args.length !== 2 || value === undefined || value.type === "void" || expression.args[1]?.type !== "int") {
              throw new UnsupportedError("type_convert expects a value and an int type argument", expression.span);
            }
            break;
          }
          case "weakref":
            if (expression.args.length !== 1 || expression.args[0]?.type === "void" || expression.args[0] === undefined) {
              throw new UnsupportedError("weakref expects one value argument", expression.span);
            }
            break;
          case "is_instance_valid":
            if (expression.args.length !== 1 || expression.args[0]?.type === "void" || expression.args[0] === undefined) {
              throw new UnsupportedError("is_instance_valid expects one value argument", expression.span);
            }
            break;
          case "instance_from_id":
            if (expression.args.length !== 1 || expression.args[0]?.type !== "int") {
              throw new UnsupportedError("instance_from_id expects one int argument", expression.span);
            }
            break;
          case "is_instance_id_valid":
            if (expression.args.length !== 1 || expression.args[0]?.type !== "int") {
              throw new UnsupportedError("is_instance_id_valid expects one int argument", expression.span);
            }
            break;
          case "rid_allocate_id":
            if (expression.args.length !== 0) {
              throw new UnsupportedError("rid_allocate_id takes no arguments", expression.span);
            }
            break;
          case "rid_from_int64":
            if (expression.args.length !== 1 || expression.args[0]?.type !== "int") {
              throw new UnsupportedError("rid_from_int64 expects one int argument", expression.span);
            }
            break;
          case "RID":
            if (expression.args.length !== 0) {
              throw new UnsupportedError("RID takes no arguments", expression.span);
            }
            break;
          case "var_to_str": {
            const argument = expression.args[0];
            const supported =
              argument !== undefined &&
              (argument.type === "int" ||
                argument.type === "float" ||
                argument.type === "string" ||
                argument.type === "bool" ||
                argument.type === "null" ||
                argument.type === "math" ||
                argument.type === "packed" ||
                argument.type === "array" ||
                argument.type === "dict" ||
                argument.type === "variant");
            if (expression.args.length !== 1 || !supported) {
              throw new UnsupportedError(
                "var_to_str supports one int, float, String, bool, null, math, Packed, Array, Dictionary or Variant argument",
                expression.span,
              );
            }
            break;
          }
          case "str_to_var": {
            if (expression.args.length !== 1 || expression.args[0]?.type !== "string") {
              throw new UnsupportedError("str_to_var expects one String argument", expression.span);
            }
            break;
          }
          case "var_to_bytes":
          case "var_to_bytes_with_objects": {
            const argument = expression.args[0];
            const supported =
              argument !== undefined &&
              (argument.type === "int" ||
                argument.type === "float" ||
                argument.type === "string" ||
                argument.type === "bool" ||
                argument.type === "null" ||
                argument.type === "math" ||
                argument.type === "packed" ||
                argument.type === "array" ||
                argument.type === "dict" ||
                argument.type === "variant");
            if (expression.args.length !== 1 || !supported) {
              throw new UnsupportedError(
                `${expression.callee} supports one int, float, String, bool, null, math, Packed, Array, Dictionary or Variant argument`,
                expression.span,
              );
            }
            break;
          }
          case "bytes_to_var":
          case "bytes_to_var_with_objects": {
            if (
              expression.args.length !== 1 ||
              expression.args[0]?.type !== "packed" ||
              expression.args[0]?.container.packedKind !== "byte"
            ) {
              throw new UnsupportedError(`${expression.callee} expects one PackedByteArray argument`, expression.span);
            }
            break;
          }
          case "hash": {
            const argument = expression.args[0];
            const supported =
              argument !== undefined &&
              (argument.type === "int" ||
                argument.type === "float" ||
                argument.type === "string" ||
                argument.type === "bool" ||
                argument.type === "null" ||
                argument.type === "math" ||
                argument.type === "array" ||
                argument.type === "dict" ||
                argument.type === "packed" ||
                argument.type === "variant");
            if (expression.args.length !== 1 || !supported) {
              throw new UnsupportedError(
                "hash supports one int, float, String, bool, null, math, Array, Dictionary, Packed or Variant argument",
                expression.span,
              );
            }
            break;
          }
          case "abs":
          case "sign": {
            const argument = expression.args[0];
            if (expression.args.length !== 1 || (argument?.type !== "int" && argument?.type !== "float")) {
              throw new UnsupportedError(`${expression.callee} expects one int or float argument`, expression.span);
            }
            break;
          }
          case "clamp": {
            const first = expression.args[0];
            if (
              expression.args.length !== 3 ||
              (first?.type !== "int" && first?.type !== "float") ||
              expression.args.some((argument) => argument.type !== first.type)
            ) {
              throw new UnsupportedError("clamp expects three numeric arguments of the same type", expression.span);
            }
            break;
          }
          case "min":
          case "max": {
            const first = expression.args[0];
            if (
              expression.args.length !== 2 ||
              (first?.type !== "int" && first?.type !== "float") ||
              expression.args.some((argument) => argument.type !== first.type)
            ) {
              throw new UnsupportedError(`${expression.callee} expects two numeric arguments of the same type`, expression.span);
            }
            break;
          }
          case "floor":
          case "ceil":
          case "round":
          case "sqrt":
          case "deg_to_rad":
          case "rad_to_deg":
          case "is_nan":
          case "is_inf": {
            if (expression.args.length !== 1 || expression.args[0]?.type !== "float") {
              throw new UnsupportedError(`${expression.callee} expects one float argument`, expression.span);
            }
            break;
          }
          case "pow":
          case "snapped": {
            if (expression.args.length !== 2 || expression.args.some((argument) => argument.type !== "float")) {
              throw new UnsupportedError(`${expression.callee} expects two float arguments`, expression.span);
            }
            break;
          }
          case "lerp": {
            if (expression.args.length !== 3 || expression.args.some((argument) => argument.type !== "float")) {
              throw new UnsupportedError("lerp expects three float arguments", expression.span);
            }
            break;
          }
          case "randomize":
          case "randi":
          case "randf":
            if (expression.args.length !== 0) {
              throw new UnsupportedError(`${expression.callee} takes no arguments`, expression.span);
            }
            break;
          case "seed":
            if (expression.args.length !== 1 || expression.args[0]?.type !== "int") {
              throw new UnsupportedError("seed expects one int argument", expression.span);
            }
            break;
          case "randi_range":
            if (expression.args.length !== 2 || expression.args.some((argument) => argument.type !== "int")) {
              throw new UnsupportedError("randi_range expects two int arguments", expression.span);
            }
            break;
          case "randf_range":
            if (expression.args.length !== 2 || expression.args.some((argument) => argument.type !== "float")) {
              throw new UnsupportedError("randf_range expects two float arguments", expression.span);
            }
            break;
          case "PI":
          case "TAU":
          case "INF":
          case "NAN":
            if (expression.args.length !== 0) {
              throw new UnsupportedError(`${expression.callee} takes no arguments`, expression.span);
            }
            break;
          case "absi":
          case "signi":
          case "clampi":
          case "mini":
          case "maxi":
          case "posmod":
          case "wrap":
          case "wrapi":
          case "nearest_po2":
            if (expression.args.some((argument) => argument.type !== "int")) {
              throw new UnsupportedError(`${expression.callee} expects int arguments`, expression.span);
            }
            break;
          case "snappedi":
            if (expression.args[0]?.type !== "float" || expression.args[1]?.type !== "int") {
              throw new UnsupportedError("snappedi expects a float value and an int step", expression.span);
            }
            break;
          case "ceili":
          case "floori":
          case "roundi":
          case "step_decimals":
          case "absf":
          case "ceilf":
          case "floorf":
          case "roundf":
          case "signf":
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
          case "log":
          case "is_finite":
          case "is_zero_approx":
            if (expression.args.length !== 1 || expression.args[0]?.type !== "float") {
              throw new UnsupportedError(`${expression.callee} expects one float argument`, expression.span);
            }
            break;
          case "fposmod":
          case "minf":
          case "maxf":
          case "atan2":
          case "snappedf":
          case "pingpong":
          case "ease":
          case "is_equal_approx":
            if (expression.args.length !== 2 || expression.args.some((argument) => argument.type !== "float")) {
              throw new UnsupportedError(`${expression.callee} expects two float arguments`, expression.span);
            }
            break;
          case "clampf":
          case "lerpf":
          case "inverse_lerp":
          case "smoothstep":
          case "move_toward":
          case "wrapf":
            if (expression.args.length !== 3 || expression.args.some((argument) => argument.type !== "float")) {
              throw new UnsupportedError(`${expression.callee} expects three float arguments`, expression.span);
            }
            break;
          case "remap":
          case "bezier_interpolate":
          case "bezier_derivative":
          case "cubic_interpolate":
          case "cubic_interpolate_angle":
            if (expression.args.length !== 5 || expression.args.some((argument) => argument.type !== "float")) {
              throw new UnsupportedError(`${expression.callee} expects five float arguments`, expression.span);
            }
            break;
          case "cubic_interpolate_in_time":
          case "cubic_interpolate_angle_in_time":
            if (expression.args.length !== 8 || expression.args.some((argument) => argument.type !== "float")) {
              throw new UnsupportedError(`${expression.callee} expects eight float arguments`, expression.span);
            }
            break;
          case "randfn":
          case "angle_difference":
          case "fmod":
            if (expression.args.length !== 2 || expression.args.some((argument) => argument.type !== "float")) {
              throw new UnsupportedError(`${expression.callee} expects two float arguments`, expression.span);
            }
            break;
          case "lerp_angle":
          case "rotate_toward":
            if (expression.args.length !== 3 || expression.args.some((argument) => argument.type !== "float")) {
              throw new UnsupportedError(`${expression.callee} expects three float arguments`, expression.span);
            }
            break;
          case "linear_to_db":
          case "db_to_linear":
            if (expression.args.length !== 1 || expression.args[0]?.type !== "float") {
              throw new UnsupportedError(`${expression.callee} expects one float argument`, expression.span);
            }
            break;
          case "len": {
            const argument = expression.args[0];
            if (
              expression.args.length !== 1 ||
              argument === undefined ||
              !["string", "stringName", "nodePath", "array", "dict", "packed", "variant"].includes(argument.type)
            ) {
              throw new UnsupportedError("len expects a String, Array, Dictionary, packed array or Variant", expression.span);
            }
            break;
          }
          case "Color": {
            const isColor = (argument: { readonly type: string; readonly container: { readonly mathKind?: string } } | undefined): boolean =>
              argument !== undefined && argument.type === "math" && argument.container.mathKind === "color";
            const count = expression.args.length;
            if (count === 0) {
              break;
            }
            if (count === 1) {
              const first = expression.args[0];
              if (isColor(first) || first?.type === "string") {
                break;
              }
              throw new UnsupportedError("Color expects a Color or String argument", expression.span);
            }
            if (count === 2) {
              const first = expression.args[0];
              const second = expression.args[1];
              if ((isColor(first) || first?.type === "string") && (second?.type === "int" || second?.type === "float")) {
                break;
              }
              throw new UnsupportedError("Color with two arguments expects a Color/String and a numeric alpha", expression.span);
            }
            if (count === 3 || count === 4) {
              if (!expression.args.every((argument) => argument.type === "int" || argument.type === "float")) {
                throw new UnsupportedError("Color expects numeric channels", expression.span);
              }
              break;
            }
            throw new UnsupportedError("Color takes zero to four arguments", expression.span);
          }
          case "Color8":
            if (
              (expression.args.length !== 3 && expression.args.length !== 4) ||
              expression.args.some((argument) => argument.type !== "int" && argument.type !== "float")
            ) {
              throw new UnsupportedError("Color8 expects three or four numeric arguments", expression.span);
            }
            break;
          case "error_string":
            if (expression.args.length !== 1 || expression.args[0]?.type !== "int") {
              throw new UnsupportedError("error_string expects one int argument", expression.span);
            }
            break;
          case "rand_from_seed":
            if (expression.args.length !== 1 || expression.args[0]?.type !== "int") {
              throw new UnsupportedError("rand_from_seed expects one int argument", expression.span);
            }
            break;
          case "Color.hex":
          case "Color.hex64":
            if (expression.args.length !== 1 || expression.args[0]?.type !== "int") {
              throw new UnsupportedError(`${expression.callee} expects one int argument`, expression.span);
            }
            break;
          case "Color.html":
            if (expression.args.length !== 1 || expression.args[0]?.type !== "string") {
              throw new UnsupportedError("Color.html expects one String argument", expression.span);
            }
            break;
          case "Color.from_string":
            if (
              expression.args.length !== 2 ||
              expression.args[0]?.type !== "string" ||
              expression.args[1]?.type !== "math" ||
              expression.args[1]?.container.mathKind !== "color"
            ) {
              throw new UnsupportedError("Color.from_string expects a String and a Color", expression.span);
            }
            break;
          case "Color.from_rgba8":
            if (
              (expression.args.length !== 3 && expression.args.length !== 4) ||
              expression.args.some((argument) => argument.type !== "int")
            ) {
              throw new UnsupportedError("Color.from_rgba8 expects three or four int arguments", expression.span);
            }
            break;
          case "Color.html_is_valid":
            if (expression.args.length !== 1 || expression.args[0]?.type !== "string") {
              throw new UnsupportedError("Color.html_is_valid expects one String argument", expression.span);
            }
            break;
          case "Color.from_hsv":
            if (
              expression.args.length < 3 ||
              expression.args.length > 4 ||
              expression.args.some((argument) => argument.type !== "int" && argument.type !== "float")
            ) {
              throw new UnsupportedError("Color.from_hsv expects three or four numeric arguments", expression.span);
            }
            break;
          case "Color.from_rgbe9995":
            if (expression.args.length !== 1 || expression.args[0]?.type !== "int") {
              throw new UnsupportedError("Color.from_rgbe9995 expects one int argument", expression.span);
            }
            break;
          case "Color.from_ok_hsl":
            if (
              expression.args.length < 3 ||
              expression.args.length > 4 ||
              expression.args.some((argument) => argument.type !== "int" && argument.type !== "float")
            ) {
              throw new UnsupportedError("Color.from_ok_hsl expects three or four numeric arguments", expression.span);
            }
            break;
          case "String.chr":
            if (expression.args.length !== 1 || expression.args[0]?.type !== "int") {
              throw new UnsupportedError("String.chr expects one int argument", expression.span);
            }
            break;
          case "String.num": {
            const first = expression.args[0];
            if (
              expression.args.length < 1 ||
              expression.args.length > 2 ||
              first === undefined ||
              (first.type !== "int" && first.type !== "float") ||
              (expression.args[1] !== undefined && expression.args[1].type !== "int")
            ) {
              throw new UnsupportedError("String.num expects a number and an optional int decimals", expression.span);
            }
            break;
          }
          case "String.num_int64":
          case "String.num_uint64": {
            const first = expression.args[0];
            if (
              expression.args.length < 1 ||
              expression.args.length > 3 ||
              first?.type !== "int" ||
              (expression.args[1] !== undefined && expression.args[1].type !== "int") ||
              (expression.args[2] !== undefined && expression.args[2].type !== "bool")
            ) {
              throw new UnsupportedError(
                `${expression.callee} expects an int, an optional int base and an optional bool`,
                expression.span,
              );
            }
            break;
          }
          case "String.num_scientific": {
            const first = expression.args[0];
            if (expression.args.length !== 1 || first === undefined || (first.type !== "int" && first.type !== "float")) {
              throw new UnsupportedError("String.num_scientific expects one number", expression.span);
            }
            break;
          }
          case "String.humanize_size": {
            if (expression.args.length !== 1 || expression.args[0]?.type !== "int") {
              throw new UnsupportedError("String.humanize_size expects one int argument", expression.span);
            }
            break;
          }
          case "Vector3.octahedron_decode":
            if (
              expression.args.length !== 1 ||
              expression.args[0] === undefined ||
              expression.args[0].type !== "math" ||
              expression.args[0].container.mathKind !== "vector2"
            ) {
              throw new UnsupportedError("Vector3.octahedron_decode expects one Vector2 argument", expression.span);
            }
            break;
          case "Vector2.from_angle":
            if (
              expression.args.length !== 1 ||
              expression.args[0] === undefined ||
              (expression.args[0].type !== "int" && expression.args[0].type !== "float")
            ) {
              throw new UnsupportedError("Vector2.from_angle expects one numeric argument", expression.span);
            }
            break;
          case "Quaternion.from_euler":
            if (
              expression.args.length !== 1 ||
              expression.args[0]?.type !== "math" ||
              expression.args[0]?.container.mathKind !== "vector3"
            ) {
              throw new UnsupportedError("Quaternion.from_euler expects one Vector3 argument", expression.span);
            }
            break;
          case "Projection.get_fovy":
            if (
              expression.args.length !== 2 ||
              expression.args.some((argument) => argument.type !== "int" && argument.type !== "float")
            ) {
              throw new UnsupportedError("Projection.get_fovy expects two numeric arguments", expression.span);
            }
            break;
          case "Projection.create_orthogonal_aspect":
            if (
              expression.args.length !== 4 ||
              expression.args.some((argument) => argument.type !== "int" && argument.type !== "float")
            ) {
              throw new UnsupportedError("Projection.create_orthogonal_aspect expects four numeric arguments", expression.span);
            }
            break;
          case "Projection.create_light_atlas_rect":
            if (
              expression.args.length !== 1 ||
              expression.args[0]?.type !== "math" ||
              expression.args[0]?.container.mathKind !== "rect2"
            ) {
              throw new UnsupportedError("Projection.create_light_atlas_rect expects one Rect2 argument", expression.span);
            }
            break;
          case "Projection.create_frustum_aspect":
            if (
              expression.args.length < 5 ||
              expression.args.length > 6 ||
              expression.args[2]?.type !== "math" ||
              expression.args[2]?.container.mathKind !== "vector2" ||
              (expression.args[5] !== undefined && expression.args[5].type !== "bool")
            ) {
              throw new UnsupportedError("Projection.create_frustum_aspect expects a size, aspect, Vector2 offset, near, far and optional bool", expression.span);
            }
            for (const index of [0, 1, 3, 4]) {
              const argument = expression.args[index];
              if (argument === undefined || (argument.type !== "int" && argument.type !== "float")) {
                throw new UnsupportedError("Projection.create_frustum_aspect expects numeric arguments", expression.span);
              }
            }
            break;
          case "Projection.create_fit_aabb":
            if (
              expression.args.length !== 1 ||
              expression.args[0]?.type !== "math" ||
              expression.args[0]?.container.mathKind !== "aabb"
            ) {
              throw new UnsupportedError("Projection.create_fit_aabb expects one AABB argument", expression.span);
            }
            break;
          case "Projection.create_perspective_hmd":
            if (
              expression.args.length !== 8 ||
              expression.args[4]?.type !== "bool" ||
              expression.args[5]?.type !== "int" ||
              expression.args.some((argument, index) => index !== 4 && index !== 5 && argument.type !== "int" && argument.type !== "float")
            ) {
              throw new UnsupportedError("Projection.create_perspective_hmd expects eight typed arguments", expression.span);
            }
            break;
          case "Projection.create_for_hmd":
            if (
              expression.args.length !== 8 ||
              expression.args[0]?.type !== "int" ||
              expression.args.slice(1).some((argument) => argument.type !== "int" && argument.type !== "float")
            ) {
              throw new UnsupportedError("Projection.create_for_hmd expects an int eye and seven numeric arguments", expression.span);
            }
            break;
          case "Projection.create_depth_correction":
            if (
              expression.args.length > 1 ||
              (expression.args[0] !== undefined && expression.args[0].type !== "bool")
            ) {
              throw new UnsupportedError("Projection.create_depth_correction expects an optional bool", expression.span);
            }
            break;
          case "Projection.create_orthogonal":
          case "Projection.create_frustum":
            if (expression.args.length !== 6 || expression.args.some((argument) => argument.type !== "float")) {
              throw new UnsupportedError(`${expression.callee} expects six float arguments`, expression.span);
            }
            break;
          case "Projection.create_perspective":
            if (
              expression.args.length < 4 ||
              expression.args.length > 5 ||
              expression.args.slice(0, 4).some((argument) => argument.type !== "float") ||
              (expression.args[4] !== undefined && expression.args[4].type !== "bool")
            ) {
              throw new UnsupportedError("Projection.create_perspective expects four float arguments and an optional bool", expression.span);
            }
            break;
          case "Basis.from_scale":
            if (
              expression.args.length !== 1 ||
              expression.args[0]?.type !== "math" ||
              expression.args[0]?.container.mathKind !== "vector3"
            ) {
              throw new UnsupportedError("Basis.from_scale expects one Vector3 argument", expression.span);
            }
            break;
          case "Basis.from_euler":
            if (
              expression.args.length < 1 ||
              expression.args.length > 2 ||
              expression.args[0]?.type !== "math" ||
              expression.args[0]?.container.mathKind !== "vector3" ||
              (expression.args[1] !== undefined && expression.args[1].type !== "int")
            ) {
              throw new UnsupportedError("Basis.from_euler expects a Vector3 and an optional int order", expression.span);
            }
            break;
          case "Basis.looking_at":
            if (
              expression.args.length < 1 ||
              expression.args.length > 3 ||
              expression.args[0]?.type !== "math" ||
              expression.args[0]?.container.mathKind !== "vector3" ||
              (expression.args[1] !== undefined &&
                (expression.args[1].type !== "math" ||
                  expression.args[1].container.mathKind !== "vector3")) ||
              (expression.args[2] !== undefined && expression.args[2].type !== "bool")
            ) {
              throw new UnsupportedError(
                "Basis.looking_at expects a Vector3 target, optional Vector3 up and optional bool",
                expression.span,
              );
            }
            break;
          case "Plane": {
            const mathKindAt = (index: number): string | undefined => {
              const argument = expression.args[index];
              return argument?.type === "math" ? argument.container.mathKind : undefined;
            };
            const count = expression.args.length;
            if (count === 0) break;
            if (count === 1) {
              if (mathKindAt(0) === "plane") break;
              throw new UnsupportedError("Plane expects a Plane argument", expression.span);
            }
            if (count === 2) {
              const second = expression.args[1];
              const secondOk = mathKindAt(1) === "vector3" || second?.type === "int" || second?.type === "float";
              if (mathKindAt(0) === "vector3" && secondOk) break;
              throw new UnsupportedError("Plane expects a Vector3 normal and a float or Vector3", expression.span);
            }
            if (count === 3) {
              if (expression.args.every((argument) => argument.type === "math" && argument.container.mathKind === "vector3")) break;
              throw new UnsupportedError("Plane with three arguments expects three Vector3 points", expression.span);
            }
            if (count === 4) {
              if (expression.args.every((argument) => argument.type === "int" || argument.type === "float")) break;
              throw new UnsupportedError("Plane expects four numeric arguments", expression.span);
            }
            throw new UnsupportedError("Plane takes zero to four arguments", expression.span);
          }
          case "Quaternion": {
            const mathKindAt = (index: number): string | undefined => {
              const argument = expression.args[index];
              return argument?.type === "math" ? argument.container.mathKind : undefined;
            };
            const count = expression.args.length;
            if (count === 0) break;
            if (count === 1) {
              if (mathKindAt(0) === "quaternion") break;
              throw new UnsupportedError("Quaternion expects a Quaternion argument", expression.span);
            }
            if (count === 2) {
              const second = expression.args[1];
              const secondOk = mathKindAt(1) === "vector3" || second?.type === "int" || second?.type === "float";
              if (mathKindAt(0) === "vector3" && secondOk) break;
              throw new UnsupportedError("Quaternion expects a Vector3 and a float or Vector3", expression.span);
            }
            if (count === 4) {
              if (expression.args.every((argument) => argument.type === "int" || argument.type === "float")) break;
              throw new UnsupportedError("Quaternion expects four numeric arguments", expression.span);
            }
            throw new UnsupportedError("Quaternion takes zero, one, two or four arguments", expression.span);
          }
          case "Transform2D": {
            const mathKindAt = (index: number): string | undefined => {
              const argument = expression.args[index];
              return argument?.type === "math" ? argument.container.mathKind : undefined;
            };
            const count = expression.args.length;
            if (count === 0) break;
            if (count === 1) {
              if (mathKindAt(0) === "transform2d") break;
              throw new UnsupportedError("Transform2D expects a Transform2D argument", expression.span);
            }
            if (count === 2) {
              if (
                (expression.args[0]?.type === "int" || expression.args[0]?.type === "float") &&
                mathKindAt(1) === "vector2"
              ) {
                break;
              }
              throw new UnsupportedError("Transform2D expects a rotation and a Vector2 position", expression.span);
            }
            if (count === 3) {
              if (expression.args.every((argument) => argument.type === "math" && argument.container.mathKind === "vector2")) break;
              throw new UnsupportedError("Transform2D expects three Vector2 arguments", expression.span);
            }
            if (count === 4) {
              if (
                (expression.args[0]?.type === "int" || expression.args[0]?.type === "float") &&
                mathKindAt(1) === "vector2" &&
                (expression.args[2]?.type === "int" || expression.args[2]?.type === "float") &&
                mathKindAt(3) === "vector2"
              ) {
                break;
              }
              throw new UnsupportedError("Transform2D expects a rotation, scale, skew and Vector2 position", expression.span);
            }
            throw new UnsupportedError("Transform2D takes zero to four arguments", expression.span);
          }
          case "Basis": {
            const kindAt = (index: number): string | undefined => {
              const argument = expression.args[index];
              return argument?.type === "math" ? argument.container.mathKind : undefined;
            };
            const count = expression.args.length;
            if (count === 0) break;
            if (count === 1 && kindAt(0) === "basis") break;
            if (
              count === 2 &&
              kindAt(0) === "vector3" &&
              (expression.args[1]?.type === "int" || expression.args[1]?.type === "float")
            ) {
              break;
            }
            if (count === 3 && expression.args.every((argument) => argument.type === "math" && argument.container.mathKind === "vector3")) break;
            throw new UnsupportedError("Basis expects a Basis, a Vector3 axis and angle, or three Vector3 axes", expression.span);
          }
          case "Transform3D": {
            const kindAt = (index: number): string | undefined => {
              const argument = expression.args[index];
              return argument?.type === "math" ? argument.container.mathKind : undefined;
            };
            const count = expression.args.length;
            if (count === 0) break;
            if (count === 1 && kindAt(0) === "transform3d") break;
            if (count === 2 && kindAt(0) === "basis" && kindAt(1) === "vector3") break;
            if (
              count === 4 &&
              kindAt(0) === "vector3" &&
              kindAt(1) === "vector3" &&
              kindAt(2) === "vector3" &&
              kindAt(3) === "vector3"
            ) {
              break;
            }
            throw new UnsupportedError("Transform3D expects a Transform3D, Basis and Vector3, or four Vector3 arguments", expression.span);
          }
          case "AABB": {
            const kindAt = (index: number): string | undefined => {
              const argument = expression.args[index];
              return argument?.type === "math" ? argument.container.mathKind : undefined;
            };
            const count = expression.args.length;
            if (count === 0) break;
            if (count === 1 && kindAt(0) === "aabb") break;
            if (count === 2 && kindAt(0) === "vector3" && kindAt(1) === "vector3") break;
            throw new UnsupportedError("AABB expects an AABB or two Vector3 arguments", expression.span);
          }
          case "Projection": {
            const kindAt = (index: number): string | undefined => {
              const argument = expression.args[index];
              return argument?.type === "math" ? argument.container.mathKind : undefined;
            };
            const count = expression.args.length;
            if (count === 0) break;
            if (count === 1 && kindAt(0) === "projection") break;
            if (count === 4 && expression.args.every((argument) => argument.type === "math" && argument.container.mathKind === "vector4")) break;
            throw new UnsupportedError("Projection expects a Projection or four Vector4 columns", expression.span);
          }
          case "Rect2":
          case "Rect2i": {
            const vectorKind = expression.callee === "Rect2" ? "vector2" : "vector2i";
            const count = expression.args.length;
            if (count === 0) {
              break;
            }
            if (count === 1) {
              const source = expression.args[0];
              const sourceKind = source?.type === "math" ? source.container.mathKind : undefined;
              if (sourceKind !== "rect2" && sourceKind !== "rect2i") {
                throw new UnsupportedError(`${expression.callee} expects a Rect2 or Rect2i argument`, expression.span);
              }
              break;
            }
            if (count === 2) {
              if (expression.args.some((argument) => argument.type !== "math" || argument.container.mathKind !== vectorKind)) {
                throw new UnsupportedError(`${expression.callee} expects a position and size vector`, expression.span);
              }
              break;
            }
            if (count === 4) {
              if (expression.args.some((argument) => argument.type !== "int" && argument.type !== "float")) {
                throw new UnsupportedError(`${expression.callee} expects four numeric arguments`, expression.span);
              }
              break;
            }
            throw new UnsupportedError(`${expression.callee} takes zero, one, two or four arguments`, expression.span);
          }
          case "Vector2":
          case "Vector2i":
          case "Vector3":
          case "Vector3i":
          case "Vector4":
          case "Vector4i": {
            const arity =
              expression.callee === "Vector4" || expression.callee === "Vector4i"
                ? 4
                : expression.callee === "Vector3" || expression.callee === "Vector3i"
                  ? 3
                  : 2;
            if (expression.args.length !== 0 && expression.args.length !== 1 && expression.args.length !== arity) {
              throw new UnsupportedError(
                `${expression.callee} takes zero, one or ${String(arity)} arguments`,
                expression.span,
              );
            }
            if (expression.args.length === 1 && expression.args[0]?.type !== "math") {
              throw new UnsupportedError(`${expression.callee} expects a vector argument`, expression.span);
            }
            if (
              expression.args.length === arity &&
              expression.args.some((argument) => argument.type !== "int" && argument.type !== "float")
            ) {
              throw new UnsupportedError(`${expression.callee} expects numeric arguments`, expression.span);
            }
            break;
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
            const kind = PACKED_TYPE_NAMES[expression.callee];
            if (kind === undefined) {
              throw new UnsupportedError(`unknown packed array type '${expression.callee}'`, expression.span);
            }
            const source = expression.args[0];
            if (expression.args.length > 1 || (source !== undefined && !packedSourceAllowed(kind, source))) {
              throw new UnsupportedError(`${expression.callee} expects at most one compatible array argument`, expression.span);
            }
            break;
          }
          case "FileAccess.open":
            if (expression.args.length !== 2 || expression.args[0]?.type !== "string" || expression.args[1]?.type !== "int") {
              throw new UnsupportedError("FileAccess.open expects a String path and an int mode", expression.span);
            }
            break;
          case "FileAccess.get_size":
          case "FileAccess.get_modified_time":
          case "FileAccess.get_access_time":
          case "FileAccess.get_unix_permissions":
          case "FileAccess.get_extended_attributes_list":
          case "FileAccess.get_md5":
          case "FileAccess.get_sha256":
          case "FileAccess.get_file_as_string":
          case "FileAccess.get_file_as_bytes":
            if (expression.args.length !== 1 || expression.args[0]?.type !== "string") {
              throw new UnsupportedError(`${expression.callee} expects one String argument`, expression.span);
            }
            break;
          case "FileAccess.get_open_error":
            if (expression.args.length !== 0) {
              throw new UnsupportedError("FileAccess.get_open_error takes no arguments", expression.span);
            }
            break;
          case "FileAccess.set_unix_permissions":
            if (
              expression.args.length !== 2 ||
              expression.args[0]?.type !== "string" ||
              expression.args[1]?.type !== "int"
            ) {
              throw new UnsupportedError("FileAccess.set_unix_permissions expects a String path and an int mode", expression.span);
            }
            break;
          case "FileAccess.get_extended_attribute":
            if (
              expression.args.length !== 2 ||
              expression.args[0]?.type !== "string" ||
              expression.args[1]?.type !== "string"
            ) {
              throw new UnsupportedError("FileAccess.get_extended_attribute expects two String arguments", expression.span);
            }
            break;
          case "FileAccess.set_extended_attribute":
            if (
              expression.args.length !== 3 ||
              expression.args[0]?.type !== "string" ||
              expression.args[1]?.type !== "string" ||
              expression.args[2]?.type !== "packed" ||
              expression.args[2].container.packedKind !== "byte"
            ) {
              throw new UnsupportedError(
                "FileAccess.set_extended_attribute expects two String arguments and a PackedByteArray",
                expression.span,
              );
            }
            break;
          case "FileAccess.get_extended_attribute_string":
            if (
              expression.args.length !== 2 ||
              expression.args[0]?.type !== "string" ||
              expression.args[1]?.type !== "string"
            ) {
              throw new UnsupportedError("FileAccess.get_extended_attribute_string expects two String arguments", expression.span);
            }
            break;
          case "FileAccess.set_extended_attribute_string":
            if (
              expression.args.length !== 3 ||
              expression.args[0]?.type !== "string" ||
              expression.args[1]?.type !== "string" ||
              expression.args[2]?.type !== "string"
            ) {
              throw new UnsupportedError("FileAccess.set_extended_attribute_string expects three String arguments", expression.span);
            }
            break;
          case "FileAccess.remove_extended_attribute":
            if (
              expression.args.length !== 2 ||
              expression.args[0]?.type !== "string" ||
              expression.args[1]?.type !== "string"
            ) {
              throw new UnsupportedError("FileAccess.remove_extended_attribute expects two String arguments", expression.span);
            }
            break;
          case "FileAccess.create_temp":
            if (
              expression.args.length > 4 ||
              (expression.args[0] !== undefined && expression.args[0].type !== "int") ||
              (expression.args[1] !== undefined && expression.args[1].type !== "string") ||
              (expression.args[2] !== undefined && expression.args[2].type !== "string") ||
              (expression.args[3] !== undefined && expression.args[3].type !== "bool")
            ) {
              throw new UnsupportedError("FileAccess.create_temp expects an optional int mode, String prefix, String extension and bool keep", expression.span);
            }
            break;
          case "OS.set_environment":
            if (
              expression.args.length !== 2 ||
              expression.args[0]?.type !== "string" ||
              expression.args[1]?.type !== "string"
            ) {
              throw new UnsupportedError("OS.set_environment expects two String arguments", expression.span);
            }
            break;
          case "OS.unset_environment":
            if (expression.args.length !== 1 || expression.args[0]?.type !== "string") {
              throw new UnsupportedError("OS.unset_environment expects one String argument", expression.span);
            }
            break;
          case "FileAccess.get_hidden_attribute":
          case "FileAccess.get_read_only_attribute":
            if (expression.args.length !== 1 || expression.args[0]?.type !== "string") {
              throw new UnsupportedError(`${expression.callee} expects one String argument`, expression.span);
            }
            break;
          case "FileAccess.set_hidden_attribute":
          case "FileAccess.set_read_only_attribute":
            if (
              expression.args.length !== 2 ||
              expression.args[0]?.type !== "string" ||
              expression.args[1]?.type !== "bool"
            ) {
              throw new UnsupportedError(`${expression.callee} expects a String path and a bool argument`, expression.span);
            }
            break;
          case "FileAccess.file_exists":
          case "DirAccess.get_files_at":
          case "DirAccess.get_directories_at":
          case "DirAccess.dir_exists_absolute":
          case "DirAccess.make_dir_absolute":
          case "DirAccess.make_dir_recursive_absolute":
          case "DirAccess.remove_absolute":
          case "DirAccess.open":
          case "OS.get_environment":
          case "OS.has_environment":
          case "OS.has_feature":
            if (expression.args.length !== 1 || expression.args[0]?.type !== "string") {
              throw new UnsupportedError(`${expression.callee} expects one String argument`, expression.span);
            }
            break;
          case "DirAccess.rename_absolute":
            if (
              expression.args.length !== 2 ||
              expression.args[0]?.type !== "string" ||
              expression.args[1]?.type !== "string"
            ) {
              throw new UnsupportedError("DirAccess.rename_absolute expects two String arguments", expression.span);
            }
            break;
          case "DirAccess.copy_absolute":
            if (
              expression.args.length < 2 ||
              expression.args.length > 3 ||
              expression.args[0]?.type !== "string" ||
              expression.args[1]?.type !== "string" ||
              (expression.args[2] !== undefined && expression.args[2].type !== "int")
            ) {
              throw new UnsupportedError("DirAccess.copy_absolute expects two String arguments and an optional int chmod_flags", expression.span);
            }
            break;
          case "DirAccess.create_temp":
            if (
              expression.args.length > 2 ||
              (expression.args[0] !== undefined && expression.args[0].type !== "string") ||
              (expression.args[1] !== undefined && expression.args[1].type !== "bool")
            ) {
              throw new UnsupportedError("DirAccess.create_temp expects an optional String prefix and bool keep", expression.span);
            }
            break;
          case "DirAccess.get_open_error":
          case "OS.get_version":
          case "OS.get_version_alias":
          case "OS.is_debug_build":
          case "OS.get_processor_count":
          case "OS.get_locale":
          case "OS.get_locale_language":
          case "OS.get_temp_dir":
          case "OS.get_user_data_dir":
          case "OS.get_cache_dir":
          case "OS.get_config_dir":
          case "OS.get_data_dir":
          case "OS.get_process_id":
          case "OS.get_main_thread_id":
          case "OS.get_thread_caller_id":
          case "OS.get_unique_id":
          case "OS.get_distribution_name":
          case "OS.get_processor_name":
          case "OS.get_model_name":
          case "OS.get_executable_path":
          case "OS.get_static_memory_usage":
          case "OS.get_static_memory_peak_usage":
          case "OS.get_system_ca_certificates":
          case "OS.get_video_adapter_driver_info":
          case "OS.get_memory_info":
          case "OS.get_system_fonts":
          case "OS.request_permissions":
          case "OS.revoke_granted_permissions":
          case "Time.get_ticks_usec":
          case "Time.get_time_zone_from_system":
            if (expression.args.length !== 0) {
              throw new UnsupportedError(`${expression.callee} takes no arguments`, expression.span);
            }
            break;
          case "OS.get_system_dir":
            if (
              expression.args.length < 1 ||
              expression.args.length > 2 ||
              expression.args[0]?.type !== "int" ||
              (expression.args[1] !== undefined && expression.args[1].type !== "bool")
            ) {
              throw new UnsupportedError("OS.get_system_dir expects an int dir and an optional bool", expression.span);
            }
            break;
          case "Time.get_unix_time_from_datetime_dict":
            if (
              expression.args.length !== 1 ||
              expression.args[0]?.type !== "dict" ||
              !(
                (expression.args[0].container.keyType === "string" && expression.args[0].container.valueType === "int") ||
                (expression.args[0].container.keyType === "variant" && expression.args[0].container.valueType === "variant")
              )
            ) {
              throw new UnsupportedError("Time.get_unix_time_from_datetime_dict expects a Dictionary[String, int]", expression.span);
            }
            break;
          case "Time.get_datetime_dict_from_unix_time":
          case "Time.get_date_dict_from_unix_time":
          case "Time.get_time_dict_from_unix_time":
          case "Time.get_date_string_from_unix_time":
          case "Time.get_time_string_from_unix_time":
            if (expression.args.length !== 1 || expression.args[0]?.type !== "int") {
              throw new UnsupportedError(`${expression.callee} expects one int argument`, expression.span);
            }
            break;
          case "Time.get_datetime_string_from_unix_time":
            if (
              expression.args.length < 1 ||
              expression.args.length > 2 ||
              expression.args[0]?.type !== "int" ||
              (expression.args[1] !== undefined && expression.args[1].type !== "bool")
            ) {
              throw new UnsupportedError(
                "Time.get_datetime_string_from_unix_time expects an int and an optional bool",
                expression.span,
              );
            }
            break;
          case "Time.get_datetime_dict_from_system":
          case "Time.get_date_dict_from_system":
          case "Time.get_time_dict_from_system":
          case "Time.get_date_string_from_system":
          case "Time.get_time_string_from_system":
            if (expression.args.length > 1 || (expression.args[0] !== undefined && expression.args[0].type !== "bool")) {
              throw new UnsupportedError(`${expression.callee} takes an optional bool`, expression.span);
            }
            break;
          case "Time.get_datetime_string_from_system":
            if (
              expression.args.length > 2 ||
              expression.args.some((argument) => argument.type !== "bool")
            ) {
              throw new UnsupportedError("Time.get_datetime_string_from_system takes up to two bool arguments", expression.span);
            }
            break;
          case "Time.get_datetime_dict_from_datetime_string":
            if (
              expression.args.length !== 2 ||
              expression.args[0]?.type !== "string" ||
              expression.args[1]?.type !== "bool"
            ) {
              throw new UnsupportedError("Time.get_datetime_dict_from_datetime_string expects a String and a bool", expression.span);
            }
            break;
          case "Time.get_datetime_string_from_datetime_dict":
            if (
              expression.args.length !== 2 ||
              expression.args[0]?.type !== "dict" ||
              !(
                (expression.args[0].container.keyType === "string" && expression.args[0].container.valueType === "int") ||
                (expression.args[0].container.keyType === "variant" && expression.args[0].container.valueType === "variant")
              ) ||
              expression.args[1]?.type !== "bool"
            ) {
              throw new UnsupportedError("Time.get_datetime_string_from_datetime_dict expects a Dictionary[String, int] and a bool", expression.span);
            }
            break;
          case "Time.get_unix_time_from_datetime_string":
            if (expression.args.length !== 1 || expression.args[0]?.type !== "string") {
              throw new UnsupportedError("Time.get_unix_time_from_datetime_string expects one String argument", expression.span);
            }
            break;
          case "Time.get_offset_string_from_offset_minutes":
            if (expression.args.length !== 1 || expression.args[0]?.type !== "int") {
              throw new UnsupportedError("Time.get_offset_string_from_offset_minutes expects one int argument", expression.span);
            }
            break;
          case "Marshalls.utf8_to_base64":
          case "Marshalls.base64_to_utf8":
          case "Marshalls.base64_to_raw":
            if (expression.args.length !== 1 || expression.args[0]?.type !== "string") {
              throw new UnsupportedError(`${expression.callee} expects one String argument`, expression.span);
            }
            break;
          case "Marshalls.raw_to_base64":
            if (
              expression.args.length !== 1 ||
              expression.args[0]?.type !== "packed" ||
              expression.args[0]?.container.packedKind !== "byte"
            ) {
              throw new UnsupportedError("Marshalls.raw_to_base64 expects one PackedByteArray argument", expression.span);
            }
            break;
          case "Marshalls.variant_to_base64": {
            const argument = expression.args[0];
            const supported =
              argument !== undefined &&
              argument.type !== "void" &&
              ["int", "float", "string", "bool", "null", "math", "packed", "array", "dict", "variant"].includes(argument.type);
            if (
              expression.args.length < 1 ||
              expression.args.length > 2 ||
              !supported ||
              (expression.args[1] !== undefined && expression.args[1].type !== "bool")
            ) {
              throw new UnsupportedError("Marshalls.variant_to_base64 expects a serializable value and an optional bool", expression.span);
            }
            break;
          }
          case "Marshalls.base64_to_variant":
            if (
              expression.args.length < 1 ||
              expression.args.length > 2 ||
              expression.args[0]?.type !== "string" ||
              (expression.args[1] !== undefined && expression.args[1].type !== "bool")
            ) {
              throw new UnsupportedError("Marshalls.base64_to_variant expects a String and an optional bool", expression.span);
            }
            break;
          case "JSON.new":
            if (expression.args.length !== 0) {
              throw new UnsupportedError("JSON.new takes no arguments", expression.span);
            }
            break;
          case "ConfigFile.new":
            if (expression.args.length !== 0) {
              throw new UnsupportedError("ConfigFile.new takes no arguments", expression.span);
            }
            break;
          case "RegEx.new":
            if (expression.args.length !== 0) {
              throw new UnsupportedError("RegEx.new takes no arguments", expression.span);
            }
            break;
          case "HashingContext.new":
          case "HMACContext.new":
          case "AESContext.new":
          case "Crypto.new":
            if (expression.args.length !== 0) {
              throw new UnsupportedError(`${expression.callee} takes no arguments`, expression.span);
            }
            break;
          case "PackedDataContainer.new":
            if (expression.args.length !== 0) {
              throw new UnsupportedError("PackedDataContainer.new takes no arguments", expression.span);
            }
            break;
          case "RandomNumberGenerator.new":
            if (expression.args.length !== 0) {
              throw new UnsupportedError("RandomNumberGenerator.new takes no arguments", expression.span);
            }
            break;
          case "RegEx.create_from_string":
            if (expression.args.length !== 1 || expression.args[0]?.type !== "string") {
              throw new UnsupportedError("RegEx.create_from_string expects one String argument", expression.span);
            }
            break;
          case "AudioStreamWAV.load_from_buffer":
          case "AudioStreamMP3.load_from_buffer":
          case "AudioStreamOggVorbis.load_from_buffer":
            if (
              expression.args.length !== 1 ||
              expression.args[0]?.type !== "packed" ||
              expression.args[0].container.packedKind !== "byte"
            ) {
              throw new UnsupportedError(`${expression.callee} expects one PackedByteArray argument`, expression.span);
            }
            break;
          case "AudioStreamWAV.load_from_file":
          case "AudioStreamMP3.load_from_file":
          case "AudioStreamOggVorbis.load_from_file":
            if (expression.args.length !== 1 || expression.args[0]?.type !== "string") {
              throw new UnsupportedError(`${expression.callee} expects one String argument`, expression.span);
            }
            break;
          case "ResourceSaver.save":
            if (
              expression.args.length < 1 ||
              expression.args.length > 3 ||
              expression.args[0] === undefined ||
              expression.args[0].type === "void" ||
              (expression.args[1] !== undefined && expression.args[1].type !== "string") ||
              (expression.args[2] !== undefined && expression.args[2].type !== "int" && expression.args[2].type !== "enum")
            ) {
              throw new UnsupportedError(
                "ResourceSaver.save expects a resource and optional String path and int flags",
                expression.span,
              );
            }
            break;
          case "ResourceSaver.get_recognized_extensions":
            if (expression.args.length !== 1 || expression.args[0]?.type === "void") {
              throw new UnsupportedError("ResourceSaver.get_recognized_extensions expects one resource argument", expression.span);
            }
            break;
          case "ResourceSaver.get_resource_id_for_path":
            if (
              expression.args.length < 1 ||
              expression.args.length > 2 ||
              expression.args[0]?.type !== "string" ||
              (expression.args[1] !== undefined && expression.args[1].type !== "bool")
            ) {
              throw new UnsupportedError(
                "ResourceSaver.get_resource_id_for_path expects a String path and optional bool",
                expression.span,
              );
            }
            break;
          case "StreamPeerBuffer.new":
            if (expression.args.length !== 0) {
              throw new UnsupportedError("StreamPeerBuffer.new takes no arguments", expression.span);
            }
            break;
          case "Translation.new":
          case "TranslationDomain.new":
            if (expression.args.length !== 0) {
              throw new UnsupportedError(`${expression.callee} takes no arguments`, expression.span);
            }
            break;
          case "TranslationServer.set_locale":
          case "TranslationServer.has_domain":
          case "TranslationServer.get_or_add_domain":
          case "TranslationServer.remove_domain":
          case "TranslationServer.get_translation_object":
            if (expression.args.length !== 1 || expression.args[0]?.type !== "string") {
              throw new UnsupportedError(`${expression.callee} expects one String argument`, expression.span);
            }
            break;
          case "TranslationServer.get_locale":
          case "TranslationServer.get_tool_locale":
          case "TranslationServer.get_translations":
          case "TranslationServer.get_loaded_locales":
          case "TranslationServer.clear":
            if (expression.args.length !== 0) {
              throw new UnsupportedError(`${expression.callee} takes no arguments`, expression.span);
            }
            break;
          case "TranslationServer.add_translation":
          case "TranslationServer.remove_translation":
          case "TranslationServer.has_translation":
            if (expression.args.length !== 1 || expression.args[0] === undefined || expression.args[0].type === "void") {
              throw new UnsupportedError(`${expression.callee} expects one translation argument`, expression.span);
            }
            break;
          case "TranslationServer.find_translations":
          case "TranslationServer.has_translation_for_locale":
            if (
              expression.args.length < 1 ||
              expression.args.length > 2 ||
              expression.args[0]?.type !== "string" ||
              (expression.args[1] !== undefined && expression.args[1].type !== "bool")
            ) {
              throw new UnsupportedError(`${expression.callee} expects a String locale and an optional bool`, expression.span);
            }
            break;
          case "TranslationServer.translate":
            if (
              expression.args.length < 1 ||
              expression.args.length > 2 ||
              expression.args[0]?.type !== "string" ||
              (expression.args[1] !== undefined && expression.args[1].type !== "string")
            ) {
              throw new UnsupportedError("TranslationServer.translate expects a String message and an optional String context", expression.span);
            }
            break;
          case "TranslationServer.translate_plural":
            if (
              expression.args.length < 3 ||
              expression.args.length > 4 ||
              expression.args[0]?.type !== "string" ||
              expression.args[1]?.type !== "string" ||
              expression.args[2]?.type !== "int" ||
              (expression.args[3] !== undefined && expression.args[3].type !== "string")
            ) {
              throw new UnsupportedError(
                "TranslationServer.translate_plural expects two Strings, an int and an optional String",
                expression.span,
              );
            }
            break;
          case "JSON.from_native":
          case "JSON.to_native":
            if (
              expression.args.length < 1 ||
              expression.args.length > 2 ||
              expression.args[0] === undefined ||
              expression.args[0].type === "void" ||
              (expression.args[1] !== undefined && expression.args[1].type !== "bool")
            ) {
              throw new UnsupportedError(`${expression.callee} expects a value and an optional bool`, expression.span);
            }
            break;
          case "JSON.stringify":
            if (
              expression.args.length < 1 ||
              expression.args.length > 4 ||
              expression.args[0]?.type === "void" ||
              (expression.args[1] !== undefined && expression.args[1].type !== "string") ||
              expression.args.slice(2).some((argument) => argument.type !== "bool")
            ) {
              throw new UnsupportedError("JSON.stringify expects a value and optional String/bool options", expression.span);
            }
            break;
          case "JSON.parse_string":
            if (expression.args.length !== 1 || expression.args[0]?.type !== "string") {
              throw new UnsupportedError("JSON.parse_string expects one String argument", expression.span);
            }
            break;
          case "OS.get_name":
          case "OS.is_userfs_persistent":
          case "OS.is_stdout_verbose":
          case "OS.is_sandboxed":
          case "OS.is_in_low_processor_usage_mode":
          case "OS.is_delta_smoothing_enabled":
          case "OS.is_restart_on_exit_set":
          case "OS.get_low_processor_usage_mode_sleep_usec":
          case "OS.get_connected_midi_inputs":
          case "OS.get_granted_permissions":
          case "OS.get_cmdline_args":
          case "OS.get_cmdline_user_args":
          case "OS.get_restart_on_exit_arguments":
          case "OS.open_midi_inputs":
          case "OS.close_midi_inputs":
          case "OS.get_stdin_type":
          case "OS.get_stdout_type":
          case "OS.get_stderr_type":
          case "Time.get_ticks_msec":
          case "Time.get_unix_time_from_system":
            if (expression.args.length !== 0) {
              throw new UnsupportedError(`${expression.callee} takes no arguments`, expression.span);
            }
            break;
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
            if (expression.args.length !== 0) {
              throw new UnsupportedError(`${expression.callee} takes no arguments`, expression.span);
            }
            break;
          case "Engine.get_version_info":
          case "Engine.get_author_info":
          case "Engine.get_copyright_info":
          case "Engine.get_donor_info":
          case "Engine.get_license_info":
          case "Engine.get_license_text":
          case "Engine.get_write_movie_path":
          case "Engine.get_main_loop":
          case "Engine.is_in_physics_frame":
          case "Engine.get_physics_ticks_per_second":
          case "Engine.get_max_physics_steps_per_frame":
          case "Engine.get_physics_jitter_fix":
          case "Engine.get_physics_interpolation_fraction":
          case "Engine.get_max_fps":
          case "Engine.get_time_scale":
          case "Engine.get_frames_drawn":
          case "Engine.get_physics_frames":
          case "Engine.get_process_frames":
          case "Engine.is_embedded_in_editor":
          case "Engine.is_printing_to_stdout":
          case "Engine.is_printing_error_messages":
          case "Engine.is_editor_hint":
          case "Engine.get_frames_per_second":
          case "Engine.get_architecture_name":
          case "Engine.get_singleton_list":
          case "Engine.get_script_language_count":
            if (expression.args.length !== 0) {
              throw new UnsupportedError(`${expression.callee} takes no arguments`, expression.span);
            }
            break;
          case "Engine.has_singleton":
          case "Engine.get_singleton":
          case "Engine.unregister_singleton":
            if (
              expression.args.length !== 1 ||
              (expression.args[0]?.type !== "string" && expression.args[0]?.type !== "stringName")
            ) {
              throw new UnsupportedError(`${expression.callee} expects one String argument`, expression.span);
            }
            break;
          case "Engine.register_singleton":
            if (
              expression.args.length !== 2 ||
              (expression.args[0]?.type !== "string" && expression.args[0]?.type !== "stringName") ||
              expression.args[1]?.type === "void"
            ) {
              throw new UnsupportedError("Engine.register_singleton expects a String name and an object argument", expression.span);
            }
            break;
          case "Engine.set_physics_ticks_per_second":
          case "Engine.set_max_physics_steps_per_frame":
          case "Engine.set_max_fps":
            if (expression.args.length !== 1 || expression.args[0]?.type !== "int") {
              throw new UnsupportedError(`${expression.callee} expects one int argument`, expression.span);
            }
            break;
          case "Engine.set_physics_jitter_fix":
          case "Engine.set_time_scale":
            if (
              expression.args.length !== 1 ||
              (expression.args[0]?.type !== "int" && expression.args[0]?.type !== "float")
            ) {
              throw new UnsupportedError(`${expression.callee} expects one numeric argument`, expression.span);
            }
            break;
          case "Engine.set_print_to_stdout":
          case "Engine.set_print_error_messages":
            if (expression.args.length !== 1 || expression.args[0]?.type !== "bool") {
              throw new UnsupportedError(`${expression.callee} expects one bool argument`, expression.span);
            }
            break;
          case "ProjectSettings.get_setting":
            if (
              expression.args.length < 1 ||
              expression.args.length > 2 ||
              expression.args[0]?.type !== "string" ||
              (expression.args[1] !== undefined && expression.args[1].type === "void")
            ) {
              throw new UnsupportedError(
                "ProjectSettings.get_setting expects a String and an optional default value",
                expression.span,
              );
            }
            break;
          case "ProjectSettings.set_setting":
            if (
              expression.args.length !== 2 ||
              expression.args[0]?.type !== "string" ||
              expression.args[1] === undefined ||
              expression.args[1].type === "void"
            ) {
              throw new UnsupportedError("ProjectSettings.set_setting expects a String and a value", expression.span);
            }
            break;
          case "ProjectSettings.has_setting":
          case "ProjectSettings.clear":
          case "ProjectSettings.get_order":
          case "ProjectSettings.localize_path":
          case "ProjectSettings.globalize_path":
          case "ProjectSettings.get_setting_with_override":
            if (expression.args.length !== 1 || expression.args[0]?.type !== "string") {
              throw new UnsupportedError(`${expression.callee} expects one String argument`, expression.span);
            }
            break;
          case "ProjectSettings.get_global_class_list":
          case "ProjectSettings.get_changed_settings":
          case "ProjectSettings.save":
            if (expression.args.length !== 0) {
              throw new UnsupportedError(`${expression.callee} takes no arguments`, expression.span);
            }
            break;
          case "ProjectSettings.save_custom":
            if (expression.args.length !== 1 || expression.args[0]?.type !== "string") {
              throw new UnsupportedError("ProjectSettings.save_custom expects one String path", expression.span);
            }
            break;
          case "ProjectSettings.check_changed_settings_in_group":
            if (expression.args.length !== 1 || expression.args[0]?.type !== "string") {
              throw new UnsupportedError("ProjectSettings.check_changed_settings_in_group expects one String argument", expression.span);
            }
            break;
          case "ProjectSettings.get_setting_with_override_and_custom_features":
            if (
              expression.args.length !== 2 ||
              expression.args[0]?.type !== "string" ||
              expression.args[1]?.type !== "packed" ||
              expression.args[1].container.packedKind !== "string"
            ) {
              throw new UnsupportedError(
                "ProjectSettings.get_setting_with_override_and_custom_features expects a String and a PackedStringArray",
                expression.span,
              );
            }
            break;
          case "ProjectSettings.set_initial_value":
            if (
              expression.args.length !== 2 ||
              expression.args[0]?.type !== "string" ||
              expression.args[1] === undefined ||
              expression.args[1].type === "void"
            ) {
              throw new UnsupportedError("ProjectSettings.set_initial_value expects a String and a value", expression.span);
            }
            break;
          case "ProjectSettings.set_as_basic":
          case "ProjectSettings.set_as_internal":
          case "ProjectSettings.set_restart_if_changed":
            if (
              expression.args.length !== 2 ||
              expression.args[0]?.type !== "string" ||
              expression.args[1]?.type !== "bool"
            ) {
              throw new UnsupportedError(`${expression.callee} expects a String and a bool`, expression.span);
            }
            break;
          case "ProjectSettings.add_property_info":
            if (expression.args.length !== 1 || expression.args[0]?.type !== "dict") {
              throw new UnsupportedError("ProjectSettings.add_property_info expects one Dictionary argument", expression.span);
            }
            break;
          case "ProjectSettings.set_order":
            if (
              expression.args.length !== 2 ||
              expression.args[0]?.type !== "string" ||
              expression.args[1]?.type !== "int"
            ) {
              throw new UnsupportedError("ProjectSettings.set_order expects a String and an int", expression.span);
            }
            break;
          case "ClassDB.get_class_list":
            if (expression.args.length !== 0) {
              throw new UnsupportedError("ClassDB.get_class_list takes no arguments", expression.span);
            }
            break;
          case "ClassDB.instantiate":
            if (expression.args.length !== 1 || expression.args[0]?.type !== "string") {
              throw new UnsupportedError("ClassDB.instantiate expects one String argument", expression.span);
            }
            break;
          case "ClassDB.class_call_static":
            if (
              expression.args.length < 2 ||
              (expression.args[0]?.type !== "string" && expression.args[0]?.type !== "stringName") ||
              (expression.args[1]?.type !== "string" && expression.args[1]?.type !== "stringName") ||
              expression.args.slice(2).some((argument) => argument.type === "void")
            ) {
              throw new UnsupportedError(
                "ClassDB.class_call_static expects a class and method name plus optional arguments",
                expression.span,
              );
            }
            break;
          case "ClassDB.class_get_property":
            if (
              expression.args.length !== 2 ||
              expression.args[0] === undefined ||
              (expression.args[0].type !== "variant" &&
                expression.args[0].type !== "class" &&
                expression.args[0].type !== "file" &&
                expression.args[0].type !== "dir" &&
                expression.args[0].type !== "null") ||
              (expression.args[1]?.type !== "string" && expression.args[1]?.type !== "stringName")
            ) {
              throw new UnsupportedError(
                "ClassDB.class_get_property expects an Object and a StringName property",
                expression.span,
              );
            }
            break;
          case "ClassDB.class_set_property":
            if (
              expression.args.length !== 3 ||
              expression.args[0] === undefined ||
              (expression.args[0].type !== "variant" &&
                expression.args[0].type !== "class" &&
                expression.args[0].type !== "file" &&
                expression.args[0].type !== "dir" &&
                expression.args[0].type !== "null") ||
              (expression.args[1]?.type !== "string" && expression.args[1]?.type !== "stringName") ||
              expression.args[2] === undefined ||
              expression.args[2].type === "void"
            ) {
              throw new UnsupportedError(
                "ClassDB.class_set_property expects an Object, a StringName property and a value",
                expression.span,
              );
            }
            break;
          case "ClassDB.class_exists":
          case "ClassDB.get_inheriters_from_class":
          case "ClassDB.get_parent_class":
          case "ClassDB.can_instantiate":
          case "ClassDB.is_class_enabled":
          case "ClassDB.class_get_api_type":
            if (expression.args.length !== 1 || expression.args[0]?.type !== "string") {
              throw new UnsupportedError(`${expression.callee} expects one String argument`, expression.span);
            }
            break;
          case "ClassDB.is_parent_class":
          case "ClassDB.class_has_signal":
          case "ClassDB.class_get_signal":
          case "ClassDB.class_get_property_getter":
          case "ClassDB.class_get_property_setter":
          case "ClassDB.class_get_property_default_value":
          case "ClassDB.class_has_integer_constant":
          case "ClassDB.class_get_integer_constant":
            if (expression.args.length !== 2 || expression.args[0]?.type !== "string" || expression.args[1]?.type !== "string") {
              throw new UnsupportedError(`${expression.callee} expects two String arguments`, expression.span);
            }
            break;
          case "ClassDB.class_get_signal_list":
          case "ClassDB.class_get_property_list":
          case "ClassDB.class_get_method_list":
          case "ClassDB.class_get_integer_constant_list":
          case "ClassDB.class_get_enum_list":
            if (
              expression.args.length < 1 ||
              expression.args.length > 2 ||
              expression.args[0]?.type !== "string" ||
              (expression.args[1] !== undefined && expression.args[1].type !== "bool")
            ) {
              throw new UnsupportedError(
                `${expression.callee} expects a String and an optional bool`,
                expression.span,
              );
            }
            break;
          case "ClassDB.class_has_method":
          case "ClassDB.class_get_method_argument_count":
          case "ClassDB.class_has_enum":
          case "ClassDB.class_get_enum_constants":
          case "ClassDB.class_get_integer_constant_enum":
          case "ClassDB.is_class_enum_bitfield":
            if (
              expression.args.length < 2 ||
              expression.args.length > 3 ||
              expression.args[0]?.type !== "string" ||
              expression.args[1]?.type !== "string" ||
              (expression.args[2] !== undefined && expression.args[2].type !== "bool")
            ) {
              throw new UnsupportedError(
                `${expression.callee} expects two Strings and an optional bool`,
                expression.span,
              );
            }
            break;
          case "ResourceLoader.exists":
            if (
              expression.args.length < 1 ||
              expression.args.length > 2 ||
              expression.args[0]?.type !== "string" ||
              (expression.args[1] !== undefined && expression.args[1].type !== "string")
            ) {
              throw new UnsupportedError(
                "ResourceLoader.exists expects a String path and an optional String type hint",
                expression.span,
              );
            }
            break;
          case "ResourceLoader.has_cached":
          case "ResourceLoader.get_recognized_extensions_for_type":
          case "ResourceLoader.get_resource_uid":
          case "ResourceLoader.get_dependencies":
          case "ResourceLoader.list_directory":
          case "ResourceLoader.get_cached_ref":
            if (expression.args.length !== 1 || expression.args[0]?.type !== "string") {
              throw new UnsupportedError(`${expression.callee} expects one String argument`, expression.span);
            }
            break;
          case "ResourceLoader.load":
            if (
              expression.args.length < 1 ||
              expression.args.length > 3 ||
              expression.args[0]?.type !== "string" ||
              (expression.args[1] !== undefined && expression.args[1].type !== "string") ||
              (expression.args[2] !== undefined && expression.args[2].type !== "int")
            ) {
              throw new UnsupportedError(
                "ResourceLoader.load expects a String path and optional String and int arguments",
                expression.span,
              );
            }
            break;
          case "ResourceLoader.load_threaded_request":
            if (
              expression.args.length < 1 ||
              expression.args.length > 4 ||
              expression.args[0]?.type !== "string" ||
              (expression.args[1] !== undefined && expression.args[1].type !== "string") ||
              (expression.args[2] !== undefined && expression.args[2].type !== "bool") ||
              (expression.args[3] !== undefined && expression.args[3].type !== "int")
            ) {
              throw new UnsupportedError(
                "ResourceLoader.load_threaded_request expects a String path and optional String, bool and int arguments",
                expression.span,
              );
            }
            break;
          case "ResourceLoader.load_threaded_get_status":
            if (
              expression.args.length < 1 ||
              expression.args.length > 2 ||
              expression.args[0]?.type !== "string" ||
              (expression.args[1] !== undefined && expression.args[1].type !== "array")
            ) {
              throw new UnsupportedError(
                "ResourceLoader.load_threaded_get_status expects a String path and an optional Array progress argument",
                expression.span,
              );
            }
            break;
          case "ResourceLoader.load_threaded_get":
            if (expression.args.length !== 1 || expression.args[0]?.type !== "string") {
              throw new UnsupportedError(`${expression.callee} expects one String argument`, expression.span);
            }
            break;
          case "ResourceLoader.set_abort_on_missing_resources":
            if (expression.args.length !== 1 || expression.args[0]?.type !== "bool") {
              throw new UnsupportedError("ResourceLoader.set_abort_on_missing_resources expects one bool argument", expression.span);
            }
            break;
          case "ResourceUID.id_to_text":
          case "ResourceUID.get_id_path":
          case "ResourceUID.has_id":
          case "ResourceUID.remove_id":
            if (expression.args.length !== 1 || expression.args[0]?.type !== "int") {
              throw new UnsupportedError(`${expression.callee} expects one int argument`, expression.span);
            }
            break;
          case "ResourceUID.text_to_id":
          case "ResourceUID.create_id_for_path":
          case "ResourceUID.uid_to_path":
          case "ResourceUID.path_to_uid":
          case "ResourceUID.ensure_path":
            if (expression.args.length !== 1 || expression.args[0]?.type !== "string") {
              throw new UnsupportedError(`${expression.callee} expects one String argument`, expression.span);
            }
            break;
          case "ResourceUID.create_id":
            if (expression.args.length !== 0) {
              throw new UnsupportedError("ResourceUID.create_id takes no arguments", expression.span);
            }
            break;
          case "ResourceUID.add_id":
          case "ResourceUID.set_id":
            if (
              expression.args.length !== 2 ||
              expression.args[0]?.type !== "int" ||
              expression.args[1]?.type !== "string"
            ) {
              throw new UnsupportedError(`${expression.callee} expects an int and a String argument`, expression.span);
            }
            break;
          case "OS.get_keycode_string":
          case "OS.is_keycode_unicode":
            if (expression.args.length !== 1 || expression.args[0]?.type !== "int") {
              throw new UnsupportedError(`${expression.callee} expects one int keycode`, expression.span);
            }
            break;
          case "OS.find_keycode_from_string":
            if (expression.args.length !== 1 || expression.args[0]?.type !== "string") {
              throw new UnsupportedError("OS.find_keycode_from_string expects one String argument", expression.span);
            }
            break;
          case "OS.set_low_processor_usage_mode":
          case "OS.set_delta_smoothing":
            if (expression.args.length !== 1 || expression.args[0]?.type !== "bool") {
              throw new UnsupportedError(`${expression.callee} expects one bool argument`, expression.span);
            }
            break;
          case "OS.set_low_processor_usage_mode_sleep_usec":
            if (expression.args.length !== 1 || expression.args[0]?.type !== "int") {
              throw new UnsupportedError("OS.set_low_processor_usage_mode_sleep_usec expects one int argument", expression.span);
            }
            break;
          case "OS.set_restart_on_exit":
            if (
              expression.args.length < 1 ||
              expression.args.length > 2 ||
              expression.args[0]?.type !== "bool" ||
              (expression.args[1] !== undefined &&
                (expression.args[1].type !== "packed" || expression.args[1].container.packedKind !== "string"))
            ) {
              throw new UnsupportedError("OS.set_restart_on_exit expects a bool and an optional PackedStringArray", expression.span);
            }
            break;
          case "OS.get_entropy":
            if (expression.args.length !== 1 || expression.args[0]?.type !== "int") {
              throw new UnsupportedError("OS.get_entropy expects one int size argument", expression.span);
            }
            break;
          case "OS.is_process_running":
          case "OS.get_process_exit_code":
            if (expression.args.length !== 1 || expression.args[0]?.type !== "int") {
              throw new UnsupportedError(`${expression.callee} expects one int pid argument`, expression.span);
            }
            break;
          case "OS.get_system_font_path":
            if (
              expression.args.length < 1 ||
              expression.args.length > 4 ||
              expression.args[0]?.type !== "string" ||
              (expression.args[1] !== undefined && expression.args[1].type !== "int") ||
              (expression.args[2] !== undefined && expression.args[2].type !== "int") ||
              (expression.args[3] !== undefined && expression.args[3].type !== "bool")
            ) {
              throw new UnsupportedError(
                "OS.get_system_font_path expects a String and optional int, int and bool arguments",
                expression.span,
              );
            }
            break;
          case "OS.get_system_font_path_for_text":
            if (
              expression.args.length < 2 ||
              expression.args.length > 7 ||
              expression.args[0]?.type !== "string" ||
              expression.args[1]?.type !== "string" ||
              (expression.args[2] !== undefined && expression.args[2].type !== "string") ||
              (expression.args[3] !== undefined && expression.args[3].type !== "string") ||
              (expression.args[4] !== undefined && expression.args[4].type !== "int") ||
              (expression.args[5] !== undefined && expression.args[5].type !== "int") ||
              (expression.args[6] !== undefined && expression.args[6].type !== "bool")
            ) {
              throw new UnsupportedError(
                "OS.get_system_font_path_for_text expects two Strings and optional String, String, int, int and bool arguments",
                expression.span,
              );
            }
            break;
          case "OS.read_string_from_stdin":
          case "OS.read_buffer_from_stdin":
            if (
              expression.args.length > 1 ||
              (expression.args[0] !== undefined && expression.args[0].type !== "int")
            ) {
              throw new UnsupportedError(`${expression.callee} expects an optional int buffer size`, expression.span);
            }
            break;
          case "OS.request_permission":
            if (expression.args.length !== 1 || expression.args[0]?.type !== "string") {
              throw new UnsupportedError("OS.request_permission expects one String argument", expression.span);
            }
            break;
          case "OS.set_thread_name":
            if (expression.args.length !== 1 || expression.args[0]?.type !== "string") {
              throw new UnsupportedError("OS.set_thread_name expects one String argument", expression.span);
            }
            break;
          case "OS.set_use_file_access_save_and_swap":
            if (expression.args.length !== 1 || expression.args[0]?.type !== "bool") {
              throw new UnsupportedError("OS.set_use_file_access_save_and_swap expects one bool argument", expression.span);
            }
            break;
          case "OS.delay_msec":
          case "OS.delay_usec":
            if (expression.args.length !== 1 || expression.args[0]?.type !== "int") {
              throw new UnsupportedError(`${expression.callee} expects one int argument`, expression.span);
            }
            break;
          case "InputMap.get_actions":
          case "InputMap.load_from_project_settings":
            if (expression.args.length !== 0) {
              throw new UnsupportedError(`${expression.callee} takes no arguments`, expression.span);
            }
            break;
          case "InputMap.erase_action":
          case "InputMap.has_action":
          case "InputMap.action_erase_events":
          case "InputMap.action_get_events":
          case "InputMap.action_get_deadzone":
            if (
              expression.args.length !== 1 ||
              (expression.args[0]?.type !== "string" && expression.args[0]?.type !== "stringName")
            ) {
              throw new UnsupportedError(`${expression.callee} expects one String action`, expression.span);
            }
            break;
          case "InputMap.add_action":
            if (
              expression.args.length < 1 ||
              expression.args.length > 2 ||
              (expression.args[0]?.type !== "string" && expression.args[0]?.type !== "stringName") ||
              (expression.args[1] !== undefined && expression.args[1].type !== "int" && expression.args[1].type !== "float")
            ) {
              throw new UnsupportedError("InputMap.add_action expects a String action and optional numeric deadzone", expression.span);
            }
            break;
          case "InputMap.action_add_event":
          case "InputMap.action_erase_event":
          case "InputMap.action_has_event":
            if (
              expression.args.length !== 2 ||
              (expression.args[0]?.type !== "string" && expression.args[0]?.type !== "stringName") ||
              expression.args[1] === undefined ||
              expression.args[1].type === "void"
            ) {
              throw new UnsupportedError(`${expression.callee} expects a String action and an InputEvent`, expression.span);
            }
            break;
          case "InputMap.action_set_deadzone":
            if (
              expression.args.length !== 2 ||
              (expression.args[0]?.type !== "string" && expression.args[0]?.type !== "stringName") ||
              (expression.args[1]?.type !== "int" && expression.args[1]?.type !== "float")
            ) {
              throw new UnsupportedError("InputMap.action_set_deadzone expects a String action and numeric deadzone", expression.span);
            }
            break;
          case "InputMap.event_is_action":
            if (
              expression.args.length < 2 ||
              expression.args.length > 3 ||
              expression.args[0] === undefined ||
              expression.args[0].type === "void" ||
              (expression.args[1]?.type !== "string" && expression.args[1]?.type !== "stringName") ||
              (expression.args[2] !== undefined && expression.args[2].type !== "bool")
            ) {
              throw new UnsupportedError("InputMap.event_is_action expects an InputEvent String action and optional bool exact_match", expression.span);
            }
            break;
          default:
            throw new UnsupportedError(`builtin '${expression.callee}' is not on the P4 whitelist`, expression.span);
        }
      } else {
        const signature = functionSignature(program, expression.callee);
        if (signature === undefined) {
          throw new UnsupportedError(`unknown function '${expression.callee}'`, expression.span);
        }
        const hasRest =
          signature.params.length > 0 && signature.params[signature.params.length - 1]?.rest === true;
        const fixed = hasRest ? signature.params.slice(0, -1) : signature.params;
        const required = fixed.filter((param) => param.defaultValue === undefined).length;
        if (expression.args.length < required || (!hasRest && expression.args.length > fixed.length)) {
          throw new UnsupportedError(
            `function '${expression.callee}' expects ${String(required)}-${hasRest ? "*" : String(fixed.length)} arguments, got ${String(expression.args.length)}`,
            expression.span,
          );
        }
      }
      for (const argument of expression.args) {
        checkExpr(argument, program);
      }
      return;
}
