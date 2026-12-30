import { packedContainer } from "../../helpers/packed.ts";
import { NO_CONTAINER } from "../../types.ts";
import { UnsupportedError } from "@gd2js/common";
import type { IrExpression } from "../../types.ts";
import type { ResolvedType } from "../state.ts";
import type { SourceSpan } from "@gd2js/common";
export function memberCallHost(
  object: IrExpression,
  method: string,
  args: readonly IrExpression[],
  span: SourceSpan,
): ResolvedType | undefined {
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
        case "get_8":
        case "get_16":
        case "get_32":
        case "get_64":
          if (args.length !== 0) throw new UnsupportedError(`FileAccess.${method} takes no arguments`, span);
          return { type: "int", container: NO_CONTAINER };
        case "get_half":
        case "get_float":
        case "get_double":
        case "get_real":
          if (args.length !== 0) throw new UnsupportedError(`FileAccess.${method} takes no arguments`, span);
          return { type: "float", container: NO_CONTAINER };
        case "get_buffer":
          if (args.length !== 1 || args[0]?.type !== "int") {
            throw new UnsupportedError("FileAccess.get_buffer expects one int length", span);
          }
          return { type: "packed", container: packedContainer("byte") };
        case "store_8":
        case "store_16":
        case "store_32":
        case "store_64":
          if (args.length !== 1 || args[0]?.type !== "int") {
            throw new UnsupportedError(`FileAccess.${method} expects one int value`, span);
          }
          return { type: "bool", container: NO_CONTAINER };
        case "store_half":
        case "store_float":
        case "store_double":
        case "store_real":
          if (
            args.length !== 1 ||
            (args[0]?.type !== "float" && args[0]?.type !== "int" && args[0]?.type !== "enum")
          ) {
            throw new UnsupportedError(`FileAccess.${method} expects one numeric value`, span);
          }
          return { type: "bool", container: NO_CONTAINER };
        case "store_buffer":
          if (
            args.length !== 1 ||
            args[0]?.type !== "packed" ||
            args[0]?.container.packedKind !== "byte"
          ) {
            throw new UnsupportedError("FileAccess.store_buffer expects one PackedByteArray", span);
          }
          return { type: "bool", container: NO_CONTAINER };
        case "is_big_endian":
          if (args.length !== 0) throw new UnsupportedError("FileAccess.is_big_endian takes no arguments", span);
          return { type: "bool", container: NO_CONTAINER };
        case "set_big_endian":
          if (args.length !== 1 || args[0]?.type !== "bool") {
            throw new UnsupportedError("FileAccess.set_big_endian expects one bool argument", span);
          }
          return { type: "void", container: NO_CONTAINER };
        case "get_var":
          if (args.length > 1 || (args[0] !== undefined && args[0].type !== "bool")) {
            throw new UnsupportedError("FileAccess.get_var expects an optional bool allow_objects", span);
          }
          return { type: "variant", container: NO_CONTAINER };
        case "store_var":
          if (
            args.length < 1 ||
            args.length > 2 ||
            args[0] === undefined ||
            args[0].type === "void" ||
            (args[1] !== undefined && args[1].type !== "bool")
          ) {
            throw new UnsupportedError("FileAccess.store_var expects a value and an optional bool full_objects", span);
          }
          return { type: "bool", container: NO_CONTAINER };
        case "get_pascal_string":
          if (args.length !== 0) throw new UnsupportedError("FileAccess.get_pascal_string takes no arguments", span);
          return { type: "string", container: NO_CONTAINER };
        case "store_pascal_string":
          if (args.length !== 1 || args[0]?.type !== "string") {
            throw new UnsupportedError("FileAccess.store_pascal_string expects one String argument", span);
          }
          return { type: "bool", container: NO_CONTAINER };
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
        case "copy":
          if (
            args.length < 2 ||
            args.length > 3 ||
            args[0]?.type !== "string" ||
            args[1]?.type !== "string" ||
            (args[2] !== undefined && args[2].type !== "int")
          ) {
            throw new UnsupportedError("DirAccess.copy expects two String arguments and an optional int chmod_flags", span);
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
        case "get_include_hidden":
        case "get_include_navigational":
          if (args.length !== 0) throw new UnsupportedError(`DirAccess.${method} takes no arguments`, span);
          return { type: "bool", container: NO_CONTAINER };
        case "set_include_hidden":
        case "set_include_navigational":
          if (args.length !== 1 || args[0]?.type !== "bool") {
            throw new UnsupportedError(`DirAccess.${method} expects one bool argument`, span);
          }
          return { type: "void", container: NO_CONTAINER };
        case "list_dir_begin":
          if (args.length !== 0) throw new UnsupportedError("DirAccess.list_dir_begin takes no arguments", span);
          return { type: "int", container: NO_CONTAINER };
        case "get_next":
          if (args.length !== 0) throw new UnsupportedError("DirAccess.get_next takes no arguments", span);
          return { type: "string", container: NO_CONTAINER };
        case "list_dir_end":
          if (args.length !== 0) throw new UnsupportedError("DirAccess.list_dir_end takes no arguments", span);
          return { type: "void", container: NO_CONTAINER };
        case "change_dir":
          if (args.length !== 1 || args[0]?.type !== "string") {
            throw new UnsupportedError("DirAccess.change_dir expects one String argument", span);
          }
          return { type: "int", container: NO_CONTAINER };
        case "get_filesystem_type":
          if (args.length !== 0) throw new UnsupportedError("DirAccess.get_filesystem_type takes no arguments", span);
          return { type: "string", container: NO_CONTAINER };
        case "get_space_left":
          if (args.length !== 0) throw new UnsupportedError("DirAccess.get_space_left takes no arguments", span);
          return { type: "int", container: NO_CONTAINER };
        case "get_current_drive":
          if (args.length !== 0) throw new UnsupportedError("DirAccess.get_current_drive takes no arguments", span);
          return { type: "int", container: NO_CONTAINER };
        case "get_drive_count":
          if (args.length !== 0) throw new UnsupportedError("DirAccess.get_drive_count takes no arguments", span);
          return { type: "int", container: NO_CONTAINER };
        case "get_drive_name":
          if (args.length !== 1 || args[0]?.type !== "int") {
            throw new UnsupportedError("DirAccess.get_drive_name expects one int index", span);
          }
          return { type: "string", container: NO_CONTAINER };
        case "is_case_sensitive":
        case "is_bundle":
        case "is_link":
          requireOneString();
          return { type: "bool", container: NO_CONTAINER };
        case "is_equivalent":
          if (args.length !== 2 || args[0]?.type !== "string" || args[1]?.type !== "string") {
            throw new UnsupportedError("DirAccess.is_equivalent expects two String arguments", span);
          }
          return { type: "bool", container: NO_CONTAINER };
        default:
          throw new UnsupportedError(`DirAccess method '${method}' is outside P14`, span);
      }
    }
  return undefined;
}
