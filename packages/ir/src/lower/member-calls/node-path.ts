import { NO_CONTAINER } from "../../types.ts";
import { UnsupportedError } from "@gd2js/common";
import type { IrExpression } from "../../types.ts";
import type { ResolvedType } from "../state.ts";
import type { SourceSpan } from "@gd2js/common";
export function memberCallNodePath(
  object: IrExpression,
  method: string,
  args: readonly IrExpression[],
  span: SourceSpan,
): ResolvedType | undefined {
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
        case "hash":
          if (args.length !== 0) throw new UnsupportedError("NodePath.hash takes no arguments", span);
          return { type: "int", container: NO_CONTAINER };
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
  return undefined;
}
