import { GLOBAL_BUILTINS, GLOBAL_CONSTANTS, GLOBAL_INT_CONSTANTS } from "../constants/builtins.ts";
import { FILE_MODE_VALUES, HOST_NAMESPACES, MATH_TYPE_NAMES, OS_SYSTEM_DIR_VALUES, PACKED_TYPE_NAMES, VECTOR_AXIS_VALUES, VECTOR_CONSTANT_VALUES } from "../constants/runtime.ts";
import { isRectMathKind, mathContainer, mathFields } from "../helpers/math.ts";
import { packedElementResolved, packedMathKind } from "../helpers/packed.ts";
import { hasValueReturn, isNumeric, sameType } from "../helpers/type-utils.ts";
import { valueCopy } from "../helpers/values.ts";
import { NO_CONTAINER } from "../types.ts";
import { BuiltinLowering } from "./builtins.ts";
import { UnsupportedError } from "@gd2js/common";
import type { IrAssignmentTarget, IrExpression, IrIfBranch, IrParam, IrStatement, IrType } from "../types.ts";
import type { PatternBinding, ResolvedType } from "./state.ts";
import type { SourceSpan } from "@gd2js/common";
import type { CstExpression, CstPattern, CstStatement } from "@gd2js/parser";
export abstract class ExpressionLowering extends BuiltinLowering {
  protected variantNull(span: SourceSpan): IrExpression {
    return {
      kind: "box",
      value: { kind: "nullLiteral", type: "null", container: NO_CONTAINER, span },
      sourceType: "null",
      type: "variant",
      container: NO_CONTAINER,
      span,
    };
  }

  protected lowerExpressionFor(expression: CstExpression, expected: ResolvedType | undefined): IrExpression {
    if (expected !== undefined && expression.kind === "arrayLiteral" && expected.type === "array") {
      if (expression.items.length === 0) {
        return { kind: "arrayLiteral", items: [], type: "array", container: expected.container, span: expression.span };
      }
      if (expected.container.elementType === "variant") {
        const items = expression.items.map((item) => {
          const lowered = this.lowerExpression(item);
          if (!["int", "float", "string", "bool", "null", "variant", "array", "dict", "math", "packed"].includes(lowered.type)) {
            throw new UnsupportedError(`untyped Array literal elements of type '${lowered.type}' cannot be boxed into Variant`, item.span);
          }
          return lowered;
        });
        return { kind: "arrayLiteral", items, type: "array", container: expected.container, span: expression.span };
      }
    }
    if (expected !== undefined && expression.kind === "dictLiteral" && expected.type === "dict") {
      if (expression.entries.length === 0) {
        return { kind: "dictLiteral", entries: [], type: "dict", container: expected.container, span: expression.span };
      }
      const keyType = expected.container.keyType;
      const valueType = expected.container.valueType;
      if (keyType === "variant" || valueType === "variant") {
        const entries = expression.entries.map((entry) => {
          let key = this.lowerExpression(entry.key);
          if (keyType === "variant") {
            if (!["int", "string", "stringName", "nodePath"].includes(key.type)) {
              throw new UnsupportedError("untyped Dictionary keys must be int or String", entry.key.span);
            }
          } else if (keyType !== undefined) {
            key = this.coerce(key, { type: keyType, container: NO_CONTAINER }, entry.key.span);
          }
          let value = this.lowerExpression(entry.value);
          if (valueType === "variant") {
            if (!["int", "float", "string", "bool", "null", "variant", "array", "dict", "math", "packed"].includes(value.type)) {
              throw new UnsupportedError(
                `untyped Dictionary values of type '${value.type}' cannot be boxed into Variant`,
                entry.value.span,
              );
            }
          } else if (valueType !== undefined) {
            value = this.coerce(value, { type: valueType, container: NO_CONTAINER }, entry.value.span);
          }
          return { key, value };
        });
        return { kind: "dictLiteral", entries, type: "dict", container: expected.container, span: expression.span };
      }
    }
    return this.lowerExpression(expression);
  }

