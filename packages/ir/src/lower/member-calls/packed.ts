import { packedAcceptsArgument, packedContainer, packedElementResolved, packedElementType } from "../../helpers/packed.ts";
import { NO_CONTAINER } from "../../types.ts";
import { UnsupportedError } from "@gd2js/common";
import type { IrExpression } from "../../types.ts";
import type { ResolvedType } from "../state.ts";
import type { SourceSpan } from "@gd2js/common";
export function memberCallPacked(
  object: IrExpression,
  method: string,
  args: readonly IrExpression[],
  span: SourceSpan,
): ResolvedType | undefined {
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
        case "get_string_from_multibyte_char":
          if (kind !== "byte") {
            throw new UnsupportedError("packed array method 'get_string_from_multibyte_char' is only on PackedByteArray", span);
          }
          if (args.length > 1 || (args[0] !== undefined && args[0].type !== "string")) {
            throw new UnsupportedError("PackedByteArray.get_string_from_multibyte_char takes an optional String encoding", span);
          }
          return { type: "string", container: NO_CONTAINER };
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
        case "compress":
          if (kind !== "byte") {
            throw new UnsupportedError("compress is only on PackedByteArray", span);
          }
          if (args.length > 1 || (args[0] !== undefined && args[0].type !== "int")) {
            throw new UnsupportedError("PackedByteArray.compress expects an optional int mode", span);
          }
          return { type: "packed", container: packedContainer("byte") };
        case "decompress":
        case "decompress_dynamic":
          if (kind !== "byte") {
            throw new UnsupportedError(`${method} is only on PackedByteArray`, span);
          }
          if (
            args.length < 1 ||
            args.length > 2 ||
            args[0]?.type !== "int" ||
            (args[1] !== undefined && args[1].type !== "int")
          ) {
            throw new UnsupportedError(`PackedByteArray.${method} expects an int size and an optional int mode`, span);
          }
          return { type: "packed", container: packedContainer("byte") };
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
  return undefined;
}
