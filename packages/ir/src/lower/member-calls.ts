import { sameType } from "../helpers/type-utils.ts";
import { NO_CONTAINER } from "../types.ts";
import { BuiltinsLowering } from "./builtins.ts";
import { memberCallArray } from "./member-calls/array.ts";
import { memberCallDict } from "./member-calls/dict.ts";
import { memberCallHost } from "./member-calls/host.ts";
import { memberCallMath } from "./member-calls/math.ts";
import { memberCallNodePath } from "./member-calls/node-path.ts";
import { memberCallPacked } from "./member-calls/packed.ts";
import { memberCallSignal } from "./member-calls/signal.ts";
import { memberCallString } from "./member-calls/string.ts";
import { UnsupportedError } from "@gd2js/common";
import type { IrExpression } from "../types.ts";
import type { ResolvedType } from "./state.ts";
import type { SourceSpan } from "@gd2js/common";
export abstract class MemberCallsLowering extends BuiltinsLowering {
  protected memberCallResult(object: IrExpression, method: string, args: readonly IrExpression[], span: SourceSpan): ResolvedType {
    const resultNodePath = memberCallNodePath(object, method, args, span);
    if (resultNodePath !== undefined) return resultNodePath;
    const resultString = memberCallString(object, method, args, span);
    if (resultString !== undefined) return resultString;
    const resultArray = memberCallArray(object, method, args, span);
    if (resultArray !== undefined) return resultArray;
    const resultDict = memberCallDict(object, method, args, span);
    if (resultDict !== undefined) return resultDict;
    const resultMath = memberCallMath(object, method, args, span);
    if (resultMath !== undefined) return resultMath;
    const resultPacked = memberCallPacked(object, method, args, span);
    if (resultPacked !== undefined) return resultPacked;
    const resultHost = memberCallHost(object, method, args, span);
    if (resultHost !== undefined) return resultHost;
    const resultSignal = memberCallSignal(object, method, args, span);
    if (resultSignal !== undefined) return resultSignal;
    if (object.type === "class") {
      const className = object.container.className;
      if (className === undefined) {
        throw new UnsupportedError("class type is missing its name", span);
      }
      const resolved = this.lookupMethod(className, method);
      if (resolved === undefined) {
        throw new UnsupportedError(`class '${className}' has no method '${method}'`, span);
      }
      const methodFixed = this.fixedParams(resolved.params);
      const methodHasRest = this.hasRestParam(resolved.params);
      const requiredArgs = methodFixed.filter((param) => param.defaultValue === undefined).length;
      if (args.length < requiredArgs || (!methodHasRest && args.length > methodFixed.length)) {
        throw new UnsupportedError(
          `method '${method}' expects ${String(requiredArgs)}-${methodHasRest ? "*" : String(methodFixed.length)} arguments`,
          span,
        );
      }
      for (let index = 0; index < args.length; index += 1) {
        const expected = methodFixed[index];
        const actual = args[index];
        if (expected === undefined) {
          if (methodHasRest) continue;
          throw new UnsupportedError(`argument ${String(index + 1)} has the wrong type for '${method}'`, span);
        }
        if (actual === undefined || !sameType(actual, expected.type, expected.container)) {
          throw new UnsupportedError(`argument ${String(index + 1)} has the wrong type for '${method}'`, span);
        }
      }
      return { type: resolved.returnType, container: resolved.returnContainer };
    }
    if (object.type === "callable") {
      const expected = object.container.callableParams;
      const callableRest = object.container.callableRest === true;
      if (expected === undefined) {
        if (method === "call") {
          return {
            type: object.container.callableReturn ?? "variant",
            container: object.container.callableReturnContainer ?? NO_CONTAINER,
          };
        }
        if (method === "bind" || method === "unbind") {
          if (method === "unbind" && (args.length !== 1 || args[0]?.type !== "int")) {
            throw new UnsupportedError("Callable.unbind expects one int argument", span);
          }
          return { type: "callable", container: NO_CONTAINER };
        }
        if (method === "bindv") {
          if (args.length !== 1 || args[0]?.type !== "array") {
            throw new UnsupportedError("Callable.bindv expects one Array argument", span);
          }
          return { type: "callable", container: NO_CONTAINER };
        }
        if (method === "callv") {
          if (args.length !== 1 || args[0]?.type !== "array") {
            throw new UnsupportedError("Callable.callv expects one Array argument", span);
          }
          return {
            type: object.container.callableReturn ?? "variant",
            container: object.container.callableReturnContainer ?? NO_CONTAINER,
          };
        }
        if (method === "call_deferred") {
          return { type: "void", container: NO_CONTAINER };
        }
        if (
          method === "get_method" ||
          method === "get_argument_count" ||
          method === "get_bound_arguments" ||
          method === "get_bound_arguments_count" ||
          method === "get_unbound_arguments_count" ||
          method === "get_object" ||
          method === "get_object_id" ||
          method === "is_null" ||
          method === "is_valid" ||
          method === "is_custom" ||
          method === "is_standard" ||
          method === "hash"
        ) {
          if (args.length !== 0) throw new UnsupportedError(`Callable.${method} takes no arguments`, span);
          if (method === "get_method") return { type: "stringName", container: NO_CONTAINER };
          if (
            method === "get_argument_count" ||
            method === "get_bound_arguments_count" ||
            method === "get_unbound_arguments_count" ||
            method === "get_object_id" ||
            method === "hash"
          ) {
            return { type: "int", container: NO_CONTAINER };
          }
          if (method === "get_object") return { type: "variant", container: NO_CONTAINER };
          if (method === "get_bound_arguments") {
            return {
              type: "array",
              container: { elementType: "variant", keyType: undefined, valueType: undefined },
            };
          }
          return { type: "bool", container: NO_CONTAINER };
        }
        throw new UnsupportedError(`Callable method '${method}' is outside P5`, span);
      }
      if (method === "call" || method === "call_deferred") {
        const required = object.container.callableRequired ?? expected.length;
        if (args.length < required || (!callableRest && args.length > expected.length)) {
          throw new UnsupportedError(
            `Callable.call expects ${String(required)}-${callableRest ? "*" : String(expected.length)} arguments`,
            span,
          );
        }
        for (let index = 0; index < args.length; index += 1) {
          const expectedType = expected[index];
          if (expectedType === undefined) {
            if (callableRest) continue;
            throw new UnsupportedError(`argument ${String(index + 1)} has the wrong type for Callable.call`, span);
          }
          if (expectedType !== "variant" && args[index]?.type !== expectedType) {
            throw new UnsupportedError(`argument ${String(index + 1)} has the wrong type for Callable.call`, span);
          }
        }
        if (method === "call_deferred") return { type: "void", container: NO_CONTAINER };
        return {
          type: object.container.callableReturn ?? "void",
          container: object.container.callableReturnContainer ?? NO_CONTAINER,
        };
      }
      const boundCallableContainer = (boundCount: number): ResolvedType["container"] => {
        const remaining = expected.slice(0, expected.length - boundCount);
        const remainingContainers = (
          object.container.callableParamContainers ?? expected.map(() => NO_CONTAINER)
        ).slice(0, expected.length - boundCount);
        const names = (object.container.callableParamNames ?? expected.map((_, index) => `arg${String(index)}`)).slice(
          0,
          expected.length - boundCount,
        );
        const remainingRequired = Math.min(object.container.callableRequired ?? remaining.length, remaining.length);
        return {
          elementType: undefined,
          keyType: undefined,
          valueType: undefined,
          callableParams: remaining,
          callableParamContainers: remainingContainers,
          callableParamNames: names,
          ...(remainingRequired < remaining.length ? { callableRequired: remainingRequired } : {}),
          ...(object.container.callableReturn === undefined ? {} : { callableReturn: object.container.callableReturn }),
          ...(object.container.callableReturnContainer === undefined
            ? {}
            : { callableReturnContainer: object.container.callableReturnContainer }),
        };
      };
      if (method === "bind") {
        if (callableRest) {
          throw new UnsupportedError("Callable.bind is not supported for variadic callables", span);
        }
        if (args.length > expected.length) {
          throw new UnsupportedError(`Callable.bind can bind at most ${String(expected.length)} arguments`, span);
        }
        const bindStart = expected.length - args.length;
        for (let index = 0; index < args.length; index += 1) {
          if (expected[bindStart + index] !== "variant" && args[index]?.type !== expected[bindStart + index]) {
            throw new UnsupportedError(`argument ${String(index + 1)} has the wrong type for Callable.bind`, span);
          }
        }
        return { type: "callable", container: boundCallableContainer(args.length) };
      }
      if (method === "bindv") {
        const arrayArg = args[0];
        if (args.length !== 1 || arrayArg?.type !== "array") {
          throw new UnsupportedError("Callable.bindv expects one Array argument", span);
        }
        if (callableRest) {
          throw new UnsupportedError("Callable.bindv is not supported for variadic callables", span);
        }
        if (arrayArg.kind !== "arrayLiteral") {
          return { type: "callable", container: NO_CONTAINER };
        }
        const items = arrayArg.items;
        if (items.length > expected.length) {
          throw new UnsupportedError(`Callable.bindv can bind at most ${String(expected.length)} arguments`, span);
        }
        const bindStart = expected.length - items.length;
        for (let index = 0; index < items.length; index += 1) {
          if (expected[bindStart + index] !== "variant" && items[index]?.type !== expected[bindStart + index]) {
            throw new UnsupportedError(`argument ${String(index + 1)} has the wrong type for Callable.bindv`, span);
          }
        }
        return { type: "callable", container: boundCallableContainer(items.length) };
      }
      if (method === "unbind") {
        if (args.length !== 1 || args[0]?.type !== "int") {
          throw new UnsupportedError("Callable.unbind expects one int argument", span);
        }
        if (callableRest) {
          return { type: "callable", container: { ...object.container } };
        }
        const countArg = args[0];
        if (countArg.kind !== "intLiteral" || countArg.value < 0) {
          return { type: "callable", container: NO_CONTAINER };
        }
        const extra = countArg.value;
        const newParams = [...expected, ...Array.from({ length: extra }, () => "variant" as const)];
        const newContainers = [
          ...(object.container.callableParamContainers ?? expected.map(() => NO_CONTAINER)),
          ...Array.from({ length: extra }, () => NO_CONTAINER),
        ];
        const newNames = [
          ...(object.container.callableParamNames ?? expected.map((_, index) => `arg${String(index)}`)),
          ...Array.from({ length: extra }, (_, index) => `$unbound${String(index)}`),
        ];
        const newRequired = (object.container.callableRequired ?? expected.length) + extra;
        return {
          type: "callable",
          container: {
            elementType: undefined,
            keyType: undefined,
            valueType: undefined,
            callableParams: newParams,
            callableParamContainers: newContainers,
            callableParamNames: newNames,
            ...(newRequired < newParams.length ? { callableRequired: newRequired } : {}),
            ...(object.container.callableReturn === undefined ? {} : { callableReturn: object.container.callableReturn }),
            ...(object.container.callableReturnContainer === undefined
              ? {}
              : { callableReturnContainer: object.container.callableReturnContainer }),
          },
        };
      }
      if (method === "callv") {
        if (args.length !== 1 || args[0]?.type !== "array") {
          throw new UnsupportedError("Callable.callv expects one Array argument", span);
        }
        return {
          type: object.container.callableReturn ?? "void",
          container: object.container.callableReturnContainer ?? NO_CONTAINER,
        };
      }
      if (method === "get_method") {
        if (args.length !== 0) throw new UnsupportedError("Callable.get_method takes no arguments", span);
        return { type: "stringName", container: NO_CONTAINER };
      }
      if (
        method === "get_argument_count" ||
        method === "get_bound_arguments_count" ||
        method === "get_unbound_arguments_count" ||
        method === "get_object_id" ||
        method === "hash"
      ) {
        if (args.length !== 0) throw new UnsupportedError(`Callable.${method} takes no arguments`, span);
        return { type: "int", container: NO_CONTAINER };
      }
      if (method === "get_object") {
        if (args.length !== 0) throw new UnsupportedError("Callable.get_object takes no arguments", span);
        return { type: "variant", container: NO_CONTAINER };
      }
      if (method === "is_null" || method === "is_valid" || method === "is_custom" || method === "is_standard") {
        if (args.length !== 0) throw new UnsupportedError(`Callable.${method} takes no arguments`, span);
        return { type: "bool", container: NO_CONTAINER };
      }
      if (method === "get_bound_arguments") {
        if (args.length !== 0) throw new UnsupportedError("Callable.get_bound_arguments takes no arguments", span);
        return {
          type: "array",
          container: { elementType: "variant", keyType: undefined, valueType: undefined },
        };
      }
      throw new UnsupportedError(`Callable method '${method}' is outside P5`, span);
    }
    if (object.type === "variant") {
      if (method === "call" || method === "bind") {
        return { type: "variant", container: NO_CONTAINER };
      }
      if (method === "callv") {
        if (args.length === 1) {
          if (args[0]?.type !== "array") {
            throw new UnsupportedError("Callable.callv expects one Array argument", span);
          }
          return { type: "variant", container: NO_CONTAINER };
        }
        if (
          args.length !== 2 ||
          (args[0]?.type !== "string" && args[0]?.type !== "stringName") ||
          args[1]?.type !== "array"
        ) {
          throw new UnsupportedError("Object.callv expects a method name and an Array argument", span);
        }
        return { type: "variant", container: NO_CONTAINER };
      }
      return { type: "variant", container: NO_CONTAINER };
    }
    throw new UnsupportedError(`member calls on '${object.type}' are outside P5`, span);
  }
}