  lowerExpression(expression: CstExpression): IrExpression {
    switch (expression.kind) {
      case "intLiteral": {
        const value = Number(expression.value);
        if (!Number.isSafeInteger(value)) {
          throw new UnsupportedError("integer literal is outside the safe range", expression.span);
        }
        return { kind: "intLiteral", value, type: "int", container: NO_CONTAINER, span: expression.span };
      }
      case "floatLiteral":
        return { kind: "floatLiteral", value: Number(expression.value), type: "float", container: NO_CONTAINER, span: expression.span };
      case "stringLiteral":
        return {
          kind: "stringLiteral",
          value: expression.value,
          type: expression.stringKind === "stringName" ? "stringName" : expression.stringKind === "nodePath" ? "nodePath" : "string",
          container: NO_CONTAINER,
          span: expression.span,
        };
      case "boolLiteral":
        return { kind: "boolLiteral", value: expression.value, type: "bool", container: NO_CONTAINER, span: expression.span };
      case "nullLiteral":
        return { kind: "nullLiteral", type: "null", container: NO_CONTAINER, span: expression.span };
      case "identifier": {
        if (expression.name === "self") {
          const className = this.currentClass;
          if (className === undefined) {
            throw new UnsupportedError("'self' is only valid inside a class method", expression.span);
          }
          if (this.currentStatic) {
            throw new UnsupportedError("'self' is not available in static contexts", expression.span);
          }
          return this.instanceReference(className, expression.span);
        }
        for (let index = this.expressionOverrides.length - 1; index >= 0; index -= 1) {
          const override = this.expressionOverrides[index]?.get(expression.name);
          if (override !== undefined) {
            return override;
          }
        }
        const intConstant = GLOBAL_INT_CONSTANTS[expression.name] ?? this.anonymousEnumValues.get(expression.name);
        if (intConstant !== undefined) {
          return { kind: "intLiteral", value: intConstant, type: "int", container: NO_CONTAINER, span: expression.span };
        }
        if (GLOBAL_CONSTANTS.includes(expression.name)) {
          return {
            kind: "call",
            callee: expression.name,
            args: [],
            builtin: true,
            type: "float",
            container: NO_CONTAINER,
            span: expression.span,
          };
        }
        const binding = this.findBinding(expression.name);
        if (binding !== undefined) {
          if (binding.propertyGlobal === true) {
            if (binding.propertyGetter !== undefined) {
              return {
                kind: "call",
                callee: binding.propertyGetter,
                args: [],
                builtin: false,
                type: binding.type,
                container: binding.container,
                span: expression.span,
              };
            }
            return {
              kind: "variableRef",
              name: `$prop_${expression.name}`,
              slot: -1,
              type: binding.type,
              container: binding.container,
              span: expression.span,
            };
          }
          if (binding.propertyGetter !== undefined && binding.propertyOwner !== undefined) {
            return {
              kind: "memberCall",
              object:
                binding.staticOwner !== undefined
                  ? this.classReference(binding.staticOwner, expression.span)
                  : this.instanceReference(binding.propertyOwner, expression.span),
              method: binding.propertyGetter,
              args: [],
              type: binding.type,
              container: binding.container,
              span: expression.span,
            };
          }
          return {
            kind: "variableRef",
            name: binding.emitName ?? expression.name,
            slot: binding.slot,
            type: binding.type,
            container: binding.container,
            ...(binding.staticOwner === undefined ? {} : { staticOwner: binding.staticOwner }),
            span: expression.span,
          };
        }
        if (this.currentClass !== undefined) {
          const method = this.lookupMethod(this.currentClass, expression.name);
          if (method !== undefined) {
            if (method.static === true) {
              return this.callableRef(expression.name, method, expression.span, { className: this.currentClass });
            }
            if (this.currentStatic) {
              throw new UnsupportedError(`instance method '${expression.name}' cannot be referenced from a static context`, expression.span);
            }
            return this.callableRef(expression.name, method, expression.span, {
              receiver: this.instanceReference(this.currentClass, expression.span),
            });
          }
        }
        const signature = this.signatures.get(expression.name);
        if (signature !== undefined) {
          return this.callableRef(expression.name, signature, expression.span);
        }
        throw new UnsupportedError(`unknown identifier '${expression.name}'`, expression.span);
      }
      case "call": {
        if (expression.callee.kind !== "identifier") {
          throw new UnsupportedError("only direct calls are supported", expression.span);
        }
        const name = expression.callee.name;
        const builtin = GLOBAL_BUILTINS.includes(name);
        const packedKindForCtor = builtin ? PACKED_TYPE_NAMES[name] : undefined;
        const packedMathForCtor = packedKindForCtor === undefined ? undefined : packedMathKind(packedKindForCtor);
        const singleCstArg = expression.args.length === 1 ? expression.args[0] : undefined;
        let expectedArgs: readonly IrParam[] | undefined;
        if (!builtin) {
          if (name === "super" && this.currentClass !== undefined && this.currentMethod !== undefined) {
            expectedArgs = this.lookupBaseMethod(this.currentClass, this.currentMethod)?.params;
          } else {
            expectedArgs =
              this.signatures.get(name)?.params ??
              (this.currentClass === undefined ? undefined : this.lookupMethod(this.currentClass, name)?.params);
          }
        }
        let loweredArgs: IrExpression[];
        if (
          packedKindForCtor !== undefined &&
          packedMathForCtor !== undefined &&
          singleCstArg !== undefined &&
          singleCstArg.kind === "arrayLiteral"
        ) {
          const items = singleCstArg.items.map((item) => this.lowerExpression(item));
          const firstItem = items[0];
          if (firstItem === undefined) {
            loweredArgs = [
              {
                kind: "mathList",
                items,
                type: "array",
                container: { elementType: undefined, keyType: undefined, valueType: undefined, mathKind: packedMathForCtor },
                span: singleCstArg.span,
              },
            ];
          } else {
            const itemMathKind = firstItem.type === "math" ? firstItem.container.mathKind : undefined;
            if (
              itemMathKind === undefined ||
              !items.every((item) => item.type === "math" && item.container.mathKind === itemMathKind)
            ) {
              throw new UnsupportedError(`${name} expects an array of ${packedMathForCtor} values`, singleCstArg.span);
            }
            loweredArgs = [
              {
                kind: "mathList",
                items,
                type: "array",
                container: { elementType: undefined, keyType: undefined, valueType: undefined, mathKind: itemMathKind },
                span: singleCstArg.span,
              },
            ];
          }
        } else {
          loweredArgs = expression.args.map((arg, index) => {
            return this.lowerExpressionFor(arg, this.callArgumentType(expectedArgs, index));
          });
        }
        if (!builtin && name === "super") {
          const className = this.currentClass;
          const methodName = this.currentMethod;
          if (className === undefined || methodName === undefined) {
            throw new UnsupportedError("'super' is only valid inside a class method", expression.span);
          }
          const baseClass = this.classInfos.get(className)?.extendsName;
          if (baseClass === undefined) {
            throw new UnsupportedError(`class '${className}' has no base class for 'super'`, expression.span);
          }
          const baseMethod = this.lookupBaseMethod(className, methodName);
          if (baseMethod === undefined) {
            throw new UnsupportedError(`base class has no method '${methodName}' for 'super'`, expression.span);
          }
          const object = this.superReference(baseClass, expression.span);
          const result = this.memberCallResult(object, methodName, loweredArgs, expression.span);
          return {
            kind: "memberCall",
            object,
            method: methodName,
            args: loweredArgs,
            type: result.type,
            container: result.container,
            span: expression.span,
          };
        }
        const signature = this.signatures.get(name);
        if (!builtin && signature === undefined) {
          const className = this.currentClass;
          if (className !== undefined) {
            const method = this.lookupMethod(className, name);
            if (method !== undefined) {
              const object =
                method.static === true ? this.classReference(className, expression.span) : this.instanceReference(className, expression.span);
              const methodArgs = this.coerceCallArguments(loweredArgs, method.params);
              const result = this.memberCallResult(object, name, methodArgs, expression.span);
              return {
                kind: "memberCall",
                object,
                method: name,
                args: methodArgs,
                type: result.type,
                container: result.container,
                span: expression.span,
              };
            }
          }
          throw new UnsupportedError(`unknown function '${name}'`, expression.span);
        }
        const args = builtin
          ? this.normalizeBuiltinArgs(name, loweredArgs, expression.span)
          : loweredArgs.map((argument, index) => {
              const target = this.callArgumentType(signature?.params, index);
              if (target === undefined) {
                return argument;
              }
              const coerced = this.coerce(argument, target, argument.span);
              return valueCopy(coerced, argument.span);
            });
        const result = builtin ? this.builtinResult(name, args, expression.span) : { type: signature?.returnType ?? "void", container: NO_CONTAINER };
        return {
          kind: "call",
          callee: name,
          args,
          builtin,
          type: result.type,
          container: result.container,
          span: expression.span,
        };
      }
      case "arrayLiteral": {
        const items = expression.items.map((item) => this.lowerExpression(item));
        const first = items[0];
        if (first === undefined) {
          return {
            kind: "arrayLiteral",
            items: [],
            type: "array",
            container: { elementType: "variant", keyType: undefined, valueType: undefined },
            span: expression.span,
          };
        }
        if (!items.every((item) => item.type === first.type)) {
          for (const item of items) {
            if (!["int", "float", "string", "bool", "null", "variant", "array", "dict", "math", "packed"].includes(item.type)) {
              throw new UnsupportedError(`array elements of type '${item.type}' cannot be boxed into Variant`, item.span);
            }
          }
          return {
            kind: "arrayLiteral",
            items,
            type: "array",
            container: { elementType: "variant", keyType: undefined, valueType: undefined },
            span: expression.span,
          };
        }
        if (first.type === "packed" || first.type === "math") {
          throw new UnsupportedError("arrays of value types are outside P13", expression.span);
        }
        return {
          kind: "arrayLiteral",
          items,
          type: "array",
          container: { elementType: first.type, keyType: undefined, valueType: undefined },
          span: expression.span,
        };
      }
      case "dictLiteral": {
        const entries = expression.entries.map((entry) => ({
          key: this.lowerExpression(entry.key),
          value: this.lowerExpression(entry.value),
        }));
        const first = entries[0];
        if (first === undefined) {
          return {
            kind: "dictLiteral",
            entries: [],
            type: "dict",
            container: { elementType: undefined, keyType: "variant", valueType: "variant" },
            span: expression.span,
          };
        }
        if (!entries.every((entry) => entry.key.type === first.key.type && entry.value.type === first.value.type)) {
          for (const entry of entries) {
            if (!["int", "string", "stringName", "nodePath"].includes(entry.key.type)) {
              throw new UnsupportedError("untyped Dictionary keys must be int or String", entry.key.span);
            }
            if (!["int", "float", "string", "bool", "null", "variant", "array", "dict", "math", "packed"].includes(entry.value.type)) {
              throw new UnsupportedError(
                `untyped Dictionary values of type '${entry.value.type}' cannot be boxed into Variant`,
                entry.value.span,
              );
            }
          }
          return {
            kind: "dictLiteral",
            entries,
            type: "dict",
            container: { elementType: undefined, keyType: "variant", valueType: "variant" },
            span: expression.span,
          };
        }
        if (
          first.key.type === "packed" ||
          first.value.type === "packed" ||
          first.key.type === "math" ||
          first.value.type === "math"
        ) {
          throw new UnsupportedError("dictionary entries cannot hold value types", expression.span);
        }
        return {
          kind: "dictLiteral",
          entries,
          type: "dict",
          container: { elementType: undefined, keyType: first.key.type, valueType: first.value.type },
          span: expression.span,
        };
      }
      case "index": {
        const object = this.lowerExpression(expression.object);
        const index = this.lowerExpression(expression.index);
        const resolved = this.indexResult(object, index, expression.span);
        return { kind: "index", object, index, type: resolved.type, container: resolved.container, span: expression.span };
      }
      case "memberCall": {
        let loweredArgs: readonly IrExpression[] | undefined;
        const getArgs = (params?: readonly IrParam[]): readonly IrExpression[] => {
          if (loweredArgs !== undefined) return loweredArgs;
          loweredArgs = expression.args.map((arg, index) => {
            return this.lowerExpressionFor(arg, this.callArgumentType(params, index));
          });
          return loweredArgs;
        };
        if (expression.object.kind === "identifier" && expression.object.name === "super") {
          const className = this.currentClass;
          if (className === undefined) {
            throw new UnsupportedError("'super' is only valid inside a class method", expression.span);
          }
          const baseClass = this.classInfos.get(className)?.extendsName;
          if (baseClass === undefined) {
            throw new UnsupportedError(`class '${className}' has no base class for 'super'`, expression.span);
          }
          const object = this.superReference(baseClass, expression.span);
          const methodParams = this.lookupMethod(baseClass, expression.method)?.params;
          const args = this.coerceCallArguments(getArgs(methodParams), methodParams);
          const result = this.memberCallResult(object, expression.method, args, expression.span);
          return {
            kind: "memberCall",
            object,
            method: expression.method,
            args,
            type: result.type,
            container: result.container,
            span: expression.span,
          };
        }
        const classPath = this.cstClassPath(expression.object);
        const classRefName = classPath === undefined ? undefined : this.resolveClassPath(classPath);
        if (classRefName !== undefined) {
          if (expression.method === "new") {
            const classInfo = this.classInfos.get(classRefName);
            if (classInfo?.abstract === true) {
              throw new UnsupportedError(`cannot instantiate abstract class '${classInfo.path}'`, expression.span);
            }
            const constructor = this.lookupMethod(classRefName, "_init");
            if (constructor?.static === true) {
              throw new UnsupportedError(`${classRefName}._init cannot be static`, expression.span);
            }
            const expectedArgs = constructor?.params;
            const rawArgs = expression.args.map((arg, index) => {
              return this.lowerExpressionFor(arg, this.callArgumentType(expectedArgs, index));
            });
            if (constructor === undefined) {
              if (rawArgs.length !== 0) {
                throw new UnsupportedError(`${classRefName}.new takes no arguments`, expression.span);
              }
            } else {
              const params = constructor.params;
              const hasRest = this.hasRestParam(params);
              const fixed = this.fixedParams(params);
              if (!hasRest && rawArgs.length > params.length) {
                throw new UnsupportedError(`${classRefName}._init expects ${String(params.length)} arguments`, expression.span);
              }
              for (let index = 0; index < rawArgs.length; index += 1) {
                const param = fixed[index];
                if (param === undefined) {
                  if (hasRest) {
                    const arg = rawArgs[index];
                    if (arg !== undefined) {
                      rawArgs[index] = valueCopy(
                        this.coerce(arg, { type: "variant", container: NO_CONTAINER }, arg.span),
                        arg.span,
                      );
                    }
                  }
                  continue;
                }
                const arg = rawArgs[index];
                if (arg === undefined) continue;
                rawArgs[index] = valueCopy(
                  this.coerce(arg, { type: param.type, container: param.container }, arg.span),
                  arg.span,
                );
              }
              if (rawArgs.length < fixed.length) {
                for (let index = rawArgs.length; index < fixed.length; index += 1) {
                  const param = fixed[index];
                  if (param !== undefined && param.defaultValue === undefined) {
                    throw new UnsupportedError(`${classRefName}._init expects ${String(params.length)} arguments`, expression.span);
                  }
                }
              }
            }
            const args = rawArgs;
            return {
              kind: "call",
              callee: `${classRefName}.${constructor === undefined ? "new" : "new_init"}`,
              args,
              builtin: true,
              type: "class",
              container: { elementType: undefined, keyType: undefined, valueType: undefined, className: classRefName },
              span: expression.span,
            };
          }
          const resolved = this.lookupMethod(classRefName, expression.method);
          if (resolved !== undefined) {
            if (resolved.static !== true) {
              throw new UnsupportedError(`cannot call instance method '${expression.method}' on class '${classRefName}'`, expression.span);
            }
            const object = this.classReference(classRefName, expression.span);
            const args = this.coerceCallArguments(getArgs(resolved.params), resolved.params);
            const result = this.memberCallResult(object, expression.method, args, expression.span);
            return {
              kind: "memberCall",
              object,
              method: expression.method,
              args,
              type: result.type,
              container: result.container,
              span: expression.span,
            };
          }
        }
        if (expression.object.kind === "identifier" && expression.object.name === "Color") {
          const args = getArgs();
          const result = this.mathStaticResult(expression.method, args, expression.span);
          return {
            kind: "call",
            callee: `Color.${expression.method}`,
            args,
            builtin: true,
            type: result.type,
            container: result.container,
            span: expression.span,
          };
        }
        if (expression.object.kind === "identifier" && expression.object.name === "String") {
          const args = getArgs();
          const staticMethod = expression.method;
          if (staticMethod === "chr") {
            if (args.length !== 1 || args[0]?.type !== "int") {
              throw new UnsupportedError("String.chr expects one int code point", expression.span);
            }
          } else if (staticMethod === "num") {
            if (
              args.length < 1 ||
              args.length > 2 ||
              args[0] === undefined ||
              !isNumeric(args[0].type) ||
              (args[1] !== undefined && args[1].type !== "int")
            ) {
              throw new UnsupportedError("String.num expects a number and an optional int decimals", expression.span);
            }
          } else if (staticMethod === "num_int64" || staticMethod === "num_uint64") {
            if (
              args.length < 1 ||
              args.length > 3 ||
              args[0]?.type !== "int" ||
              (args[1] !== undefined && args[1].type !== "int") ||
              (args[2] !== undefined && args[2].type !== "bool")
            ) {
              throw new UnsupportedError(
                `String.${staticMethod} expects an int, an optional int base and an optional bool`,
                expression.span,
              );
            }
          } else if (staticMethod === "num_scientific") {
            if (args.length !== 1 || args[0] === undefined || !isNumeric(args[0].type)) {
              throw new UnsupportedError("String.num_scientific expects one number", expression.span);
            }
          } else if (staticMethod === "humanize_size") {
            if (args.length !== 1 || args[0]?.type !== "int") {
              throw new UnsupportedError("String.humanize_size expects one int", expression.span);
            }
          } else {
            throw new UnsupportedError(`String.${staticMethod} is outside P33/P34`, expression.span);
          }
          return {
            kind: "call",
            callee: `String.${staticMethod}`,
            args,
            builtin: true,
            type: "string",
            container: NO_CONTAINER,
            span: expression.span,
          };
        }
        if (expression.object.kind === "identifier" && expression.object.name === "Vector3") {
          const args = getArgs();
          if (expression.method !== "octahedron_decode") {
            throw new UnsupportedError(`Vector3.${expression.method} is outside P27`, expression.span);
          }
          if (
            args.length !== 1 ||
            args[0] === undefined ||
            args[0].type !== "math" ||
            args[0].container.mathKind !== "vector2"
          ) {
            throw new UnsupportedError("Vector3.octahedron_decode expects one Vector2", expression.span);
          }
          return {
            kind: "call",
            callee: "Vector3.octahedron_decode",
            args,
            builtin: true,
            type: "math",
            container: mathContainer("vector3"),
            span: expression.span,
          };
        }
        if (expression.object.kind === "identifier" && expression.object.name === "Vector2") {
          const args = getArgs();
          if (expression.method !== "from_angle") {
            throw new UnsupportedError(`Vector2.${expression.method} is outside P26`, expression.span);
          }
          if (args.length !== 1 || args[0] === undefined || !isNumeric(args[0].type)) {
            throw new UnsupportedError("Vector2.from_angle expects one numeric angle", expression.span);
          }
          return {
            kind: "call",
            callee: "Vector2.from_angle",
            args,
            builtin: true,
            type: "math",
            container: mathContainer("vector2"),
            span: expression.span,
          };
        }
        if (expression.object.kind === "identifier" && expression.object.name === "Quaternion") {
          const args = getArgs();
          if (expression.method !== "from_euler") {
            throw new UnsupportedError(`Quaternion.${expression.method} is outside P25`, expression.span);
          }
          if (
            args.length !== 1 ||
            args[0] === undefined ||
            args[0].type !== "math" ||
            args[0].container.mathKind !== "vector3"
          ) {
            throw new UnsupportedError("Quaternion.from_euler expects one Vector3", expression.span);
          }
          return {
            kind: "call",
            callee: "Quaternion.from_euler",
            args,
            builtin: true,
            type: "math",
            container: mathContainer("quaternion"),
            span: expression.span,
          };
        }
        if (expression.object.kind === "identifier" && HOST_NAMESPACES.includes(expression.object.name)) {
          const args = getArgs();
          const namespace = expression.object.name;
          const result = this.staticHostCallResult(namespace, expression.method, args, expression.span);
          return {
            kind: "call",
            callee: `${namespace}.${expression.method}`,
            args,
            builtin: true,
            type: result.type,
            container: result.container,
            span: expression.span,
          };
        }
        let object = this.lowerExpression(expression.object);
        let genericParams: readonly IrParam[] | undefined;
        if (object.type === "class" && object.container.className !== undefined) {
          const staticMethod = this.lookupMethod(object.container.className, expression.method);
          genericParams = staticMethod?.params;
          if (staticMethod?.static === true) {
            object = this.classReference(object.container.className, expression.span);
          }
        }
        const args = this.coerceCallArguments(getArgs(genericParams), genericParams);
        const result = this.memberCallResult(object, expression.method, args, expression.span);
        if (object.type === "callable") {
          const expected = object.container.callableParams ?? [];
          const callableRest = object.container.callableRest === true;
          if (expression.method === "callv") {
            return {
              kind: "call",
              callee: "Callable.callv",
              args: [object, ...args],
              builtin: true,
              type: result.type,
              container: result.container,
              span: expression.span,
            };
          }
          const bindStart = expression.method === "bind" ? expected.length - args.length : 0;
          const callArgs = args.map((argument, index) => {
            const expectedType =
              bindStart + index >= expected.length && callableRest ? "variant" : expected[bindStart + index];
            if (expectedType === "variant") {
              return valueCopy(this.coerce(argument, { type: "variant", container: NO_CONTAINER }, argument.span), argument.span);
            }
            return expectedType === "math" ? valueCopy(argument, argument.span) : argument;
          });
          return {
            kind: "call",
            callee: expression.method === "bind" ? "Callable.bind" : "Callable.call",
            args: [object, ...callArgs],
            builtin: true,
            type: result.type,
            container: result.container,
            span: expression.span,
          };
        }
        let callArgs: readonly IrExpression[] = args;
        if (object.type === "class") {
          const className = object.container.className;
          const methodSignature = className === undefined ? undefined : this.lookupMethod(className, expression.method);
          if (methodSignature !== undefined) {
            callArgs = args.map((argument, index) => {
              const param = methodSignature.params[index];
              return param !== undefined && param.type === "math" ? valueCopy(argument, argument.span) : argument;
            });
          }
        }
        return {
          kind: "memberCall",
          object,
          method: expression.method,
          args: callArgs,
          type: result.type,
          container: result.container,
          span: expression.span,
        };
      }
      case "memberRef": {
        const objectClassPath = this.cstClassPath(expression.object);
        const objectClassName = objectClassPath === undefined ? undefined : this.resolveClassPath(objectClassPath);
        if (objectClassName !== undefined) {
          const classMethod = this.lookupMethod(objectClassName, expression.member);
          if (classMethod !== undefined) {
            if (classMethod.static !== true) {
              throw new UnsupportedError(
                `cannot reference instance method '${expression.member}' on class '${objectClassName}'`,
                expression.span,
              );
            }
            return this.callableRef(expression.member, classMethod, expression.span, { className: objectClassName });
          }
          const resolved = this.lookupFieldType(objectClassName, expression.member);
          if (resolved !== undefined) {
            const owner = this.staticFieldOwner(objectClassName, expression.member);
            if (owner === undefined) {
              throw new UnsupportedError(`cannot access instance field '${expression.member}' on class '${objectClassName}'`, expression.span);
            }
            const object = this.classReference(owner, expression.span);
            const accessor = this.lookupPropertyAccessor(objectClassName, expression.member);
            if (accessor?.getter !== undefined) {
              return {
                kind: "memberCall",
                object,
                method: accessor.getter,
                args: [],
                type: resolved.type,
                container: resolved.container,
                span: expression.span,
              };
            }
            return {
              kind: "memberRef",
              object,
              member: expression.member,
              type: resolved.type,
              container: resolved.container,
              span: expression.span,
            };
          }
        }
        if (expression.object.kind === "memberRef" && expression.object.object.kind === "identifier") {
          const classPath = this.resolveClassPath(expression.object.object.name);
          const classEnum = classPath === undefined ? undefined : this.classEnums.get(classPath)?.get(expression.object.member);
          if (classEnum !== undefined) {
            const entry = classEnum.values.find((item) => item.name === expression.member);
            if (entry === undefined) {
              throw new UnsupportedError(`enum '${classEnum.name}' has no member '${expression.member}'`, expression.span);
            }
            return { kind: "intLiteral", value: entry.value, type: "int", container: NO_CONTAINER, span: expression.span };
          }
        }
        if (expression.object.kind === "identifier") {
          const enumDecl = this.enumValues.get(expression.object.name);
          if (enumDecl !== undefined) {
            const entry = enumDecl.values.find((item) => item.name === expression.member);
            if (entry === undefined) {
              throw new UnsupportedError(`enum '${enumDecl.name}' has no member '${expression.member}'`, expression.span);
            }
            const object: IrExpression = {
              kind: "variableRef",
              name: enumDecl.name,
              slot: -2,
              type: "enum",
              container: { elementType: undefined, keyType: undefined, valueType: undefined, enumName: enumDecl.name },
              span: expression.object.span,
            };
            return {
              kind: "memberRef",
              object,
              member: entry.name,
              type: "int",
              container: NO_CONTAINER,
              span: expression.span,
            };
          }
          if (this.currentClass !== undefined) {
            const classEnum = this.lookupClassEnum(this.currentClass, expression.object.name);
            if (classEnum !== undefined) {
              const entry = classEnum.values.find((item) => item.name === expression.member);
              if (entry === undefined) {
                throw new UnsupportedError(`enum '${classEnum.name}' has no member '${expression.member}'`, expression.span);
              }
              return { kind: "intLiteral", value: entry.value, type: "int", container: NO_CONTAINER, span: expression.span };
            }
          }
          const vectorKind = MATH_TYPE_NAMES[expression.object.name];
          if (
            vectorKind === "vector2" ||
            vectorKind === "vector2i" ||
            vectorKind === "vector3" ||
            vectorKind === "vector3i" ||
            vectorKind === "vector4" ||
            vectorKind === "vector4i"
          ) {
            const axis = VECTOR_AXIS_VALUES[expression.object.name]?.[expression.member];
            if (axis !== undefined) {
              return { kind: "intLiteral", value: axis, type: "int", container: NO_CONTAINER, span: expression.span };
            }
            const constant = VECTOR_CONSTANT_VALUES[expression.object.name]?.[expression.member];
            if (constant === undefined) {
              throw new UnsupportedError(`${expression.object.name}.${expression.member} is outside P22`, expression.span);
            }
            const integer = vectorKind === "vector2i" || vectorKind === "vector3i" || vectorKind === "vector4i";
            const literals: IrExpression[] = constant.map((component) =>
              integer
                ? { kind: "intLiteral", value: component, type: "int", container: NO_CONTAINER, span: expression.span }
                : { kind: "floatLiteral", value: component, type: "float", container: NO_CONTAINER, span: expression.span },
            );
            return {
              kind: "call",
              callee: expression.object.name,
              args: literals,
              builtin: true,
              type: "math",
              container: mathContainer(vectorKind),
              span: expression.span,
            };
          }
          if (expression.object.name === "Plane") {
            const planeConstants: Readonly<Record<string, readonly number[]>> = {
              PLANE_YZ: [1, 0, 0, 0],
              PLANE_XZ: [0, 1, 0, 0],
              PLANE_XY: [0, 0, 1, 0],
            };
            const constant = planeConstants[expression.member];
            if (constant === undefined) {
              throw new UnsupportedError(`Plane.${expression.member} is outside P25`, expression.span);
            }
            return {
              kind: "call",
              callee: "Plane",
              args: constant.map((component) => ({
                kind: "floatLiteral" as const,
                value: component,
                type: "float" as const,
                container: NO_CONTAINER,
                span: expression.span,
              })),
              builtin: true,
              type: "math",
              container: mathContainer("plane"),
              span: expression.span,
            };
          }
          if (expression.object.name === "Quaternion") {
            if (expression.member !== "IDENTITY") {
              throw new UnsupportedError(`Quaternion.${expression.member} is outside P25`, expression.span);
            }
            return {
              kind: "call",
              callee: "Quaternion",
              args: [0, 0, 0, 1].map((component) => ({
                kind: "floatLiteral" as const,
                value: component,
                type: "float" as const,
                container: NO_CONTAINER,
                span: expression.span,
              })),
              builtin: true,
              type: "math",
              container: mathContainer("quaternion"),
              span: expression.span,
            };
          }
          if (expression.object.name === "FileAccess") {
            const value = FILE_MODE_VALUES[expression.member];
            if (value === undefined) {
              throw new UnsupportedError(`FileAccess.${expression.member} is outside P4`, expression.span);
            }
            return { kind: "intLiteral", value, type: "int", container: NO_CONTAINER, span: expression.span };
          }
          if (expression.object.name === "OS") {
            const value = OS_SYSTEM_DIR_VALUES[expression.member];
            if (value === undefined) {
              throw new UnsupportedError(`OS.${expression.member} is outside P14`, expression.span);
            }
            return { kind: "intLiteral", value, type: "int", container: NO_CONTAINER, span: expression.span };
          }
        }
        const object = this.lowerExpression(expression.object);
        if (object.type === "math") {
          const kind = object.container.mathKind;
          const field = kind === undefined ? undefined : mathFields(kind)[expression.member];
          if (field === undefined) {
            throw new UnsupportedError(`math value has no member '${expression.member}'`, expression.span);
          }
          return {
            kind: "memberRef",
            object,
            member: expression.member,
            type: field.type,
            container: field.container,
            span: expression.span,
          };
        }
        if (object.type === "class") {
          const className = object.container.className;
          if (className === undefined) {
            throw new UnsupportedError("class type is missing its name", expression.span);
          }
          const method = this.lookupMethod(className, expression.member);
          if (method !== undefined) {
            if (method.static === true) {
              return this.callableRef(expression.member, method, expression.span, { className });
            }
            return this.callableRef(expression.member, method, expression.span, { receiver: object });
          }
          const resolved = this.lookupFieldType(className, expression.member);
          if (resolved === undefined) {
            throw new UnsupportedError(`class '${className}' has no field '${expression.member}'`, expression.span);
          }
          const owner = this.staticFieldOwner(className, expression.member);
          const accessor = this.lookupPropertyAccessor(className, expression.member);
          if (owner !== undefined) {
            if (accessor?.getter !== undefined) {
              return {
                kind: "memberCall",
                object: this.classReference(owner, expression.span),
                method: accessor.getter,
                args: [],
                type: resolved.type,
                container: resolved.container,
                span: expression.span,
              };
            }
            return {
              kind: "memberRef",
              object: this.classReference(owner, expression.span),
              member: expression.member,
              type: resolved.type,
              container: resolved.container,
              span: expression.span,
            };
          }
          if (accessor?.getter !== undefined) {
            return {
              kind: "memberCall",
              object,
              method: accessor.getter,
              args: [],
              type: resolved.type,
              container: resolved.container,
              span: expression.span,
            };
          }
          return {
            kind: "memberRef",
            object,
            member: expression.member,
            type: resolved.type,
            container: resolved.container,
            span: expression.span,
          };
        }
        throw new UnsupportedError("member references are outside P5", expression.span);
      }
      case "lambda": {
        const params: IrParam[] = expression.params.map((param) => this.resolveIrParam(param));
        const lambdaFixed = this.fixedParams(params);
        const lambdaRest = this.hasRestParam(params);
        const returnResolved: ResolvedType =
          expression.returnType !== undefined
            ? this.resolveType(expression.returnType, expression.span)
            : hasValueReturn(expression.body)
              ? { type: "variant", container: NO_CONTAINER }
              : { type: "void", container: NO_CONTAINER };
        this.pushScope();
        for (const param of params) {
          this.bind(param.name, param.type, param.container, false, param.span);
        }
        const body = this.lowerStatements(expression.body, returnResolved, 0);
        this.popScope();
        return {
          kind: "lambda",
          params,
          returnType: returnResolved.type,
          body,
          type: "callable",
          container: {
            elementType: undefined,
            keyType: undefined,
            valueType: undefined,
            callableParams: lambdaFixed.map((param) => param.type),
            callableParamNames: lambdaFixed.map((param) => param.name),
            ...(() => {
              const required = lambdaFixed.filter((param) => param.defaultValue === undefined).length;
              return required < lambdaFixed.length ? { callableRequired: required } : {};
            })(),
            ...(lambdaRest ? { callableRest: true } : {}),
            callableReturn: returnResolved.type,
          },
          span: expression.span,
        };
      }
      case "unary": {
        const operand = this.lowerExpression(expression.operand);
        const resolved = this.inferUnary(expression.op, operand, expression.span);
        return { kind: "unary", op: expression.op, operand, type: resolved.type, container: resolved.container, span: expression.span };
      }
      case "binary": {
        if (expression.op === "is" || expression.op === "as") {
          const left = this.lowerExpression(expression.left);
          let target: ResolvedType | undefined;
          if (expression.right.kind === "typeExpression") {
            target = this.resolveType(expression.right.annotation, expression.right.span);
          } else if (expression.right.kind === "identifier") {
            const className = this.resolveClassPath(expression.right.name);
            if (className !== undefined) {
              target = { type: "class", container: { elementType: undefined, keyType: undefined, valueType: undefined, className } };
            }
          }
          if (target === undefined) {
            throw new UnsupportedError(`'${expression.op}' expects a type`, expression.span);
          }
          if (target.type === "class") {
            const className = target.container.className;
            if (className === undefined) {
              throw new UnsupportedError("type operator is missing its class", expression.span);
            }
            const right: IrExpression = {
              kind: "memberRef",
              object: { kind: "variableRef", name: className, slot: -1, type: "class", container: { elementType: undefined, keyType: undefined, valueType: undefined, className }, span: expression.right.span },
              member: "type",
              type: "class",
              container: { elementType: undefined, keyType: undefined, valueType: undefined, className },
              span: expression.right.span,
            };
            return {
              kind: "binary",
              op: expression.op,
              left,
              right,
              type: expression.op === "is" ? "bool" : "class",
              container: expression.op === "is" ? NO_CONTAINER : { elementType: undefined, keyType: undefined, valueType: undefined, className },
              span: expression.span,
            };
          }
          if (left.type !== "variant") {
            if (!sameType(left, target.type, target.container)) {
              throw new UnsupportedError(`'${expression.op}' compares incompatible types '${left.type}' and '${target.type}'`, expression.span);
            }
            if (expression.op === "is") {
              return { kind: "boolLiteral", value: true, type: "bool", container: NO_CONTAINER, span: expression.span };
            }
            return left;
          }
          if (expression.op === "as") {
            if (!["int", "float", "string", "bool", "array", "dict"].includes(target.type)) {
              throw new UnsupportedError(`'as ${target.type}' on Variant is not supported yet`, expression.span);
            }
          }
          const right: IrExpression = {
            kind: "variableRef",
            name: "",
            slot: -2,
            type: target.type,
            container: target.container,
            span: expression.right.span,
          };
          return {
            kind: "binary",
            op: expression.op,
            left,
            right,
            type: expression.op === "is" ? "bool" : target.type,
            container: expression.op === "is" ? NO_CONTAINER : target.container,
            span: expression.span,
          };
        }
        const left = this.lowerExpression(expression.left);
        let right: IrExpression;
        if (
          expression.op === "%" &&
          (left.type === "string" || left.type === "stringName") &&
          expression.right.kind === "arrayLiteral" &&
          expression.right.items.length === 0
        ) {
          right = {
            kind: "arrayLiteral",
            items: [],
            type: "array",
            container: { elementType: "variant", keyType: undefined, valueType: undefined },
            span: expression.right.span,
          };
        } else {
          right = this.lowerExpression(expression.right);
        }
        const resolved = this.inferBinary(expression.op, left, right, expression.span);
        return { kind: "binary", op: expression.op, left, right, type: resolved.type, container: resolved.container, span: expression.span };
      }
      case "typeExpression":
        throw new UnsupportedError("a type expression is only valid on the right side of 'is' or 'as'", expression.span);
      case "ternary": {
        const condition = this.lowerExpression(expression.condition);
        if (condition.type !== "bool" && condition.type !== "variant") {
          throw new UnsupportedError("ternary condition must be bool or Variant", condition.span);
        }
        const whenTrue = this.lowerExpression(expression.whenTrue);
        const whenFalse = this.lowerExpression(expression.whenFalse);
        if (!sameType(whenTrue, whenFalse.type, whenFalse.container)) {
          throw new UnsupportedError("ternary branches must have the same type", expression.span);
        }
        return {
          kind: "ternary",
          condition,
          whenTrue,
          whenFalse,
          type: whenTrue.type,
          container: whenTrue.container,
          span: expression.span,
        };
      }
    }
  }

