import { emitBuiltinCall } from "./builtins.ts";
import { emitDynamicStringFormat, emitStringFormat } from "./format.ts";
import { emitMathBinary } from "./math.ts";
import { emitMemberCall } from "./member-calls.ts";
import { emitCondition, emitStatements } from "./statements.ts";
import { COMPARISON_OPS, asType, currentFunctionSite, deepComparableContainer, elementKind, emitFloat, emitType, godotTypeCode, int64LiteralEnabled, storageElementKind, tagArrayExpression, tagDictExpression } from "./type-mapping.ts";
import { emitBox, emitVariantOperand } from "./values.ts";
import { UnsupportedError } from "@gd2js/common";
import type { ContainerTypeInfo, IrExpression, IrIndex, IrType } from "@gd2js/ir";
export function emitComparand(expression: IrExpression): string {
  const value = emitExpression(expression);
  if (expression.type === "int" || expression.type === "float") {
    return `Number(${value})`;
  }
  return value;
}

export function emitDictionaryKey(expression: IrExpression, keyType: IrType | undefined, keyContainer: ContainerTypeInfo | undefined): string {
  const raw = emitExpression(expression);
  if (keyType === "math") {
    return `gdDictKeyEncode(${JSON.stringify(keyContainer?.mathKind ?? "")}, ${raw})`;
  }
  if ((keyType === "int" || keyType === "enum") && expression.type === "float") {
    return `gdIntFromFloat(${raw})`;
  }
  if (keyType === "bool" && (expression.type === "int" || expression.type === "float")) {
    return `(Boolean(${raw}) as never)`;
  }
  if (keyType === "class" || keyType === "callable" || keyType === "signal" || keyType === "bool") {
    return `(${raw} as never)`;
  }
  if (keyType === "packed") {
    return `packedDictKey((${raw}) as never, ${JSON.stringify(keyContainer?.packedKind ?? "")})`;
  }
  if (keyType === "variant") {
    return `untypedDictKey(${emitVariantOperand(expression)})`;
  }
  return raw;
}

export function emitIndex(expression: IrIndex): string {
  if (expression.object.type === "variant") {
    return `variantIndexGet(${emitExpression(expression.object)}, ${emitExpression(expression.index)})`;
  }
  if (expression.object.type === "math" && expression.object.container.mathKind === "transform2d") {
    return `${emitExpression(expression.object)}.at(${emitExpression(expression.index)})`;
  }
  if (expression.object.type === "dict" && expression.object.container.valueType === "variant") {
    return `dictGetVariant(${emitExpression(expression.object)}, ${emitDictionaryKey(expression.index, expression.object.container.keyType, expression.object.container.keyContainer)}, undefined)`;
  }
  const indexValue =
    expression.object.type === "dict"
      ? emitDictionaryKey(expression.index, expression.object.container.keyType, expression.object.container.keyContainer)
      : emitExpression(expression.index);
  const raw = `${emitExpression(expression.object)}.get(${indexValue})`;
  if (
    (expression.object.type === "array" || expression.object.type === "dict") &&
    (expression.type === "math" ||
      expression.type === "packed" ||
      expression.type === "array" ||
      expression.type === "dict")
  ) {
    if (expression.type === "array") {
      return `variantAsArray((${raw}) as Variant)`;
    }
    if (expression.type === "dict") {
      return `variantAsDictionary((${raw}) as Variant)`;
    }
    const helper =
      expression.type === "math"
        ? `variantAsMath_${expression.container.mathKind ?? ""}`
        : `variantAsPacked_${expression.container.packedKind ?? ""}`;
    return `${helper}((${raw}) as Variant)`;
  }
  if (
    (expression.type === "class" || expression.type === "callable" || expression.type === "signal") &&
    (expression.object.type === "array" || expression.object.type === "dict")
  ) {
    return `((${raw}) as never as ${emitType(expression.type, expression.container)})`;
  }
  return asType(raw, expression.type, expression.container);
}

