import { GLOBAL_BUILTINS, GLOBAL_CONSTANTS, GLOBAL_INT_CONSTANTS } from "../constants/builtins.ts";
import { ASTAR_GRID_CONSTANT_VALUES, AUDIO_EFFECT_CLASS_NAMES, BASE_MATERIAL_CONSTANT_VALUES, CANVAS_ITEM_MATERIAL_CONSTANT_VALUES, CPU_PARTICLES_2D_CONSTANT_VALUES, CPU_PARTICLES_3D_CONSTANT_VALUES, GPU_PARTICLES_2D_CONSTANT_VALUES, GPU_PARTICLES_3D_CONSTANT_VALUES, DIRECT_NODE_CLASS_NAMES, GENERIC_DIRECT_CLASS_NAMES, CURVE_CONSTANT_VALUES, CURVE_TEXTURE_CONSTANT_VALUES, FILE_MODE_VALUES, GRADIENT_CONSTANT_VALUES, GRADIENT_TEXTURE_2D_CONSTANT_VALUES, HOST_NAMESPACES, IMAGE_CONSTANT_VALUES, MATERIAL_CONSTANT_VALUES, MATH_TYPE_NAMES, NAVIGATION_MESH_CONSTANT_VALUES, NAVIGATION_PATH_QUERY_CONSTANT_VALUES, NAVIGATION_PATH_RESULT_CONSTANT_VALUES, NAVIGATION_POLYGON_CONSTANT_VALUES, NODE_CONSTANT_VALUES, OS_SYSTEM_DIR_VALUES, PACKED_TYPE_NAMES, PARTICLE_PROCESS_MATERIAL_CONSTANT_VALUES, RESOURCE_CONSTANT_VALUES, RESOURCE_LOADER_CONSTANT_VALUES, RESOURCE_SAVER_CONSTANT_VALUES, HASHING_CONTEXT_CONSTANT_VALUES, AES_CONTEXT_CONSTANT_VALUES, TIMER_CONSTANT_VALUES, TWEEN_CONSTANT_VALUES, THEME_DATA_TYPE_VALUES, ANIMATION_CONSTANT_VALUES, AUDIO_STREAM_WAV_CONSTANT_VALUES, RESOURCE_UID_CONSTANT_VALUES, VECTOR_AXIS_VALUES, VECTOR_CONSTANT_VALUES } from "../constants/runtime.ts";
import { mathContainer, mathFields } from "../helpers/math.ts";
import { packedMathKind } from "../helpers/packed.ts";
import { hasValueReturn, isNumeric, sameType } from "../helpers/type-utils.ts";
import { valueCopy } from "../helpers/values.ts";
import { NO_CONTAINER } from "../types.ts";
import { MemberCallsLowering } from "./member-calls.ts";
import { UnsupportedError } from "@gd2js/common";
import type { ContainerTypeInfo, IrCapture, IrExpression, IrParam, IrStatement, IrType } from "../types.ts";
import type { PatternBinding, ResolvedType } from "./state.ts";
import type { SourceSpan } from "@gd2js/common";
import type { CstStatement } from "@gd2js/parser";
import type { CstExpression, CstPattern } from "@gd2js/parser";
type Vector3Tuple = readonly [number, number, number];
const UNTYPED_DICT_KEY_TYPES: readonly string[] = [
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
];

export abstract class ExpressionLowering extends MemberCallsLowering {
  protected vectorLiteralCall(callee: string, components: readonly number[], span: SourceSpan): IrExpression {
    return {
      kind: "call",
      callee,
      args: components.map((component) => ({
        kind: "floatLiteral" as const,
        value: component,
        type: "float" as const,
        container: NO_CONTAINER,
        span,
      })),
      builtin: true,
      type: "math",
      container: mathContainer(callee === "Vector2" ? "vector2" : callee === "Vector3" ? "vector3" : "vector4"),
      span,
    };
  }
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

  protected collectLambdaCaptures(
    params: readonly IrParam[],
    body: readonly IrStatement[],
    selfName?: string,
  ): readonly IrCapture[] {
    const captures = new Map<string, IrCapture>();
    const record = (name: string, type: IrType, container: ContainerTypeInfo): void => {
      if (name.startsWith("$") || captures.has(name)) return;
      captures.set(name, { name, type, container });
    };
    const recordVariable = (
      name: string,
      slot: number,
      staticOwner: string | undefined,
      type?: IrType,
      container?: ContainerTypeInfo,
    ): void => {
      if (slot < 0 || staticOwner !== undefined || name.startsWith("$")) return;
      if (type !== undefined && container !== undefined) {
        record(name, type, container);
        return;
      }
      const binding = this.findBinding(name);
      if (binding === undefined || binding.slot < 0 || binding.staticOwner !== undefined) return;
      record(binding.emitName ?? name, binding.type, binding.container);
    };
    const visitExpression = (expression: IrExpression, bound: ReadonlySet<string>): void => {
      switch (expression.kind) {
        case "variableRef":
          if (!bound.has(expression.name)) {
            recordVariable(expression.name, expression.slot, expression.staticOwner, expression.type, expression.container);
          }
          break;
        case "call":
          for (const argument of expression.args) visitExpression(argument, bound);
          break;
        case "arrayLiteral":
        case "mathList":
          for (const item of expression.items) visitExpression(item, bound);
          break;
        case "dictLiteral":
          for (const entry of expression.entries) {
            visitExpression(entry.key, bound);
            visitExpression(entry.value, bound);
          }
          break;
        case "index":
          visitExpression(expression.object, bound);
          visitExpression(expression.index, bound);
          break;
        case "memberCall":
          visitExpression(expression.object, bound);
          for (const argument of expression.args) visitExpression(argument, bound);
          break;
        case "memberRef":
          visitExpression(expression.object, bound);
          break;
        case "lambda": {
          const nestedBound = new Set(bound);
          if (expression.name !== undefined) nestedBound.add(expression.name);
          for (const param of expression.params) {
            if (param.defaultValue !== undefined) visitExpression(param.defaultValue, bound);
            nestedBound.add(param.name);
          }
          visitStatements(expression.body, nestedBound);
          break;
        }
        case "callableRef":
          if (expression.receiver !== undefined) visitExpression(expression.receiver, bound);
          for (const param of expression.params) {
            if (param.defaultValue !== undefined) visitExpression(param.defaultValue, bound);
          }
          break;
        case "box":
        case "copy":
        case "convert":
          visitExpression(expression.value, bound);
          break;
        case "unary":
          visitExpression(expression.operand, bound);
          break;
        case "binary":
          visitExpression(expression.left, bound);
          visitExpression(expression.right, bound);
          break;
        case "ternary":
          visitExpression(expression.condition, bound);
          visitExpression(expression.whenTrue, bound);
          visitExpression(expression.whenFalse, bound);
          break;
        case "intLiteral":
        case "floatLiteral":
        case "stringLiteral":
        case "boolLiteral":
        case "nullLiteral":
          break;
      }
    };
    const visitStatements = (statements: readonly IrStatement[], inheritedBound: ReadonlySet<string>): void => {
      const bound = new Set(inheritedBound);
      for (const statement of statements) {
        switch (statement.kind) {
          case "expressionStatement":
            visitExpression(statement.expression, bound);
            break;
          case "assignment":
            if (statement.target.kind === "variable") {
              if (!bound.has(statement.target.name)) {
                recordVariable(statement.target.name, statement.target.slot, statement.target.staticOwner);
              }
            } else if (statement.target.kind === "index") {
              visitExpression(statement.target.object, bound);
              visitExpression(statement.target.index, bound);
            } else {
              visitExpression(statement.target.object, bound);
            }
            visitExpression(statement.value, bound);
            break;
          case "varDecl":
          case "constDecl":
            if (statement.initializer !== undefined) visitExpression(statement.initializer, bound);
            bound.add(statement.name);
            break;
          case "if":
            for (const branch of statement.branches) {
              visitExpression(branch.condition, bound);
              visitStatements(branch.body, bound);
            }
            if (statement.elseBody !== undefined) visitStatements(statement.elseBody, bound);
            break;
          case "while":
            visitExpression(statement.condition, bound);
            visitStatements(statement.body, bound);
            break;
          case "for": {
            visitExpression(statement.iterable, bound);
            const bodyBound = new Set(bound);
            bodyBound.add(statement.variable);
            visitStatements(statement.body, bodyBound);
            break;
          }
          case "return":
            if (statement.value !== undefined) visitExpression(statement.value, bound);
            break;
          case "break":
          case "continue":
          case "pass":
            break;
        }
      }
    };
    const initialBound = new Set(params.map((param) => param.name));
    if (selfName !== undefined) initialBound.add(selfName);
    for (const param of params) {
      if (param.defaultValue !== undefined) visitExpression(param.defaultValue, initialBound);
    }
    visitStatements(body, initialBound);
    return [...captures.values()];
  }

