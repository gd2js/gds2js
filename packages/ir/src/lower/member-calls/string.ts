import { packedContainer } from "../../helpers/packed.ts";
import { NO_CONTAINER } from "../../types.ts";
import { UnsupportedError } from "@gd2js/common";
import type { IrExpression } from "../../types.ts";
import type { ResolvedType } from "../state.ts";
import type { SourceSpan } from "@gd2js/common";
export function memberCallString(
  object: IrExpression,
  method: string,
  args: readonly IrExpression[],
  span: SourceSpan,
): ResolvedType | undefined {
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
        case "to_multibyte_char_buffer":
          if (args.length > 1 || (args[0] !== undefined && args[0].type !== "string")) {
            throw new UnsupportedError("String.to_multibyte_char_buffer takes an optional String encoding", span);
          }
          return { type: "packed", container: packedContainer("byte") };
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
  return undefined;
}
