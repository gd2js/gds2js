import { isVectorMathKind, mathContainer, mathKindOf, supportsMathOperators } from "../helpers/math.ts";
import { packedContainer, packedElementResolved, packedKindOf } from "../helpers/packed.ts";
import { hasValueReturn, isNumeric, isPrimitive, sameType } from "../helpers/type-utils.ts";
import { valueCopy } from "../helpers/values.ts";
import { NO_CONTAINER } from "../types.ts";
import { LowerCore } from "./core.ts";
import { UnsupportedError } from "@gd2js/common";
import type { ContainerTypeInfo, IrCallableRef, IrExpression, IrFunctionSignature, IrMathKind, IrParam, IrType } from "../types.ts";
import type { ResolvedType } from "./state.ts";
import type { SourceSpan } from "@gd2js/common";
import type { CstExpression, CstFuncDecl, CstParam, CstStatement, TypeAnnotation } from "@gd2js/parser";
export abstract class TypeLowering extends LowerCore {
  protected callableRef(
    name: string,
    fn: { readonly params: readonly IrParam[]; readonly returnType: IrType; readonly returnContainer: ContainerTypeInfo },
    span: SourceSpan,
    options?: { readonly className?: string; readonly receiver?: IrExpression },
  ): IrCallableRef {
    const fixed = this.fixedParams(fn.params);
    const rest = this.hasRestParam(fn.params);
    const required = fixed.filter((param) => param.defaultValue === undefined).length;
    return {
      kind: "callableRef",
      name,
      params: fn.params,
      returnType: fn.returnType,
      ...(options?.className === undefined ? {} : { className: options.className }),
      ...(options?.receiver === undefined ? {} : { receiver: options.receiver }),
      type: "callable",
      container: {
        elementType: undefined,
        keyType: undefined,
        valueType: undefined,
        callableParams: fixed.map((param) => param.type),
        callableParamContainers: fixed.map((param) => param.container),
        callableParamNames: fixed.map((param) => param.name),
        ...(required < fixed.length ? { callableRequired: required } : {}),
        ...(rest ? { callableRest: true } : {}),
        callableReturn: fn.returnType,
        callableReturnContainer: fn.returnContainer,
      },
      span,
    };
  }

