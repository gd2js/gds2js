import { sameType } from "../../helpers/type-utils.ts";
import { NO_CONTAINER } from "../../types.ts";
import { UnsupportedError } from "@gd2js/common";
import type { IrExpression } from "../../types.ts";
import type { ResolvedType } from "../state.ts";
import type { SourceSpan } from "@gd2js/common";
export function memberCallSignal(
  object: IrExpression,
  method: string,
  args: readonly IrExpression[],
  span: SourceSpan,
): ResolvedType | undefined {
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
          if (
            args.length < 1 ||
            args.length > 2 ||
            args[0]?.type !== "callable" ||
            (args[1] !== undefined && args[1].type !== "int")
          ) {
            throw new UnsupportedError("signal connect expects a Callable and an optional int flags argument", span);
          }
          return { type: "void", container: NO_CONTAINER };
        case "disconnect":
          if (args.length !== 1 || args[0]?.type !== "callable") {
            throw new UnsupportedError("signal disconnect expects one Callable", span);
          }
          return { type: "void", container: NO_CONTAINER };
        case "is_connected":
          if (args.length !== 1 || args[0]?.type !== "callable") {
            throw new UnsupportedError("signal is_connected expects one Callable", span);
          }
          return { type: "bool", container: NO_CONTAINER };
        case "has_connections":
          if (args.length !== 0) throw new UnsupportedError("signal has_connections takes no arguments", span);
          return { type: "bool", container: NO_CONTAINER };
        case "get_name":
          if (args.length !== 0) throw new UnsupportedError("signal get_name takes no arguments", span);
          return { type: "stringName", container: NO_CONTAINER };
        case "get_object":
          if (args.length !== 0) throw new UnsupportedError("signal get_object takes no arguments", span);
          return { type: "variant", container: NO_CONTAINER };
        case "get_object_id":
          if (args.length !== 0) throw new UnsupportedError("signal get_object_id takes no arguments", span);
          return { type: "int", container: NO_CONTAINER };
        case "is_null":
          if (args.length !== 0) throw new UnsupportedError("signal is_null takes no arguments", span);
          return { type: "bool", container: NO_CONTAINER };
        case "get_connections":
          if (args.length !== 0) throw new UnsupportedError("signal get_connections takes no arguments", span);
          return {
            type: "array",
            container: { elementType: "variant", keyType: undefined, valueType: undefined },
          };
        default:
          throw new UnsupportedError(`signal method '${method}' is not supported`, span);
      }
    }
  return undefined;
}