  protected andConditions(conditions: readonly IrExpression[], span: SourceSpan): IrExpression {
    if (conditions.length === 0) {
      return { kind: "boolLiteral", value: true, type: "bool", container: NO_CONTAINER, span };
    }
    let result = conditions[0]!;
    for (let index = 1; index < conditions.length; index += 1) {
      result = { kind: "binary", op: "and", left: result, right: conditions[index]!, type: "bool", container: NO_CONTAINER, span };
    }
    return result;
  }

  protected orConditions(conditions: readonly IrExpression[], span: SourceSpan): IrExpression {
    if (conditions.length === 0) {
      return { kind: "boolLiteral", value: false, type: "bool", container: NO_CONTAINER, span };
    }
    let result = conditions[0]!;
    for (let index = 1; index < conditions.length; index += 1) {
      result = { kind: "binary", op: "or", left: result, right: conditions[index]!, type: "bool", container: NO_CONTAINER, span };
    }
    return result;
  }

  protected lowerMatchPattern(pattern: CstPattern, subject: IrExpression): { conditions: IrExpression[]; bindings: PatternBinding[] } {
    switch (pattern.kind) {
      case "wildcard":
        return { conditions: [], bindings: [] };
      case "variable":
        return { conditions: [], bindings: [{ name: pattern.name, initializer: subject, span: pattern.span }] };
      case "expression": {
        const value = this.lowerExpression(pattern.expression);
        const resolved = this.inferBinary("==", subject, value, pattern.span);
        const condition: IrExpression = {
          kind: "binary",
          op: "==",
          left: subject,
          right: value,
          type: resolved.type,
          container: resolved.container,
          span: pattern.span,
        };
        return { conditions: [condition], bindings: [] };
      }
      case "array": {
        if (subject.type !== "array" && subject.type !== "variant") {
          throw new UnsupportedError("array match pattern requires an Array subject", pattern.span);
        }
        const variantSubject = subject.type === "variant";
        const conditions: IrExpression[] = [];
        const bindings: PatternBinding[] = [];
        if (variantSubject) {
          conditions.push({
            kind: "binary",
            op: "is",
            left: subject,
            right: {
              kind: "variableRef",
              name: "",
              slot: -2,
              type: "array",
              container: { elementType: "variant", keyType: undefined, valueType: undefined },
              span: pattern.span,
            },
            type: "bool",
            container: NO_CONTAINER,
            span: pattern.span,
          });
        }
        const sizeCall: IrExpression = variantSubject
          ? {
              kind: "call",
              callee: "Variant.arraySize",
              args: [subject],
              builtin: true,
              type: "int",
              container: NO_CONTAINER,
              span: pattern.span,
            }
          : {
              kind: "memberCall",
              object: subject,
              method: "size",
              args: [],
              type: "int",
              container: NO_CONTAINER,
              span: pattern.span,
            };
        const count: IrExpression = { kind: "intLiteral", value: pattern.items.length, type: "int", container: NO_CONTAINER, span: pattern.span };
        const sizeOp = pattern.rest ? ">=" : "==";
        const sizeResolved = this.inferBinary(sizeOp, sizeCall, count, pattern.span);
        conditions.push({
          kind: "binary",
          op: sizeOp,
          left: sizeCall,
          right: count,
          type: sizeResolved.type,
          container: sizeResolved.container,
          span: pattern.span,
        });
        pattern.items.forEach((item, index) => {
          const indexExpression: IrExpression = { kind: "intLiteral", value: index, type: "int", container: NO_CONTAINER, span: item.span };
          let element: IrExpression;
          if (variantSubject) {
            element = {
              kind: "call",
              callee: "Variant.arrayElement",
              args: [subject, indexExpression],
              builtin: true,
              type: "variant",
              container: NO_CONTAINER,
              span: item.span,
            };
          } else {
            const resolved = this.indexResult(subject, indexExpression, item.span);
            element = {
              kind: "index",
              object: subject,
              index: indexExpression,
              type: resolved.type,
              container: resolved.container,
              span: item.span,
            };
          }
          const nested = this.lowerMatchPattern(item, element);
          conditions.push(...nested.conditions);
          bindings.push(...nested.bindings);
        });
        return { conditions, bindings };
      }
      case "dict": {
        if (subject.type !== "dict" && subject.type !== "variant") {
          throw new UnsupportedError("dictionary match pattern requires a Dictionary subject", pattern.span);
        }
        const variantSubject = subject.type === "variant";
        const conditions: IrExpression[] = [];
        const bindings: PatternBinding[] = [];
        if (variantSubject) {
          conditions.push({
            kind: "binary",
            op: "is",
            left: subject,
            right: {
              kind: "variableRef",
              name: "",
              slot: -2,
              type: "dict",
              container: { elementType: undefined, keyType: "variant", valueType: "variant" },
              span: pattern.span,
            },
            type: "bool",
            container: NO_CONTAINER,
            span: pattern.span,
          });
        }
        const sizeCall: IrExpression = variantSubject
          ? {
              kind: "call",
              callee: "Variant.dictSize",
              args: [subject],
              builtin: true,
              type: "int",
              container: NO_CONTAINER,
              span: pattern.span,
            }
          : {
              kind: "memberCall",
              object: subject,
              method: "size",
              args: [],
              type: "int",
              container: NO_CONTAINER,
              span: pattern.span,
            };
        const count: IrExpression = { kind: "intLiteral", value: pattern.entries.length, type: "int", container: NO_CONTAINER, span: pattern.span };
        const sizeOp = pattern.rest ? ">=" : "==";
        const sizeResolved = this.inferBinary(sizeOp, sizeCall, count, pattern.span);
        conditions.push({
          kind: "binary",
          op: sizeOp,
          left: sizeCall,
          right: count,
          type: sizeResolved.type,
          container: sizeResolved.container,
          span: pattern.span,
        });
        for (const entry of pattern.entries) {
          const key = this.lowerExpression(entry.key);
          let hasCall: IrExpression;
          let valueExpression: IrExpression;
          if (variantSubject) {
            const boxedKey = this.coerce(key, { type: "variant", container: NO_CONTAINER }, key.span);
            hasCall = {
              kind: "call",
              callee: "Variant.dictHas",
              args: [subject, boxedKey],
              builtin: true,
              type: "bool",
              container: NO_CONTAINER,
              span: entry.span,
            };
            valueExpression = {
              kind: "call",
              callee: "Variant.dictGet",
              args: [subject, boxedKey],
              builtin: true,
              type: "variant",
              container: NO_CONTAINER,
              span: entry.span,
            };
          } else {
            hasCall = {
              kind: "memberCall",
              object: subject,
              method: "has",
              args: [key],
              type: "bool",
              container: NO_CONTAINER,
              span: entry.span,
            };
            const resolved = this.indexResult(subject, key, entry.span);
            valueExpression = {
              kind: "index",
              object: subject,
              index: key,
              type: resolved.type,
              container: resolved.container,
              span: entry.span,
            };
          }
          conditions.push(hasCall);
          if (entry.value !== undefined) {
            const nested = this.lowerMatchPattern(entry.value, valueExpression);
            conditions.push(...nested.conditions);
            bindings.push(...nested.bindings);
          }
        }
        return { conditions, bindings };
      }
    }
  }