  protected lowerExpressionFor(expression: CstExpression, expected: ResolvedType | undefined): IrExpression {
    if (expected !== undefined && expression.kind === "arrayLiteral" && expected.type === "array") {
      if (expression.items.length === 0) {
        return { kind: "arrayLiteral", items: [], type: "array", container: expected.container, span: expression.span };
      }
      if (
        expected.container.elementType === "math" ||
        expected.container.elementType === "packed" ||
        expected.container.elementType === "class" ||
        expected.container.elementType === "array" ||
        expected.container.elementType === "dict" ||
        expected.container.elementType === "callable" ||
        expected.container.elementType === "signal" ||
        expected.container.elementType === "int" ||
        expected.container.elementType === "float"
      ) {
        const elementType: ResolvedType = {
          type: expected.container.elementType,
          container: expected.container.elementContainer ?? NO_CONTAINER,
        };
        const items = expression.items.map((item) => {
          const lowered = this.lowerExpressionFor(item, elementType);
          return valueCopy(this.coerce(lowered, elementType, item.span), item.span);
        });
        return { kind: "arrayLiteral", items, type: "array", container: expected.container, span: expression.span };
      }
      if (expected.container.elementType === "variant") {
        const items = expression.items.map((item) => {
          const lowered = this.lowerExpression(item);
          if (!["int", "float", "string", "stringName", "nodePath", "bool", "null", "variant", "array", "dict", "math", "packed", "class", "callable", "signal"].includes(lowered.type)) {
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
      const expectedValueType = expected.container.valueType;
      const complexValue =
        expectedValueType === "math" ||
        expectedValueType === "packed" ||
        expectedValueType === "class" ||
        expectedValueType === "array" ||
        expectedValueType === "dict" ||
        expectedValueType === "callable" ||
        expectedValueType === "signal";
      const typedPrimitive =
        keyType !== undefined &&
        keyType !== "variant" &&
        expectedValueType !== undefined &&
        expectedValueType !== "variant";
      if (
        typedPrimitive ||
        keyType === "math" ||
        keyType === "packed" ||
        keyType === "float" ||
        keyType === "bool" ||
        keyType === "class" ||
        keyType === "callable" ||
        keyType === "signal" ||
        complexValue
      ) {
        const keyTypeResolved: ResolvedType = {
          type: keyType ?? "null",
          container: expected.container.keyContainer ?? NO_CONTAINER,
        };
        const valueTypeResolved: ResolvedType = {
          type: expectedValueType ?? "null",
          container: expected.container.valueContainer ?? NO_CONTAINER,
        };
        const entries = expression.entries.map((entry) => {
          const key = keyType === "variant" || keyType === undefined
            ? this.lowerExpression(entry.key)
            : this.coerce(this.lowerExpression(entry.key), keyTypeResolved, entry.key.span);
          let value: IrExpression;
          if (expectedValueType === "variant") {
            value = this.lowerExpression(entry.value);
            if (!["int", "float", "string", "stringName", "nodePath", "bool", "null", "variant", "array", "dict", "math", "packed", "class", "callable", "signal"].includes(value.type)) {
              throw new UnsupportedError(
                `untyped Dictionary values of type '${value.type}' cannot be boxed into Variant`,
                entry.value.span,
              );
            }
          } else {
            value = valueCopy(
              this.coerce(this.lowerExpressionFor(entry.value, valueTypeResolved), valueTypeResolved, entry.value.span),
              entry.value.span,
            );
          }
          return { key, value };
        });
        return { kind: "dictLiteral", entries, type: "dict", container: expected.container, span: expression.span };
      }
      const valueType = expected.container.valueType;
      if (keyType === "variant" || valueType === "variant") {
        const entries = expression.entries.map((entry) => {
          let key = this.lowerExpression(entry.key);
          if (keyType === "variant") {
            if (!UNTYPED_DICT_KEY_TYPES.includes(key.type)) {
              throw new UnsupportedError(`untyped Dictionary keys of type '${key.type}' are unsupported`, entry.key.span);
            }
          } else if (keyType !== undefined) {
            key = this.coerce(key, { type: keyType, container: NO_CONTAINER }, entry.key.span);
          }
          let value = this.lowerExpression(entry.value);
          if (valueType === "variant") {
            if (!["int", "float", "string", "stringName", "nodePath", "bool", "null", "variant", "array", "dict", "math", "packed", "class", "callable", "signal"].includes(value.type)) {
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
    if (expected !== undefined && expression.kind === "dictLiteral" && expected.type === "dict") {
      const lowered = this.lowerExpression(expression);
      if (lowered.type === "dict" && sameType(lowered, expected.type, expected.container)) {
        return { ...lowered, container: expected.container };
      }
      return lowered;
    }
    return this.lowerExpression(expression);
  }

  lowerExpression(expression: CstExpression): IrExpression {
    switch (expression.kind) {
      case "intLiteral": {
        const exact = BigInt(expression.value);
        if (exact < -9223372036854775808n || exact > 9223372036854775808n) {
          throw new UnsupportedError("integer literal is outside the 64-bit signed range", expression.span);
        }
        if (exact >= -9007199254740991n && exact <= 9007199254740991n) {
          return { kind: "intLiteral", value: Number(exact), type: "int", container: NO_CONTAINER, span: expression.span };
        }
        return { kind: "intLiteral", value: Number(exact), bigValue: exact.toString(), type: "int", container: NO_CONTAINER, span: expression.span };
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
        if (expression.name === "assert") {
          const conditionSlot = this.nextSlot();
          const messageSlot = this.nextSlot();
          const condition: IrExpression = {
            kind: "variableRef",
            name: "condition",
            slot: conditionSlot,
            type: "variant",
            container: NO_CONTAINER,
            span: expression.span,
          };
          const message: IrExpression = {
            kind: "variableRef",
            name: "message",
            slot: messageSlot,
            type: "string",
            container: NO_CONTAINER,
            span: expression.span,
          };
          return {
            kind: "lambda",
            type: "callable",
            container: {
              elementType: undefined,
              keyType: undefined,
              valueType: undefined,
              callableParams: ["variant", "string"],
              callableParamContainers: [NO_CONTAINER, NO_CONTAINER],
              callableParamNames: ["condition", "message"],
              callableRequired: 1,
              callableReturn: "void",
              callableReturnContainer: NO_CONTAINER,
            },
            params: [
              {
                name: "condition",
                slot: conditionSlot,
                type: "variant",
                container: NO_CONTAINER,
                defaultValue: undefined,
                span: expression.span,
              },
              {
                name: "message",
                slot: messageSlot,
                type: "string",
                container: NO_CONTAINER,
                defaultValue: {
                  kind: "stringLiteral",
                  value: "",
                  type: "string",
                  container: NO_CONTAINER,
                  span: expression.span,
                },
                span: expression.span,
              },
            ],
            returnType: "void",
            returnContainer: NO_CONTAINER,
            body: [
              {
                kind: "expressionStatement",
                expression: {
                  kind: "call",
                  callee: "assert",
                  args: [condition, message],
                  builtin: true,
                  type: "void",
                  container: NO_CONTAINER,
                  span: expression.span,
                },
                span: expression.span,
              },
            ],
            span: expression.span,
          };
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
          const callableBinding = this.findBinding(name);
          if (
            callableBinding !== undefined &&
            callableBinding.type === "callable" &&
            callableBinding.container.callableParams !== undefined
          ) {
            const callableParams = callableBinding.container.callableParams;
            const callableRequired = callableBinding.container.callableRequired ?? callableParams.length;
            const callableRest = callableBinding.container.callableRest === true;
            if (loweredArgs.length < callableRequired || (!callableRest && loweredArgs.length > callableParams.length)) {
              throw new UnsupportedError(
                `callable '${name}' expects ${String(callableRequired)}-${callableRest ? "*" : String(callableParams.length)} arguments`,
                expression.span,
              );
            }
            const paramContainers = callableBinding.container.callableParamContainers ?? [];
            const coercedArgs = loweredArgs.map((argument, index) => {
              const targetType = callableParams[index] ?? "variant";
              const targetContainer = targetType === "variant" ? NO_CONTAINER : paramContainers[index] ?? NO_CONTAINER;
              return valueCopy(this.coerce(argument, { type: targetType, container: targetContainer }, argument.span), argument.span);
            });
            return {
              kind: "call",
              callee: "Callable.call",
              args: [
                {
                  kind: "variableRef",
                  name: callableBinding.emitName ?? name,
                  slot: callableBinding.slot,
                  type: "callable",
                  container: callableBinding.container,
                  ...(callableBinding.staticOwner === undefined ? {} : { staticOwner: callableBinding.staticOwner }),
                  span: expression.span,
                },
                ...coercedArgs,
              ],
              builtin: true,
              type: callableBinding.container.callableReturn ?? "variant",
              container: callableBinding.container.callableReturnContainer ?? NO_CONTAINER,
              span: expression.span,
            };
          }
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
            container: { elementType: "variant", keyType: undefined, valueType: undefined, arrayInferred: true },
            span: expression.span,
          };
        }
        if (!items.every((item) => item.type === first.type)) {
          for (const item of items) {
            if (!["int", "float", "string", "stringName", "nodePath", "bool", "null", "variant", "array", "dict", "math", "packed", "class", "callable", "signal"].includes(item.type)) {
              throw new UnsupportedError(`array elements of type '${item.type}' cannot be boxed into Variant`, item.span);
            }
          }
          return {
            kind: "arrayLiteral",
            items,
            type: "array",
            container: { elementType: "variant", keyType: undefined, valueType: undefined, arrayInferred: true },
            span: expression.span,
          };
        }
        if (first.type === "packed" || first.type === "math") {
          return {
            kind: "arrayLiteral",
            items,
            type: "array",
            container: { elementType: "variant", keyType: undefined, valueType: undefined, arrayInferred: true },
            span: expression.span,
          };
        }
        return {
          kind: "arrayLiteral",
          items,
          type: "array",
          container: {
            elementType: first.type,
            keyType: undefined,
            valueType: undefined,
            arrayInferred: true,
            ...(["class", "array", "dict", "callable", "signal"].includes(first.type)
              ? { elementContainer: first.container }
              : {}),
          },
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
            if (!UNTYPED_DICT_KEY_TYPES.includes(entry.key.type)) {
              throw new UnsupportedError(`untyped Dictionary keys of type '${entry.key.type}' are unsupported`, entry.key.span);
            }
            if (!["int", "float", "string", "stringName", "nodePath", "bool", "null", "variant", "array", "dict", "math", "packed", "class", "callable", "signal"].includes(entry.value.type)) {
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
        const sameEntryContainers = entries.every(
          (entry) =>
            entry.key.container.mathKind === first.key.container.mathKind &&
            entry.key.container.packedKind === first.key.container.packedKind &&
            entry.value.container.mathKind === first.value.container.mathKind &&
            entry.value.container.packedKind === first.value.container.packedKind,
        );
        if (first.key.type === "packed" || !sameEntryContainers) {
          return {
            kind: "dictLiteral",
            entries,
            type: "dict",
            container: { elementType: undefined, keyType: "variant", valueType: "variant" },
            span: expression.span,
          };
        }
        return {
          kind: "dictLiteral",
          entries,
          type: "dict",
          container: {
            elementType: undefined,
            keyType: first.key.type,
            valueType: first.value.type,
            ...(["math", "class", "callable", "signal"].includes(first.key.type)
              ? { keyContainer: first.key.container }
              : {}),
            ...(["math", "packed", "class", "array", "dict"].includes(first.value.type)
              ? { valueContainer: first.value.container }
              : {}),
            dictInferred: true,
          },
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
        if (expression.object.kind === "identifier" && expression.object.name === "Projection") {
          const args = getArgs();
          const projectionResult = { type: "math" as const, container: mathContainer("projection") };
          const expectNumbers = (start: number, end: number): void => {
            for (let index = start; index < end; index += 1) {
              if (args[index] === undefined || !isNumeric(args[index]!.type)) {
                throw new UnsupportedError(`Projection.${expression.method} expects numeric arguments`, expression.span);
              }
            }
          };
          if (expression.method === "get_fovy") {
            if (args.length !== 2) {
              throw new UnsupportedError("Projection.get_fovy expects two numeric arguments", expression.span);
            }
            expectNumbers(0, 2);
            return {
              kind: "call",
              callee: "Projection.get_fovy",
              args,
              builtin: true,
              type: "float",
              container: NO_CONTAINER,
              span: expression.span,
            };
          }
          if (expression.method === "create_depth_correction") {
            if (args.length > 1 || (args[0] !== undefined && args[0].type !== "bool")) {
              throw new UnsupportedError("Projection.create_depth_correction expects an optional bool", expression.span);
            }
          } else if (expression.method === "create_orthogonal" || expression.method === "create_frustum") {
            if (args.length !== 6) {
              throw new UnsupportedError(`Projection.${expression.method} expects six numeric arguments`, expression.span);
            }
            expectNumbers(0, 6);
          } else if (expression.method === "create_perspective") {
            if (args.length < 4 || args.length > 5) {
              throw new UnsupportedError("Projection.create_perspective expects four numeric arguments and an optional bool", expression.span);
            }
            expectNumbers(0, 4);
            if (args[4] !== undefined && args[4].type !== "bool") {
              throw new UnsupportedError("Projection.create_perspective expects an optional bool flip_fov", expression.span);
            }
          } else if (expression.method === "create_orthogonal_aspect") {
            if (args.length !== 4) {
              throw new UnsupportedError("Projection.create_orthogonal_aspect expects four numeric arguments", expression.span);
            }
            expectNumbers(0, 4);
          } else if (expression.method === "create_frustum_aspect") {
            if (
              args.length < 5 ||
              args.length > 6 ||
              args[2]?.type !== "math" ||
              args[2]?.container.mathKind !== "vector2" ||
              (args[5] !== undefined && args[5].type !== "bool")
            ) {
              throw new UnsupportedError("Projection.create_frustum_aspect expects numeric size, aspect and z range, a Vector2 offset and optional bool", expression.span);
            }
            for (const index of [0, 1, 3, 4]) {
              const argument = args[index];
              if (argument === undefined || !isNumeric(argument.type)) {
                throw new UnsupportedError("Projection.create_frustum_aspect expects numeric arguments", expression.span);
              }
            }
          } else if (expression.method === "create_fit_aabb") {
            if (
              args.length !== 1 ||
              args[0]?.type !== "math" ||
              args[0]?.container.mathKind !== "aabb"
            ) {
              throw new UnsupportedError("Projection.create_fit_aabb expects one AABB argument", expression.span);
            }
          } else if (expression.method === "create_perspective_hmd") {
            if (
              args.length !== 8 ||
              args[4]?.type !== "bool" ||
              args[5]?.type !== "int" ||
              args[0] === undefined ||
              args[1] === undefined ||
              args[2] === undefined ||
              args[3] === undefined ||
              args[6] === undefined ||
              args[7] === undefined ||
              !isNumeric(args[0].type) ||
              !isNumeric(args[1].type) ||
              !isNumeric(args[2].type) ||
              !isNumeric(args[3].type) ||
              !isNumeric(args[6].type) ||
              !isNumeric(args[7].type)
            ) {
              throw new UnsupportedError("Projection.create_perspective_hmd expects eight typed arguments", expression.span);
            }
          } else if (expression.method === "create_for_hmd") {
            if (args.length !== 8 || args[0]?.type !== "int") {
              throw new UnsupportedError("Projection.create_for_hmd expects an int eye and seven numeric arguments", expression.span);
            }
            for (let index = 1; index < 8; index += 1) {
              const argument = args[index];
              if (argument === undefined || !isNumeric(argument.type)) {
                throw new UnsupportedError("Projection.create_for_hmd expects numeric arguments", expression.span);
              }
            }
          } else if (expression.method === "create_light_atlas_rect") {
            if (
              args.length !== 1 ||
              args[0] === undefined ||
              args[0].type !== "math" ||
              args[0].container.mathKind !== "rect2"
            ) {
              throw new UnsupportedError("Projection.create_light_atlas_rect expects one Rect2 argument", expression.span);
            }
          } else {
            throw new UnsupportedError(`Projection.${expression.method} is outside Projection`, expression.span);
          }
          return {
            kind: "call",
            callee: `Projection.${expression.method}`,
            args,
            builtin: true,
            ...projectionResult,
            span: expression.span,
          };
        }
        if (expression.object.kind === "identifier" && expression.object.name === "Basis") {
          const args = getArgs();
          if (expression.method === "from_scale") {
            if (
              args.length !== 1 ||
              args[0] === undefined ||
              args[0].type !== "math" ||
              args[0].container.mathKind !== "vector3"
            ) {
              throw new UnsupportedError("Basis.from_scale expects one Vector3", expression.span);
            }
          } else if (expression.method === "from_euler") {
            if (
              args.length < 1 ||
              args.length > 2 ||
              args[0] === undefined ||
              args[0].type !== "math" ||
              args[0].container.mathKind !== "vector3" ||
              (args[1] !== undefined && args[1].type !== "int")
            ) {
              throw new UnsupportedError("Basis.from_euler expects a Vector3 and an optional int order", expression.span);
            }
          } else if (expression.method === "looking_at") {
            if (
              args.length < 1 ||
              args.length > 3 ||
              args[0] === undefined ||
              args[0].type !== "math" ||
              args[0].container.mathKind !== "vector3" ||
              (args[1] !== undefined &&
                (args[1].type !== "math" || args[1].container.mathKind !== "vector3")) ||
              (args[2] !== undefined && args[2].type !== "bool")
            ) {
              throw new UnsupportedError(
                "Basis.looking_at expects a Vector3 target, optional Vector3 up and optional bool",
                expression.span,
              );
            }
          } else {
            throw new UnsupportedError(`Basis.${expression.method} is outside Basis`, expression.span);
          }
          return {
            kind: "call",
            callee: `Basis.${expression.method}`,
            args,
            builtin: true,
            type: "math",
            container: mathContainer("basis"),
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
          if (namespace === "JSON" && expression.method === "new") {
            if (args.length !== 0) throw new UnsupportedError("JSON.new takes no arguments", expression.span);
            return { kind: "call", callee: "JSON.new", args, builtin: true, type: "variant", container: NO_CONTAINER, span: expression.span };
          }
          if (namespace === "ConfigFile" && expression.method === "new") {
            if (args.length !== 0) throw new UnsupportedError("ConfigFile.new takes no arguments", expression.span);
            return { kind: "call", callee: "ConfigFile.new", args, builtin: true, type: "variant", container: NO_CONTAINER, span: expression.span };
          }
          if (namespace === "RegEx" && expression.method === "new") {
            if (args.length !== 0) throw new UnsupportedError("RegEx.new takes no arguments", expression.span);
            return { kind: "call", callee: "RegEx.new", args, builtin: true, type: "variant", container: NO_CONTAINER, span: expression.span };
          }
          if (namespace === "RegExMatch" && expression.method === "new") {
            if (args.length !== 0) throw new UnsupportedError("RegExMatch.new takes no arguments", expression.span);
            return { kind: "call", callee: "RegExMatch.new", args, builtin: true, type: "variant", container: NO_CONTAINER, span: expression.span };
          }
          if (namespace === "PackedDataContainer" && expression.method === "new") {
            if (args.length !== 0) throw new UnsupportedError("PackedDataContainer.new takes no arguments", expression.span);
            return { kind: "call", callee: "PackedDataContainer.new", args, builtin: true, type: "variant", container: NO_CONTAINER, span: expression.span };
          }
          if (namespace === "RandomNumberGenerator" && expression.method === "new") {
            if (args.length !== 0) throw new UnsupportedError("RandomNumberGenerator.new takes no arguments", expression.span);
            return { kind: "call", callee: "RandomNumberGenerator.new", args, builtin: true, type: "variant", container: NO_CONTAINER, span: expression.span };
          }
                    if (DIRECT_NODE_CLASS_NAMES.includes(namespace) && expression.method === "new") {
            if (args.length !== 0) throw new UnsupportedError(`${namespace}.new takes no arguments`, expression.span);
            return { kind: "call", callee: `${namespace}.new`, args, builtin: true, type: "variant", container: NO_CONTAINER, span: expression.span };
          }
          if ((namespace === "Expression" || namespace === "HashingContext" || namespace === "HMACContext" || namespace === "AESContext" || namespace === "Crypto" || namespace === "CryptoKey" || namespace === "X509Certificate") && expression.method === "new") {
            if (args.length !== 0) throw new UnsupportedError(`${namespace}.new takes no arguments`, expression.span);
            return { kind: "call", callee: `${namespace}.new`, args, builtin: true, type: "variant", container: NO_CONTAINER, span: expression.span };
          }
          if ((namespace === "AudioStreamWAV" || namespace === "AudioStreamMP3" || namespace === "AudioStreamOggVorbis") && expression.method === "new") {
            if (args.length !== 0) throw new UnsupportedError(`${namespace}.new takes no arguments`, expression.span);
            return { kind: "call", callee: `${namespace}.new`, args, builtin: true, type: "variant", container: NO_CONTAINER, span: expression.span };
          }
if (namespace === "StreamPeerBuffer" && expression.method === "new") {
            if (args.length !== 0) throw new UnsupportedError("StreamPeerBuffer.new takes no arguments", expression.span);
            return { kind: "call", callee: "StreamPeerBuffer.new", args, builtin: true, type: "variant", container: NO_CONTAINER, span: expression.span };
          }
          if ((namespace === "Node" || namespace === "Node2D" || namespace === "PackedScene" || namespace === "Resource" || namespace === "Translation" || namespace === "TranslationDomain" || namespace === "WeakRef" || namespace === "XMLParser" || namespace === "ResourcePreloader" || namespace === "Mutex" || namespace === "Semaphore" || namespace === "AStar2D" || namespace === "AStar3D" || namespace === "AStarGrid2D" || namespace === "Curve" || namespace === "Curve2D" || namespace === "Curve3D" || namespace === "Gradient" || namespace === "CurveTexture" || namespace === "CurveXYZTexture" || namespace === "GradientTexture1D" || namespace === "GradientTexture2D" || namespace === "Image" || AUDIO_EFFECT_CLASS_NAMES.includes(namespace)) && expression.method === "new") {
            if (args.length !== 0) throw new UnsupportedError(`${namespace}.new takes no arguments`, expression.span);
            return { kind: "call", callee: `${namespace}.new`, args, builtin: true, type: "variant", container: NO_CONTAINER, span: expression.span };
          }
          if (GENERIC_DIRECT_CLASS_NAMES.includes(namespace) && expression.method === "new") {
            if (args.length !== 0) throw new UnsupportedError(`${namespace}.new takes no arguments`, expression.span);
            return { kind: "call", callee: `${namespace}.new`, args, builtin: true, type: "variant", container: NO_CONTAINER, span: expression.span };
          }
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
        if (
          object.type === "dict" &&
          expression.method === "has_all" &&
          expression.args.length === 1 &&
          (object.container.keyType === "math" ||
            object.container.keyType === "packed" ||
            object.container.keyType === "float" ||
            object.container.keyType === "int" ||
            object.container.keyType === "class" ||
            object.container.keyType === "callable" ||
            object.container.keyType === "signal")
        ) {
          const keyArg = expression.args[0];
          if (keyArg !== undefined) {
            const keyType = object.container.keyType;
            const keyContainer = object.container.keyContainer ?? NO_CONTAINER;
            const expected: ResolvedType = {
              type: "array",
              container: {
                elementType: keyType,
                keyType: undefined,
                valueType: undefined,
                ...(object.container.keyContainer === undefined
                  ? {}
                  : { elementContainer: keyContainer }),
              },
            };
            loweredArgs = [this.lowerExpressionFor(keyArg, expected)];
          }
        }
        const args = this.coerceCallArguments(getArgs(genericParams), genericParams);
        const result = this.memberCallResult(object, expression.method, args, expression.span);
        if (
          object.type === "callable" &&
          (expression.method === "call" ||
            expression.method === "bind" ||
            expression.method === "bindv" ||
            expression.method === "callv")
        ) {
          const expected = object.container.callableParams;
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
          if (expression.method === "bindv") {
            return {
              kind: "call",
              callee: "Callable.bindv",
              args: [object, ...args],
              builtin: true,
              type: result.type,
              container: result.container,
              span: expression.span,
            };
          }
          if (expected === undefined) {
            if (expression.method !== "call" && expression.method !== "bind") {
              throw new UnsupportedError(`Callable method '${expression.method}' is outside P5`, expression.span);
            }
            return {
              kind: "call",
              callee: expression.method === "bind" ? "Callable.bind" : "Callable.call",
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
          if (expression.object.name === "Transform2D") {
            const transformConstants: Readonly<Record<string, readonly [number, number, number, number, number, number]>> = {
              IDENTITY: [1, 0, 0, 1, 0, 0],
              FLIP_X: [-1, 0, 0, 1, 0, 0],
              FLIP_Y: [1, 0, 0, -1, 0, 0],
            };
            const constant = transformConstants[expression.member];
            if (constant === undefined) {
              throw new UnsupportedError(`Transform2D.${expression.member} is outside Transform2D`, expression.span);
            }
            const floatLiteral = (value: number): IrExpression => ({
              kind: "floatLiteral",
              value,
              type: "float",
              container: NO_CONTAINER,
              span: expression.span,
            });
            const vector = (x: number, y: number): IrExpression => ({
              kind: "call",
              callee: "Vector2",
              args: [floatLiteral(x), floatLiteral(y)],
              builtin: true,
              type: "math",
              container: mathContainer("vector2"),
              span: expression.span,
            });
            return {
              kind: "call",
              callee: "Transform2D",
              args: [vector(constant[0], constant[1]), vector(constant[2], constant[3]), vector(constant[4], constant[5])],
              builtin: true,
              type: "math",
              container: mathContainer("transform2d"),
              span: expression.span,
            };
          }
          if (expression.object.name === "Basis") {
            const basisConstants: Readonly<Record<string, readonly Vector3Tuple[]>> = {
              IDENTITY: [[1, 0, 0], [0, 1, 0], [0, 0, 1]],
              FLIP_X: [[-1, 0, 0], [0, 1, 0], [0, 0, 1]],
              FLIP_Y: [[1, 0, 0], [0, -1, 0], [0, 0, 1]],
              FLIP_Z: [[1, 0, 0], [0, 1, 0], [0, 0, -1]],
            };
            const constant = basisConstants[expression.member];
            if (constant === undefined) {
              throw new UnsupportedError(`Basis.${expression.member} is outside Basis`, expression.span);
            }
            return {
              kind: "call",
              callee: "Basis",
              args: constant.map((axis) => this.vectorLiteralCall("Vector3", axis, expression.span)),
              builtin: true,
              type: "math",
              container: mathContainer("basis"),
              span: expression.span,
            };
          }
          if (expression.object.name === "Transform3D") {
            if (expression.member !== "IDENTITY") {
              throw new UnsupportedError(`Transform3D.${expression.member} is outside Transform3D`, expression.span);
            }
            return {
              kind: "call",
              callee: "Transform3D",
              args: [
                {
                  kind: "call",
                  callee: "Basis",
                  args: [
                    this.vectorLiteralCall("Vector3", [1, 0, 0], expression.span),
                    this.vectorLiteralCall("Vector3", [0, 1, 0], expression.span),
                    this.vectorLiteralCall("Vector3", [0, 0, 1], expression.span),
                  ],
                  builtin: true,
                  type: "math",
                  container: mathContainer("basis"),
                  span: expression.span,
                },
                this.vectorLiteralCall("Vector3", [0, 0, 0], expression.span),
              ],
              builtin: true,
              type: "math",
              container: mathContainer("transform3d"),
              span: expression.span,
            };
          }
          if (expression.object.name === "Projection") {
            const projectionConstants: Readonly<Record<string, readonly number[]>> = {
              IDENTITY: [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1],
              ZERO: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
            };
            const constant = projectionConstants[expression.member];
            if (constant === undefined) {
              throw new UnsupportedError(`Projection.${expression.member} is outside Projection`, expression.span);
            }
            const columns: IrExpression[] = [];
            for (let index = 0; index < 4; index += 1) {
              columns.push(
                this.vectorLiteralCall(
                  "Vector4",
                  constant.slice(index * 4, index * 4 + 4),
                  expression.span,
                ),
              );
            }
            return {
              kind: "call",
              callee: "Projection",
              args: columns,
              builtin: true,
              type: "math",
              container: mathContainer("projection"),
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
          if (expression.object.name === "AudioStreamWAV") {
            const value = AUDIO_STREAM_WAV_CONSTANT_VALUES[expression.member];
            if (value === undefined) {
              throw new UnsupportedError(`AudioStreamWAV.${expression.member} is not a supported constant`, expression.span);
            }
            return { kind: "intLiteral", value, type: "int", container: NO_CONTAINER, span: expression.span };
          }
          if (expression.object.name === "Timer") {
            const value = TIMER_CONSTANT_VALUES[expression.member];
            if (value === undefined) {
              throw new UnsupportedError(`Timer.${expression.member} is not a supported constant`, expression.span);
            }
            return { kind: "intLiteral", value, type: "int", container: NO_CONTAINER, span: expression.span };
          }
          if (expression.object.name === "Tween") {
            const value = TWEEN_CONSTANT_VALUES[expression.member];
            if (value === undefined) {
              throw new UnsupportedError(`Tween.${expression.member} is not a supported constant`, expression.span);
            }
            return { kind: "intLiteral", value, type: "int", container: NO_CONTAINER, span: expression.span };
          }
          if (expression.object.name === "NavigationPolygon") {
            const value = NAVIGATION_POLYGON_CONSTANT_VALUES[expression.member];
            if (value === undefined) {
              throw new UnsupportedError(`NavigationPolygon.${expression.member} is not a supported constant`, expression.span);
            }
            return { kind: "intLiteral", value, type: "int", container: NO_CONTAINER, span: expression.span };
          }
          if (expression.object.name === "NavigationMesh") {
            const value = NAVIGATION_MESH_CONSTANT_VALUES[expression.member];
            if (value === undefined) {
              throw new UnsupportedError(`NavigationMesh.${expression.member} is not a supported constant`, expression.span);
            }
            return { kind: "intLiteral", value, type: "int", container: NO_CONTAINER, span: expression.span };
          }
          if (expression.object.name === "NavigationPathQueryParameters2D" || expression.object.name === "NavigationPathQueryParameters3D") {
            const value = NAVIGATION_PATH_QUERY_CONSTANT_VALUES[expression.member];
            if (value === undefined) {
              throw new UnsupportedError(`${expression.object.name}.${expression.member} is not a supported constant`, expression.span);
            }
            return { kind: "intLiteral", value, type: "int", container: NO_CONTAINER, span: expression.span };
          }
          if (expression.object.name === "NavigationPathQueryResult2D" || expression.object.name === "NavigationPathQueryResult3D") {
            const value = NAVIGATION_PATH_RESULT_CONSTANT_VALUES[expression.member];
            if (value === undefined) {
              throw new UnsupportedError(`${expression.object.name}.${expression.member} is not a supported constant`, expression.span);
            }
            return { kind: "intLiteral", value, type: "int", container: NO_CONTAINER, span: expression.span };
          }
          if (expression.object.name === "Material") {
            const value = MATERIAL_CONSTANT_VALUES[expression.member];
            if (value === undefined) {
              throw new UnsupportedError(`Material.${expression.member} is not a supported constant`, expression.span);
            }
            return { kind: "intLiteral", value, type: "int", container: NO_CONTAINER, span: expression.span };
          }
          if (expression.object.name === "BaseMaterial3D" || expression.object.name === "StandardMaterial3D" || expression.object.name === "ORMMaterial3D") {
            const value = BASE_MATERIAL_CONSTANT_VALUES[expression.member];
            if (value === undefined) {
              throw new UnsupportedError(`${expression.object.name}.${expression.member} is not a supported constant`, expression.span);
            }
            return { kind: "intLiteral", value, type: "int", container: NO_CONTAINER, span: expression.span };
          }
          if (expression.object.name === "CanvasItemMaterial") {
            const value = CANVAS_ITEM_MATERIAL_CONSTANT_VALUES[expression.member];
            if (value === undefined) {
              throw new UnsupportedError(`CanvasItemMaterial.${expression.member} is not a supported constant`, expression.span);
            }
            return { kind: "intLiteral", value, type: "int", container: NO_CONTAINER, span: expression.span };
          }
          if (expression.object.name === "ParticleProcessMaterial") {
            const value = PARTICLE_PROCESS_MATERIAL_CONSTANT_VALUES[expression.member];
            if (value === undefined) {
              throw new UnsupportedError(`ParticleProcessMaterial.${expression.member} is not a supported constant`, expression.span);
            }
            return { kind: "intLiteral", value, type: "int", container: NO_CONTAINER, span: expression.span };
          }
          if (expression.object.name === "CPUParticles2D") {
            const value = CPU_PARTICLES_2D_CONSTANT_VALUES[expression.member];
            if (value === undefined) {
              throw new UnsupportedError(`CPUParticles2D.${expression.member} is not a supported constant`, expression.span);
            }
            return { kind: "intLiteral", value, type: "int", container: NO_CONTAINER, span: expression.span };
          }
          if (expression.object.name === "CPUParticles3D") {
            const value = CPU_PARTICLES_3D_CONSTANT_VALUES[expression.member];
            if (value === undefined) {
              throw new UnsupportedError(`CPUParticles3D.${expression.member} is not a supported constant`, expression.span);
            }
            return { kind: "intLiteral", value, type: "int", container: NO_CONTAINER, span: expression.span };
          }
          if (expression.object.name === "GPUParticles2D") {
            const value = GPU_PARTICLES_2D_CONSTANT_VALUES[expression.member];
            if (value === undefined) {
              throw new UnsupportedError(`GPUParticles2D.${expression.member} is not a supported constant`, expression.span);
            }
            return { kind: "intLiteral", value, type: "int", container: NO_CONTAINER, span: expression.span };
          }
          if (expression.object.name === "GPUParticles3D") {
            const value = GPU_PARTICLES_3D_CONSTANT_VALUES[expression.member];
            if (value === undefined) {
              throw new UnsupportedError(`GPUParticles3D.${expression.member} is not a supported constant`, expression.span);
            }
            return { kind: "intLiteral", value, type: "int", container: NO_CONTAINER, span: expression.span };
          }
          if (expression.object.name === "Theme") {
            const value = THEME_DATA_TYPE_VALUES[expression.member];
            if (value === undefined) {
              throw new UnsupportedError(`Theme.${expression.member} is not a supported constant`, expression.span);
            }
            return { kind: "intLiteral", value, type: "int", container: NO_CONTAINER, span: expression.span };
          }
          if (expression.object.name === "Animation") {
            const value = ANIMATION_CONSTANT_VALUES[expression.member];
            if (value === undefined) {
              throw new UnsupportedError(`Animation.${expression.member} is not a supported constant`, expression.span);
            }
            return { kind: "intLiteral", value, type: "int", container: NO_CONTAINER, span: expression.span };
          }
          if (expression.object.name === "HashingContext") {
            const value = HASHING_CONTEXT_CONSTANT_VALUES[expression.member];
            if (value === undefined) {
              throw new UnsupportedError(`HashingContext.${expression.member} is not a supported constant`, expression.span);
            }
            return { kind: "intLiteral", value, type: "int", container: NO_CONTAINER, span: expression.span };
          }
          if (expression.object.name === "AESContext") {
            const value = AES_CONTEXT_CONSTANT_VALUES[expression.member];
            if (value === undefined) {
              throw new UnsupportedError(`AESContext.${expression.member} is not a supported constant`, expression.span);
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
          if (expression.object.name === "ResourceLoader") {
            const value = RESOURCE_LOADER_CONSTANT_VALUES[expression.member];
            if (value === undefined) {
              throw new UnsupportedError(`ResourceLoader.${expression.member} is not a supported constant`, expression.span);
            }
            return { kind: "intLiteral", value, type: "int", container: NO_CONTAINER, span: expression.span };
          }
          if (expression.object.name === "ResourceSaver") {
            const value = RESOURCE_SAVER_CONSTANT_VALUES[expression.member];
            if (value === undefined) {
              throw new UnsupportedError(`ResourceSaver.${expression.member} is not a supported constant`, expression.span);
            }
            return { kind: "intLiteral", value, type: "int", container: NO_CONTAINER, span: expression.span };
          }
          if (expression.object.name === "ResourceUID") {
            const value = RESOURCE_UID_CONSTANT_VALUES[expression.member];
            if (value === undefined) {
              throw new UnsupportedError(`ResourceUID.${expression.member} is not a supported constant`, expression.span);
            }
            return { kind: "intLiteral", value, type: "int", container: NO_CONTAINER, span: expression.span };
          }
          if (expression.object.name === "Resource") {
            const value = RESOURCE_CONSTANT_VALUES[expression.member];
            if (value === undefined) {
              throw new UnsupportedError(`Resource.${expression.member} is not a supported constant`, expression.span);
            }
            return { kind: "intLiteral", value, type: "int", container: NO_CONTAINER, span: expression.span };
          }
          if (expression.object.name === "Node") {
            const value = NODE_CONSTANT_VALUES[expression.member];
            if (value === undefined) {
              throw new UnsupportedError(`Node.${expression.member} is not a supported constant`, expression.span);
            }
            return { kind: "intLiteral", value, type: "int", container: NO_CONTAINER, span: expression.span };
          }
          if (expression.object.name === "AStarGrid2D") {
            const value = ASTAR_GRID_CONSTANT_VALUES[expression.member];
            if (value === undefined) {
              throw new UnsupportedError(`AStarGrid2D.${expression.member} is not a supported constant`, expression.span);
            }
            return { kind: "intLiteral", value, type: "int", container: NO_CONTAINER, span: expression.span };
          }
          if (expression.object.name === "Curve") {
            const value = CURVE_CONSTANT_VALUES[expression.member];
            if (value === undefined) {
              throw new UnsupportedError(`Curve.${expression.member} is not a supported constant`, expression.span);
            }
            return { kind: "intLiteral", value, type: "int", container: NO_CONTAINER, span: expression.span };
          }
          if (expression.object.name === "Gradient") {
            const value = GRADIENT_CONSTANT_VALUES[expression.member];
            if (value === undefined) {
              throw new UnsupportedError(`Gradient.${expression.member} is not a supported constant`, expression.span);
            }
            return { kind: "intLiteral", value, type: "int", container: NO_CONTAINER, span: expression.span };
          }
          if (expression.object.name === "CurveTexture") {
            const value = CURVE_TEXTURE_CONSTANT_VALUES[expression.member];
            if (value === undefined) {
              throw new UnsupportedError(`CurveTexture.${expression.member} is not a supported constant`, expression.span);
            }
            return { kind: "intLiteral", value, type: "int", container: NO_CONTAINER, span: expression.span };
          }
          if (expression.object.name === "GradientTexture2D") {
            const value = GRADIENT_TEXTURE_2D_CONSTANT_VALUES[expression.member];
            if (value === undefined) {
              throw new UnsupportedError(`GradientTexture2D.${expression.member} is not a supported constant`, expression.span);
            }
            return { kind: "intLiteral", value, type: "int", container: NO_CONTAINER, span: expression.span };
          }
          if (expression.object.name === "Image") {
            const value = IMAGE_CONSTANT_VALUES[expression.member];
            if (value === undefined) {
              throw new UnsupportedError(`Image.${expression.member} is not a supported constant`, expression.span);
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
        if (object.type === "variant") {
          return {
            kind: "memberRef",
            object,
            member: expression.member,
            type: "variant",
            container: NO_CONTAINER,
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
        const callableContainer: ContainerTypeInfo = {
          elementType: undefined,
          keyType: undefined,
          valueType: undefined,
          callableParams: lambdaFixed.map((param) => param.type),
          callableParamContainers: lambdaFixed.map((param) => param.container),
          callableParamNames: lambdaFixed.map((param) => param.name),
          ...(() => {
            const required = lambdaFixed.filter((param) => param.defaultValue === undefined).length;
            return required < lambdaFixed.length ? { callableRequired: required } : {};
          })(),
          ...(lambdaRest ? { callableRest: true } : {}),
          callableReturn: returnResolved.type,
          callableReturnContainer: returnResolved.container,
        };
        this.pushScope();
        for (const param of params) {
          this.bind(param.name, param.type, param.container, false, param.span);
        }
        if (expression.name !== undefined) {
          this.bind(expression.name, "callable", callableContainer, true, expression.span);
        }
        const body = this.lowerStatements(expression.body, returnResolved, 0);
        const captures = this.collectLambdaCaptures(params, body, expression.name);
        this.popScope();
        return {
          kind: "lambda",
          ...(expression.name === undefined ? {} : { name: expression.name }),
          params,
          returnType: returnResolved.type,
          returnContainer: returnResolved.container,
          body,
          ...(captures.length === 0 ? {} : { captures }),
          type: "callable",
          container: callableContainer,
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
            if (sameType(left, target.type, target.container)) {
              if (expression.op === "is") {
                return { kind: "boolLiteral", value: true, type: "bool", container: NO_CONTAINER, span: expression.span };
              }
              return left;
            }
            const castable =
              expression.op === "as" &&
              ((left.type === "int" && target.type === "float") ||
                (left.type === "float" && target.type === "int") ||
                (["string", "stringName", "nodePath"].includes(left.type) &&
                  ["string", "stringName", "nodePath"].includes(target.type)));
            if (!castable) {
              throw new UnsupportedError(`'${expression.op}' compares incompatible types '${left.type}' and '${target.type}'`, expression.span);
            }
          }
          if (expression.op === "as" && left.type === "variant") {
            if (
              target.container.rid !== true &&
              ![
                "int",
                "float",
                "string",
                "stringName",
                "nodePath",
                "bool",
                "array",
                "dict",
                "math",
                "packed",
                "callable",
                "signal",
              ].includes(target.type)
            ) {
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
        const membershipLeft =
          (expression.op === "in" || expression.op === "not in") &&
          right.type === "array" &&
          right.container.elementType === "variant" &&
          left.type !== "variant"
            ? this.coerce(left, { type: "variant", container: NO_CONTAINER }, left.span)
            : left;
        return {
          kind: "binary",
          op: expression.op,
          left: membershipLeft,
          right,
          type: resolved.type,
          container: resolved.container,
          span: expression.span,
        };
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
        if (subject.type === "variant" || value.type === "variant") {
          const left = this.coerce(subject, { type: "variant", container: NO_CONTAINER }, pattern.span);
          const right = this.coerce(value, { type: "variant", container: NO_CONTAINER }, pattern.span);
          return {
            conditions: [
              {
                kind: "call",
                callee: "Variant.matchEquals",
                args: [left, right],
                builtin: true,
                type: "bool",
                container: NO_CONTAINER,
                span: pattern.span,
              },
            ],
            bindings: [],
          };
        }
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

  protected abstract lowerStatements(
    statements: readonly CstStatement[],
    returnType: ResolvedType | undefined,
    loopDepth: number,
  ): readonly IrStatement[];
}