  protected resolveType(annotation: TypeAnnotation | undefined, span: SourceSpan): ResolvedType {
    if (annotation === undefined) {
      throw new UnsupportedError("type annotation is required here", span);
    }
    switch (annotation.name) {
      case "int":
      case "float":
      case "String":
      case "bool":
      case "null":
      case "void":
      case "Variant": {
        const mapped: IrType =
          annotation.name === "String" ? "string" : annotation.name === "Variant" ? "variant" : (annotation.name as IrType);
        return { type: mapped, container: NO_CONTAINER };
      }
      case "Array": {
        if (annotation.args.length === 0) {
          return {
            type: "array",
            container: { elementType: "variant", keyType: undefined, valueType: undefined },
          };
        }
        const element = annotation.args[0];
        if (element === undefined || annotation.args.length !== 1) {
          throw new UnsupportedError("Array needs exactly one element type", annotation.span);
        }
        const resolved = this.resolveType(element, annotation.span);
        const nestedUntyped =
          (resolved.type === "array" && resolved.container.elementType === "variant") ||
          (resolved.type === "dict" && resolved.container.keyType === "variant" && resolved.container.valueType === "variant");
        const allowed =
          (isPrimitive(resolved.type) && resolved.type !== "void") ||
          resolved.type === "math" ||
          resolved.type === "packed" ||
          resolved.type === "class" ||
          resolved.type === "callable" ||
          resolved.type === "signal" ||
          nestedUntyped;
        if (!allowed) {
          throw new UnsupportedError("nested typed arrays are not supported", annotation.span);
        }
        return {
          type: "array",
          container: {
            elementType: resolved.type,
            keyType: undefined,
            valueType: undefined,
            ...(["math", "packed", "class", "array", "dict"].includes(resolved.type)
              ? { elementContainer: resolved.container }
              : {}),
          },
        };
      }
      case "Dictionary": {
        if (annotation.args.length === 0) {
          return {
            type: "dict",
            container: { elementType: undefined, keyType: "variant", valueType: "variant" },
          };
        }
        const key = annotation.args[0];
        const value = annotation.args[1];
        if (key === undefined || value === undefined || annotation.args.length !== 2) {
          throw new UnsupportedError("Dictionary needs key and value types", annotation.span);
        }
        const resolvedKey = this.resolveType(key, annotation.span);
        const resolvedValue = this.resolveType(value, annotation.span);
        if (
          resolvedKey.type !== "int" &&
          resolvedKey.type !== "float" &&
          resolvedKey.type !== "bool" &&
          resolvedKey.type !== "string" &&
          resolvedKey.type !== "stringName" &&
          resolvedKey.type !== "nodePath" &&
          resolvedKey.type !== "variant" &&
          resolvedKey.type !== "math" &&
          resolvedKey.type !== "packed" &&
          resolvedKey.type !== "class" &&
          resolvedKey.type !== "callable" &&
          resolvedKey.type !== "signal"
        ) {
          throw new UnsupportedError(
            "dictionary keys must be int, float, bool, string-like, math, packed, object, callable, signal or Variant",
            annotation.span,
          );
        }
        const nestedUntypedValue =
          (resolvedValue.type === "array" && resolvedValue.container.elementType === "variant") ||
          (resolvedValue.type === "dict" &&
            resolvedValue.container.keyType === "variant" &&
            resolvedValue.container.valueType === "variant");
        const valueAllowed =
          (isPrimitive(resolvedValue.type) && resolvedValue.type !== "void") ||
          resolvedValue.type === "math" ||
          resolvedValue.type === "packed" ||
          resolvedValue.type === "class" ||
          resolvedValue.type === "callable" ||
          resolvedValue.type === "signal" ||
          nestedUntypedValue;
        if (!valueAllowed) {
          throw new UnsupportedError("unsupported dictionary value type", annotation.span);
        }
        return {
          type: "dict",
          container: {
            elementType: undefined,
            keyType: resolvedKey.type,
            valueType: resolvedValue.type,
            ...(["math", "packed", "class", "callable", "signal"].includes(resolvedKey.type)
              ? { keyContainer: resolvedKey.container }
              : {}),
            ...(["math", "packed", "class", "array", "dict"].includes(resolvedValue.type)
              ? { valueContainer: resolvedValue.container }
              : {}),
          },
        };
      }
      case "StringName":
        return { type: "stringName", container: NO_CONTAINER };
      case "NodePath":
        return { type: "nodePath", container: NO_CONTAINER };
      case "RID":
        if (annotation.args.length !== 0) {
          throw new UnsupportedError("RID does not take type arguments", annotation.span);
        }
        return { type: "variant", container: { elementType: undefined, keyType: undefined, valueType: undefined, rid: true } };
      case "Callable":
        return { type: "callable", container: NO_CONTAINER };
      case "Signal":
        if (annotation.args.length !== 0) {
          throw new UnsupportedError("Signal does not take type arguments", annotation.span);
        }
        return { type: "signal", container: NO_CONTAINER };
      case "PackedStringArray":
      case "PackedInt32Array":
      case "PackedFloat32Array":
      case "PackedByteArray":
      case "PackedInt64Array":
      case "PackedFloat64Array":
      case "PackedVector2Array":
      case "PackedVector3Array":
      case "PackedVector4Array":
      case "PackedColorArray": {
        if (annotation.args.length !== 0) {
          throw new UnsupportedError(`${annotation.name} does not take type arguments`, annotation.span);
        }
        return { type: "packed", container: packedContainer(packedKindOf(annotation.name, annotation.span)) };
      }
      case "Vector2":
      case "Vector2i":
      case "Vector3":
      case "Vector3i":
      case "Vector4":
      case "Vector4i":
      case "Plane":
      case "Quaternion":
      case "Rect2":
      case "Rect2i":
      case "Transform2D":
      case "Transform3D":
      case "Basis":
      case "AABB":
      case "Projection":
      case "Color": {
        if (annotation.args.length !== 0) {
          throw new UnsupportedError(`${annotation.name} does not take type arguments`, annotation.span);
        }
        return { type: "math", container: mathContainer(mathKindOf(annotation.name, annotation.span)) };
      }
      default: {
        if (annotation.args.length === 0) {
          const enumDecl = this.enumValues.get(annotation.name) ?? this.resolveEnumAnnotation(annotation.name);
          if (enumDecl !== undefined) {
            return { type: "int", container: NO_CONTAINER };
          }
        }
        const className = this.resolveClassPath(annotation.name);
        if (className !== undefined) {
          return { type: "class", container: { elementType: undefined, keyType: undefined, valueType: undefined, className } };
        }
        throw new UnsupportedError(`unsupported type '${annotation.name}'`, annotation.span);
      }
    }
  }

