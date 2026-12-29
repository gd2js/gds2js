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
  return undefined;
}