  protected propertyAssignmentStatement(
    object: IrExpression,
    fieldName: string,
    getter: string | undefined,
    setter: string,
    propertyType: ResolvedType,
    op: string,
    valueExpression: CstExpression,
    span: SourceSpan,
  ): IrStatement {
    const rawValue = this.lowerExpressionFor(valueExpression, propertyType);
    let assigned: IrExpression;
    if (op === "=") {
      assigned = rawValue;
    } else {
      const compoundOps: Readonly<Record<string, string>> = {
        "+=": "+",
        "-=": "-",
        "*=": "*",
        "/=": "/",
        "%=": "%",
        "**=": "**",
        "&=": "&",
        "|=": "|",
        "^=": "^",
        "<<=": "<<",
        ">>=": ">>",
      };
      const binaryOp = compoundOps[op];
      if (binaryOp === undefined) {
        throw new UnsupportedError(`unsupported compound assignment '${op}'`, span);
      }
      const read: IrExpression =
        getter === undefined
          ? {
              kind: "memberRef",
              object,
              member: fieldName,
              type: propertyType.type,
              container: propertyType.container,
              span,
            }
          : {
              kind: "memberCall",
              object,
              method: getter,
              args: [],
              type: propertyType.type,
              container: propertyType.container,
              span,
            };
      const combined = this.inferBinary(binaryOp, read, rawValue, span);
      assigned = { kind: "binary", op: binaryOp, left: read, right: rawValue, type: combined.type, container: combined.container, span };
    }
    const value = valueCopy(this.coerce(assigned, propertyType, span), span);
    const call: IrExpression = {
      kind: "memberCall",
      object,
      method: setter,
      args: [value],
      type: "void",
      container: NO_CONTAINER,
      span,
    };
    return { kind: "expressionStatement", expression: call, span };
  }