  protected coerce(value: IrExpression, target: ResolvedType, span: SourceSpan): IrExpression {
    if (value.type === "void") {
      throw new UnsupportedError("a void expression cannot be used as a value", span);
    }
    if (target.container.rid === true) {
      if (value.type !== "variant") {
        throw new UnsupportedError(`type mismatch: expected RID, got ${value.type}`, span);
      }
      return value;
    }
    if (target.type === "variant" && value.type !== "variant") {
      return { kind: "box", value, sourceType: value.type, type: "variant", container: NO_CONTAINER, span };
    }
    if (
      (target.type === "stringName" || target.type === "nodePath") &&
      value.type === "string"
    ) {
      return value;
    }
    if (target.type === "string" && (value.type === "stringName" || value.type === "nodePath")) {
      return value;
    }
    if (target.type === "float" && (value.type === "int" || value.type === "enum")) {
      return { kind: "convert", value, fromType: value.type, type: "float", container: NO_CONTAINER, span };
    }
    if (target.type === "int" && value.type === "float") {
      return { kind: "convert", value, fromType: value.type, type: "int", container: NO_CONTAINER, span };
    }
    if (!sameType(value, target.type, target.container)) {
      throw new UnsupportedError(`type mismatch: expected ${target.type}, got ${value.type}`, span);
    }
    if (
      target.type === "dict" &&
      value.type === "dict" &&
      value.kind === "dictLiteral" &&
      value.container.dictInferred === true &&
      target.container.dictInferred !== true
    ) {
      return { ...value, container: target.container };
    }
    if (
      target.type === "array" &&
      value.type === "array" &&
      value.kind === "arrayLiteral" &&
      value.container.arrayInferred === true &&
      target.container.arrayInferred !== true
    ) {
      return { ...value, container: target.container };
    }
    return value;
  }

  protected resolveIrParam(param: CstParam): IrParam {
    if (param.rest === true) {
      if (param.defaultValue !== undefined) {
        throw new UnsupportedError("rest parameter cannot have a default value", param.span);
      }
      if (param.type !== undefined && (param.type.name !== "Array" || param.type.args.length !== 0)) {
        throw new UnsupportedError("rest parameter must be an untyped Array", param.span);
      }
      const resolved: ResolvedType = {
        type: "array",
        container: { elementType: "variant", keyType: undefined, valueType: undefined },
      };
      return {
        name: param.name,
        slot: this.nextSlot(),
        type: resolved.type,
        container: resolved.container,
        defaultValue: undefined,
        rest: true,
        span: param.span,
      };
    }
    let resolved: ResolvedType;
    let defaultValue: IrExpression | undefined;
    if (param.type === undefined && param.inferred === true) {
      if (param.defaultValue === undefined) {
        throw new UnsupportedError("inferred parameter type requires a default value", param.span);
      }
      const inferred = this.lowerExpression(param.defaultValue);
      if (inferred.type === "void") {
        throw new UnsupportedError("parameter default value cannot be void", param.span);
      }
      resolved = { type: inferred.type, container: inferred.container };
      defaultValue = inferred;
    } else {
      resolved =
        param.type === undefined
          ? { type: "variant", container: NO_CONTAINER }
          : this.resolveType(param.type, param.span);
      defaultValue =
        param.defaultValue === undefined ? undefined : this.coerce(this.lowerExpression(param.defaultValue), resolved, param.span);
    }
    return {
      name: param.name,
      slot: this.nextSlot(),
      type: resolved.type,
      container: resolved.container,
      defaultValue,
      span: param.span,
    };
  }

  protected hasRestParam(params: readonly IrParam[]): boolean {
    return params.length > 0 && params[params.length - 1]?.rest === true;
  }

  protected fixedParams(params: readonly IrParam[]): readonly IrParam[] {
    return this.hasRestParam(params) ? params.slice(0, -1) : params;
  }

  protected callArgumentType(params: readonly IrParam[] | undefined, index: number): ResolvedType | undefined {
    if (params === undefined) return undefined;
    const fixed = this.fixedParams(params);
    const param = fixed[index];
    if (param !== undefined) return { type: param.type, container: param.container };
    if (this.hasRestParam(params)) return { type: "variant", container: NO_CONTAINER };
    return undefined;
  }