export function emitExpression(expression: IrExpression): string {
  switch (expression.kind) {
    case "intLiteral":
      if (expression.bigValue !== undefined) return `(${expression.bigValue}n as never as number)`;
      return String(expression.value);
    case "floatLiteral":
      return emitFloat(expression.value);
    case "stringLiteral":
      return JSON.stringify(expression.value);
    case "boolLiteral":
      return expression.value ? "true" : "false";
    case "nullLiteral":
      return "null";
    case "variableRef":
      if (expression.staticOwner !== undefined) {
        return `${expression.staticOwner}.${expression.name}`;
      }
      return expression.slot === -1 ? `this.${expression.name}` : expression.name;
    case "call":
      return expression.builtin ? emitBuiltinCall(expression) : `${expression.callee}(host${expression.args.length === 0 ? "" : `, ${expression.args.map(emitExpression).join(", ")}`})`;
    case "arrayLiteral": {
      const boxed =
        expression.container.elementType === "variant" ||
        expression.container.elementType === "math" ||
        expression.container.elementType === "packed" ||
        expression.container.elementType === "array" ||
        expression.container.elementType === "dict";
      const rawValue =
        expression.container.elementType === "callable" || expression.container.elementType === "signal";
      const items =
        expression.container.elementType === "class" || rawValue
          ? expression.items.map((item) => `(${emitExpression(item)} as never)`)
          : boxed
            ? expression.items.map(emitVariantOperand)
            : expression.items.map(emitExpression);
      return tagArrayExpression(
        `new GdArray([${items.join(", ")}], "${storageElementKind(expression.container.elementType)}")`,
        expression.container,
      );
    }
    case "mathList":
      return `[${expression.items.map(emitExpression).join(", ")}]`;
    case "dictLiteral": {
      const valuesBoxed =
        expression.container.valueType === "variant" ||
        expression.container.valueType === "math" ||
        expression.container.valueType === "packed" ||
        expression.container.valueType === "array" ||
        expression.container.valueType === "dict";
      const entries = expression.entries
        .map((entry) => {
          const value =
            expression.container.valueType === "class" ||
            expression.container.valueType === "callable" ||
            expression.container.valueType === "signal"
              ? `(${emitExpression(entry.value)} as never)`
              : valuesBoxed && entry.value.type !== "variant"
                ? emitVariantOperand(entry.value)
                : emitExpression(entry.value);
          const key = emitDictionaryKey(entry.key, expression.container.keyType, expression.container.keyContainer);
          return `[${key}, ${value}]`;
        })
        .join(", ");
      return tagDictExpression(
        `new GdDict([${entries}], "${storageElementKind(expression.container.valueType)}")`,
        expression.container,
      );
    }
    case "index":
      return emitIndex(expression);
    case "memberCall": {
      const call = emitMemberCall(expression);
      if (
        expression.object.type === "array" &&
        [
          "append",
          "push_back",
          "set",
          "push_front",
          "insert",
          "remove_at",
          "fill",
          "resize",
          "erase",
          "clear",
          "append_array",
          "sort",
          "sort_custom",
          "shuffle",
          "pop_back",
          "pop_front",
          "reverse",
          "assign",
        ].includes(expression.method)
      ) {
        const object = emitExpression(expression.object);
        const fallback =
          expression.type === "void" ? "return;" : expression.type === "int" ? "return 0;" : "return null as never;";
        return `(() => { const $ro = ${object}; if ((($ro) as never as { $readOnly?: boolean }).$readOnly === true) { ${fallback} } return (${call}); })()`;
      }
      return call;
    }
    case "memberRef": {
      const object = emitExpression(expression.object);
      if (expression.object.type === "variant") {
        return `variantMemberRead(${object}, ${JSON.stringify(expression.member)})`;
      }
      if (expression.object.type === "math") {
        const kind = expression.object.container.mathKind;
        if (kind === "rect2" || kind === "rect2i") {
          const capitalized = expression.member.charAt(0).toUpperCase() + expression.member.slice(1);
          return `${object}.get${capitalized}()`;
        }
      }
      return `${object}.${expression.member}`;
    }
    case "lambda": {
      const hasRest = expression.params.length > 0 && expression.params[expression.params.length - 1]?.rest === true;
      const restParam = hasRest ? expression.params[expression.params.length - 1] : undefined;
      const fixed = hasRest ? expression.params.slice(0, -1) : expression.params;
      const paramList = fixed.map(
        (param) =>
          `${param.name}: ${emitType(param.type, param.container)}${param.defaultValue === undefined ? "" : ` = ${emitExpression(param.defaultValue)}`}`,
      );
      if (restParam !== undefined) {
        paramList.push(`...$${restParam.name}: Variant[]`);
      }
      const captures = expression.captures ?? [];
      const lambda = [
        `((${paramList.join(", ")}): ${emitType(expression.returnType, expression.returnContainer)} => {`,
        ...(restParam === undefined
          ? []
          : [`  let ${restParam.name}: GdArray = new GdArray($${restParam.name}, "Variant");`]),
        ...captures.map((capture) => `  void ${capture.name};`),
        ...emitStatements(expression.body, "  "),
        `})`,
      ].join("\n");
      const captureParams = captures.map((capture) => `${capture.name}: ${emitType(capture.type, capture.container)}`).join(", ");
      const captureArgs = captures.map((capture) => capture.name).join(", ");
      const baseLambda =
        captures.length === 0 ? lambda : `((${captureParams}) => (${lambda}))(${captureArgs})`;
      const callableType = emitType(expression.type, expression.container);
      const lambdaName = expression.name ?? "$fn";
      const declaration =
        expression.name === undefined
          ? `const $fn = ${baseLambda};`
          : `const ${expression.name}: ${callableType} = ${baseLambda};`;
      return [
        "(() => {",
        `  ${declaration}`,
        ...(expression.name === undefined
          ? []
          : [`  ((${lambdaName}) as never as { $gdName?: string }).$gdName = ${JSON.stringify(expression.name)};`]),
        `  ((${lambdaName}) as never as { $gdArity?: number }).$gdArity = ${String(fixed.length)};`,
        `  ((${lambdaName}) as never as { $gdObject?: object }).$gdObject = ${lambdaName};`,
        `  return ${lambdaName};`,
        "})()",
      ].join("\n");
    }
    case "callableRef": {
      const hasRest = expression.params.length > 0 && expression.params[expression.params.length - 1]?.rest === true;
      const restParam = hasRest ? expression.params[expression.params.length - 1] : undefined;
      const fixed = hasRest ? expression.params.slice(0, -1) : expression.params;
      const paramList = fixed.map(
        (param) => `${param.name}${param.defaultValue === undefined ? "" : "?"}: ${emitType(param.type, param.container)}`,
      );
      const callArgList = ["host", ...fixed.map((param) => param.name)];
      if (restParam !== undefined) {
        paramList.push(`...${restParam.name}: Variant[]`);
        callArgList.push(`...${restParam.name}`);
      }
      const paramText = paramList.join(", ");
      const callArgs = callArgList.join(", ");
      if (expression.receiver === undefined) {
        const target =
          expression.className === undefined ? expression.name : `${expression.className}.${expression.name}`;
        return [
          "(() => {",
          `  const $fn = ((${paramText}) => ${target}(${callArgs}));`,
          "  const $meta = $fn as never as { $gdName?: string; $gdArity?: number; $gdStandard?: boolean; $gdObject?: object | null };",
          `  $meta.$gdName = ${JSON.stringify(expression.name)};`,
          `  $meta.$gdArity = ${String(fixed.length)};`,
          "  $meta.$gdStandard = true;",
          "  $meta.$gdObject = $scriptSelf;",
          "  return $fn;",
          "})()",
        ].join("\n");
      }
      const receiver = emitExpression(expression.receiver);
      const receiverType = emitType(expression.receiver.type, expression.receiver.container);
      return [
        "(() => {",
        `  const $recv = (${receiver} as never as ${receiverType});`,
        `  const $fn = ((${paramText}) => $recv.${expression.name}(${callArgs}));`,
        "  const $meta = $fn as never as { $gdName?: string; $gdArity?: number; $gdStandard?: boolean; $gdObject?: object | null };",
        `  $meta.$gdName = ${JSON.stringify(expression.name)};`,
        `  $meta.$gdArity = ${String(fixed.length)};`,
        "  $meta.$gdStandard = true;",
        "  $meta.$gdObject = $recv;",
        "  return $fn;",
        "})()",
      ].join("\n");
    }
    case "box":
      return emitBox(expression);
    case "copy":
      return `${emitExpression(expression.value)}.copy()`;
    case "convert": {
      const converted = emitExpression(expression.value);
      if (expression.type === "float" && int64LiteralEnabled()) return `gdInt64ToFloat(${converted})`;
      return expression.type === "float" ? `gdFloatFromInt(${converted})` : `gdIntFromFloat(${converted})`;
    }
    case "unary": {
      const operand = emitExpression(expression.operand);
      if (expression.op === "await") {
        return operand;
      }
      if (expression.op === "not") {
        if (expression.operand.type === "variant") {
          return `(!variantToBool(${operand}))`;
        }
        return `(!${operand})`;
      }
      if (expression.op === "~" && expression.operand.type !== "variant") {
        if (int64LiteralEnabled()) return `gdInt64BitNot(${operand})`;
        return `gdIntFromFloat(Number(~BigInt(${operand})))`;
      }
      if (int64LiteralEnabled() && expression.op === "-" && expression.operand.type === "int") {
        return `gdInt64Neg(${operand})`;
      }
      if (expression.operand.type === "variant" && expression.op === "-") {
        return `variantNeg(${operand}, ${int64LiteralEnabled()})`;
      }
      if (expression.operand.type === "variant" && expression.op === "~") {
        return `variantBitNot(${operand}, ${int64LiteralEnabled()})`;
      }
      if (expression.operand.type === "math") {
        if (expression.op === "-") {
          return `${operand}.negate()`;
        }
        throw new UnsupportedError(`cannot emit unary '${expression.op}' on a math value`, expression.span);
      }
      return `(${expression.op}${operand})`;
    }
    case "binary": {
      if (expression.op === "%" && (expression.left.type === "string" || expression.left.type === "stringName")) {
        if (expression.left.kind === "stringLiteral") {
          return emitStringFormat(expression, expression.span);
        }
        return emitDynamicStringFormat(expression);
      }
      if (
        COMPARISON_OPS.includes(expression.op) &&
        (expression.left.type === "variant" || expression.right.type === "variant")
      ) {
        const left = emitVariantOperand(expression.left);
        const right = emitVariantOperand(expression.right);
        if (expression.op === "==") return `variantEqualsValue(${left}, ${right})`;
        if (expression.op === "!=") return `(!variantEqualsValue(${left}, ${right}))`;
        const compare = `variantOrder(${left}, ${right})`;
        if (expression.op === "<") return `(${compare} < 0)`;
        if (expression.op === "<=") return `(${compare} <= 0)`;
        if (expression.op === ">") return `(${compare} > 0)`;
        return `(${compare} >= 0)`;
      }
      if (
        (expression.op === "and" || expression.op === "or") &&
        (expression.left.type === "variant" || expression.right.type === "variant")
      ) {
        const left = emitCondition(expression.left);
        const right = emitCondition(expression.right);
        return `((${left}) ${expression.op === "and" ? "&&" : "||"} (${right}))`;
      }
      if (
        (expression.op === "in" || expression.op === "not in") &&
        (expression.left.type === "variant" || expression.right.type === "variant")
      ) {
        const container = emitVariantOperand(expression.right);
        const value = emitVariantOperand(expression.left);
        const membership = `variantIn(${container}, ${value})`;
        return expression.op === "in" ? membership : `(!${membership})`;
      }
      if (expression.op === "in" || expression.op === "not in") {
        const left = emitExpression(expression.left);
        const right = emitExpression(expression.right);
        const membership =
          expression.right.type === "string" ? `gdStringContains(${right}, ${left})` : `${right}.has(${left})`;
        return expression.op === "in" ? membership : `(!${membership})`;
      }
      if (expression.op === "**" && expression.type !== "variant") {
        const left = emitExpression(expression.left);
        const right = emitExpression(expression.right);
        if (expression.left.type === "int" && expression.right.type === "int") {
          if (int64LiteralEnabled()) return `gdInt64Pow(${left}, ${right})`;
          return `gdIntFromFloat(Math.pow(${left}, ${right}))`;
        }
        return `Math.pow(${left}, ${right})`;
      }
      if (["&", "|", "^", "<<", ">>"].includes(expression.op) && expression.type !== "variant") {
        const left = emitExpression(expression.left);
        const right = emitExpression(expression.right);
        if (int64LiteralEnabled()) return `gdInt64Bitwise(${left}, ${right}, "${expression.op}")`;
        return `gdIntFromFloat(Number(BigInt(${left}) ${expression.op} BigInt(${right})))`;
      }
      if (expression.op !== "is" && expression.op !== "as" && (expression.left.type === "math" || expression.right.type === "math")) {
        return emitMathBinary(expression);
      }
      if (expression.left.type === "packed" && (expression.op === "==" || expression.op === "!=")) {
        const equals = `${emitExpression(expression.left)}.equals(${emitExpression(expression.right)})`;
        return expression.op === "==" ? equals : `(!${equals})`;
      }
      if (expression.op === "+" && expression.left.type === "packed") {
        return `${emitExpression(expression.left)}.concat(${emitExpression(expression.right)})`;
      }
      if (expression.op === "is" || expression.op === "as") {
        const value = emitExpression(expression.left);
        if (expression.right.type === "class") {
          const className = expression.right.container.className;
          if (className === undefined) {
            throw new UnsupportedError("type operator is missing its class", expression.span);
          }
          if (expression.left.type === "variant") {
            if (expression.op === "is") {
              return `(() => { const $v = (${value}) as never as { $variantType?: string; $object?: object }; return $v.$variantType === "object" && $v.$object !== undefined && $v.$object instanceof ${className}; })()`;
            }
            return `(() => { const $v = (${value}) as never as { $variantType?: string; $object?: object }; const $o = $v.$variantType === "object" ? $v.$object : undefined; return $o instanceof ${className} ? ($o as never as ${className}) : (null as never as ${className}); })()`;
          }
          return expression.op === "is" ? `(${value} instanceof ${className})` : `(${value} as ${className})`;
        }
        if (expression.op === "is" && expression.left.type === "variant") {
          if (expression.right.container.rid === true) return `(gdVariantTypeCode(${value}) === 23)`;
          if (expression.right.type === "array") {
            const elementType = expression.right.container.elementType;
            if (elementType === undefined || elementType === "variant") {
              return `(gdVariantTypeCode(${value}) === 28)`;
            }
            return `variantIsTypedArray(${value}, "${elementKind(elementType)}")`;
          }
          if (expression.right.type === "dict") {
            const keyType = expression.right.container.keyType;
            const valueType = expression.right.container.valueType;
            const untypedKey = keyType === undefined || keyType === "variant";
            const untypedValue = valueType === undefined || valueType === "variant";
            if (untypedKey && untypedValue) {
              return `(gdVariantTypeCode(${value}) === 27)`;
            }
            if (!untypedValue && valueType !== undefined) {
              return `variantIsTypedDict(${value}, "${elementKind(valueType)}")`;
            }
            return `(gdVariantTypeCode(${value}) === 27)`;
          }
          const code = godotTypeCode(expression.right.type, expression.right.container);
          if (code === undefined) {
            throw new UnsupportedError("cannot emit built-in type test for this type", expression.span);
          }
          return `(gdVariantTypeCode(${value}) === ${String(code)})`;
        }
        if (expression.op === "as" && expression.left.type === "variant") {
          const site = currentFunctionSite();
          const line = String(expression.span.start.line);
          const location = `, ${line}, ${JSON.stringify(site.name)}, ${JSON.stringify(site.owner)}`;
          if (expression.right.container.rid === true) {
            return `(() => { const $v = ${value}; if (gdVariantTypeCode($v) === 23) return $v; throw gdInvalidCast("RID", ${line}, ${JSON.stringify(site.name)}, ${JSON.stringify(site.owner)}); })()`;
          }
          switch (expression.right.type) {
            case "int":
              return `variantAsInt(${value}${location})`;
            case "float":
              return `variantAsFloat(${value}${location})`;
            case "string":
              return `variantAsString(${value}${location})`;
            case "stringName":
              return `variantAsStringName(${value}${location})`;
            case "nodePath":
              return `variantAsNodePath(${value}${location})`;
            case "bool":
              return `variantAsBool(${value}${location})`;
            case "array":
              return `variantAsArray(${value}${location})`;
            case "dict":
              return `variantAsDictionary(${value}${location})`;
            case "callable":
              return `(() => { const $v = (${value}) as never as { $variantType?: string; $callable?: object }; if ($v.$variantType === "callable" && $v.$callable !== undefined) return $v.$callable; throw gdInvalidCast("Callable", ${line}, ${JSON.stringify(site.name)}, ${JSON.stringify(site.owner)}); })()`;
            case "signal":
              return `(() => { const $v = (${value}) as never as { $variantType?: string; $signal?: object }; if ($v.$variantType === "signal" && $v.$signal !== undefined) return $v.$signal as never as GdSignal; throw gdInvalidCast("Signal", ${line}, ${JSON.stringify(site.name)}, ${JSON.stringify(site.owner)}); })()`;
            case "math": {
              const kind = expression.right.container.mathKind;
              if (kind === undefined) {
                throw new UnsupportedError("math cast is missing its kind", expression.span);
              }
              return `variantAsMath_${kind}(${value}${location})`;
            }
            case "packed": {
              const kind = expression.right.container.packedKind;
              if (kind === undefined) {
                throw new UnsupportedError("packed cast is missing its kind", expression.span);
              }
              return `variantAsPacked_${kind}(${value}${location})`;
            }
          }
        }
        if (expression.op === "as") {
          if (expression.left.type === "int" && expression.right.type === "float") {
            return int64LiteralEnabled() ? `gdInt64ToFloat(${value})` : `gdFloatFromInt(${value})`;
          }
          if (expression.left.type === "float" && expression.right.type === "int") {
            return int64LiteralEnabled() ? `gdInt64FromFloat(${value})` : `gdIntFromFloat(${value})`;
          }
          if (
            ["string", "stringName", "nodePath"].includes(expression.left.type) &&
            ["string", "stringName", "nodePath"].includes(expression.right.type)
          ) {
            return value;
          }
        }
        throw new UnsupportedError("cannot emit this built-in type operator", expression.span);
      }
      if (expression.type === "variant") {
        const left = emitVariantOperand(expression.left);
        const right = emitVariantOperand(expression.right);
        switch (expression.op) {
          case "+":
            return int64LiteralEnabled() ? `gdVariantAddExact(${left}, ${right})` : `variantAdd(${left}, ${right})`;
          case "-":
            return `variantSub(${left}, ${right}, ${int64LiteralEnabled()})`;
          case "*":
            return `variantMul(${left}, ${right}, ${int64LiteralEnabled()})`;
          case "/":
            return `variantDiv(${left}, ${right}, ${int64LiteralEnabled()})`;
          case "%":
            return `variantMod(${left}, ${right}, ${int64LiteralEnabled()})`;
          case "**":
            return `variantPow(${left}, ${right}, ${int64LiteralEnabled()})`;
          case "&":
          case "|":
          case "^":
          case "<<":
          case ">>":
            return `variantBitwise(${left}, ${right}, "${expression.op}", ${int64LiteralEnabled()})`;
          default:
            throw new UnsupportedError(`unsupported Variant binary operator '${expression.op}'`, expression.span);
        }
      }
      if (
        (expression.op === "==" || expression.op === "!=") &&
        ((expression.left.type === "null" &&
          ["class", "callable", "signal", "file", "dir"].includes(expression.right.type)) ||
          (expression.right.type === "null" &&
            ["class", "callable", "signal", "file", "dir"].includes(expression.left.type)))
      ) {
        const other = expression.left.type === "null" ? expression.right : expression.left;
        const operator = expression.op === "==" ? "===" : "!==";
        return `((( ${emitExpression(other)} ) as object | null) ${operator} null)`;
      }
      if (
        (expression.op === "==" || expression.op === "!=") &&
        expression.left.type === expression.right.type &&
        (expression.left.type === "array" || expression.left.type === "dict") &&
        deepComparableContainer(expression.left.type, expression.left.container) &&
        deepComparableContainer(expression.right.type, expression.right.container)
      ) {
        const equals = `variantDeepEquals(${emitVariantOperand(expression.left)}, ${emitVariantOperand(expression.right)}, 0)`;
        return expression.op === "==" ? equals : `(!${equals})`;
      }
      if (int64LiteralEnabled() && COMPARISON_OPS.includes(expression.op) && expression.left.type === "int" && expression.right.type === "int") {
        const left = emitExpression(expression.left);
        const right = emitExpression(expression.right);
        if (expression.op === "==") return `gdInt64Equals(${left}, ${right})`;
        if (expression.op === "!=") return `(!gdInt64Equals(${left}, ${right}))`;
        const compare = `gdInt64Compare(${left}, ${right})`;
        if (expression.op === "<") return `(${compare} < 0)`;
        if (expression.op === "<=") return `(${compare} <= 0)`;
        if (expression.op === ">") return `(${compare} > 0)`;
        return `(${compare} >= 0)`;
      }
      if (COMPARISON_OPS.includes(expression.op)) {
        const left = emitComparand(expression.left);
        const right = emitComparand(expression.right);
        const operator = expression.op === "==" ? "===" : expression.op === "!=" ? "!==" : expression.op;
        return `(${left} ${operator} ${right})`;
      }
      const left = emitExpression(expression.left);
      const right = emitExpression(expression.right);
      if (expression.left.type === "int" && expression.right.type === "int") {
        if (int64LiteralEnabled()) {
          const exactHelpers: Record<string, string> = { "+": "gdInt64Add", "-": "gdInt64Sub", "*": "gdInt64Mul", "/": "gdInt64Div", "%": "gdInt64Mod" };
          const exactHelper = exactHelpers[expression.op];
          if (exactHelper !== undefined) return `${exactHelper}(${left}, ${right})`;
        }
        const helpers: Record<string, string> = { "+": "gdIntAdd", "-": "gdIntSub", "*": "gdIntMul", "/": "gdIntDiv" };
        const helper = helpers[expression.op];
        if (helper !== undefined) {
          return `${helper}(${left}, ${right})`;
        }
      }
      const operator = expression.op === "and" ? "&&" : expression.op === "or" ? "||" : expression.op;
      return `(${left} ${operator} ${right})`;
    }
    case "ternary":
      return `(${emitCondition(expression.condition)} ? ${emitExpression(expression.whenTrue)} : ${emitExpression(expression.whenFalse)})`;
  }
}