  protected defaultValueFor(resolved: ResolvedType, span: SourceSpan): IrExpression | undefined {
    switch (resolved.type) {
      case "int":
      case "enum":
        return { kind: "intLiteral", value: 0, type: "int", container: NO_CONTAINER, span };
      case "float":
        return { kind: "floatLiteral", value: 0, type: "float", container: NO_CONTAINER, span };
      case "bool":
        return { kind: "boolLiteral", value: false, type: "bool", container: NO_CONTAINER, span };
      case "string":
        return { kind: "stringLiteral", value: "", type: "string", container: NO_CONTAINER, span };
      case "stringName":
        return { kind: "stringLiteral", value: "", type: "stringName", container: NO_CONTAINER, span };
      case "nodePath":
        return { kind: "stringLiteral", value: "", type: "nodePath", container: NO_CONTAINER, span };
      case "variant":
        return this.variantNull(span);
      case "array":
        return { kind: "arrayLiteral", items: [], type: "array", container: resolved.container, span };
      case "dict":
        return { kind: "dictLiteral", entries: [], type: "dict", container: resolved.container, span };
      case "file":
      case "dir":
        return { kind: "nullLiteral", type: "null", container: NO_CONTAINER, span };
      default:
        return undefined;
    }
  }

  protected globalPropertyAssignmentStatement(
    fieldName: string,
    getter: string | undefined,
    setter: string,
    propertyType: ResolvedType,
    op: string,
    valueExpression: CstExpression,
    span: SourceSpan,
  ): IrStatement {
    const rawValue = this.lowerExpressionFor(valueExpression, propertyType);
    let assigned: IrExpression;
    if (op === "=") {
      assigned = rawValue;
    } else {
      const compoundOps: Readonly<Record<string, string>> = {
        "+=": "+",
        "-=": "-",
        "*=": "*",
        "/=": "/",
        "%=": "%",
        "**=": "**",
        "&=": "&",
        "|=": "|",
        "^=": "^",
        "<<=": "<<",
        ">>=": ">>",
      };
      const binaryOp = compoundOps[op];
      if (binaryOp === undefined) {
        throw new UnsupportedError(`unsupported compound assignment '${op}'`, span);
      }
      const read: IrExpression =
        getter !== undefined
          ? { kind: "call", callee: getter, args: [], builtin: false, type: propertyType.type, container: propertyType.container, span }
          : { kind: "variableRef", name: `$prop_${fieldName}`, slot: -1, type: propertyType.type, container: propertyType.container, span };
      const combined = this.inferBinary(binaryOp, read, rawValue, span);
      assigned = { kind: "binary", op: binaryOp, left: read, right: rawValue, type: combined.type, container: combined.container, span };
    }
    const value = valueCopy(this.coerce(assigned, propertyType, span), span);
    const call: IrExpression = { kind: "call", callee: setter, args: [value], builtin: false, type: "void", container: NO_CONTAINER, span };
    return { kind: "expressionStatement", expression: call, span };
  }

