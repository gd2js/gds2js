import { isPrimitive, sameContainerDetails, sameType } from "../../helpers/type-utils.ts";
import { NO_CONTAINER } from "../../types.ts";
import { UnsupportedError } from "@gd2js/common";
import type { IrExpression } from "../../types.ts";
import type { ResolvedType } from "../state.ts";
import type { SourceSpan } from "@gd2js/common";
export function memberCallArray(
  object: IrExpression,
  method: string,
  args: readonly IrExpression[],
  span: SourceSpan,
): ResolvedType | undefined {
    if (object.type === "array") {
      const elementType = object.container.elementType ?? "null";
      const elementContainer = object.container.elementContainer ?? NO_CONTAINER;
      const untypedElement = object.container.elementType === "variant";
      const withElementContainer = (): {
        elementType: typeof elementType;
        keyType: undefined;
        valueType: undefined;
        elementContainer?: typeof elementContainer;
        arrayInferred?: boolean;
      } => ({
        elementType,
        keyType: undefined,
        valueType: undefined,
        ...(object.container.elementContainer === undefined ? {} : { elementContainer: object.container.elementContainer }),
        ...(object.container.arrayInferred === true ? { arrayInferred: true } : {}),
      });
      const matchesElement = (index = 0): boolean => {
        const argument = args[index];
        if (argument === undefined || argument.type === "void") return false;
        if (untypedElement) return true;
        if (
          (elementType === "float" && (argument.type === "int" || argument.type === "enum")) ||
          (elementType === "int" && argument.type === "float")
        ) {
          return true;
        }
        if (elementType === "array" || elementType === "dict") return argument.type === elementType;
        return sameType(argument, elementType, elementContainer);
      };
      const matchesElementAt = (index: number): boolean => matchesElement(index);
      const arrayOfElement = (argument: IrExpression | undefined): boolean =>
        argument !== undefined &&
        argument.type === "array" &&
        (untypedElement ||
          (argument.container.elementType === elementType &&
            sameContainerDetails(argument.container.elementContainer, object.container.elementContainer)));
      const callableInfo = (argument: IrExpression | undefined) =>
        argument?.type === "callable" ? argument.container : undefined;
      const matchesParam = (
        info: NonNullable<ReturnType<typeof callableInfo>>,
        index: number,
        type: string,
        container: ResolvedType["container"],
      ): boolean =>
        info.callableParams?.[index] === type &&
        (info.callableParamContainers?.[index] === undefined ||
          sameContainerDetails(info.callableParamContainers[index], container));
      const supportedCallbackElement = (type: string): boolean =>
        type !== "void" &&
        (isPrimitive(type as never) ||
          type === "math" ||
          type === "packed" ||
          type === "class" ||
          type === "array" ||
          type === "dict" ||
          type === "callable" ||
          type === "signal");

      const predicateReturningBool = (argument: IrExpression | undefined): boolean => {
        const info = callableInfo(argument);
        return (
          info !== undefined &&
          info.callableParams?.length === 1 &&
          matchesParam(info, 0, elementType, elementContainer) &&
          (info.callableReturn === "bool" || (untypedElement && info.callableReturn === "variant"))
        );
      };
      switch (method) {
        case "append":
        case "push_back":
          if (args.length !== 1 || !matchesElement()) {
            throw new UnsupportedError(`Array.${method} expects one element of the array type`, span);
          }
          return { type: "void", container: NO_CONTAINER };
        case "get":
          if (args.length !== 1 || args[0]?.type !== "int") {
            throw new UnsupportedError("Array.get expects one int index", span);
          }
          return { type: elementType, container: elementContainer };
        case "set":
          if (args.length !== 2 || args[0]?.type !== "int" || !matchesElementAt(1)) {
            throw new UnsupportedError("Array.set expects an int index and one element", span);
          }
          return { type: "void", container: NO_CONTAINER };
        case "reverse":
          if (args.length !== 0) throw new UnsupportedError("Array.reverse takes no arguments", span);
          return { type: "void", container: NO_CONTAINER };
        case "hash":
          if (args.length !== 0) throw new UnsupportedError("Array.hash takes no arguments", span);
          return { type: "int", container: NO_CONTAINER };
        case "pop_at":
          if (args.length !== 1 || args[0]?.type !== "int") {
            throw new UnsupportedError("Array.pop_at expects one int index", span);
          }
          return { type: elementType, container: elementContainer };
        case "assign":
          if (args.length !== 1 || args[0]?.type !== "array") {
            throw new UnsupportedError("Array.assign expects one Array argument", span);
          }
          return { type: "void", container: NO_CONTAINER };
        case "duplicate_deep":
          if (args.length !== 0) throw new UnsupportedError("Array.duplicate_deep takes no arguments", span);
          return { type: "array", container: withElementContainer() };
        case "find_custom":
        case "rfind_custom":
          if (
            args.length < 1 ||
            args.length > 2 ||
            !predicateReturningBool(args[0]) ||
            args.slice(1).some((argument) => argument.type !== "int")
          ) {
            throw new UnsupportedError(`Array.${method} expects a predicate callable and an optional int`, span);
          }
          return { type: "int", container: NO_CONTAINER };
        case "size":
        case "clear":
        case "sort":
          if (args.length !== 0) throw new UnsupportedError(`Array.${method} takes no arguments`, span);
          return { type: method === "size" ? "int" : "void", container: NO_CONTAINER };
        case "has":
        case "erase":
          if (args.length !== 1 || !matchesElement()) {
            throw new UnsupportedError(`Array.${method} expects one element of the array type`, span);
          }
          return { type: method === "has" ? "bool" : "void", container: NO_CONTAINER };
        case "front":
        case "back":
        case "pop_back":
          if (args.length !== 0) throw new UnsupportedError(`Array.${method} takes no arguments`, span);
          return { type: elementType, container: elementContainer };
        case "push_front":
        case "fill":
          if (args.length !== 1 || !matchesElement()) {
            throw new UnsupportedError(`Array.${method} expects one element of the array type`, span);
          }
          return { type: "void", container: NO_CONTAINER };
        case "pop_front":
        case "min":
        case "max":
          if (args.length !== 0) throw new UnsupportedError(`Array.${method} takes no arguments`, span);
          return { type: elementType, container: elementContainer };
        case "insert":
          if (args.length !== 2 || args[0]?.type !== "int" || !matchesElementAt(1)) {
            throw new UnsupportedError("Array.insert expects an int position and one element", span);
          }
          return { type: "int", container: NO_CONTAINER };
        case "remove_at":
          if (args.length !== 1 || args[0]?.type !== "int") {
            throw new UnsupportedError("Array.remove_at expects one int argument", span);
          }
          return { type: "void", container: NO_CONTAINER };
        case "resize":
          if (args.length !== 1 || args[0]?.type !== "int") {
            throw new UnsupportedError("Array.resize expects one int argument", span);
          }
          return { type: "int", container: NO_CONTAINER };
        case "count":
          if (args.length !== 1 || !matchesElement()) {
            throw new UnsupportedError("Array.count expects one element of the array type", span);
          }
          return { type: "int", container: NO_CONTAINER };
        case "rfind":
          if (
            args.length < 1 ||
            args.length > 2 ||
            !matchesElementAt(0) ||
            args.slice(1).some((argument) => argument.type !== "int")
          ) {
            throw new UnsupportedError("Array.rfind expects one element and an optional int", span);
          }
          return { type: "int", container: NO_CONTAINER };
        case "find":
          if (
            args.length < 1 ||
            args.length > 2 ||
            !matchesElementAt(0) ||
            args.slice(1).some((argument) => argument.type !== "int")
          ) {
            throw new UnsupportedError("Array.find expects one element and an optional int", span);
          }
          return { type: "int", container: NO_CONTAINER };
        case "is_typed":
        case "is_read_only":
          if (args.length !== 0) throw new UnsupportedError(`Array.${method} takes no arguments`, span);
          return { type: "bool", container: NO_CONTAINER };
        case "make_read_only":
          if (args.length !== 0) throw new UnsupportedError("Array.make_read_only takes no arguments", span);
          return { type: "void", container: NO_CONTAINER };
        case "is_same_typed":
          if (args.length !== 1 || args[0]?.type !== "array") {
            throw new UnsupportedError("Array.is_same_typed expects one Array argument", span);
          }
          return { type: "bool", container: NO_CONTAINER };
        case "get_typed_builtin":
          if (args.length !== 0) throw new UnsupportedError("Array.get_typed_builtin takes no arguments", span);
          return { type: "int", container: NO_CONTAINER };
        case "get_typed_class_name":
          if (args.length !== 0) throw new UnsupportedError("Array.get_typed_class_name takes no arguments", span);
          return { type: "stringName", container: NO_CONTAINER };
        case "get_typed_script":
          if (args.length !== 0) throw new UnsupportedError("Array.get_typed_script takes no arguments", span);
          return { type: "variant", container: NO_CONTAINER };
        case "slice":
          if (
            args.length < 1 ||
            args.length > 4 ||
            args[0]?.type !== "int" ||
            args.slice(1, 3).some((argument) => argument.type !== "int" && argument.type !== undefined) ||
            (args[3] !== undefined && args[3].type !== "bool")
          ) {
            throw new UnsupportedError("Array.slice expects int indices and an optional bool", span);
          }
          return { type: "array", container: withElementContainer() };
        case "duplicate":
          if (args.length > 1 || args.some((argument) => argument.type !== "bool")) {
            throw new UnsupportedError("Array.duplicate expects an optional bool", span);
          }
          return { type: "array", container: withElementContainer() };
        case "append_array":
          if (args.length !== 1 || !arrayOfElement(args[0])) {
            throw new UnsupportedError("Array.append_array expects an Array of the same element type", span);
          }
          return { type: "void", container: NO_CONTAINER };
        case "is_empty":
          if (args.length !== 0) throw new UnsupportedError("Array.is_empty takes no arguments", span);
          return { type: "bool", container: NO_CONTAINER };
        case "all":
        case "any":
        case "filter":
          if (args.length !== 1 || !predicateReturningBool(args[0])) {
            throw new UnsupportedError(`Array.${method} expects a Callable(element: T) -> bool`, span);
          }
          return {
            type: method === "filter" ? "array" : "bool",
            container: method === "filter" ? withElementContainer() : NO_CONTAINER,
          };
        case "map": {
          const info = callableInfo(args[0]);
          const returnType = info?.callableReturn;
          if (
            args.length !== 1 ||
            info === undefined ||
            info.callableParams?.length !== 1 ||
            !matchesParam(info, 0, elementType, elementContainer) ||
            returnType === undefined ||
            !supportedCallbackElement(returnType)
          ) {
            throw new UnsupportedError("Array.map expects a Callable(element: T) -> V", span);
          }
          const returnContainer = info.callableReturnContainer ?? NO_CONTAINER;
          return {
            type: "array",
            container: {
              elementType: returnType,
              keyType: undefined,
              valueType: undefined,
              arrayInferred: true,
              ...(["math", "packed", "class", "array", "dict"].includes(returnType)
                ? { elementContainer: returnContainer }
                : {}),
            },
          };
        }
        case "reduce": {
          const info = callableInfo(args[0]);
          const accumulatorArgument = args[1];
          const accumulatorType = accumulatorArgument?.type;
          const accumulatorContainer = accumulatorArgument?.container ?? NO_CONTAINER;
          if (
            args.length !== 2 ||
            info === undefined ||
            info.callableParams?.length !== 2 ||
            accumulatorType === undefined ||
            !supportedCallbackElement(accumulatorType) ||
            !matchesParam(info, 0, accumulatorType, accumulatorContainer) ||
            !matchesParam(info, 1, elementType, elementContainer) ||
            info.callableReturn !== accumulatorType ||
            (info.callableReturnContainer !== undefined &&
              !sameContainerDetails(info.callableReturnContainer, accumulatorContainer))
          ) {
            throw new UnsupportedError("Array.reduce expects a Callable(accumulator, element) and an initial value", span);
          }
          return { type: accumulatorType, container: accumulatorContainer };
        }
        case "bsearch":
          if (
            args.length < 1 ||
            args.length > 2 ||
            !matchesElement() ||
            (args[1] !== undefined && args[1].type !== "bool")
          ) {
            throw new UnsupportedError("Array.bsearch expects one element and an optional bool", span);
          }
          return { type: "int", container: NO_CONTAINER };
        case "bsearch_custom": {
          const info = callableInfo(args[1]);
          if (
            args.length < 2 ||
            args.length > 3 ||
            !matchesElement() ||
            info === undefined ||
            info.callableParams?.length !== 2 ||
            !matchesParam(info, 0, elementType, elementContainer) ||
            !matchesParam(info, 1, elementType, elementContainer) ||
            (info.callableReturn !== "bool" && !(untypedElement && info.callableReturn === "variant")) ||
            (args[2] !== undefined && args[2].type !== "bool")
          ) {
            throw new UnsupportedError(
              "Array.bsearch_custom expects one element, a Callable(element, element) -> bool and an optional bool",
              span,
            );
          }
          return { type: "int", container: NO_CONTAINER };
        }
        case "sort_custom": {
          const info = callableInfo(args[0]);
          if (
            args.length !== 1 ||
            info === undefined ||
            info.callableParams?.length !== 2 ||
            !matchesParam(info, 0, elementType, elementContainer) ||
            !matchesParam(info, 1, elementType, elementContainer) ||
            (info.callableReturn !== "bool" && !(untypedElement && info.callableReturn === "variant"))
          ) {
            throw new UnsupportedError("Array.sort_custom expects a Callable(element, element) -> bool", span);
          }
          return { type: "void", container: NO_CONTAINER };
        }
        case "pick_random":
          if (args.length !== 0) throw new UnsupportedError("Array.pick_random takes no arguments", span);
          return { type: elementType, container: elementContainer };
        case "shuffle":
          if (args.length !== 0) throw new UnsupportedError("Array.shuffle takes no arguments", span);
          return { type: "void", container: NO_CONTAINER };
        default:
          throw new UnsupportedError(`Array method '${method}' is outside P3/P12/P15`, span);
      }
    }
  return undefined;
}