  protected coerceCallArguments(
    args: readonly IrExpression[],
    params: readonly IrParam[] | undefined,
  ): readonly IrExpression[] {
    return args.map((argument, index) => {
      const target = this.callArgumentType(params, index);
      if (target === undefined) return argument;
      return valueCopy(this.coerce(argument, target, argument.span), argument.span);
    });
  }

  protected buildSignature(declaration: CstFuncDecl): IrFunctionSignature {
    const params: IrParam[] = declaration.params.map((param) => this.resolveIrParam(param));
    let returnType: IrType;
    let returnContainer = NO_CONTAINER;
    if (declaration.returnType !== undefined) {
      const resolved = this.resolveType(declaration.returnType, declaration.span);
      returnType = resolved.type;
      returnContainer = resolved.container;
    } else if (declaration.isAbstract || hasValueReturn(declaration.body)) {
      returnType = "variant";
    } else {
      returnType = "void";
    }
    return { name: declaration.name, params, returnType, returnContainer, span: declaration.span };
  }

  registerFunctions(functions: readonly CstStatement[]): void {
    for (const declaration of functions) {
      if (declaration.kind !== "funcDecl") {
        throw new UnsupportedError("only function declarations are allowed at class scope", declaration.span);
      }
      this.signatures.set(declaration.name, this.buildSignature(declaration));
    }
  }

  protected inferUnary(op: string, operand: IrExpression, span: SourceSpan): ResolvedType {
    if (op === "await") {
      if (operand.type === "signal") {
        throw new UnsupportedError("awaiting a signal is not supported without a running Godot scene tree", span);
      }
      return { type: operand.type, container: operand.container };
    }
    if (operand.type === "variant") {
      if (op === "not") {
        return { type: "bool", container: NO_CONTAINER };
      }
      if (op === "-" || op === "~") {
        return { type: "variant", container: NO_CONTAINER };
      }
      throw new UnsupportedError("only 'not', '-' and '~' are supported for Variant unary operators", span);
    }
    if (op === "not") {
      if (operand.type !== "bool") {
        throw new UnsupportedError("'not' requires a bool operand", span);
      }
      return { type: "bool", container: NO_CONTAINER };
    }
    if (op === "~") {
      if (operand.type !== "int") {
        throw new UnsupportedError("'~' requires an int operand", span);
      }
      return { type: "int", container: NO_CONTAINER };
    }
    if (operand.type === "math") {
      const kind = operand.container.mathKind;
      if (op !== "-" || kind === undefined || !supportsMathOperators(kind)) {
        throw new UnsupportedError(`unary '${op}' is not supported on this math value type`, span);
      }
      return { type: "math", container: operand.container };
    }
    if (!isNumeric(operand.type)) {
      throw new UnsupportedError(`unary '${op}' requires a numeric operand`, span);
    }
    return { type: operand.type, container: NO_CONTAINER };
  }

  protected mathBinaryResult(leftKind: IrMathKind, scalarType: IrType | undefined): ResolvedType {
    if (scalarType === "float") {
      if (leftKind === "vector2i") {
        return { type: "math", container: mathContainer("vector2") };
      }
      if (leftKind === "vector3i") {
        return { type: "math", container: mathContainer("vector3") };
      }
      if (leftKind === "vector4i") {
        return { type: "math", container: mathContainer("vector4") };
      }
    }
    return { type: "math", container: mathContainer(leftKind) };
  }

