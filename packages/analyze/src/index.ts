import { UnsupportedError } from "@gd2js/common";
import { functionSignature, PACKED_TYPE_NAMES, type IrExpression, type IrProgram, type IrStatement } from "@gd2js/ir";

function packedElementAllows(kind: string, type: string | undefined): boolean {
  if (type === undefined) return false;
  if (kind === "string") return type === "string";
  return type === "int" || type === "float";
}

function packedSourceAllowed(kind: string, source: IrExpression): boolean {
  if (source.kind === "mathList") return source.container.mathKind !== undefined && source.container.mathKind === kind;
  if (source.type === "array") return packedElementAllows(kind, source.container.elementType);
  if (source.type === "packed") return source.container.packedKind === kind;
  return false;
}

function checkExpression(expression: IrExpression, program: IrProgram): void {
  switch (expression.kind) {
    case "intLiteral":
    case "floatLiteral":
    case "stringLiteral":
    case "boolLiteral":
    case "nullLiteral":
    case "variableRef":
      return;
    case "arrayLiteral":
    case "mathList":
      for (const item of expression.items) {
        checkExpression(item, program);
      }
      return;
    case "dictLiteral":
      for (const entry of expression.entries) {
        checkExpression(entry.key, program);
        checkExpression(entry.value, program);
      }
      return;
    case "index":
      checkExpression(expression.object, program);
      checkExpression(expression.index, program);
      return;
    case "memberRef":
      checkExpression(expression.object, program);
      return;
    case "memberCall": {
      checkExpression(expression.object, program);
      for (const argument of expression.args) {
        checkExpression(argument, program);
      }
      if (
        expression.object.type === "class" ||
        expression.object.type === "callable" ||
        expression.object.type === "signal" ||
        expression.object.type === "nodePath"
      ) {
        return;
      }
      const allowed: readonly string[] =
        expression.object.type === "string" || expression.object.type === "stringName"
          ? [
              "length",
              "to_upper",
              "to_lower",
              "substr",
              "replace",
              "find",
              "contains",
              "split",
              "begins_with",
              "ends_with",
              "count",
              "countn",
              "rfind",
              "rfindn",
              "get_slice",
              "get_slice_count",
              "trim_prefix",
              "trim_suffix",
              "left",
              "right",
              "lpad",
              "rpad",
              "strip_edges",
              "lstrip",
              "rstrip",
              "pad_decimals",
              "pad_zeros",
              "repeat",
              "reverse",
              "to_int",
              "to_float",
              "is_empty",
              "join",
              "split_floats",
              "hex_decode",
              "to_utf8_buffer",
              "uri_encode",
              "uri_decode",
              "md5_buffer",
              "md5_text",
              "sha1_buffer",
              "sha1_text",
              "sha256_buffer",
              "sha256_text",
              "format",
              "hash",
              "hex_to_int",
              "bin_to_int",
              "is_valid_hex_number",
              "to_ascii_buffer",
              "to_utf16_buffer",
              "to_utf32_buffer",
              "to_wchar_buffer",
              "to_camel_case",
              "to_pascal_case",
              "to_snake_case",
              "to_kebab_case",
              "capitalize",
              "is_valid_int",
              "is_valid_float",
              "c_escape",
              "c_unescape",
              "json_escape",
              "xml_escape",
              "xml_unescape",
              "strip_escapes",
              "containsn",
              "findn",
              "replacen",
              "rsplit",
              "get_slicec",
              "erase",
              "insert",
              "remove_char",
              "remove_chars",
              "replace_char",
              "replace_chars",
              "unicode_at",
              "match",
              "matchn",
              "bigrams",
              "dedent",
              "indent",
              "is_subsequence_of",
              "is_subsequence_ofn",
              "similarity",
              "get_base_dir",
              "get_basename",
              "get_extension",
              "get_file",
              "path_join",
              "simplify_path",
              "is_absolute_path",
              "is_relative_path",
              "validate_node_name",
              "validate_filename",
              "is_valid_filename",
              "is_valid_ascii_identifier",
              "is_valid_identifier",
              "is_valid_html_color",
              "uri_file_decode",
              "is_valid_unicode_identifier",
              "is_valid_ip_address",
              "casecmp_to",
              "nocasecmp_to",
              "naturalcasecmp_to",
              "naturalnocasecmp_to",
              "filecasecmp_to",
              "filenocasecmp_to",
            ]
          : expression.object.type === "array"
            ? [
                "append",
                "size",
                "clear",
                "has",
                "front",
                "back",
                "erase",
                "sort",
                "pop_back",
                "push_front",
                "pop_front",
                "insert",
                "remove_at",
                "fill",
                "resize",
                "count",
                "rfind",
                "slice",
                "duplicate",
                "append_array",
                "is_empty",
                "min",
                "max",
                "all",
                "any",
                "filter",
                "map",
                "reduce",
                "bsearch",
                "bsearch_custom",
                "sort_custom",
                "pick_random",
                "shuffle",
              ]
            : expression.object.type === "dict"
              ? [
                  "keys",
                  "has",
                  "values",
                  "size",
                  "get",
                  "erase",
                  "is_empty",
                  "merge",
                  "has_all",
                  "find_key",
                  "duplicate",
                  "clear",
                  "get_or_add",
                  "merged",
                  "recursive_equal",
                  "duplicate_deep",
                ]
              : expression.object.type === "math"
                ? expression.object.container.mathKind === "color"
                  ? [
                      "blend",
                      "clamp",
                      "darkened",
                      "get_luminance",
                      "inverted",
                      "lerp",
                      "lightened",
                      "linear_to_srgb",
                      "srgb_to_linear",
                      "to_html",
                      "is_equal_approx",
                      "to_rgba32",
                      "to_argb32",
                      "to_abgr32",
                      "to_rgba64",
                      "to_argb64",
                      "to_abgr64",
                    ]
                  : expression.object.container.mathKind === "rect2" ||
                      expression.object.container.mathKind === "rect2i"
                  ? [
                      "abs",
                      "encloses",
                      "expand",
                      "get_area",
                      "get_center",
                      "grow",
                      "grow_individual",
                      "grow_side",
                      "has_area",
                      "has_point",
                      "intersection",
                      "intersects",
                      "merge",
                    ]
                  : expression.object.container.mathKind === "plane"
                  ? [
                      "distance_to",
                      "get_center",
                      "has_point",
                      "is_equal_approx",
                      "is_finite",
                      "is_point_over",
                      "intersect_3",
                      "intersects_ray",
                      "intersects_segment",
                      "normalized",
                      "project",
                    ]
                  : expression.object.container.mathKind === "quaternion"
                  ? [
                      "angle_to",
                      "dot",
                      "inverse",
                      "length",
                      "length_squared",
                      "normalized",
                      "is_normalized",
                      "is_equal_approx",
                      "is_finite",
                      "get_angle",
                      "get_axis",
                      "get_euler",
                      "log",
                      "exp",
                      "slerp",
                      "slerpni",
                      "spherical_cubic_interpolate",
                      "spherical_cubic_interpolate_in_time",
                    ]
                  : expression.object.container.mathKind === "vector2i" ||
                      expression.object.container.mathKind === "vector3i" ||
                      expression.object.container.mathKind === "vector4i"
                  ? [
                      "abs",
                      "clamp",
                      "clampi",
                      "distance_squared_to",
                      "distance_to",
                      "length",
                      "length_squared",
                      "max",
                      "max_axis_index",
                      "maxi",
                      "min",
                      "min_axis_index",
                      "mini",
                      "sign",
                      "snapped",
                      "snappedi",
                    ]
                  : [
                      "abs",
                      "angle",
                      "angle_to",
                      "angle_to_point",
                      "aspect",
                      "bezier_derivative",
                      "bezier_interpolate",
                      "bounce",
                      "ceil",
                      "clamp",
                      "clampf",
                      "cross",
                      "cubic_interpolate",
                      "cubic_interpolate_in_time",
                      "direction_to",
                      "distance_squared_to",
                      "distance_to",
                      "dot",
                      "floor",
                      "inverse",
                      "is_equal_approx",
                      "is_finite",
                      "is_normalized",
                      "is_zero_approx",
                      "length",
                      "length_squared",
                      "lerp",
                      "limit_length",
                      "max",
                      "max_axis_index",
                      "maxf",
                      "min",
                      "min_axis_index",
                      "minf",
                      "move_toward",
                      "normalized",
                      "octahedron_encode",
                      "orthogonal",
                      "posmod",
                      "posmodv",
                      "project",
                      "reflect",
                      "rotated",
                      "round",
                      "signed_angle_to",
                      "sign",
                      "slide",
                      "slerp",
                      "snapped",
                      "snappedf",
                    ]
                : expression.object.type === "packed"
                ? expression.object.container.packedKind === "byte"
                  ? [
                      "append",
                      "append_array",
                      "bsearch",
                      "clear",
                      "count",
                      "duplicate",
                      "erase",
                      "fill",
                      "find",
                      "get",
                      "has",
                      "insert",
                      "is_empty",
                      "push_back",
                      "remove_at",
                      "resize",
                      "reverse",
                      "rfind",
                      "set",
                      "size",
                      "slice",
                      "sort",
                      "hex_encode",
                      "get_string_from_utf8",
                      "encode_u8",
                      "encode_u16",
                      "encode_u32",
                      "encode_s8",
                      "encode_s16",
                      "encode_s32",
                      "decode_u8",
                      "decode_u16",
                      "decode_u32",
                      "decode_s8",
                      "decode_s16",
                      "decode_s32",
                      "to_int32_array",
                      "to_float32_array",
                      "encode_float",
                      "encode_double",
                      "encode_half",
                      "encode_s64",
                      "encode_u64",
                      "decode_float",
                      "decode_double",
                      "decode_half",
                      "decode_s64",
                      "decode_u64",
                      "bswap16",
                      "bswap32",
                      "bswap64",
                      "get_string_from_ascii",
                      "get_string_from_utf16",
                      "get_string_from_utf32",
                      "get_string_from_wchar",
                      "to_int64_array",
                      "to_float64_array",
                      "to_vector2_array",
                      "to_vector3_array",
                      "to_vector4_array",
                      "to_color_array",
                      "encode_var",
                      "decode_var",
                      "decode_var_size",
                      "has_encoded_var",
                    ]
                  : [
                      "append",
                      "append_array",
                      "bsearch",
                      "clear",
                      "count",
                      "duplicate",
                      "erase",
                      "fill",
                      "find",
                      "get",
                      "has",
                      "insert",
                      "is_empty",
                      "push_back",
                      "remove_at",
                      "resize",
                      "reverse",
                      "rfind",
                      "set",
                      "size",
                      "slice",
                      "sort",
                      "to_byte_array",
                    ]
                : expression.object.type === "file"
                  ? [
                      "get_as_text",
                      "get_line",
                      "store_string",
                      "close",
                      "get_length",
                      "eof_reached",
                      "seek",
                      "seek_end",
                      "get_position",
                      "flush",
                      "get_error",
                      "is_open",
                      "get_path",
                      "get_path_absolute",
                      "store_line",
                      "get_csv_line",
                      "store_csv_line",
                    ]
                  : expression.object.type === "dir"
                    ? [
                        "dir_exists",
                        "file_exists",
                        "make_dir",
                        "make_dir_recursive",
                        "remove",
                        "rename",
                        "get_files",
                        "get_directories",
                        "get_current_dir",
                        "current_is_dir",
                      ]
                    : [];
      if (!allowed.includes(expression.method)) {
        throw new UnsupportedError(`method '${expression.method}' is not on the P3 whitelist`, expression.span);
      }
      return;
    }
    case "lambda":
      checkStatements(expression.body, program);
      return;
    case "callableRef":
      if (expression.receiver !== undefined) {
        checkExpression(expression.receiver, program);
      }
      return;
    case "box":
      checkExpression(expression.value, program);
      return;
    case "unary":
      checkExpression(expression.operand, program);
      return;
    case "binary":
      checkExpression(expression.left, program);
      checkExpression(expression.right, program);
      return;
    case "ternary":
      checkExpression(expression.condition, program);
      checkExpression(expression.whenTrue, program);
      checkExpression(expression.whenFalse, program);
      return;
    case "call": {
      if (expression.builtin) {
        const classNew = /^([A-Za-z_][A-Za-z0-9_]*)\.(?:new|new_init)$/.exec(expression.callee);
        if (classNew !== null) {
          for (const argument of expression.args) checkExpression(argument, program);
          return;
        }
        if (
          expression.callee === "Callable.call" ||
          expression.callee === "Callable.bind" ||
          expression.callee === "Callable.callv"
        ) {
          if (expression.args.length === 0) {
            throw new UnsupportedError(`${expression.callee} expects a target`, expression.span);
          }
          for (const argument of expression.args) checkExpression(argument, program);
          return;
        }
        if (expression.callee.startsWith("Variant.")) {
          for (const argument of expression.args) checkExpression(argument, program);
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
          case "str":
            if (expression.args.some((argument) => argument.type === "void")) {
              throw new UnsupportedError(`${expression.callee} cannot take a void value`, expression.span);
            }
            break;
          case "type_string":
            if (expression.args.length !== 1 || expression.args[0]?.type !== "int") {
              throw new UnsupportedError("type_string expects one int argument", expression.span);
            }
            checkExpression(expression.args[0], program);
            break;
          case "is_same":
            if (expression.args.length !== 2) {
              throw new UnsupportedError("is_same expects two arguments", expression.span);
            }
            for (const argument of expression.args) checkExpression(argument, program);
            break;
          case "Array":
            if (
              expression.args.length > 1 ||
              (expression.args[0] !== undefined && expression.args[0].type !== "array")
            ) {
              throw new UnsupportedError("Array expects zero or one Array argument", expression.span);
            }
            for (const argument of expression.args) checkExpression(argument, program);
            break;
          case "Dictionary":
            if (
              expression.args.length > 1 ||
              (expression.args[0] !== undefined && expression.args[0].type !== "dict")
            ) {
              throw new UnsupportedError("Dictionary expects zero or one Dictionary argument", expression.span);
            }
            for (const argument of expression.args) checkExpression(argument, program);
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
          case "var_to_bytes": {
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
                "var_to_bytes supports one int, float, String, bool, null, math, Packed, Array, Dictionary or Variant argument",
                expression.span,
              );
            }
            break;
          }
          case "bytes_to_var": {
            if (
              expression.args.length !== 1 ||
              expression.args[0]?.type !== "packed" ||
              expression.args[0]?.container.packedKind !== "byte"
            ) {
              throw new UnsupportedError("bytes_to_var expects one PackedByteArray argument", expression.span);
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
            if (expression.args.length !== 2 || expression.args.some((argument) => argument.type !== "float")) {
              throw new UnsupportedError("randfn expects two float arguments", expression.span);
            }
            break;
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
          case "FileAccess.get_md5":
          case "FileAccess.get_sha256":
            if (expression.args.length !== 1 || expression.args[0]?.type !== "string") {
              throw new UnsupportedError(`${expression.callee} expects one String argument`, expression.span);
            }
            break;
          case "FileAccess.file_exists":
          case "DirAccess.get_files_at":
          case "DirAccess.open":
          case "OS.get_environment":
          case "OS.has_environment":
          case "OS.has_feature":
            if (expression.args.length !== 1 || expression.args[0]?.type !== "string") {
              throw new UnsupportedError(`${expression.callee} expects one String argument`, expression.span);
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
              expression.args[0].container.keyType !== "string" ||
              expression.args[0].container.valueType !== "int"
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
          case "Time.get_ticks_msec":
          case "Time.get_unix_time_from_system":
            if (expression.args.length !== 0) {
              throw new UnsupportedError(`${expression.callee} takes no arguments`, expression.span);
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
        checkExpression(argument, program);
      }
      return;
    }
  }
}

function checkStatements(statements: readonly IrStatement[], program: IrProgram): void {
  for (const statement of statements) {
    switch (statement.kind) {
      case "expressionStatement":
        checkExpression(statement.expression, program);
        break;
      case "assignment":
        if (statement.target.kind === "index") {
          checkExpression(statement.target.object, program);
          checkExpression(statement.target.index, program);
        } else if (statement.target.kind === "member") {
          checkExpression(statement.target.object, program);
        }
        checkExpression(statement.value, program);
        break;
      case "varDecl":
      case "constDecl":
        if (statement.initializer !== undefined) {
          checkExpression(statement.initializer, program);
        }
        break;
      case "if":
        for (const branch of statement.branches) {
          checkExpression(branch.condition, program);
          checkStatements(branch.body, program);
        }
        if (statement.elseBody !== undefined) {
          checkStatements(statement.elseBody, program);
        }
        break;
      case "while":
        checkExpression(statement.condition, program);
        checkStatements(statement.body, program);
        break;
      case "for":
        checkExpression(statement.iterable, program);
        checkStatements(statement.body, program);
        break;
      case "return":
        if (statement.value !== undefined) {
          checkExpression(statement.value, program);
        }
        break;
      case "break":
      case "continue":
      case "pass":
        break;
    }
  }
}

export function analyze(program: IrProgram): IrProgram {
  for (const declaration of program.functions) {
    checkStatements(declaration.body, program);
  }
  for (const variable of program.scriptVars ?? []) {
    if (variable.initializer !== undefined) checkExpression(variable.initializer, program);
  }
  for (const declaration of program.classes) {
    for (const field of declaration.fields) {
      if (field.initializer !== undefined) checkExpression(field.initializer, program);
    }
    for (const method of declaration.methods) {
      checkStatements(method.body, program);
    }
  }
  checkStatements(program.statements, program);
  return program;
}
