import { sameContainerDetails, sameType } from "../../helpers/type-utils.ts";
import { NO_CONTAINER } from "../../types.ts";
import { UnsupportedError } from "@gd2js/common";
import type { IrExpression } from "../../types.ts";
import type { ResolvedType } from "../state.ts";
import type { SourceSpan } from "@gd2js/common";
export function memberCallDict(
  object: IrExpression,
  method: string,
  args: readonly IrExpression[],
  span: SourceSpan,
): ResolvedType | undefined {
    if (object.type === "dict") {
      const keyType = object.container.keyType ?? "null";
      const keyContainer = object.container.keyContainer ?? NO_CONTAINER;
      const valueType = object.container.valueType ?? "null";
      const valueContainer = object.container.valueContainer ?? NO_CONTAINER;
      const untypedKey = keyType === "variant";
      const untypedValue = valueType === "variant";
      const withValueContainer = (): {
        elementType: undefined;
        keyType: typeof keyType;
        valueType: typeof valueType;
        keyContainer?: typeof keyContainer;
        valueContainer?: typeof valueContainer;
        dictInferred?: boolean;
      } => ({
        elementType: undefined,
        keyType,
        valueType,
        ...(object.container.keyContainer === undefined ? {} : { keyContainer: object.container.keyContainer }),
        ...(object.container.valueContainer === undefined ? {} : { valueContainer: object.container.valueContainer }),
        ...(object.container.dictInferred === true ? { dictInferred: true } : {}),
      });
      const matchesKey = (): boolean => {
        const argument = args[0];
        if (argument === undefined) {
          return false;
        }
        if (untypedKey) {
          return [
            "int",
            "float",
            "string",
            "stringName",
            "nodePath",
            "bool",
            "null",
            "variant",
            "math",
            "packed",
            "class",
            "callable",
            "signal",
          ].includes(argument.type);
        }
        if (
          (keyType === "float" && (argument.type === "int" || argument.type === "enum")) ||
          ((keyType === "int" || keyType === "enum") && argument.type === "float") ||
          (keyType === "bool" && (argument.type === "int" || argument.type === "float"))
        ) {
          return true;
        }
        return sameType(argument, keyType, keyContainer);
      };
      const matchesValue = (argument: IrExpression | undefined): boolean => {
        if (argument === undefined) {
          return false;
        }
        if (untypedValue) {
          return ["int", "float", "string", "stringName", "nodePath", "bool", "null", "variant", "math", "packed", "array", "dict", "class", "callable", "signal"].includes(argument.type);
        }
        if (valueType === "array" || valueType === "dict") return argument.type === valueType;
        return sameType(argument, valueType, valueContainer);
      };
      const arrayOfKeys = (argument: IrExpression | undefined): boolean =>
        argument !== undefined &&
        argument.type === "array" &&
        (untypedKey ||
          (argument.container.elementType === keyType &&
            (argument.container.elementContainer === undefined ||
              sameContainerDetails(argument.container.elementContainer, object.container.keyContainer))) ||
          (keyType === "float" &&
            (argument.container.elementType === "int" || argument.container.elementType === "enum")));
      const sameDictionary = (argument: IrExpression | undefined): boolean =>
        argument !== undefined &&
        argument.type === "dict" &&
        (untypedKey ||
          (argument.container.keyType === keyType &&
            sameContainerDetails(argument.container.keyContainer, object.container.keyContainer))) &&
        (untypedValue ||
          (argument.container.valueType === valueType &&
            sameContainerDetails(argument.container.valueContainer, object.container.valueContainer)));
      switch (method) {
        case "keys":
          if (args.length !== 0) throw new UnsupportedError("Dictionary.keys takes no arguments", span);
          return {
            type: "array",
            container: {
              elementType: keyType,
              keyType: undefined,
              valueType: undefined,
              ...(object.container.keyContainer === undefined ? {} : { elementContainer: object.container.keyContainer }),
            },
          };
        case "values":
          if (args.length !== 0) throw new UnsupportedError("Dictionary.values takes no arguments", span);
          return {
            type: "array",
            container: {
              elementType: valueType,
              keyType: undefined,
              valueType: undefined,
              ...(object.container.valueContainer === undefined
                ? {}
                : { elementContainer: object.container.valueContainer }),
            },
          };
        case "has":
          if (args.length !== 1 || !matchesKey()) {
            throw new UnsupportedError("Dictionary.has expects one key", span);
          }
          return { type: "bool", container: NO_CONTAINER };
        case "get":
          if (
            args.length < 1 ||
            args.length > 2 ||
            !matchesKey() ||
            (args[1] !== undefined && !matchesValue(args[1]))
          ) {
            throw new UnsupportedError("Dictionary.get expects one key and an optional default value", span);
          }
          return { type: valueType, container: valueContainer };
        case "erase":
          if (args.length !== 1 || !matchesKey()) {
            throw new UnsupportedError("Dictionary.erase expects one key", span);
          }
          return { type: "bool", container: NO_CONTAINER };
        case "size":
          if (args.length !== 0) throw new UnsupportedError("Dictionary.size takes no arguments", span);
          return { type: "int", container: NO_CONTAINER };
        case "is_empty":
          if (args.length !== 0) throw new UnsupportedError("Dictionary.is_empty takes no arguments", span);
          return { type: "bool", container: NO_CONTAINER };
        case "merge":
          if (
            args.length < 1 ||
            args.length > 2 ||
            !sameDictionary(args[0]) ||
            (args[1] !== undefined && args[1].type !== "bool")
          ) {
            throw new UnsupportedError("Dictionary.merge expects a Dictionary and an optional bool", span);
          }
          return { type: "void", container: NO_CONTAINER };
        case "has_all":
          if (args.length !== 1 || !arrayOfKeys(args[0])) {
            throw new UnsupportedError("Dictionary.has_all expects an Array of keys", span);
          }
          return { type: "bool", container: NO_CONTAINER };
        case "find_key":
          if (args.length !== 1 || !matchesValue(args[0])) {
            throw new UnsupportedError("Dictionary.find_key expects one value of the dictionary value type", span);
          }
          return { type: keyType, container: keyContainer };
        case "duplicate":
          if (args.length > 1 || args.some((argument) => argument.type !== "bool")) {
            throw new UnsupportedError("Dictionary.duplicate expects an optional bool", span);
          }
          return { type: "dict", container: withValueContainer() };
        case "clear":
          if (args.length !== 0) throw new UnsupportedError("Dictionary.clear takes no arguments", span);
          return { type: "void", container: NO_CONTAINER };
        case "get_or_add":
          if (
            args.length < 1 ||
            args.length > 2 ||
            !matchesKey() ||
            (args[1] !== undefined && !matchesValue(args[1])) ||
            (args.length === 1 && valueType !== "null" && valueType !== "variant")
          ) {
            throw new UnsupportedError("Dictionary.get_or_add expects a key and a default value of the dictionary value type", span);
          }
          return { type: valueType, container: valueContainer };
        case "merged":
          if (
            args.length < 1 ||
            args.length > 2 ||
            !sameDictionary(args[0]) ||
            (args[1] !== undefined && args[1].type !== "bool")
          ) {
            throw new UnsupportedError("Dictionary.merged expects a Dictionary and an optional bool", span);
          }
          return { type: "dict", container: withValueContainer() };
        case "recursive_equal":
          if (args.length !== 2 || !sameDictionary(args[0]) || args[1]?.type !== "int") {
            throw new UnsupportedError("Dictionary.recursive_equal expects a Dictionary and an int recursion count", span);
          }
          return { type: "bool", container: NO_CONTAINER };
        case "duplicate_deep":
          if (args.length > 1 || (args[0] !== undefined && args[0].type !== "int")) {
            throw new UnsupportedError("Dictionary.duplicate_deep expects an optional int argument", span);
          }
          return { type: "dict", container: withValueContainer() };
        case "assign": {
          const source = args[0];
          if (args.length !== 1 || source === undefined || source.type !== "dict") {
            throw new UnsupportedError("Dictionary.assign expects one Dictionary argument", span);
          }
          return { type: "void", container: NO_CONTAINER };
        }
        case "set": {
          const key = args[0];
          const value = args[1];
          if (args.length !== 2 || key === undefined || value === undefined) {
            throw new UnsupportedError("Dictionary.set expects a key and a value", span);
          }
          if (untypedKey) {
            if (
              ![
                "int",
                "float",
                "string",
                "stringName",
                "nodePath",
                "bool",
                "null",
                "variant",
                "math",
                "packed",
                "class",
                "callable",
                "signal",
              ].includes(key.type)
            ) {
              throw new UnsupportedError(`untyped Dictionary keys of type '${key.type}' are unsupported`, span);
            }
          }
          if (untypedValue) {
            if (
              ![
                "int",
                "float",
                "string",
                "stringName",
                "nodePath",
                "bool",
                "null",
                "variant",
                "math",
                "packed",
                "array",
                "dict",
                "class",
                "callable",
                "signal",
              ].includes(value.type)
            ) {
              throw new UnsupportedError(
                `untyped Dictionary values of type '${value.type}' cannot be boxed into Variant`,
                value.span,
              );
            }
          }
          return { type: "bool", container: NO_CONTAINER };
        }
        case "hash":
          if (args.length !== 0) throw new UnsupportedError("Dictionary.hash takes no arguments", span);
          return { type: "int", container: NO_CONTAINER };
        case "is_read_only":
          if (args.length !== 0) throw new UnsupportedError("Dictionary.is_read_only takes no arguments", span);
          return { type: "bool", container: NO_CONTAINER };
        case "make_read_only":
          if (args.length !== 0) throw new UnsupportedError("Dictionary.make_read_only takes no arguments", span);
          return { type: "void", container: NO_CONTAINER };
        case "is_typed":
        case "is_typed_key":
        case "is_typed_value":
          if (args.length !== 0) throw new UnsupportedError(`Dictionary.${method} takes no arguments`, span);
          return { type: "bool", container: NO_CONTAINER };
        case "is_same_typed":
        case "is_same_typed_key":
        case "is_same_typed_value":
          if (args.length !== 1 || args[0]?.type !== "dict") {
            throw new UnsupportedError(`Dictionary.${method} expects one Dictionary argument`, span);
          }
          return { type: "bool", container: NO_CONTAINER };
        case "get_typed_key_builtin":
        case "get_typed_value_builtin":
          if (args.length !== 0) throw new UnsupportedError(`Dictionary.${method} takes no arguments`, span);
          return { type: "int", container: NO_CONTAINER };
        case "get_typed_key_class_name":
        case "get_typed_value_class_name":
          if (args.length !== 0) throw new UnsupportedError(`Dictionary.${method} takes no arguments`, span);
          return { type: "stringName", container: NO_CONTAINER };
        case "get_typed_key_script":
        case "get_typed_value_script":
          if (args.length !== 0) throw new UnsupportedError(`Dictionary.${method} takes no arguments`, span);
          return { type: "variant", container: NO_CONTAINER };
        case "sort":
          if (args.length !== 0) throw new UnsupportedError("Dictionary.sort takes no arguments", span);
          return { type: "void", container: NO_CONTAINER };
        default:
          throw new UnsupportedError(`Dictionary method '${method}' is outside P3/P12/P15`, span);
      }
    }
  return undefined;
}