  protected inferBinary(op: string, left: IrExpression, right: IrExpression, span: SourceSpan): ResolvedType {
    if (op === "in" || op === "not in") {
      if (left.type === "variant" || right.type === "variant") {
        if (left.type === "void" || right.type === "void") {
          throw new UnsupportedError(`'${op}' cannot use a void value`, span);
        }
        return { type: "bool", container: NO_CONTAINER };
      }
      if (right.type === "array") {
        const element = right.container.elementType;
        if (element !== undefined && element !== "variant" && left.type !== element) {
          throw new UnsupportedError(`'${op}' element type mismatch`, span);
        }
        return { type: "bool", container: NO_CONTAINER };
      }
      if (right.type === "dict") {
        const key = right.container.keyType;
        if (key !== undefined && left.type !== key) {
          throw new UnsupportedError(`'${op}' key type mismatch`, span);
        }
        return { type: "bool", container: NO_CONTAINER };
      }
      if (right.type === "string") {
        if (left.type !== "string") {
          throw new UnsupportedError(`'${op}' requires a String left operand for String containers`, span);
        }
        return { type: "bool", container: NO_CONTAINER };
      }
      if (right.type === "packed") {
        const kind = right.container.packedKind;
        if (kind === undefined) {
          throw new UnsupportedError("packed type is missing its kind", span);
        }
        const element = packedElementResolved(kind);
        if (!sameType(left, element.type, element.container)) {
          throw new UnsupportedError(`'${op}' element type mismatch`, span);
        }
        return { type: "bool", container: NO_CONTAINER };
      }
      throw new UnsupportedError(`'${op}' requires Array, Dictionary, String or packed array on the right`, span);
    }
    if (left.type === "variant" || right.type === "variant") {
      if (op === "+" || op === "-" || op === "*" || op === "/" || op === "%" || op === "**" || op === "&" || op === "|" || op === "^" || op === "<<" || op === ">>") {
        return { type: "variant", container: NO_CONTAINER };
      }
      if (op === "==" || op === "!=" || op === "<" || op === "<=" || op === ">" || op === ">=") {
        return { type: "bool", container: NO_CONTAINER };
      }
      if (op === "and" || op === "or") {
        return { type: "bool", container: NO_CONTAINER };
      }
      throw new UnsupportedError(`only '+', comparisons, and/or are supported for Variant, got '${op}'`, span);
    }
    if (op === "**") {
      if (!isNumeric(left.type) || !isNumeric(right.type)) {
        throw new UnsupportedError("'**' requires numeric operands", span);
      }
      return { type: left.type === "int" && right.type === "int" ? "int" : "float", container: NO_CONTAINER };
    }
    if (op === "&" || op === "|" || op === "^" || op === "<<" || op === ">>") {
      if (left.type !== "int" || right.type !== "int") {
        throw new UnsupportedError(`'${op}' requires int operands`, span);
      }
      return { type: "int", container: NO_CONTAINER };
    }
    const leftMath = left.type === "math" ? left.container.mathKind : undefined;
    const rightMath = right.type === "math" ? right.container.mathKind : undefined;
    if (op === "and" || op === "or") {
      if (left.type !== "bool" || right.type !== "bool") {
        throw new UnsupportedError(`'${op}' requires bool operands`, span);
      }
      return { type: "bool", container: NO_CONTAINER };
    }
    if (["==", "!=", "<", "<=", ">", ">="].includes(op)) {
      if (leftMath !== undefined || rightMath !== undefined) {
        if (leftMath === undefined || rightMath === undefined || leftMath !== rightMath) {
          throw new UnsupportedError(`incompatible operands for '${op}'`, span);
        }
        if (op !== "==" && op !== "!=" && !isVectorMathKind(leftMath)) {
          throw new UnsupportedError(`ordering comparisons are not supported on ${leftMath} values`, span);
        }
        return { type: "bool", container: NO_CONTAINER };
      }
      const fileNull =
        ((left.type === "file" || left.type === "dir") && right.type === "null") ||
        (left.type === "null" && (right.type === "file" || right.type === "dir"));
      const nullableObject = (type: IrType): boolean =>
        type === "class" || type === "callable" || type === "signal" || type === "file" || type === "dir";
      const objectNull =
        (op === "==" || op === "!=") &&
        ((nullableObject(left.type) && right.type === "null") ||
          (left.type === "null" && nullableObject(right.type)));
      const packedComparable = left.type === "packed" && right.type === "packed" && left.container.packedKind === right.container.packedKind;
      const sameTypeComparable = left.type === right.type && (left.type !== "packed" || packedComparable);
      const stringLikeComparable =
        (left.type === "string" || left.type === "stringName") &&
        (right.type === "string" || right.type === "stringName");
      const comparable =
        (isNumeric(left.type) && isNumeric(right.type)) ||
        sameTypeComparable ||
        stringLikeComparable ||
        fileNull ||
        objectNull;
      if (!comparable) {
        throw new UnsupportedError(`incompatible operands for '${op}'`, span);
      }
      if (["<", "<=", ">", ">="].includes(op) && left.type === "packed") {
        throw new UnsupportedError("packed arrays only support '==' and '!=' comparisons", span);
      }
      return { type: "bool", container: NO_CONTAINER };
    }
    if (
      leftMath === "basis" ||
      rightMath === "basis" ||
      leftMath === "transform3d" ||
      rightMath === "transform3d" ||
      leftMath === "aabb" ||
      rightMath === "aabb" ||
      leftMath === "projection" ||
      rightMath === "projection"
    ) {
      if (op === "*") {
        if (leftMath === "basis" && rightMath === "basis") {
          return { type: "math", container: mathContainer("basis") };
        }
        if (leftMath === "basis" && rightMath === "vector3") {
          return { type: "math", container: mathContainer("vector3") };
        }
        if (leftMath === "basis" && isNumeric(right.type)) {
          return { type: "math", container: mathContainer("basis") };
        }
        if (leftMath === "transform3d" && rightMath === "transform3d") {
          return { type: "math", container: mathContainer("transform3d") };
        }
        if (leftMath === "transform3d" && rightMath === "vector3") {
          return { type: "math", container: mathContainer("vector3") };
        }
        if (leftMath === "transform3d" && rightMath === "aabb") {
          return { type: "math", container: mathContainer("aabb") };
        }
        if (leftMath === "projection" && rightMath === "projection") {
          return { type: "math", container: mathContainer("projection") };
        }
        if (leftMath === "projection" && rightMath === "vector4") {
          return { type: "math", container: mathContainer("vector4") };
        }
      }
      throw new UnsupportedError(`operator '${op}' is not supported on these math value types`, span);
    }
    if (leftMath === "transform2d" || rightMath === "transform2d") {
      if (op === "*") {
        if (leftMath === "transform2d" && rightMath === "transform2d") {
          return { type: "math", container: mathContainer("transform2d") };
        }
        if (leftMath === "transform2d" && rightMath === "vector2") {
          return { type: "math", container: mathContainer("vector2") };
        }
        if (leftMath === "transform2d" && rightMath === "rect2") {
          return { type: "math", container: mathContainer("rect2") };
        }
        if (leftMath === "transform2d" && isNumeric(right.type)) {
          return { type: "math", container: mathContainer("transform2d") };
        }
        throw new UnsupportedError("Transform2D multiplication requires a Transform2D, Vector2, Rect2 or numeric right operand", span);
      }
      if (op === "/") {
        if (leftMath === "transform2d" && isNumeric(right.type)) {
          return { type: "math", container: mathContainer("transform2d") };
        }
        throw new UnsupportedError("Transform2D division requires a numeric right operand", span);
      }
      throw new UnsupportedError(`operator '${op}' is not supported on Transform2D values`, span);
    }
    if (
      (leftMath !== undefined && !supportsMathOperators(leftMath)) ||
      (rightMath !== undefined && !supportsMathOperators(rightMath))
    ) {
      throw new UnsupportedError(`operator '${op}' is not supported on this math value type`, span);
    }
    if (
      (leftMath === "plane" || rightMath === "plane") &&
      (op === "+" || op === "-" || op === "*" || op === "/")
    ) {
      throw new UnsupportedError(`operator '${op}' is not supported on plane values`, span);
    }
    if (op === "%") {
      if (left.type === "string" || left.type === "stringName") {
        if (right.type === "void") {
          throw new UnsupportedError("'%' cannot format a void value", span);
        }
        return { type: "string", container: NO_CONTAINER };
      }
      if (left.type !== "int" || right.type !== "int") {
        throw new UnsupportedError("'%' requires int operands or a String format string", span);
      }
      return { type: "int", container: NO_CONTAINER };
    }
    if (op === "/") {
      if (leftMath !== undefined && rightMath !== undefined) {
        if (leftMath !== rightMath) {
          throw new UnsupportedError("'/' requires the same math value types", span);
        }
        if (leftMath === "quaternion") {
          throw new UnsupportedError("'/' is not supported between quaternions", span);
        }
        return { type: "math", container: mathContainer(leftMath) };
      }
      if (leftMath !== undefined) {
        if (!isNumeric(right.type)) {
          throw new UnsupportedError("'/' requires a numeric scalar divisor", span);
        }
        return this.mathBinaryResult(leftMath, right.type);
      }
      if (rightMath !== undefined) {
        throw new UnsupportedError("'/' does not accept a math value as divisor", span);
      }
      if (!isNumeric(left.type) || !isNumeric(right.type)) {
        throw new UnsupportedError("'/' requires numeric operands", span);
      }
      return { type: left.type === "int" && right.type === "int" ? "int" : "float", container: NO_CONTAINER };
    }
    if (["+", "-", "*"].includes(op)) {
      if (
        op === "+" &&
        (left.type === "string" || left.type === "stringName") &&
        (right.type === "string" || right.type === "stringName")
      ) {
        return { type: "string", container: NO_CONTAINER };
      }
      if (op === "+" && left.type === "packed" && right.type === "packed") {
        if (left.container.packedKind !== right.container.packedKind) {
          throw new UnsupportedError("packed array '+' requires the same packed array type", span);
        }
        return { type: "packed", container: left.container };
      }
      if (op === "*") {
        if (leftMath !== undefined && rightMath !== undefined) {
          if (leftMath !== rightMath) {
            const rotatesVector =
              (leftMath === "quaternion" && rightMath === "vector3") ||
              (leftMath === "vector3" && rightMath === "quaternion");
            if (rotatesVector) {
              return { type: "math", container: mathContainer("vector3") };
            }
            throw new UnsupportedError("math '*' requires the same value types", span);
          }
          return { type: "math", container: mathContainer(leftMath) };
        }
        if (leftMath !== undefined) {
          if (!isNumeric(right.type)) {
            throw new UnsupportedError("math '*' requires a numeric scalar", span);
          }
          return this.mathBinaryResult(leftMath, right.type);
        }
        if (rightMath !== undefined) {
          if (!isNumeric(left.type)) {
            throw new UnsupportedError("math '*' requires a numeric scalar", span);
          }
          return this.mathBinaryResult(rightMath, left.type);
        }
      }
      if (op === "+" || op === "-") {
        if (leftMath !== undefined || rightMath !== undefined) {
          if (leftMath === undefined || rightMath === undefined || leftMath !== rightMath) {
            throw new UnsupportedError(`'${op}' requires math operands of the same value type`, span);
          }
          return { type: "math", container: mathContainer(leftMath) };
        }
      }
      if (!isNumeric(left.type) || !isNumeric(right.type)) {
        throw new UnsupportedError(`'${op}' requires numeric operands`, span);
      }
      return { type: left.type === "int" && right.type === "int" ? "int" : "float", container: NO_CONTAINER };
    }
    throw new UnsupportedError(`unsupported operator '${op}'`, span);
  }