  protected lowerStatements(statements: readonly CstStatement[], returnType: ResolvedType | undefined, loopDepth: number): readonly IrStatement[] {
    const result: IrStatement[] = [];
    for (const statement of statements) {
      switch (statement.kind) {
        case "varDecl": {
          if (this.hasPropertyAccessors(statement)) {
            throw new UnsupportedError("property accessors are only supported on class fields", statement.span);
          }
          if (this.globalVarNames.has(statement.name) && this.scopes.length === 1) {
            const binding = this.lookup(statement.name, statement.span);
            const resolvedType: ResolvedType = { type: binding.type, container: binding.container };
            const raw = statement.initializer === undefined ? undefined : this.lowerExpressionFor(statement.initializer, resolvedType);
            const coerced =
              raw === undefined
                ? this.defaultValueFor(resolvedType, statement.span)
                : valueCopy(this.coerce(raw, resolvedType, statement.span), statement.span);
            result.push({
              kind: "varDecl",
              name: binding.emitName ?? statement.name,
              slot: binding.slot,
              type: resolvedType.type,
              container: resolvedType.container,
              initializer: coerced,
              global: true,
              span: statement.span,
            });
            break;
          }
          let resolved: ResolvedType | undefined =
            statement.type === undefined ? undefined : this.resolveType(statement.type, statement.span);
          if (resolved === undefined && statement.initializer === undefined) {
            resolved = { type: "variant", container: NO_CONTAINER };
          }
          let initializer = statement.initializer === undefined ? undefined : this.lowerExpressionFor(statement.initializer, resolved);
          if (resolved === undefined) {
            if (initializer !== undefined) {
              resolved = { type: initializer.type, container: initializer.container };
            } else {
              throw new UnsupportedError("variable needs a type or initializer", statement.span);
            }
          }
          if (initializer === undefined && resolved.type === "variant") {
            initializer = this.variantNull(statement.span);
          }
          const coerced = initializer === undefined ? undefined : valueCopy(this.coerce(initializer, resolved, statement.span), statement.span);
          const binding = this.bind(statement.name, resolved.type, resolved.container, false, statement.span);
          result.push({
            kind: "varDecl",
            name: statement.name,
            slot: binding.slot,
            type: resolved.type,
            container: resolved.container,
            initializer: coerced,
            span: statement.span,
          });
          break;
        }
        case "constDecl": {
          const declared = statement.type === undefined ? undefined : this.resolveType(statement.type, statement.span);
          const raw = this.lowerExpressionFor(statement.initializer, declared);
          const resolved = declared ?? { type: raw.type, container: raw.container };
          const initializer = valueCopy(this.coerce(raw, resolved, statement.span), statement.span);
          const binding = this.bind(statement.name, resolved.type, resolved.container, true, statement.span);
          result.push({
            kind: "constDecl",
            name: statement.name,
            slot: binding.slot,
            type: resolved.type,
            container: resolved.container,
            initializer,
            span: statement.span,
          });
          break;
        }
        case "assignment": {
          const targetClassPath = statement.target.kind === "memberRef" ? this.cstClassPath(statement.target.object) : undefined;
          const targetClass = targetClassPath === undefined ? undefined : this.resolveClassPath(targetClassPath);
          if (statement.target.kind === "identifier") {
            const binding = this.lookup(statement.target.name, statement.span);
            if (binding.propertyGlobal === true) {
              if (binding.propertySetter === undefined) {
                throw new UnsupportedError(`property '${statement.target.name}' has no setter`, statement.span);
              }
              result.push(
                this.globalPropertyAssignmentStatement(
                  statement.target.name,
                  binding.propertyGetter,
                  binding.propertySetter,
                  { type: binding.type, container: binding.container },
                  statement.op,
                  statement.value,
                  statement.span,
                ),
              );
              break;
            }
            if (binding.propertySetter !== undefined && binding.propertyOwner !== undefined) {
              result.push(
                this.propertyAssignmentStatement(
                  binding.staticOwner !== undefined
                    ? this.classReference(binding.staticOwner, statement.span)
                    : this.instanceReference(binding.propertyOwner, statement.span),
                  statement.target.name,
                  binding.propertyGetter,
                  binding.propertySetter,
                  { type: binding.type, container: binding.container },
                  statement.op,
                  statement.value,
                  statement.span,
                ),
              );
              break;
            }
          } else if (statement.target.kind === "memberRef") {
            if (targetClass !== undefined) {
              const className = targetClass;
              if (!this.isClassConst(className, statement.target.member)) {
                const accessor = this.lookupPropertyAccessor(className, statement.target.member);
                if (accessor?.setter !== undefined) {
                  const resolved = this.lookupFieldType(className, statement.target.member);
                  if (resolved === undefined) {
                    throw new UnsupportedError(`class '${className}' has no field '${statement.target.member}'`, statement.span);
                  }
                  const owner = this.staticFieldOwner(className, statement.target.member) ?? className;
                  result.push(
                    this.propertyAssignmentStatement(
                      this.classReference(owner, statement.span),
                      statement.target.member,
                      accessor.getter,
                      accessor.setter,
                      resolved,
                      statement.op,
                      statement.value,
                      statement.span,
                    ),
                  );
                  break;
                }
              }
            } else {
              const object = this.lowerExpression(statement.target.object);
              if (object.type === "class" && object.container.className !== undefined) {
                const className = object.container.className;
                const accessor = this.lookupPropertyAccessor(className, statement.target.member);
                if (accessor?.setter !== undefined) {
                  const resolved = this.lookupFieldType(className, statement.target.member);
                  if (resolved === undefined) {
                    throw new UnsupportedError(`class '${className}' has no field '${statement.target.member}'`, statement.span);
                  }
                  const owner = this.staticFieldOwner(className, statement.target.member);
                  const receiver = owner !== undefined ? this.classReference(owner, statement.span) : object;
                  result.push(
                    this.propertyAssignmentStatement(
                      receiver,
                      statement.target.member,
                      accessor.getter,
                      accessor.setter,
                      resolved,
                      statement.op,
                      statement.value,
                      statement.span,
                    ),
                  );
                  break;
                }
              }
            }
          }
          let target: IrAssignmentTarget;
          let targetType: ResolvedType;
          if (statement.target.kind === "memberRef" && targetClass !== undefined) {
            const className = targetClass;
            if (this.isClassConst(className, statement.target.member)) {
              throw new UnsupportedError(`cannot assign to const '${statement.target.member}'`, statement.span);
            }
            const owner = this.staticFieldOwner(className, statement.target.member);
            if (owner === undefined) {
              throw new UnsupportedError(`cannot assign instance field '${statement.target.member}' on class '${className}'`, statement.span);
            }
            const resolved = this.lookupFieldType(className, statement.target.member);
            if (resolved === undefined) {
              throw new UnsupportedError(`class '${className}' has no field '${statement.target.member}'`, statement.span);
            }
            target = { kind: "variable", name: statement.target.member, slot: -1, staticOwner: owner };
            targetType = resolved;
          } else if (statement.target.kind === "identifier") {
            const binding = this.lookup(statement.target.name, statement.span);
            if (binding.constant) {
              throw new UnsupportedError(`cannot assign to const '${statement.target.name}'`, statement.span);
            }
            target = {
              kind: "variable",
              name: binding.emitName ?? statement.target.name,
              slot: binding.slot,
              ...(binding.staticOwner === undefined ? {} : { staticOwner: binding.staticOwner }),
            };
            targetType = { type: binding.type, container: binding.container };
          } else if (statement.target.kind === "memberRef") {
            const object = this.lowerExpression(statement.target.object);
            if (object.type === "class" && object.container.className !== undefined) {
              const className = object.container.className;
              if (this.isClassConst(className, statement.target.member)) {
                throw new UnsupportedError(`cannot assign to const '${statement.target.member}'`, statement.span);
              }
              const resolved = this.lookupFieldType(className, statement.target.member);
              if (resolved === undefined) {
                throw new UnsupportedError(`class '${className}' has no field '${statement.target.member}'`, statement.span);
              }
              const owner = this.staticFieldOwner(className, statement.target.member);
              if (owner !== undefined) {
                target = { kind: "variable", name: statement.target.member, slot: -1, staticOwner: owner };
              } else {
                target = {
                  kind: "member",
                  object,
                  member: statement.target.member,
                  type: resolved.type,
                  container: resolved.container,
                };
              }
              targetType = resolved;
            } else {
              if (object.type !== "math") {
                throw new UnsupportedError("member assignment is only supported on math value types", statement.span);
              }
              if (
                object.kind === "memberRef" &&
                object.object.type === "math" &&
                object.object.container.mathKind !== undefined &&
                isRectMathKind(object.object.container.mathKind)
              ) {
                const rectField = mathFields(object.object.container.mathKind)[object.member];
                if (rectField === undefined) {
                  throw new UnsupportedError(`math value has no member '${object.member}'`, statement.span);
                }
                const componentKind = object.container.mathKind;
                const componentField = componentKind === undefined ? undefined : mathFields(componentKind)[statement.target.member];
                if (componentField === undefined) {
                  throw new UnsupportedError(`math value has no member '${statement.target.member}'`, statement.span);
                }
                target = {
                  kind: "member",
                  object: object.object,
                  member: `${object.member}.${statement.target.member}`,
                  type: componentField.type,
                  container: componentField.container,
                };
                targetType = { type: componentField.type, container: componentField.container };
              } else {
                const kind = object.container.mathKind;
                const field = kind === undefined ? undefined : mathFields(kind)[statement.target.member];
                if (field === undefined) {
                  throw new UnsupportedError(`math value has no member '${statement.target.member}'`, statement.span);
                }
                target = {
                  kind: "member",
                  object,
                  member: statement.target.member,
                  type: field.type,
                  container: field.container,
                };
                targetType = { type: field.type, container: field.container };
              }
            }
          } else {
            const object = this.lowerExpression(statement.target.object);
            const index = this.lowerExpression(statement.target.index);
            target = { kind: "index", object, index };
            targetType = this.indexResult(object, index, statement.span);
          }
          const rawValue = this.lowerExpressionFor(statement.value, targetType);
          let assigned: IrExpression;
          if (statement.op === "=") {
            assigned = rawValue;
          } else {
            const compoundOps: Readonly<Record<string, string>> = {
              "+=": "+",
              "-=": "-",
              "*=": "*",
              "/=": "/",
              "%=": "%",
              "**=": "**",
              "&=": "&",
              "|=": "|",
              "^=": "^",
              "<<=": "<<",
              ">>=": ">>",
            };
            const binaryOp = compoundOps[statement.op];
            if (binaryOp === undefined) {
              throw new UnsupportedError(`unsupported compound assignment '${statement.op}'`, statement.span);
            }
            const read = this.lowerExpression(statement.target);
            const combined = this.inferBinary(binaryOp, read, rawValue, statement.span);
            assigned = { kind: "binary", op: binaryOp, left: read, right: rawValue, type: combined.type, container: combined.container, span: statement.span };
          }
          const value = valueCopy(this.coerce(assigned, targetType, statement.span), statement.span);
          result.push({ kind: "assignment", target, value, span: statement.span });
          break;
        }
        case "expressionStatement":
          result.push({ kind: "expressionStatement", expression: this.lowerExpression(statement.expression), span: statement.span });
          break;
        case "if": {
          const branches = statement.branches.map((branch) => {
            const condition = this.lowerExpression(branch.condition);
            if (condition.type !== "bool" && condition.type !== "variant") {
              throw new UnsupportedError("if condition must be bool or Variant", condition.span);
            }
            this.pushScope();
            const body = this.lowerStatements(branch.body, returnType, loopDepth);
            this.popScope();
            return { condition, body, span: branch.span };
          });
          let elseBody: readonly IrStatement[] | undefined;
          if (statement.elseBody !== undefined) {
            this.pushScope();
            elseBody = this.lowerStatements(statement.elseBody, returnType, loopDepth);
            this.popScope();
          }
          result.push({ kind: "if", branches, elseBody, span: statement.span });
          break;
        }
        case "while": {
          const condition = this.lowerExpression(statement.condition);
          if (condition.type !== "bool" && condition.type !== "variant") {
            throw new UnsupportedError("while condition must be bool or Variant", condition.span);
          }
          this.pushScope();
          const body = this.lowerStatements(statement.body, returnType, loopDepth + 1);
          this.popScope();
          result.push({ kind: "while", condition, body, span: statement.span });
          break;
        }
        case "for": {
          const iterable = this.lowerExpression(statement.iterable);
          let variableType: IrType;
          let container = NO_CONTAINER;
          if (iterable.type === "int") {
            variableType = "int";
          } else if (iterable.type === "array") {
            variableType = iterable.container.elementType ?? "null";
          } else if (iterable.type === "dict") {
            variableType = iterable.container.keyType ?? "null";
          } else if (iterable.type === "string") {
            variableType = "string";
          } else if (iterable.type === "packed") {
            const kind = iterable.container.packedKind;
            if (kind === undefined) {
              throw new UnsupportedError("packed type is missing its kind", iterable.span);
            }
            const element = packedElementResolved(kind);
            variableType = element.type;
            container = element.container;
          } else if (iterable.type === "variant") {
            variableType = "variant";
          } else {
            throw new UnsupportedError("for requires an int, String, Array, Dictionary, packed array or Variant", iterable.span);
          }
          if (statement.variableType !== undefined) {
            const annotated = this.resolveType(statement.variableType, statement.span);
            if (annotated.type !== variableType) {
              throw new UnsupportedError("for loop variable type does not match the iterable", statement.span);
            }
            variableType = annotated.type;
            container = annotated.container;
          }
          this.pushScope();
          const binding = this.bind(statement.variable, variableType, container, false, statement.span);
          const body = this.lowerStatements(statement.body, returnType, loopDepth + 1);
          this.popScope();
          result.push({
            kind: "for",
            variable: statement.variable,
            slot: binding.slot,
            variableType,
            container,
            iterable,
            body,
            span: statement.span,
          });
          break;
        }
        case "match": {
          const subject = this.lowerExpression(statement.subject);
          const tempName = `$match${this.matchCounter}`;
          this.matchCounter += 1;
          const slot = this.nextSlot();
          const subjectRef: IrExpression = {
            kind: "variableRef",
            name: tempName,
            slot,
            type: subject.type,
            container: subject.container,
            span: statement.subject.span,
          };
          result.push({
            kind: "varDecl",
            name: tempName,
            slot,
            type: subject.type,
            container: subject.container,
            initializer: valueCopy(subject, statement.span),
            span: statement.span,
          });
          const branches: IrIfBranch[] = [];
          for (const branch of statement.branches) {
            const loweredPatterns = branch.patterns.map((pattern) => this.lowerMatchPattern(pattern, subjectRef));
            const hasBindings = loweredPatterns.some((pattern) => pattern.bindings.length > 0);
            if (loweredPatterns.length > 1 && hasBindings) {
              throw new UnsupportedError("match patterns with bindings cannot be combined in one branch", branch.span);
            }
            let condition: IrExpression;
            if (loweredPatterns.length === 1) {
              condition = this.andConditions(loweredPatterns[0]!.conditions, branch.span);
            } else {
              const alternatives = loweredPatterns.map((pattern) => this.andConditions(pattern.conditions, branch.span));
              condition = this.orConditions(alternatives, branch.span);
            }
            const bindings = loweredPatterns.flatMap((pattern) => pattern.bindings);
            if (branch.guard !== undefined) {
              const overrides = new Map<string, IrExpression>();
              for (const binding of bindings) {
                overrides.set(binding.name, binding.initializer);
              }
              this.expressionOverrides.push(overrides);
              let guard: IrExpression;
              try {
                guard = this.lowerExpression(branch.guard);
              } finally {
                this.expressionOverrides.pop();
              }
              if (guard.type !== "bool" && guard.type !== "variant") {
                throw new UnsupportedError("match guard must be bool or Variant", guard.span);
              }
              condition = this.andConditions([condition, guard], branch.span);
            }
            this.pushScope();
            const body: IrStatement[] = [];
            for (const binding of bindings) {
              const bound = this.bind(binding.name, binding.initializer.type, binding.initializer.container, false, binding.span);
              body.push({
                kind: "varDecl",
                name: binding.name,
                slot: bound.slot,
                type: binding.initializer.type,
                container: binding.initializer.container,
                initializer: valueCopy(binding.initializer, binding.span),
                span: binding.span,
              });
            }
            body.push(...this.lowerStatements(branch.body, returnType, loopDepth));
            this.popScope();
            branches.push({ condition, body, span: branch.span });
          }
          if (branches.length > 0) {
            result.push({ kind: "if", branches, elseBody: undefined, span: statement.span });
          }
          break;
        }
        case "break":
          if (loopDepth === 0) {
            throw new UnsupportedError("break outside a loop", statement.span);
          }
          result.push({ kind: "break", span: statement.span });
          break;
        case "continue":
          if (loopDepth === 0) {
            throw new UnsupportedError("continue outside a loop", statement.span);
          }
          result.push({ kind: "continue", span: statement.span });
          break;
        case "pass":
          result.push({ kind: "pass", span: statement.span });
          break;
        case "return": {
          if (returnType === undefined) {
            throw new UnsupportedError("return outside a function", statement.span);
          }
          const raw = statement.value === undefined ? undefined : this.lowerExpressionFor(statement.value, returnType);
          if (returnType.type === "void" && raw !== undefined) {
            throw new UnsupportedError("void function cannot return a value", statement.span);
          }
          if (returnType.type !== "void" && raw === undefined) {
            throw new UnsupportedError("non-void function must return a value", statement.span);
          }
          const value = raw === undefined ? undefined : valueCopy(this.coerce(raw, returnType, statement.span), statement.span);
          result.push({ kind: "return", value, span: statement.span });
          break;
        }
        case "funcDecl":
          throw new UnsupportedError("nested function definitions are outside P1", statement.span);
        case "signalDecl":
          throw new UnsupportedError("signal declarations are only supported inside classes or class_name scripts", statement.span);
      }
    }
    return result;
  }

}
