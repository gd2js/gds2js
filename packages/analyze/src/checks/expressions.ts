import { UnsupportedError } from "@gd2js/common";
import type { IrExpression, IrProgram } from "@gd2js/ir";
import { checkCall } from "./calls.ts";
import { checkStatements } from "./statements.ts";

export function checkExpression(expression: IrExpression, program: IrProgram): void {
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
      if (expression.object.type === "variant") {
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
              "to_multibyte_char_buffer",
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
                "get",
                "set",
                "pop_back",
                "pop_at",
                "hash",
                "push_back",
                "push_front",
                "reverse",
                "assign",
                "duplicate_deep",
                "find_custom",
                "rfind_custom",
                "pop_front",
                "insert",
                "remove_at",
                "fill",
                "resize",
                "count",
                "rfind",
                "find",
                "is_typed",
                "is_same_typed",
                "get_typed_builtin",
                "get_typed_class_name",
                "get_typed_script",
                "is_read_only",
                "make_read_only",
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
                  "assign",
                  "set",
                  "hash",
                  "is_read_only",
                  "make_read_only",
                  "is_typed",
                  "is_typed_key",
                  "is_typed_value",
                  "is_same_typed",
                  "is_same_typed_key",
                  "is_same_typed_value",
                  "get_typed_key_builtin",
                  "get_typed_key_class_name",
                  "get_typed_key_script",
                  "get_typed_value_builtin",
                  "get_typed_value_class_name",
                  "get_typed_value_script",
                  "sort",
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
                      "get_support",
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
                  : expression.object.container.mathKind === "basis"
                  ? [
                      "determinant",
                      "transposed",
                      "inverse",
                      "orthonormalized",
                      "scaled",
                      "rotated",
                      "get_scale",
                      "get_euler",
                      "get_rotation_quaternion",
                      "tdotx",
                      "tdoty",
                      "tdotz",
                      "slerp",
                      "is_equal_approx",
                      "is_finite",
                    ]
                  : expression.object.container.mathKind === "transform3d"
                  ? [
                      "inverse",
                      "affine_inverse",
                      "orthonormalized",
                      "basis_xform",
                      "basis_xform_inv",
                      "is_equal_approx",
                      "is_finite",
                      "interpolate_with",
                      "looking_at",
                      "rotated",
                      "rotated_local",
                      "scaled",
                      "scaled_local",
                      "translated",
                      "translated_local",
                    ]
                  : expression.object.container.mathKind === "aabb"
                  ? [
                      "abs",
                      "get_center",
                      "get_volume",
                      "has_volume",
                      "has_surface",
                      "get_support",
                      "get_longest_axis",
                      "get_longest_axis_index",
                      "get_longest_axis_size",
                      "get_shortest_axis",
                      "get_shortest_axis_index",
                      "get_shortest_axis_size",
                      "get_endpoint",
                      "intersects_plane",
                      "intersects_ray",
                      "intersects_segment",
                      "has_point",
                      "encloses",
                      "intersects",
                      "merge",
                      "intersection",
                      "expand",
                      "grow",
                      "is_equal_approx",
                      "is_finite",
                    ]
                  : expression.object.container.mathKind === "projection"
                  ? [
                      "determinant",
                      "flipped_y",
                      "get_aspect",
                      "jitter_offseted",
                      "get_far_plane_half_extents",
                      "get_z_near",
                      "get_z_far",
                      "get_fov",
                      "is_orthogonal",
                      "get_viewport_half_extents",
                      "get_pixels_per_meter",
                      "get_lod_multiplier",
                      "get_projection_plane",
                      "perspective_znear_adjusted",
                      "inverse",
                    ]
                  : expression.object.container.mathKind === "transform2d"
                  ? [
                      "affine_inverse",
                      "basis_xform",
                      "basis_xform_inv",
                      "determinant",
                      "get_origin",
                      "get_rotation",
                      "get_scale",
                      "get_skew",
                      "inverse",
                      "is_conformal",
                      "is_equal_approx",
                      "is_finite",
                      "interpolate_with",
                      "looking_at",
                      "orthonormalized",
                      "rotated",
                      "rotated_local",
                      "scaled",
                      "scaled_local",
                      "translated",
                      "translated_local",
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
                      "outer",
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
                      "get_string_from_multibyte_char",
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
                      "compress",
                      "decompress",
                      "decompress_dynamic",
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
                      "get_8",
                      "get_16",
                      "get_32",
                      "get_64",
                      "get_half",
                      "get_float",
                      "get_double",
                      "get_real",
                      "get_buffer",
                      "store_8",
                      "store_16",
                      "store_32",
                      "store_64",
                      "store_half",
                      "store_float",
                      "store_double",
                      "store_real",
                      "store_buffer",
                      "is_big_endian",
                      "set_big_endian",
                      "get_var",
                      "store_var",
                      "get_pascal_string",
                      "store_pascal_string",
                    ]
                  : expression.object.type === "dir"
                    ? [
                        "dir_exists",
                        "file_exists",
                        "make_dir",
                        "make_dir_recursive",
                        "remove",
                        "rename",
                        "copy",
                        "get_files",
                        "get_directories",
                        "get_current_dir",
                        "current_is_dir",
                        "list_dir_begin",
                        "get_next",
                        "list_dir_end",
                        "get_include_hidden",
                        "set_include_hidden",
                        "get_include_navigational",
                        "set_include_navigational",
                        "change_dir",
                        "get_filesystem_type",
                        "get_space_left",
                        "is_case_sensitive",
                        "is_equivalent",
                        "is_bundle",
                        "is_link",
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
    case "convert":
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
    case "call":
      checkCall(expression, program, checkExpression);
      return;
  }
}