  protected indexResult(object: IrExpression, index: IrExpression, span: SourceSpan): ResolvedType {
    if (object.type === "array") {
      if (index.type !== "int") {
        throw new UnsupportedError("array index must be int", span);
      }
      const elementType = object.container.elementType ?? "null";
      return { type: elementType, container: object.container.elementContainer ?? NO_CONTAINER };
    }
    if (object.type === "dict") {
      const keyType = object.container.keyType ?? "null";
      if (keyType === "variant") {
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
          ].includes(index.type)
        ) {
          throw new UnsupportedError(`untyped Dictionary keys of type '${index.type}' are unsupported`, span);
        }
      } else if (keyType === "math" || keyType === "packed") {
        if (!sameType(index, keyType, object.container.keyContainer ?? NO_CONTAINER)) {
          throw new UnsupportedError("dictionary key type mismatch", span);
        }
      } else if (keyType !== "float" || (index.type !== "int" && index.type !== "enum")) {
        if (index.type !== keyType) {
          throw new UnsupportedError("dictionary key type mismatch", span);
        }
      }
      const valueType = object.container.valueType ?? "null";
      return { type: valueType, container: object.container.valueContainer ?? NO_CONTAINER };
    }
    if (object.type === "math" && object.container.mathKind === "transform2d") {
      if (index.type !== "int") {
        throw new UnsupportedError("Transform2D index must be int", span);
      }
      return { type: "math", container: mathContainer("vector2") };
    }
    if (object.type === "packed") {
      if (index.type !== "int") {
        throw new UnsupportedError("packed array index must be int", span);
      }
      const kind = object.container.packedKind;
      if (kind === undefined) {
        throw new UnsupportedError("packed type is missing its kind", span);
      }
      return packedElementResolved(kind);
    }
    if (object.type === "variant") {
      if (index.type === "void") {
        throw new UnsupportedError("Variant index cannot be void", span);
      }
      return { type: "variant", container: NO_CONTAINER };
    }
    throw new UnsupportedError("indexing is only supported on Array, Dictionary and packed arrays", span);
  }

  public abstract lowerExpression(expression: CstExpression): IrExpression;
}
