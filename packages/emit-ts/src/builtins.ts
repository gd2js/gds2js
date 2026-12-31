import { emitExpression } from "./expressions.ts";
import { emitCondition } from "./statements.ts";
import { storageElementKind, int64LiteralEnabled, EMPTY_CONTAINER, MATH_TYPE_CODES, PACKED_TYPE_CODES, TYPE_CODES, elementKind, emitType, mathClass, packedClass, tagDictExpression } from "./type-mapping.ts";
import { emitValueArgument, emitVariantOperand } from "./values.ts";
import { UnsupportedError } from "@gd2js/common";
import { AUDIO_EFFECT_CLASS_NAMES, DIRECT_NODE_CLASS_NAMES, GENERIC_DIRECT_CLASS_NAMES } from "@gd2js/ir";
import type { ContainerTypeInfo, IrExpression, IrType } from "@gd2js/ir";
export function gdVarKindName(type: IrType | undefined, span: IrExpression["span"]): string {
  switch (type) {
    case "int":
      return "int";
    case "float":
      return "float";
    case "string":
      return "String";
    case "bool":
      return "bool";
    case "null":
      return "null";
    case "variant":
      return "Variant";
    default:
      throw new UnsupportedError(`unsupported var_to_str element type '${String(type)}'`, span);
  }
}

export function varToStrKind(expression: IrExpression, span: IrExpression["span"]): string {
  switch (expression.type) {
    case "int":
      return "int";
    case "float":
      return "float";
    case "string":
      return "String";
    case "bool":
      return "bool";
    case "null":
      return "null";
    case "variant":
      return "Variant";
    case "math": {
      const kind = expression.container.mathKind;
      if (kind === undefined) {
        throw new UnsupportedError("var_to_str math type is missing its kind", span);
      }
      return kind;
    }
    case "packed": {
      const kind = expression.container.packedKind;
      if (kind === undefined) {
        throw new UnsupportedError("var_to_str packed type is missing its kind", span);
      }
      return `packed:${kind}`;
    }
    case "array":
      return `array:${gdVarKindName(expression.container.elementType, span)}`;
    case "dict":
      return `dict:${gdVarKindName(expression.container.keyType, span)}:${gdVarKindName(expression.container.valueType, span)}`;
    default:
      throw new UnsupportedError("var_to_str supports primitives, math values, Arrays and Dictionaries", span);
  }
}

function hashElementKindName(type: IrType | undefined): string {
  switch (type) {
    case "int":
    case "enum":
      return "int";
    case "float":
      return "float";
    case "string":
    case "stringName":
    case "nodePath":
      return "String";
    case "bool":
      return "bool";
    case "null":
      return "null";
    case "variant":
      return "Variant";
    default:
      return "Variant";
  }
}

export function hashKindSpec(expression: IrExpression, span: IrExpression["span"]): string {
  switch (expression.type) {
    case "int":
      return "int";
    case "float":
      return "float";
    case "string":
      return "String";
    case "bool":
      return "bool";
    case "null":
      return "null";
    case "math": {
      const kind = expression.container.mathKind;
      if (kind === undefined) {
        throw new UnsupportedError("hash math type is missing its kind", span);
      }
      return kind;
    }
    case "packed":
      return `packed:${expression.container.packedKind ?? ""}`;
    case "array":
      return `array:${hashElementKindName(expression.container.elementType)}`;
    case "dict":
      return `dict:${gdVarKindName(expression.container.keyType, span)}:${gdVarKindName(expression.container.valueType, span)}`;
    case "variant":
      return "Variant";
    default:
      throw new UnsupportedError("hash supports primitives, math values, Arrays, Dictionaries, Packed arrays and Variants", span);
  }
}

function dictHashComponentSpec(
  type: IrType | undefined,
  container: ContainerTypeInfo | undefined,
  isKey: boolean,
  span: IrExpression["span"],
): string {
  switch (type) {
    case undefined:
    case "variant":
      return "Variant";
    case "int":
    case "enum":
      return "int";
    case "float":
      return "float";
    case "string":
    case "stringName":
    case "nodePath":
      return "String";
    case "bool":
      return "bool";
    case "null":
      return "null";
    case "math":
      if (isKey) {
        const kind = container?.mathKind;
        if (kind === undefined) {
          throw new UnsupportedError("Dictionary hash key math type is missing its kind", span);
        }
        return kind;
      }
      return "Variant";
    case "packed":
    case "array":
    case "dict":
      return "Variant";
    default:
      throw new UnsupportedError(`Dictionary.hash does not support '${type}' keys or values`, span);
  }
}

export function emitHashExpression(argument: IrExpression, span: IrExpression["span"]): string {
  if (argument.type === "dict") {
    const keyType = argument.container.keyType ?? "variant";
    const valueType = argument.container.valueType ?? "variant";
    const keySpec = dictHashComponentSpec(keyType, argument.container.keyContainer, true, span);
    const valueSpec = dictHashComponentSpec(valueType, argument.container.valueContainer, false, span);
    const spec = `dict:${keySpec}:${valueSpec}`;
    const raw = emitExpression(argument);
    if (keyType === "math") {
      const kind = argument.container.keyContainer?.mathKind ?? "";
      const valueKind = elementKind(valueType);
      return `(() => { const $d = ${raw}; const $h = new GdDict($d.keys().map((key) => [$decodeDictKey_${kind}(String(key)) as never, $d.get(key) as never] as never), ${JSON.stringify(valueKind)}); return gdHashValue($h, ${JSON.stringify(spec)}); })()`;
    }
    return `gdHashValue(${raw}, ${JSON.stringify(spec)})`;
  }
  return `gdHashValue(${emitExpression(argument)}, ${JSON.stringify(hashKindSpec(argument, span))})`;
}

export function emitBuiltinCall(expression: Extract<IrExpression, { kind: "call" }>): string {
  const args = expression.args;
  if (expression.callee.startsWith("AudioServer.")) {
    const method = expression.callee.slice("AudioServer.".length);
    const values = args.map((arg) => emitExpression(arg));
    if (method === "add_bus" && values.length === 0) values.push("-1");
    if (method === "add_bus_effect" && values.length === 2) values.push("-1");
    if (method === "get_bus_effect_instance" && values.length === 2) values.push("0");
    return `$gdAudioServerGet(host).${method}(${values.join(", ")})`;
  }
  if (expression.callee.endsWith(".new")) {
    const className = expression.callee.slice(0, -4);
    if (AUDIO_EFFECT_CLASS_NAMES.includes(className)) return `$gdAudioEffectNew(${JSON.stringify(className)})`;
    if (DIRECT_NODE_CLASS_NAMES.includes(className)) return `$gdSceneNodeNew(${JSON.stringify(className)})`;
    if (GENERIC_DIRECT_CLASS_NAMES.includes(className)) return `$gdGenericObjectNew(${JSON.stringify(className)})`;
  }
  if (expression.callee.startsWith("Geometry2D.")) {
    const method = expression.callee.slice("Geometry2D.".length);
    return `$gdGeometry.g2.${method}(${args.map(emitExpression).join(", ")})`;
  }
  if (expression.callee.startsWith("Geometry3D.")) {
    const method = expression.callee.slice("Geometry3D.".length);
    return `$gdGeometry.g3.${method}(${args.map(emitExpression).join(", ")})`;
  }
  if (expression.callee === "JSON.new") return "$gdJsonNew()";
  if (expression.callee === "ConfigFile.new") return "$gdConfigFileNew()";
  if (expression.callee === "Expression.new") return "$gdExpressionNew()";
  if (expression.callee === "HashingContext.new") return "$gdHashingContextNew()";
  if (expression.callee === "HMACContext.new") return "$gdHmacContextNew()";
  if (expression.callee === "AESContext.new") return "$gdAesContextNew()";
  if (expression.callee === "Crypto.new") return "$gdCryptoNew()";
  if (expression.callee === "CryptoKey.new") return "$gdCryptoKeyNew()";
  if (expression.callee === "X509Certificate.new") return "$gdX509CertificateNew()";
  if (expression.callee === "Translation.new") return "$gdTranslationApi.newTranslation()";
  if (expression.callee === "TranslationDomain.new") return "$gdTranslationApi.newDomain()";
  if (expression.callee === "RegEx.new") return "$gdRegExNew()";
  if (expression.callee === "RegExMatch.new") return '(() => { const $match = new $GdRegExMatch("", [], [], [], [], new Map()); return ({ kind: "json", printValue: "<RegExMatch#-1>", jsonValue: "null", rawValue: null, $variantType: "object", $typeCode: 24, $object: $match } as never as Variant); })()';
  if (expression.callee === "PackedDataContainer.new") return "$gdPackedDataContainerNew()";
  if (expression.callee === "RandomNumberGenerator.new") return "$gdRandomNumberGeneratorNew()";
  if (expression.callee === "RegEx.create_from_string") {
    const pattern = expression.args[0];
    if (pattern === undefined) throw new UnsupportedError("RegEx.create_from_string is missing its pattern", expression.span);
    return `$gdRegExCreateFromString(${emitExpression(pattern)})`;
  }
  if (expression.callee === "StreamPeerBuffer.new") return "$gdStreamPeerBufferNew()";
  if (expression.callee === "Node2D.new") return '(() => { const $node = new $GdNode2D("", "Node2D", ""); return ({ kind: "json", printValue: "<Node#-1>", jsonValue: "null", rawValue: null, $variantType: "object", $typeCode: 24, $object: $node } as never as Variant); })()';
  if (expression.callee === "WeakRef.new") return '$gdAuxClassNew("WeakRef")';
  if (expression.callee === "XMLParser.new") return '$gdAuxClassNew("XMLParser")';
  if (expression.callee === "ResourcePreloader.new") return '$gdAuxClassNew("ResourcePreloader")';
  if (expression.callee === "Mutex.new") return '$gdAuxClassNew("Mutex")';
  if (expression.callee === "Semaphore.new") return '$gdAuxClassNew("Semaphore")';
  if (expression.callee === "AStar2D.new") return '$gdAStarClassNew("AStar2D")';
  if (expression.callee === "AStar3D.new") return '$gdAStarClassNew("AStar3D")';
  if (expression.callee === "AStarGrid2D.new") return '$gdAStarClassNew("AStarGrid2D")';
  if (expression.callee === "Curve.new") return '$gdCurveClassNew("Curve")';
  if (expression.callee === "Curve2D.new") return '$gdCurveClassNew("Curve2D")';
  if (expression.callee === "Curve3D.new") return '$gdCurveClassNew("Curve3D")';
  if (expression.callee === "Gradient.new") return '$gdCurveClassNew("Gradient")';
  if (expression.callee === "CurveTexture.new") return '$gdTextureClassNew("CurveTexture")';
  if (expression.callee === "CurveXYZTexture.new") return '$gdTextureClassNew("CurveXYZTexture")';
  if (expression.callee === "GradientTexture1D.new") return '$gdTextureClassNew("GradientTexture1D")';
  if (expression.callee === "GradientTexture2D.new") return '$gdTextureClassNew("GradientTexture2D")';
  if (expression.callee === "Image.new") return '$gdTextureClassNew("Image")';
  if (expression.callee === "Image.create" || expression.callee === "Image.create_empty") {
    const width = args[0] === undefined ? "0" : emitExpression(args[0]);
    const height = args[1] === undefined ? "0" : emitExpression(args[1]);
    const mipmaps = args[2] === undefined ? "false" : emitExpression(args[2]);
    const format = args[3] === undefined ? "0" : emitExpression(args[3]);
    return `(() => { const $img = $GdImage.create(${width}, ${height}, ${mipmaps}, ${format}); return ({ kind: "json", printValue: "<Image#-1>", jsonValue: "null", rawValue: null, $variantType: "object", $typeCode: 24, $object: $img } as never as Variant); })()`;
  }
  if (expression.callee === "Image.create_from_data") {
    const width = args[0] === undefined ? "0" : emitExpression(args[0]);
    const height = args[1] === undefined ? "0" : emitExpression(args[1]);
    const mipmaps = args[2] === undefined ? "false" : emitExpression(args[2]);
    const format = args[3] === undefined ? "0" : emitExpression(args[3]);
    const data = args[4] === undefined ? "new GdPackedByteArray()" : emitExpression(args[4]);
    return `(() => { const $img = $GdImage.createFromData(${width}, ${height}, ${mipmaps}, ${format}, ${data}); return ({ kind: "json", printValue: "<Image#-1>", jsonValue: "null", rawValue: null, $variantType: "object", $typeCode: 24, $object: $img } as never as Variant); })()`;
  }
  if (expression.callee === "Node.new") {
    return '(() => { const $node = new $GdSceneNode("Node", "Node", ""); $node.name = "Node"; return ({ kind: "json", printValue: "<Node#-1>", jsonValue: "null", rawValue: null, $variantType: "object", $typeCode: 24, $object: $node } as never as Variant); })()';
  }
  if (expression.callee === "PackedScene.new") return '$gdResourceLoaderTextResource("", "tscn", "PackedScene")';
  if (expression.callee === "Resource.new") return '$gdResourceLoaderTextResource("", "tres", "Resource")';
  if (expression.callee === "AudioStreamWAV.new") return '$gdAudioStreamNew("AudioStreamWAV")';
  if (expression.callee === "AudioStreamMP3.new") return '$gdAudioStreamNew("AudioStreamMP3")';
  if (expression.callee === "AudioStreamOggVorbis.new") return '$gdAudioStreamNew("AudioStreamOggVorbis")';
  const classNew = /^([A-Za-z_][A-Za-z0-9_]*)\.(new|new_init)$/.exec(expression.callee);
  if (classNew !== null) {
    const className = classNew[1] ?? "Object";
    if (classNew[2] === "new_init") {
      const callArgs = ["host", ...args.map(emitExpression)].join(", ");
      return `(() => { const $instance = new ${className}(); $instance._init(${callArgs}); return $instance; })()`;
    }
    return `new ${className}()`;
  }
  if (expression.callee === "Callable.call") {
    const callable = args[0];
    if (callable === undefined) {
      throw new UnsupportedError("Callable.call is missing its target", expression.span);
    }
    if (callable.type === "callable" && callable.container.callableParams === undefined) {
      const callArgs = args
        .slice(1)
        .map((argument) => `(${emitExpression(argument)} as never)`)
        .join(", ");
      const target = `(((${emitExpression(callable)}) as never) as (...args: never[]) => object | number | string | boolean | null | undefined)`;
      if (expression.type === "variant") {
        return `$boxCallableResult(${target}(${callArgs}))`;
      }
      if (expression.type === "void") {
        return `${target}(${callArgs}) as never as void`;
      }
      return `(${target}(${callArgs}) as never as ${emitType(expression.type, expression.container)})`;
    }
    return `${emitExpression(callable)}(${args.slice(1).map(emitExpression).join(", ")})`;
  }
  if (expression.callee === "Callable.bind") {
    const callable = args[0];
    if (callable === undefined) {
      throw new UnsupportedError("Callable.bind is missing its target", expression.span);
    }
    const boundArgs = args.slice(1);
    if (boundArgs.length === 0) {
      return emitExpression(callable);
    }
    if (expression.container.callableParams === undefined) {
      const params = boundArgs.map((_, index) => `$b${String(index)}: never`).join(", ");
      const values = boundArgs.map((_, index) => `$b${String(index)}`).join(", ");
      const targetCode = emitExpression(callable);
      const boundDecls = boundArgs
        .map((argument, index) => `const $bd${String(index)} = (${emitExpression(argument)} as never);`)
        .join(" ");
      const boundVars = boundArgs.map((_, index) => `$bd${String(index)}`).join(", ");
      return `(() => { const $target = ${targetCode}; ${boundDecls} const $fn = (($callable: object, ${params}) => ((...$rest: never[]) => ((($callable) as never) as (...args: never[]) => void)(...$rest, ${values})))($target, ${boundVars}); const $t = $target as never as { $gdName?: string; $gdStandard?: boolean; $gdArity?: number; $gdBoundArgs?: (object | number | string | boolean | null)[]; $gdUnbound?: number; $gdObject?: object | null }; const $meta = $fn as never as { $gdName?: string; $gdStandard?: boolean; $gdArity?: number; $gdBoundArgs?: (object | number | string | boolean | null)[]; $gdUnbound?: number; $gdObject?: object | null }; if ($t.$gdName !== undefined) $meta.$gdName = $t.$gdName; if ($t.$gdStandard === true) $meta.$gdStandard = true; $meta.$gdArity = Math.max(0, ($t.$gdArity ?? 0) - ${String(boundArgs.length)}); $meta.$gdBoundArgs = [...($t.$gdBoundArgs ?? []), ${boundVars}]; if ($t.$gdUnbound !== undefined) $meta.$gdUnbound = $t.$gdUnbound; if ($t.$gdObject !== undefined) $meta.$gdObject = $t.$gdObject; return $fn; })()`;
    }
    const remainingParams = expression.container.callableParams ?? [];
    const remainingContainers = expression.container.callableParamContainers ?? remainingParams.map(() => EMPTY_CONTAINER);
    const remainingNames = expression.container.callableParamNames ?? remainingParams.map((_, index) => `arg${String(index)}`);
    const remainingParamText = remainingParams
      .map(
        (paramType, index) =>
          `${remainingNames[index] ?? `arg${String(index)}`}: ${emitType(paramType, remainingContainers[index] ?? EMPTY_CONTAINER)}`,
      )
      .join(", ");
    const originalTypes = [...remainingParams, ...boundArgs.map((argument) => argument.type)];
    const originalContainers = [...remainingContainers, ...boundArgs.map((argument) => argument.container)];
    const originalNames = [...remainingNames, ...boundArgs.map((_, index) => `$b${String(index)}`)];
    const callableType = emitType("callable", {
      elementType: undefined,
      keyType: undefined,
      valueType: undefined,
      callableParams: originalTypes,
      callableParamContainers: originalContainers,
      callableParamNames: originalNames,
      ...(expression.container.callableReturn === undefined ? {} : { callableReturn: expression.container.callableReturn }),
      ...(expression.container.callableReturnContainer === undefined
        ? {}
        : { callableReturnContainer: expression.container.callableReturnContainer }),
    });
    const iifeParameters = [
      `$callable: ${callableType}`,
      ...boundArgs.map((argument, index) => `$b${String(index)}: ${emitType(argument.type, argument.container)}`),
    ].join(", ");
    const callValues = [...remainingNames, ...boundArgs.map((_, index) => `$b${String(index)}`)].join(", ");
    const targetCode = emitExpression(callable);
    const boundDecls = boundArgs
      .map((argument, index) => `const $bd${String(index)} = (${emitExpression(argument)} as never);`)
      .join(" ");
    const boundVars = boundArgs.map((_, index) => `$bd${String(index)}`).join(", ");
    const boundIifeArgs = ["$target", ...boundArgs.map((_, index) => `$bd${String(index)}`)].join(", ");
    return `(() => { const $target = ${targetCode}; ${boundDecls} const $fn = ((${iifeParameters}) => ((${remainingParamText}) => $callable(${callValues})))(${boundIifeArgs}); const $t = $target as never as { $gdName?: string; $gdStandard?: boolean; $gdBoundArgs?: (object | number | string | boolean | null)[]; $gdUnbound?: number; $gdObject?: object | null }; const $meta = $fn as never as { $gdName?: string; $gdStandard?: boolean; $gdArity?: number; $gdBoundArgs?: (object | number | string | boolean | null)[]; $gdUnbound?: number; $gdObject?: object | null }; if ($t.$gdName !== undefined) $meta.$gdName = $t.$gdName; if ($t.$gdStandard === true) $meta.$gdStandard = true; $meta.$gdArity = ${String(remainingParams.length)}; $meta.$gdBoundArgs = [...($t.$gdBoundArgs ?? []), ${boundVars}]; if ($t.$gdUnbound !== undefined) $meta.$gdUnbound = $t.$gdUnbound; if ($t.$gdObject !== undefined) $meta.$gdObject = $t.$gdObject; return $fn; })()`;
  }
  if (expression.callee === "Callable.bindv") {
    const callable = args[0];
    const valuesArg = args[1];
    if (callable === undefined || valuesArg === undefined) {
      throw new UnsupportedError("Callable.bindv expects a callable and an Array", expression.span);
    }
    const targetCode = emitExpression(callable);
    const valuesCode = emitExpression(valuesArg);
    const resultType = emitType("callable", expression.container);
    const metaShape =
      "{ $gdName?: string; $gdStandard?: boolean; $gdArity?: number; $gdBoundArgs?: (object | number | string | boolean | null)[]; $gdUnbound?: number; $gdObject?: object | null }";
    const arityCode =
      expression.container.callableParams === undefined
        ? "Math.max(0, ($t.$gdArity ?? 0) - $values.length)"
        : String(expression.container.callableParams.length);
    return `(() => { const $target = ${targetCode}; const $raw = ${valuesCode}; const $values = $raw.values() as never as never[]; const $fn = ((...$rest: never[]) => ($target as never as (...args: never[]) => object | number | string | boolean | null | undefined)(...$rest, ...$values)) as never; const $t = $target as never as { $gdName?: string; $gdStandard?: boolean; $gdArity?: number; $gdBoundArgs?: (object | number | string | boolean | null)[]; $gdUnbound?: number; $gdObject?: object | null } | null | undefined; const $meta = $fn as never as ${metaShape}; if ($t !== null && $t !== undefined) { if ($t.$gdName !== undefined) $meta.$gdName = $t.$gdName; if ($t.$gdStandard === true) $meta.$gdStandard = true; $meta.$gdArity = ${arityCode}; $meta.$gdBoundArgs = [...($t.$gdBoundArgs ?? []), ...($values as never as (object | number | string | boolean | null)[])]; if ($t.$gdUnbound !== undefined) $meta.$gdUnbound = $t.$gdUnbound; if ($t.$gdObject !== undefined) $meta.$gdObject = $t.$gdObject; } else { $meta.$gdArity = 0; $meta.$gdBoundArgs = [...($values as never as (object | number | string | boolean | null)[])]; } return $fn as never as ${resultType}; })()`;
  }
  if (expression.callee === "Callable.callv") {
    const callable = args[0];
    const values = args[1];
    if (callable === undefined || values === undefined) {
      throw new UnsupportedError("Callable.callv expects a callable and an Array", expression.span);
    }
    const resultType = emitType(expression.type, expression.container);
    if (callable.type === "callable" && callable.container.callableParams === undefined) {
      const invoked = `((((${emitExpression(callable)}) as never) as (...args: never[]) => object | number | string | boolean | null | undefined)(...(((${emitExpression(values)}).values()) as never[])))`;
      if (expression.type === "variant") {
        return `$boxCallableResult(${invoked})`;
      }
      if (expression.type === "void") {
        return `${invoked} as never as void`;
      }
      return `(${invoked} as never as ${resultType})`;
    }
    const invoked = `((((${emitExpression(callable)}) as never) as (...args: never[]) => ${resultType})(...(((${emitExpression(values)}).values()) as never[])))`;
    return invoked;
  }
  if (expression.callee.startsWith("Variant.")) {
    switch (expression.callee) {
      case "Variant.arraySize":
        return `$variantArraySize(${args.map(emitExpression).join(", ")})`;
      case "Variant.arrayElement":
        return `$variantArrayElementAt(${args.map(emitExpression).join(", ")})`;
      case "Variant.dictSize":
        return `$variantDictSize(${args.map(emitExpression).join(", ")})`;
      case "Variant.dictHas":
        return `$variantDictHas(${args.map(emitExpression).join(", ")})`;
      case "Variant.dictGet":
        return `$variantDictGet(${args.map(emitExpression).join(", ")})`;
      case "Variant.matchEquals":
        return `$variantMatchEquals(${args.map(emitExpression).join(", ")})`;
      default:
        throw new UnsupportedError(`unknown internal function '${expression.callee}'`, expression.span);
    }
  }
  switch (expression.callee) {
    case "print":
      return `gdPrint(host, [${args.map(emitValueArgument).join(", ")}])`;
    case "printerr":
      return `gdPrinterr(host, [${args.map(emitValueArgument).join(", ")}])`;
    case "printraw":
      return `gdPrintraw(host, [${args.map(emitValueArgument).join(", ")}])`;
    case "prints":
      return `gdPrints(host, [${args.map(emitValueArgument).join(", ")}])`;
    case "printt":
      return `gdPrintt(host, [${args.map(emitValueArgument).join(", ")}])`;
    case "print_verbose":
      return `(() => { ${args.map((argument) => `void (${emitExpression(argument)});`).join(" ")} })()`;
    case "print_rich": {
      const text = args.length === 0 ? '""' : args.map(emitValueArgument).join(" + ");
      return `gdPrint(host, [$gdPrintRich(${text})])`;
    }
    case "push_error":
    case "push_warning": {
      const text = args.length === 0 ? '""' : args.map(emitValueArgument).join(" + ");
      return `${expression.callee === "push_error" ? "$gdPushError" : "$gdPushWarning"}(host, ${text})`;
    }
    case "Color8":
      return `GdColor.fromRgba8(${args.map((argument) => `Math.trunc(${emitExpression(argument)})`).join(", ")})`;
    case "error_string": {
      const argument = args[0];
      if (argument === undefined) throw new UnsupportedError("error_string is missing its argument", expression.span);
      return `$gdErrorString(${emitExpression(argument)})`;
    }
    case "rand_from_seed": {
      const argument = args[0];
      if (argument === undefined) throw new UnsupportedError("rand_from_seed is missing its argument", expression.span);
      return `(() => { const $s = ${emitExpression(argument)}; return new GdPackedInt64Array([$gdRandFromSeed($s), $s]); })()`;
    }
    case "assert": {
      const argument = args[0];
      if (argument === undefined) {
        throw new UnsupportedError("assert is missing its argument", expression.span);
      }
      if (args.length === 1) {
        return `gdAssert(${emitCondition(argument)})`;
      }
      const message = args[1];
      if (message === undefined || args.length > 2) {
        throw new UnsupportedError("assert expects a bool or Variant condition and an optional String message", expression.span);
      }
      return `(${emitCondition(argument)} || (() => { throw new Error(${emitExpression(message)}); })())`;
    }
    case "range": {
      if (args.length < 1 || args.length > 3 || !args.every((argument) => argument.type === "int")) {
        throw new UnsupportedError("range expects one to three int arguments", expression.span);
      }
      const emitted = args.map(emitExpression);
      while (emitted.length < 3) {
        emitted.push("undefined");
      }
      return `gdRange(${emitted.join(", ")})`;
    }
    case "Array": {
      const argument = args[0];
      if (argument === undefined) {
        return 'new GdArray([], "Variant")';
      }
      const from = emitExpression(argument);
      const elementType = argument.container.elementType ?? "null";
      return `new GdArray((${from}).values(), "${storageElementKind(elementType)}")`;
    }
    case "Dictionary": {
      const argument = args[0];
      if (argument === undefined) {
        return 'new GdDict([], "Variant")';
      }
      const from = emitExpression(argument);
      const valueType = argument.container.valueType ?? "null";
      return tagDictExpression(
        `(() => { const $copy = new GdDict([], "${storageElementKind(valueType)}"); for (const $key of (${from}).keys()) { $copy.set($key, (${from}).get($key)); } return $copy; })()`,
        argument.container,
      );
    }
    case "type_convert": {
      const valueArgument = args[0];
      const typeArgument = args[1];
      if (valueArgument === undefined || typeArgument === undefined) {
        throw new UnsupportedError("type_convert expects a value and an int type argument", expression.span);
      }
      return `$gdTypeConvert(${emitVariantOperand(valueArgument)}, ${emitExpression(typeArgument)})`;
    }
    case "weakref": {
      const argument = args[0];
      if (argument === undefined) {
        throw new UnsupportedError("weakref is missing its argument", expression.span);
      }
      return `$gdWeakRef(${emitVariantOperand(argument)})`;
    }
    case "is_instance_valid": {
      const argument = args[0];
      if (argument === undefined) {
        throw new UnsupportedError("is_instance_valid is missing its argument", expression.span);
      }
      if (argument.type === "variant") {
        return `$gdIsInstanceValid(${emitExpression(argument)})`;
      }
      if (argument.type === "class" || argument.type === "file" || argument.type === "dir") {
        return `(() => { const $value = ${emitExpression(argument)}; return $value !== null && $value !== undefined; })()`;
      }
      return `(() => { void (${emitExpression(argument)}); return false; })()`;
    }
    case "instance_from_id": {
      const argument = args[0];
      if (argument === undefined) throw new UnsupportedError("instance_from_id is missing its argument", expression.span);
      return `$gdInstanceFromId(${emitExpression(argument)})`;
    }
    case "is_instance_id_valid": {
      const argument = args[0];
      if (argument === undefined) throw new UnsupportedError("is_instance_id_valid is missing its argument", expression.span);
      return `$gdIsInstanceIdValid(${emitExpression(argument)})`;
    }
    case "rid_allocate_id":
      return "$gdRidAllocateId()";
    case "rid_from_int64": {
      const argument = args[0];
      if (argument === undefined) throw new UnsupportedError("rid_from_int64 is missing its argument", expression.span);
      return `$gdRidFromInt64(${emitExpression(argument)})`;
    }
    case "RID":
      return "$gdRidFromInt64(0)";
    case "type_string": {
      const argument = args[0];
      if (argument === undefined) {
        throw new UnsupportedError("type_string is missing its argument", expression.span);
      }
      return `$typeString(${emitExpression(argument)})`;
    }
    case "is_same": {
      const left = args[0];
      const right = args[1];
      if (left === undefined || right === undefined) {
        throw new UnsupportedError("is_same expects two arguments", expression.span);
      }
      const stringLike = (type: IrType): boolean => type === "string" || type === "stringName" || type === "nodePath";
      if (stringLike(left.type) || stringLike(right.type)) {
        return left.type === right.type
          ? `(${emitExpression(left)} === ${emitExpression(right)})`
          : "false";
      }
      return `$isSameVariant(${emitVariantOperand(left)}, ${emitVariantOperand(right)})`;
    }
    case "StringName":
    case "NodePath": {
      const argument = args[0];
      return argument === undefined ? '""' : emitExpression(argument);
    }
    case "str":
      return args.length === 0 ? '""' : args.map(emitValueArgument).join(" + ");
    case "int": {
      const argument = args[0];
      if (argument === undefined) {
        throw new UnsupportedError("int is missing its argument", expression.span);
      }
      const value = emitExpression(argument);
      switch (argument.type) {
        case "int":
          return value;
        case "float":
          return int64LiteralEnabled() ? `$gdIntFromFloat(${value})` : `gdIntFromFloat(${value})`;
        case "string":
          return `$gdStringToInt(${value})`;
        case "bool":
          return `gdIntFromBool(${value})`;
        default:
          throw new UnsupportedError(`int() cannot take ${argument.type}`, expression.span);
      }
    }
    case "float": {
      const argument = args[0];
      if (argument === undefined) {
        throw new UnsupportedError("float is missing its argument", expression.span);
      }
      const value = emitExpression(argument);
      switch (argument.type) {
        case "int":
          return int64LiteralEnabled() ? `$gdIntToFloat(${value})` : `gdFloatFromInt(${value})`;
        case "float":
          return value;
        case "string":
          return `$gdStringToFloat(${value})`;
        case "bool":
          return `gdFloatFromBool(${value})`;
        default:
          throw new UnsupportedError(`float() cannot take ${argument.type}`, expression.span);
      }
    }
    case "var_to_str": {
      const argument = args[0];
      if (argument === undefined) {
        throw new UnsupportedError("var_to_str is missing its argument", expression.span);
      }
      return `gdVarToStr(${emitExpression(argument)}, ${JSON.stringify(varToStrKind(argument, expression.span))})`;
    }
    case "str_to_var": {
      const argument = args[0];
      if (argument === undefined) {
        throw new UnsupportedError("str_to_var is missing its argument", expression.span);
      }
      return `gdStrToVar(${emitExpression(argument)})`;
    }
    case "var_to_bytes":
    case "var_to_bytes_with_objects": {
      const argument = args[0];
      if (argument === undefined) {
        throw new UnsupportedError(`${expression.callee} is missing its argument`, expression.span);
      }
      return `new GdPackedByteArray(gdVarToBytes(${emitExpression(argument)}, ${JSON.stringify(varToStrKind(argument, expression.span))}))`;
    }
    case "bytes_to_var":
    case "bytes_to_var_with_objects": {
      const argument = args[0];
      if (argument === undefined) {
        throw new UnsupportedError(`${expression.callee} is missing its argument`, expression.span);
      }
      return `gdBytesToVar(${emitExpression(argument)})`;
    }
    case "hash": {
      const argument = args[0];
      if (argument === undefined) {
        throw new UnsupportedError("hash is missing its argument", expression.span);
      }
      return emitHashExpression(argument, expression.span);
    }
    case "typeof": {
      const argument = args[0];
      if (argument === undefined) {
        throw new UnsupportedError("typeof is missing its argument", expression.span);
      }
      if (argument.type === "variant") {
        return `$variantTypeCode(${emitExpression(argument)})`;
      }
      if (argument.type === "packed") {
        const code = PACKED_TYPE_CODES[argument.container.packedKind ?? ""];
        if (code === undefined) {
          throw new UnsupportedError("packed type is missing its kind", expression.span);
        }
        return String(code);
      }
      if (argument.type === "math") {
        const code = MATH_TYPE_CODES[argument.container.mathKind ?? ""];
        if (code === undefined) {
          throw new UnsupportedError("math type is missing its kind", expression.span);
        }
        return String(code);
      }
      return String(TYPE_CODES[argument.type]);
    }
    case "abs":
    case "sign":
    case "floor":
    case "ceil":
    case "sqrt":
    case "deg_to_rad":
    case "rad_to_deg": {
      const argument = args[0];
      if (argument === undefined) {
        throw new UnsupportedError(`${expression.callee} is missing its argument`, expression.span);
      }
      const value = emitExpression(argument);
      if (int64LiteralEnabled() && argument.type === "int" && expression.callee === "abs") return `$gdIntAbs(${value})`;
      if (int64LiteralEnabled() && argument.type === "int" && expression.callee === "sign") return `$gdIntSign(${value})`;
      const methods: Record<string, string> = {
        abs: "Math.abs",
        sign: "Math.sign",
        floor: "Math.floor",
        ceil: "Math.ceil",
        sqrt: "Math.sqrt",
      };
      const method = methods[expression.callee];
      if (method !== undefined) return `${method}(${value})`;
      if (expression.callee === "deg_to_rad") return `((${value} * Math.PI) / 180)`;
      return `((${value} * 180) / Math.PI)`;
    }
    case "round": {
      const argument = args[0];
      if (argument === undefined) throw new UnsupportedError("round is missing its argument", expression.span);
      return `gdFloatRound(${emitExpression(argument)})`;
    }
    case "clamp": {
      const value = args.map(emitExpression);
      if (value.length !== 3) throw new UnsupportedError("clamp expects three arguments", expression.span);
      if (int64LiteralEnabled() && args.every((arg) => arg.type === "int")) {
        return `$gdIntClamp(${value[0]}, ${value[1]}, ${value[2]})`;
      }
      return `Math.min(Math.max(${value[0]}, ${value[1]}), ${value[2]})`;
    }
    case "min":
    case "max": {
      const value = args.map(emitExpression);
      if (value.length !== 2) throw new UnsupportedError(`${expression.callee} expects two arguments`, expression.span);
      if (int64LiteralEnabled() && args.every((arg) => arg.type === "int")) {
        return expression.callee === "min" ? `$gdIntMin(${value[0]}, ${value[1]})` : `$gdIntMax(${value[0]}, ${value[1]})`;
      }
      const method = expression.callee === "min" ? "Math.min" : "Math.max";
      return `${method}(${value[0]}, ${value[1]})`;
    }
    case "pow": {
      const base = args[0];
      const exponent = args[1];
      if (base === undefined || exponent === undefined) throw new UnsupportedError("pow expects two arguments", expression.span);
      return `Math.pow(${emitExpression(base)}, ${emitExpression(exponent)})`;
    }
    case "lerp": {
      const from = args[0];
      const to = args[1];
      const weight = args[2];
      if (from === undefined || to === undefined || weight === undefined) {
        throw new UnsupportedError("lerp expects three arguments", expression.span);
      }
      return `(${emitExpression(from)} + (${emitExpression(to)} - ${emitExpression(from)}) * ${emitExpression(weight)})`;
    }
    case "snapped": {
      const value = args[0];
      const step = args[1];
      if (value === undefined || step === undefined) throw new UnsupportedError("snapped expects two arguments", expression.span);
      return `(gdFloatRound(${emitExpression(value)} / ${emitExpression(step)}) * ${emitExpression(step)})`;
    }
    case "is_nan": {
      const argument = args[0];
      if (argument === undefined) throw new UnsupportedError("is_nan is missing its argument", expression.span);
      return `Number.isNaN(${emitExpression(argument)})`;
    }
    case "is_inf": {
      const argument = args[0];
      if (argument === undefined) throw new UnsupportedError("is_inf is missing its argument", expression.span);
      const value = emitExpression(argument);
      return `(!Number.isFinite(${value}) && !Number.isNaN(${value}))`;
    }
    case "randomize":
      return "gdRandomize()";
    case "seed": {
      const argument = args[0];
      if (argument === undefined) throw new UnsupportedError("seed is missing its argument", expression.span);
      return `gdSeed(${emitExpression(argument)})`;
    }
    case "randi":
      return "gdRandi()";
    case "randf":
      return "gdRandf()";
    case "randi_range": {
      const from = args[0];
      const to = args[1];
      if (from === undefined || to === undefined) throw new UnsupportedError("randi_range expects two arguments", expression.span);
      return `gdRandiRange(${emitExpression(from)}, ${emitExpression(to)})`;
    }
    case "randf_range": {
      const from = args[0];
      const to = args[1];
      if (from === undefined || to === undefined) throw new UnsupportedError("randf_range expects two arguments", expression.span);
      return `gdRandfRange(${emitExpression(from)}, ${emitExpression(to)})`;
    }
    case "PI":
      return "gdPI";
    case "TAU":
      return "gdTAU";
    case "INF":
      return "gdINF";
    case "NAN":
      return "gdNAN";
    case "absf":
    case "absi":
    case "ceilf":
    case "ceili":
    case "floorf":
    case "floori":
    case "signf":
    case "signi":
    case "sin":
    case "cos":
    case "tan":
    case "asin":
    case "acos":
    case "atan":
    case "sinh":
    case "cosh":
    case "tanh":
    case "asinh":
    case "acosh":
    case "atanh":
    case "exp":
    case "log": {
      const value = args[0];
      if (value === undefined) throw new UnsupportedError(`${expression.callee} is missing its argument`, expression.span);
      const callee: Readonly<Record<string, string>> = {
        absf: "Math.abs",
        absi: "Math.abs",
        ceilf: "Math.ceil",
        ceili: "Math.ceil",
        floorf: "Math.floor",
        floori: "Math.floor",
        signf: "Math.sign",
        signi: "Math.sign",
        sin: "Math.sin",
        cos: "Math.cos",
        tan: "Math.tan",
        asin: "Math.asin",
        acos: "Math.acos",
        atan: "Math.atan",
        sinh: "Math.sinh",
        cosh: "Math.cosh",
        tanh: "Math.tanh",
        asinh: "Math.asinh",
        acosh: "Math.acosh",
        atanh: "Math.atanh",
        exp: "Math.exp",
        log: "Math.log",
      };
      const method = callee[expression.callee];
      if (method === undefined) throw new UnsupportedError(`unknown unary builtin ${expression.callee}`, expression.span);
      return `${method}(${emitExpression(value)})`;
    }
    case "roundf":
    case "roundi": {
      const value = args[0];
      if (value === undefined) throw new UnsupportedError(`${expression.callee} is missing its argument`, expression.span);
      return `gdFloatRound(${emitExpression(value)})`;
    }
    case "clampf":
    case "clampi": {
      const values = args.map(emitExpression);
      if (values.length !== 3) throw new UnsupportedError(`${expression.callee} expects three arguments`, expression.span);
      return `Math.min(Math.max(${values[0]}, ${values[1]}), ${values[2]})`;
    }
    case "minf":
    case "mini":
    case "maxf":
    case "maxi": {
      const values = args.map(emitExpression);
      if (values.length !== 2) throw new UnsupportedError(`${expression.callee} expects two arguments`, expression.span);
      return `${expression.callee.startsWith("min") ? "Math.min" : "Math.max"}(${values[0]}, ${values[1]})`;
    }
    case "snappedf":
    case "snappedi": {
      const values = args.map(emitExpression);
      if (values.length !== 2) throw new UnsupportedError(`${expression.callee} expects two arguments`, expression.span);
      return `gd${expression.callee === "snappedf" ? "Snappedf" : "Snappedi"}(${values[0]}, ${values[1]})`;
    }
    case "posmod":
    case "fposmod": {
      const values = args.map(emitExpression);
      if (values.length !== 2) throw new UnsupportedError(`${expression.callee} expects two arguments`, expression.span);
      return `gd${expression.callee === "posmod" ? "Posmod" : "Fposmod"}(${values[0]}, ${values[1]})`;
    }
    case "wrap":
    case "wrapi":
    case "wrapf": {
      const values = args.map(emitExpression);
      if (values.length !== 3) throw new UnsupportedError(`${expression.callee} expects three arguments`, expression.span);
      const helper = expression.callee === "wrapf" ? "gdWrapf" : expression.callee === "wrapi" ? "gdWrapi" : "gdWrap";
      return `${helper}(${values[0]}, ${values[1]}, ${values[2]})`;
    }
    case "nearest_po2":
    case "step_decimals": {
      const value = args[0];
      if (value === undefined) throw new UnsupportedError(`${expression.callee} is missing its argument`, expression.span);
      const helper = expression.callee === "nearest_po2" ? "gdNearestPo2" : "gdStepDecimals";
      return `${helper}(${emitExpression(value)})`;
    }
    case "is_finite": {
      const value = args[0];
      if (value === undefined) throw new UnsupportedError("is_finite is missing its argument", expression.span);
      return `Number.isFinite(${emitExpression(value)})`;
    }
    case "is_zero_approx":
    case "is_equal_approx": {
      const helper = expression.callee === "is_zero_approx" ? "gdIsZeroApprox" : "gdIsEqualApprox";
      const values = args.map(emitExpression);
      return `${helper}(${values.join(", ")})`;
    }
    case "atan2": {
      const values = args.map(emitExpression);
      if (values.length !== 2) throw new UnsupportedError("atan2 expects two arguments", expression.span);
      return `Math.atan2(${values[0]}, ${values[1]})`;
    }
    case "angle_difference": {
      const from = args[0];
      const to = args[1];
      if (from === undefined || to === undefined) {
        throw new UnsupportedError("angle_difference expects two arguments", expression.span);
      }
      return `(() => { const $from = ${emitExpression(from)}; const $to = ${emitExpression(to)}; return Math.atan2(Math.sin($to - $from), Math.cos($to - $from)); })()`;
    }
    case "lerp_angle": {
      const from = args[0];
      const to = args[1];
      const weight = args[2];
      if (from === undefined || to === undefined || weight === undefined) {
        throw new UnsupportedError("lerp_angle expects three arguments", expression.span);
      }
      return `(() => { const $from = ${emitExpression(from)}; const $to = ${emitExpression(to)}; const $weight = ${emitExpression(weight)}; return $from + Math.atan2(Math.sin($to - $from), Math.cos($to - $from)) * $weight; })()`;
    }
    case "rotate_toward": {
      const from = args[0];
      const to = args[1];
      const delta = args[2];
      if (from === undefined || to === undefined || delta === undefined) {
        throw new UnsupportedError("rotate_toward expects three arguments", expression.span);
      }
      return `(() => { const $from = ${emitExpression(from)}; const $to = ${emitExpression(to)}; const $delta = ${emitExpression(delta)}; const $diff = Math.atan2(Math.sin($to - $from), Math.cos($to - $from)); if (Math.abs($diff) <= $delta) return $to; return $from + ($diff > 0 ? $delta : -$delta); })()`;
    }
    case "linear_to_db": {
      const value = args[0];
      if (value === undefined) throw new UnsupportedError("linear_to_db is missing its argument", expression.span);
      return `((20 * Math.log(${emitExpression(value)})) / Math.LN10)`;
    }
    case "db_to_linear": {
      const value = args[0];
      if (value === undefined) throw new UnsupportedError("db_to_linear is missing its argument", expression.span);
      return `Math.pow(10, ${emitExpression(value)} / 20)`;
    }
    case "fmod": {
      const left = args[0];
      const right = args[1];
      if (left === undefined || right === undefined) {
        throw new UnsupportedError("fmod expects two arguments", expression.span);
      }
      return `(${emitExpression(left)} % ${emitExpression(right)})`;
    }
    case "len": {
      const value = args[0];
      if (value === undefined) throw new UnsupportedError("len is missing its argument", expression.span);
      if (value.type === "variant") return `$variantLen(${emitExpression(value)})`;
      if (value.type === "string" || value.type === "stringName" || value.type === "nodePath") {
        return `[...(${emitExpression(value)})].length`;
      }
      return `(${emitExpression(value)}).size()`;
    }
    case "lerpf": {
      const values = args.map(emitExpression);
      if (values.length !== 3) throw new UnsupportedError("lerpf expects three arguments", expression.span);
      return `(${values[0]} + (${values[1]} - ${values[0]}) * ${values[2]})`;
    }
    case "inverse_lerp":
    case "smoothstep":
    case "move_toward":
    case "remap":
    case "pingpong":
    case "ease":
    case "bezier_interpolate":
    case "bezier_derivative":
    case "cubic_interpolate":
    case "cubic_interpolate_angle":
    case "cubic_interpolate_in_time":
    case "cubic_interpolate_angle_in_time":
    case "randfn": {
      const map: Readonly<Record<string, string>> = {
        inverse_lerp: "gdInverseLerp",
        smoothstep: "gdSmoothstep",
        move_toward: "gdMoveToward",
        remap: "gdRemap",
        pingpong: "gdPingpong",
        ease: "gdEase",
        bezier_interpolate: "gdBezierInterpolate",
        bezier_derivative: "gdBezierDerivative",
        cubic_interpolate: "gdCubicInterpolate",
        cubic_interpolate_angle: "gdCubicInterpolateAngle",
        cubic_interpolate_in_time: "gdCubicInterpolateInTime",
        cubic_interpolate_angle_in_time: "gdCubicInterpolateAngleInTime",
        randfn: "gdRandfn",
      };
      const helper = map[expression.callee];
      if (helper === undefined) throw new UnsupportedError(`unknown builtin ${expression.callee}`, expression.span);
      return `${helper}(${args.map(emitExpression).join(", ")})`;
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
      const className = mathClass(expression.container.mathKind);
      const rendered = args.map(emitExpression);
      return `new ${className}(${rendered.join(", ")})`;
    }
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
      const className = packedClass(expression.container.packedKind);
      const source = args[0];
      if (source === undefined) {
        return `new ${className}()`;
      }
      if (source.kind === "mathList") {
        return `new ${className}([${source.items.map(emitExpression).join(", ")}])`;
      }
      if (source.type === "array") {
        return `new ${className}(gdArrayValues(${emitExpression(source)}))`;
      }
      if (source.type === "packed") {
        return `new ${className}(${emitExpression(source)}.values())`;
      }
      throw new UnsupportedError(`${expression.callee} expects an array argument`, expression.span);
    }
    case "Color.hex":
    case "Color.hex64":
    case "Color.html": {
      const argument = args[0];
      if (argument === undefined) {
        throw new UnsupportedError(`${expression.callee} is missing its argument`, expression.span);
      }
      const method = expression.callee === "Color.hex" ? "hex" : expression.callee === "Color.hex64" ? "hex64" : "html";
      return `GdColor.${method}(${emitExpression(argument)})`;
    }
    case "Color.from_string": {
      const text = args[0];
      const fallback = args[1];
      if (text === undefined || fallback === undefined) {
        throw new UnsupportedError("Color.from_string expects two arguments", expression.span);
      }
      return `GdColor.fromString(${emitExpression(text)}, ${emitExpression(fallback)})`;
    }
    case "Color.from_rgba8": {
      return `GdColor.fromRgba8(${args.map(emitExpression).join(", ")})`;
    }
    case "Color.html_is_valid": {
      const text = args[0];
      if (text === undefined) {
        throw new UnsupportedError("Color.html_is_valid is missing its argument", expression.span);
      }
      return `GdColor.htmlIsValid(${emitExpression(text)})`;
    }
    case "Color.from_hsv": {
      return `GdColor.fromHsv(${args.map(emitExpression).join(", ")})`;
    }
    case "Color.from_rgbe9995": {
      const value = args[0];
      if (value === undefined) {
        throw new UnsupportedError("Color.from_rgbe9995 is missing its argument", expression.span);
      }
      return `GdColor.fromRgbe9995(${emitExpression(value)})`;
    }
    case "Color.from_ok_hsl": {
      return `GdColor.fromOkHsl(${args.map(emitExpression).join(", ")})`;
    }
    case "Vector3.octahedron_decode": {
      const oct = args[0];
      if (oct === undefined) {
        throw new UnsupportedError("Vector3.octahedron_decode is missing its argument", expression.span);
      }
      return `gdVector3OctahedronDecode(${emitExpression(oct)})`;
    }
    case "String.chr": {
      const code = args[0];
      if (code === undefined) {
        throw new UnsupportedError("String.chr is missing its argument", expression.span);
      }
      return `gdStringChr(${emitExpression(code)})`;
    }
    case "String.num": {
      const numberValue = args[0];
      if (numberValue === undefined) {
        throw new UnsupportedError("String.num is missing its number", expression.span);
      }
      const decimals = args[1];
      return `gdStringNum(${emitExpression(numberValue)}, ${decimals === undefined ? "-1" : emitExpression(decimals)})`;
    }
    case "String.num_int64":
    case "String.num_uint64": {
      const numberValue = args[0];
      if (numberValue === undefined) {
        throw new UnsupportedError(`${expression.callee} is missing its number`, expression.span);
      }
      const base = args[1];
      const capitalize = args[2];
      const helper = expression.callee === "String.num_int64" ? "gdStringNumInt64" : "gdStringNumUint64";
      return `${helper}(${emitExpression(numberValue)}, ${base === undefined ? "10" : emitExpression(base)}, ${capitalize === undefined ? "false" : emitExpression(capitalize)})`;
    }
    case "String.num_scientific": {
      const numberValue = args[0];
      if (numberValue === undefined) {
        throw new UnsupportedError("String.num_scientific is missing its number", expression.span);
      }
      return `gdStringNumScientific(${emitExpression(numberValue)})`;
    }
    case "String.humanize_size": {
      const size = args[0];
      if (size === undefined) {
        throw new UnsupportedError("String.humanize_size is missing its size", expression.span);
      }
      return `gdStringHumanizeSize(${emitExpression(size)})`;
    }
    case "Vector2.from_angle": {
      const angle = args[0];
      if (angle === undefined) {
        throw new UnsupportedError("Vector2.from_angle is missing its angle", expression.span);
      }
      return `gdVector2FromAngle(${emitExpression(angle)})`;
    }
    case "Quaternion.from_euler": {
      const euler = args[0];
      if (euler === undefined) {
        throw new UnsupportedError("Quaternion.from_euler is missing its argument", expression.span);
      }
      return `gdQuaternionFromEuler(${emitExpression(euler)})`;
    }
    case "Projection.get_fovy": {
      const fovx = args[0];
      const aspect = args[1];
      if (fovx === undefined || aspect === undefined) {
        throw new UnsupportedError("Projection.get_fovy expects two numeric arguments", expression.span);
      }
      return `$GdProjection.getFovy(${emitExpression(fovx)}, ${emitExpression(aspect)})`;
    }
    case "Projection.create_orthogonal_aspect": {
      if (args.length !== 4) throw new UnsupportedError("Projection.create_orthogonal_aspect expects four numeric arguments", expression.span);
      return `$GdProjection.orthogonalAspect(${args.map(emitExpression).join(", ")})`;
    }
    case "Projection.create_light_atlas_rect": {
      const rect = args[0];
      if (rect === undefined) throw new UnsupportedError("Projection.create_light_atlas_rect is missing its Rect2", expression.span);
      return `$GdProjection.lightAtlasRect(${emitExpression(rect)})`;
    }
    case "Projection.create_frustum_aspect": {
      if (args.length < 5 || args.length > 6) {
        throw new UnsupportedError("Projection.create_frustum_aspect expects five or six arguments", expression.span);
      }
      return `$GdProjection.frustumAspect(${args.map(emitExpression).join(", ")})`;
    }
    case "Projection.create_fit_aabb": {
      const box = args[0];
      if (box === undefined) throw new UnsupportedError("Projection.create_fit_aabb is missing its AABB", expression.span);
      return `$GdProjection.fitAabb(${emitExpression(box)})`;
    }
    case "Projection.create_perspective_hmd": {
      if (args.length !== 8) throw new UnsupportedError("Projection.create_perspective_hmd expects eight arguments", expression.span);
      return `$GdProjection.perspectiveHmd(${args.map(emitExpression).join(", ")})`;
    }
    case "Projection.create_for_hmd": {
      if (args.length !== 8) throw new UnsupportedError("Projection.create_for_hmd expects eight arguments", expression.span);
      return `$GdProjection.forHmd(${args.map(emitExpression).join(", ")})`;
    }
    case "Projection.create_depth_correction": {
      const flip = args[0];
      return `$GdProjection.depthCorrection(${flip === undefined ? "false" : emitExpression(flip)})`;
    }
    case "Projection.create_orthogonal": {
      if (args.length !== 6) throw new UnsupportedError("Projection.create_orthogonal expects six arguments", expression.span);
      return `$GdProjection.orthogonal(${args.map(emitExpression).join(", ")})`;
    }
    case "Projection.create_frustum": {
      if (args.length !== 6) throw new UnsupportedError("Projection.create_frustum expects six arguments", expression.span);
      return `$GdProjection.frustum(${args.map(emitExpression).join(", ")})`;
    }
    case "Projection.create_perspective": {
      if (args.length < 4 || args.length > 5) {
        throw new UnsupportedError("Projection.create_perspective expects four or five arguments", expression.span);
      }
      const values = args.slice(0, 4).map(emitExpression);
      const flip = args[4];
      return `$GdProjection.perspective(${values.join(", ")}, ${flip === undefined ? "false" : emitExpression(flip)})`;
    }
    case "Basis.from_scale": {
      const scale = args[0];
      if (scale === undefined) {
        throw new UnsupportedError("Basis.from_scale is missing its scale", expression.span);
      }
      return `$GdBasis.fromScale(${emitExpression(scale)})`;
    }
    case "Basis.from_euler": {
      const euler = args[0];
      if (euler === undefined) {
        throw new UnsupportedError("Basis.from_euler is missing its euler angles", expression.span);
      }
      return `$GdBasis.fromEuler(${[euler, ...args.slice(1)].map(emitExpression).join(", ")})`;
    }
    case "Basis.looking_at": {
      const target = args[0];
      if (target === undefined) {
        throw new UnsupportedError("Basis.looking_at is missing its target", expression.span);
      }
      return `$GdBasis.lookingAt(${[target, ...args.slice(1)].map(emitExpression).join(", ")})`;
    }
    case "FileAccess.open": {
      const path = args[0];
      const mode = args[1];
      if (path === undefined || mode === undefined) {
        throw new UnsupportedError("FileAccess.open is missing its arguments", expression.span);
      }
      return `$gdFileOpen(host, ${emitExpression(path)}, gdFileMode(${emitExpression(mode)}))`;
    }
    case "FileAccess.get_open_error":
      return "$gdFileGetOpenError(host)";
    case "FileAccess.get_modified_time":
    case "FileAccess.get_access_time": {
      const path = args[0];
      if (path === undefined) throw new UnsupportedError(`${expression.callee} is missing its path`, expression.span);
      return `(() => { const $path = ${emitExpression(path)}; if (!host.fs.exists($path)) return 0; const $now = Number(host.os.unixTime()); return $now > 0 ? Math.trunc($now) : 1; })()`;
    }
    case "FileAccess.get_unix_permissions": {
      const path = args[0];
      if (path === undefined) throw new UnsupportedError("FileAccess.get_unix_permissions is missing its path", expression.span);
      return `(() => { void (${emitExpression(path)}); return 0; })()`;
    }
    case "FileAccess.set_unix_permissions": {
      const path = args[0];
      const permissions = args[1];
      if (path === undefined || permissions === undefined) throw new UnsupportedError("FileAccess.set_unix_permissions is missing its arguments", expression.span);
      return `(() => { const $path = ${emitExpression(path)}; void (${emitExpression(permissions)}); return host.fs.exists($path) ? 0 : 7; })()`;
    }
    case "FileAccess.get_extended_attributes_list": {
      const path = args[0];
      if (path === undefined) throw new UnsupportedError("FileAccess.get_extended_attributes_list is missing its path", expression.span);
      return `$gdFileExtAttributesList(host, ${emitExpression(path)})`;
    }
    case "FileAccess.get_extended_attribute": {
      const path = args[0];
      const attribute = args[1];
      if (path === undefined || attribute === undefined) throw new UnsupportedError("FileAccess.get_extended_attribute is missing its arguments", expression.span);
      return `$gdFileGetExtAttribute(host, ${emitExpression(path)}, ${emitExpression(attribute)})`;
    }
    case "FileAccess.set_extended_attribute": {
      const path = args[0];
      const attribute = args[1];
      const value = args[2];
      if (path === undefined || attribute === undefined || value === undefined) throw new UnsupportedError("FileAccess.set_extended_attribute is missing its arguments", expression.span);
      return `$gdFileSetExtAttribute(host, ${emitExpression(path)}, ${emitExpression(attribute)}, ${emitExpression(value)})`;
    }
    case "FileAccess.get_extended_attribute_string": {
      const path = args[0];
      const attribute = args[1];
      if (path === undefined || attribute === undefined) throw new UnsupportedError("FileAccess.get_extended_attribute_string is missing its arguments", expression.span);
      return `$gdFileGetExtAttributeString(host, ${emitExpression(path)}, ${emitExpression(attribute)})`;
    }
    case "FileAccess.set_extended_attribute_string": {
      const path = args[0];
      const attribute = args[1];
      const value = args[2];
      if (path === undefined || attribute === undefined || value === undefined) throw new UnsupportedError("FileAccess.set_extended_attribute_string is missing its arguments", expression.span);
      return `$gdFileSetExtAttributeString(host, ${emitExpression(path)}, ${emitExpression(attribute)}, ${emitExpression(value)})`;
    }
    case "FileAccess.remove_extended_attribute": {
      const path = args[0];
      const attribute = args[1];
      if (path === undefined || attribute === undefined) throw new UnsupportedError("FileAccess.remove_extended_attribute is missing its arguments", expression.span);
      return `$gdFileRemoveExtAttribute(host, ${emitExpression(path)}, ${emitExpression(attribute)})`;
    }
    case "FileAccess.create_temp": {
      const mode = args[0] === undefined ? "3" : emitExpression(args[0]);
      const prefix = args[1] === undefined ? '""' : emitExpression(args[1]);
      const extension = args[2] === undefined ? '""' : emitExpression(args[2]);
      const keep = args[3] === undefined ? "false" : emitExpression(args[3]);
      return `$gdFileCreateTemp(host, ${mode}, ${prefix}, ${extension}, ${keep})`;
    }
    case "FileAccess.file_exists": {
      const path = args[0];
      if (path === undefined) throw new UnsupportedError("FileAccess.file_exists is missing its path", expression.span);
      return `host.fs.exists(${emitExpression(path)})`;
    }
    case "FileAccess.get_size": {
      const path = args[0];
      if (path === undefined) throw new UnsupportedError("FileAccess.get_size is missing its path", expression.span);
      return `host.fs.getSize(${emitExpression(path)})`;
    }
    case "FileAccess.get_file_as_string": {
      const path = args[0];
      if (path === undefined) throw new UnsupportedError("FileAccess.get_file_as_string is missing its path", expression.span);
      return `(() => { const $handle = host.fs.open(${emitExpression(path)}, "read"); if ($handle === null) return ""; const $text = host.fs.readAll($handle); host.fs.close($handle); return $text; })()`;
    }
    case "FileAccess.get_file_as_bytes": {
      const path = args[0];
      if (path === undefined) throw new UnsupportedError("FileAccess.get_file_as_bytes is missing its path", expression.span);
      return `$gdFileStaticBytes(host, ${emitExpression(path)})`;
    }
    case "FileAccess.get_hidden_attribute": {
      const path = args[0];
      if (path === undefined) throw new UnsupportedError("FileAccess.get_hidden_attribute is missing its path", expression.span);
      return `(() => { const $path = ${emitExpression(path)}; return $gdFileAttrState(host).hidden.get($path) ?? false; })()`;
    }
    case "FileAccess.set_hidden_attribute": {
      const path = args[0];
      const hidden = args[1];
      if (path === undefined || hidden === undefined) throw new UnsupportedError("FileAccess.set_hidden_attribute is missing its arguments", expression.span);
      return `(() => { const $path = ${emitExpression(path)}; const $value = ${emitExpression(hidden)}; if (!host.fs.exists($path)) return 7; $gdFileAttrState(host).hidden.set($path, $value); return 0; })()`;
    }
    case "FileAccess.get_read_only_attribute": {
      const path = args[0];
      if (path === undefined) throw new UnsupportedError("FileAccess.get_read_only_attribute is missing its path", expression.span);
      return `(() => { const $path = ${emitExpression(path)}; return $gdFileAttrState(host).readOnly.get($path) ?? false; })()`;
    }
    case "FileAccess.set_read_only_attribute": {
      const path = args[0];
      const readOnly = args[1];
      if (path === undefined || readOnly === undefined) throw new UnsupportedError("FileAccess.set_read_only_attribute is missing its arguments", expression.span);
      return `(() => { const $path = ${emitExpression(path)}; const $value = ${emitExpression(readOnly)}; if (!host.fs.exists($path)) return 7; $gdFileAttrState(host).readOnly.set($path, $value); return 0; })()`;
    }
    case "FileAccess.get_md5":
    case "FileAccess.get_sha256": {
      const path = args[0];
      if (path === undefined) throw new UnsupportedError(`${expression.callee} is missing its path`, expression.span);
      const helper = expression.callee === "FileAccess.get_md5" ? "gdFileMd5Text" : "gdFileSha256Text";
      return `${helper}(host, ${emitExpression(path)})`;
    }
    case "DirAccess.get_files_at": {
      const path = args[0];
      if (path === undefined) throw new UnsupportedError("DirAccess.get_files_at is missing its path", expression.span);
      return `(() => { const $handle = host.fs.openDir(${emitExpression(path)}); if ($handle === null) return new GdPackedStringArray(); return new GdPackedStringArray(host.fs.listFiles($handle)); })()`;
    }
    case "DirAccess.get_directories_at": {
      const path = args[0];
      if (path === undefined) throw new UnsupportedError("DirAccess.get_directories_at is missing its path", expression.span);
      return `(() => { const $handle = host.fs.openDir(${emitExpression(path)}); if ($handle === null) return new GdPackedStringArray(); return new GdPackedStringArray(host.fs.listDirs($handle)); })()`;
    }
    case "DirAccess.dir_exists_absolute": {
      const path = args[0];
      if (path === undefined) throw new UnsupportedError("DirAccess.dir_exists_absolute is missing its path", expression.span);
      return `(host.fs.openDir(${emitExpression(path)}) !== null)`;
    }
    case "DirAccess.make_dir_absolute": {
      const path = args[0];
      if (path === undefined) throw new UnsupportedError("DirAccess.make_dir_absolute is missing its path", expression.span);
      return `$gdDirMakeDirAbsolute(host, ${emitExpression(path)})`;
    }
    case "DirAccess.make_dir_recursive_absolute": {
      const path = args[0];
      if (path === undefined) throw new UnsupportedError("DirAccess.make_dir_recursive_absolute is missing its path", expression.span);
      return `$gdDirMakeDirRecursiveAbsolute(host, ${emitExpression(path)})`;
    }
    case "DirAccess.remove_absolute": {
      const path = args[0];
      if (path === undefined) throw new UnsupportedError("DirAccess.remove_absolute is missing its path", expression.span);
      return `$gdDirRemoveAbsolute(host, ${emitExpression(path)})`;
    }
    case "DirAccess.rename_absolute": {
      const from = args[0];
      const to = args[1];
      if (from === undefined || to === undefined) throw new UnsupportedError("DirAccess.rename_absolute is missing its paths", expression.span);
      return `$gdDirRenameAbsolute(host, ${emitExpression(from)}, ${emitExpression(to)})`;
    }
    case "DirAccess.copy_absolute": {
      const from = args[0];
      const to = args[1];
      if (from === undefined || to === undefined) throw new UnsupportedError("DirAccess.copy_absolute is missing its paths", expression.span);
      return `$gdDirCopy(host, ${emitExpression(from)}, ${emitExpression(to)})`;
    }
    case "DirAccess.open": {
      const path = args[0];
      if (path === undefined) throw new UnsupportedError("DirAccess.open is missing its path", expression.span);
      return `host.fs.openDir(${emitExpression(path)})`;
    }
    case "DirAccess.create_temp": {
      const prefix = args[0] === undefined ? '""' : emitExpression(args[0]);
      const keep = args[1] === undefined ? "false" : emitExpression(args[1]);
      return `$gdDirCreateTemp(host, ${prefix}, ${keep})`;
    }
    case "DirAccess.get_open_error":
      return "host.fs.getDirOpenError()";
    case "OS.get_name":
      return "host.os.getName()";
    case "OS.get_version":
      return "host.os.getVersion()";
    case "OS.get_version_alias":
      return "host.os.getVersionAlias()";
    case "OS.is_debug_build":
      return "host.os.isDebugBuild()";
    case "OS.get_processor_count":
      return "host.os.getProcessorCount()";
    case "OS.get_locale":
      return "host.os.getLocale()";
    case "OS.get_locale_language":
      return "host.os.getLocaleLanguage()";
    case "OS.get_temp_dir":
      return "host.os.getTempDir()";
    case "OS.get_user_data_dir":
      return "host.os.getUserDataDir()";
    case "OS.get_cache_dir":
      return "host.os.getCacheDir()";
    case "OS.get_config_dir":
      return "host.os.getConfigDir()";
    case "OS.get_data_dir":
      return `(() => { const $raw = host.os.getEnvironment("APPDATA"); if ($raw !== "") { const $value = $raw.split("\\\\").join("/"); return $value.length > 1 && $value.endsWith("/") ? $value.slice(0, -1) : $value; } const $xdg = host.os.getEnvironment("XDG_DATA_HOME"); if ($xdg !== "") { const $value = $xdg.split("\\\\").join("/"); return $value.length > 1 && $value.endsWith("/") ? $value.slice(0, -1) : $value; } const $home = host.os.getEnvironment("HOME"); if ($home === "") return ""; const $base = $home.split("\\\\").join("/"); return ($base.endsWith("/") ? $base : $base + "/") + ".local/share"; })()`;
    case "OS.get_process_id":
      return `(() => { const $raw = host.os.getEnvironment("GD2JS_PROCESS_ID"); if ($raw === "") return 1; const $value = Math.trunc(Number($raw)); return Number.isFinite($value) && $value > 0 ? $value : 1; })()`;
    case "OS.get_main_thread_id":
    case "OS.get_thread_caller_id":
      return `(() => { const $raw = host.os.getEnvironment("GD2JS_THREAD_ID"); if ($raw === "") return 1; const $value = Math.trunc(Number($raw)); return Number.isFinite($value) && $value > 0 ? $value : 1; })()`;
    case "OS.get_unique_id":
      return `(() => { const $value = host.os.getEnvironment("GD2JS_UNIQUE_ID"); return $value === "" ? "0".repeat(38) : $value; })()`;
    case "OS.get_distribution_name":
      return `(() => { const $value = host.os.getEnvironment("GD2JS_DISTRIBUTION_NAME"); return $value === "" ? "Unknown" : $value; })()`;
    case "OS.get_processor_name":
      return `(() => { const $value = host.os.getEnvironment("GD2JS_PROCESSOR_NAME"); return $value === "" ? "Unknown" : $value; })()`;
    case "OS.get_model_name":
      return `(() => { const $value = host.os.getEnvironment("GD2JS_MODEL_NAME"); return $value === "" ? "Unknown" : $value; })()`;
    case "OS.get_executable_path":
      return `(() => { const $value = host.os.getEnvironment("GD2JS_EXECUTABLE_PATH"); return $value === "" ? "Godot_v4.6.3-stable_win64.exe" : $value; })()`;
    case "OS.is_process_running": {
      const pid = args[0];
      if (pid === undefined) throw new UnsupportedError("OS.is_process_running is missing its pid", expression.span);
      return `(() => { const $pid = Math.trunc(${emitExpression(pid)}); if ($pid <= 0) return false; const $raw = host.os.getEnvironment("GD2JS_PROCESS_ID"); const $parsed = $raw === "" ? 1 : Math.trunc(Number($raw)); const $current = Number.isFinite($parsed) && $parsed > 0 ? $parsed : 1; return $pid === $current; })()`;
    }
    case "OS.get_process_exit_code": {
      const pid = args[0];
      if (pid === undefined) throw new UnsupportedError("OS.get_process_exit_code is missing its pid", expression.span);
      return `(() => { void (${emitExpression(pid)}); return -1; })()`;
    }
    case "OS.get_static_memory_usage":
      return `(() => { const $raw = host.os.getEnvironment("GD2JS_STATIC_MEMORY_USAGE"); if ($raw === "") return 1024; const $parsed = Math.trunc(Number($raw)); return Number.isFinite($parsed) && $parsed > 0 ? $parsed : 1024; })()`;
    case "OS.get_static_memory_peak_usage":
      return `(() => { const $raw = host.os.getEnvironment("GD2JS_STATIC_MEMORY_PEAK_USAGE"); if ($raw === "") return 2048; const $parsed = Math.trunc(Number($raw)); return Number.isFinite($parsed) && $parsed > 0 ? $parsed : 2048; })()`;
    case "OS.get_video_adapter_driver_info":
      return `(() => { const $raw = host.os.getEnvironment("GD2JS_VIDEO_DRIVER_INFO"); return $raw === "" ? new GdPackedStringArray() : new GdPackedStringArray($raw.split("\\n")); })()`;
    case "OS.get_system_ca_certificates":
      return `(() => { const $raw = host.os.getEnvironment("GD2JS_SYSTEM_CA_CERTIFICATES"); return $raw === "" ? "-----BEGIN CERTIFICATE-----\\n" + "A".repeat(80) + "\\n-----END CERTIFICATE-----\\n" : $raw; })()`;
    case "OS.get_memory_info":
      return "$gdOsMemoryInfo(host)";
    case "OS.get_system_fonts":
      return `(() => { const $raw = host.os.getEnvironment("GD2JS_SYSTEM_FONTS"); return $raw === "" ? new GdPackedStringArray(["Arial", "Sans Serif"]) : new GdPackedStringArray($raw.split("\\n")); })()`;
    case "OS.get_system_font_path": {
      const name = args[0];
      if (name === undefined) throw new UnsupportedError("OS.get_system_font_path is missing its font name", expression.span);
      const $ = [args[1], args[2], args[3]];
      const evaluated = [emitExpression(name), ...$.flatMap((arg) => (arg === undefined ? [] : [emitExpression(arg)]))];
      return `(() => { ${evaluated.map((value) => `void (${value});`).join(" ")} const $raw = host.os.getEnvironment("GD2JS_SYSTEM_FONT_PATH"); return $raw === "" ? "font.ttf" : $raw; })()`;
    }
    case "OS.get_system_font_path_for_text": {
      const name = args[0];
      const text = args[1];
      if (name === undefined || text === undefined) {
        throw new UnsupportedError("OS.get_system_font_path_for_text is missing its arguments", expression.span);
      }
      const extra = args.slice(2);
      const evaluated = [name, text, ...extra].map((arg) => emitExpression(arg));
      return `(() => { ${evaluated.map((value) => `void (${value});`).join(" ")} const $raw = host.os.getEnvironment("GD2JS_SYSTEM_FONT_PATH_FOR_TEXT"); if ($raw !== "") return new GdPackedStringArray($raw.split("\\n")); const $path = host.os.getEnvironment("GD2JS_SYSTEM_FONT_PATH"); return new GdPackedStringArray([$path === "" ? "font.ttf" : $path]); })()`;
    }
    case "OS.read_string_from_stdin": {
      const size = args[0];
      const sizeValue = size === undefined ? "1024" : emitExpression(size);
      return `(() => { const $size = Math.trunc(${sizeValue}); const $text = host.os.getEnvironment("GD2JS_STDIN_TEXT"); if ($text === "" || $size <= 0) return ""; return $text.slice(0, $size); })()`;
    }
    case "OS.read_buffer_from_stdin": {
      const size = args[0];
      const sizeValue = size === undefined ? "1024" : emitExpression(size);
      return `(() => { const $size = Math.max(0, Math.trunc(${sizeValue})); const $raw = host.os.getEnvironment("GD2JS_STDIN_BYTES"); if ($raw === "" || $size === 0) return new GdPackedByteArray([]); const $bytes: number[] = []; for (const $part of $raw.split(",")) { const $value = Math.trunc(Number($part)); if (Number.isFinite($value)) $bytes.push($value & 255); } return new GdPackedByteArray($bytes.slice(0, $size)); })()`;
    }
    case "OS.request_permission": {
      const name = args[0];
      if (name === undefined) throw new UnsupportedError("OS.request_permission is missing its name", expression.span);
      return `(() => { void (${emitExpression(name)}); return true; })()`;
    }
    case "OS.request_permissions":
      return "true";
    case "OS.revoke_granted_permissions":
      return "void (0)";
    case "OS.get_entropy": {
      const size = args[0];
      if (size === undefined) throw new UnsupportedError("OS.get_entropy is missing its size", expression.span);
      return `(() => { const $size = Math.trunc(${emitExpression(size)}); if ($size <= 0) return new GdPackedByteArray([]); const $bytes: number[] = []; for (let $i = 0; $i < $size; $i += 1) $bytes.push(($i * 73 + 41) & 255); return new GdPackedByteArray($bytes); })()`;
    }
    case "OS.get_system_dir": {
      const dir = args[0];
      const shared = args[1];
      if (dir === undefined) throw new UnsupportedError("OS.get_system_dir is missing its dir", expression.span);
      return `host.os.getSystemDir(${emitExpression(dir)}, ${shared === undefined ? "true" : emitExpression(shared)})`;
    }
    case "OS.has_feature": {
      const tag = args[0];
      if (tag === undefined) throw new UnsupportedError("OS.has_feature is missing its tag", expression.span);
      return `host.os.hasFeature(${emitExpression(tag)})`;
    }
    case "OS.is_userfs_persistent":
      return '(host.os.getName() !== "Web")';
    case "OS.is_stdout_verbose":
      return "false";
    case "OS.is_sandboxed":
      return "false";
    case "OS.get_connected_midi_inputs":
    case "OS.get_granted_permissions":
    case "OS.get_cmdline_user_args":
      return "new GdPackedStringArray()";
    case "OS.get_cmdline_args":
      return `(() => { const $raw = host.os.getEnvironment("GD2JS_CMDLINE_ARGS"); return $raw === "" ? new GdPackedStringArray(["--headless"]) : new GdPackedStringArray($raw.split("\\n")); })()`;
    case "OS.set_thread_name": {
      const name = args[0];
      if (name === undefined) throw new UnsupportedError("OS.set_thread_name is missing its name", expression.span);
      return `(() => { void (${emitExpression(name)}); return 0; })()`;
    }
    case "OS.set_use_file_access_save_and_swap": {
      const enabled = args[0];
      if (enabled === undefined) throw new UnsupportedError("OS.set_use_file_access_save_and_swap is missing its bool", expression.span);
      return `(() => { void (${emitExpression(enabled)}); })()`;
    }
    case "OS.open_midi_inputs":
    case "OS.close_midi_inputs":
      return "void (0)";
    case "OS.delay_msec":
    case "OS.delay_usec": {
      const amount = args[0];
      if (amount === undefined) throw new UnsupportedError(`${expression.callee} is missing its amount`, expression.span);
      return `(() => { void (${emitExpression(amount)}); })()`;
    }
    case "OS.is_in_low_processor_usage_mode":
      return "$gdOsIsLowProcessorUsageMode(host)";
    case "OS.set_low_processor_usage_mode": {
      const argument = args[0];
      if (argument === undefined) throw new UnsupportedError("OS.set_low_processor_usage_mode is missing its bool", expression.span);
      return `$gdOsSetLowProcessorUsageMode(host, ${emitExpression(argument)})`;
    }
    case "OS.get_low_processor_usage_mode_sleep_usec":
      return "$gdOsGetLowProcessorSleepUsec(host)";
    case "OS.set_low_processor_usage_mode_sleep_usec": {
      const argument = args[0];
      if (argument === undefined) throw new UnsupportedError("OS.set_low_processor_usage_mode_sleep_usec is missing its usec", expression.span);
      return `$gdOsSetLowProcessorSleepUsec(host, ${emitExpression(argument)})`;
    }
    case "OS.is_delta_smoothing_enabled":
      return "$gdOsIsDeltaSmoothing(host)";
    case "OS.set_delta_smoothing": {
      const argument = args[0];
      if (argument === undefined) throw new UnsupportedError("OS.set_delta_smoothing is missing its bool", expression.span);
      return `$gdOsSetDeltaSmoothing(host, ${emitExpression(argument)})`;
    }
    case "OS.is_restart_on_exit_set":
      return "$gdOsIsRestartOnExit(host)";
    case "OS.get_restart_on_exit_arguments":
      return "$gdOsGetRestartArguments(host)";
    case "OS.set_restart_on_exit": {
      const restart = args[0];
      if (restart === undefined) throw new UnsupportedError("OS.set_restart_on_exit is missing its bool", expression.span);
      const restartArgs = args[1];
      return `$gdOsSetRestartOnExit(host, ${emitExpression(restart)}, ${restartArgs === undefined ? "new GdPackedStringArray()" : emitExpression(restartArgs)})`;
    }
    case "OS.get_keycode_string": {
      const keycode = args[0];
      if (keycode === undefined) throw new UnsupportedError("OS.get_keycode_string is missing its keycode", expression.span);
      return `$gdOsGetKeycodeString(${emitExpression(keycode)})`;
    }
    case "OS.is_keycode_unicode": {
      const keycode = args[0];
      if (keycode === undefined) throw new UnsupportedError("OS.is_keycode_unicode is missing its keycode", expression.span);
      return `$gdOsIsKeycodeUnicode(${emitExpression(keycode)})`;
    }
    case "OS.find_keycode_from_string": {
      const key = args[0];
      if (key === undefined) throw new UnsupportedError("OS.find_keycode_from_string is missing its string", expression.span);
      return `$gdOsFindKeycodeFromString(${emitExpression(key)})`;
    }
    case "OS.get_stdin_type":
    case "OS.get_stdout_type":
    case "OS.get_stderr_type":
      return "3";
    case "InputMap.add_action": {
      const action = args[0];
      if (action === undefined) throw new UnsupportedError("InputMap.add_action is missing its action", expression.span);
      const deadzone = args[1];
      return deadzone === undefined
        ? `$gdInputMapAddAction(String(${emitExpression(action)}))`
        : `$gdInputMapAddAction(String(${emitExpression(action)}), Number(${emitExpression(deadzone)}))`;
    }
    case "InputMap.erase_action":
    case "InputMap.has_action":
    case "InputMap.action_erase_events":
    case "InputMap.action_get_events":
    case "InputMap.action_get_deadzone": {
      const action = args[0];
      if (action === undefined) throw new UnsupportedError(`${expression.callee} is missing its action`, expression.span);
      const $name = `String(${emitExpression(action)})`;
      if (expression.callee === "InputMap.erase_action") return `$gdInputMapEraseAction(${$name})`;
      if (expression.callee === "InputMap.has_action") return `$gdInputMapHasAction(${$name})`;
      if (expression.callee === "InputMap.action_erase_events") return `$gdInputMapActionEraseEvents(${$name})`;
      if (expression.callee === "InputMap.action_get_events") return `$gdInputMapEvents(${$name})`;
      return `$gdInputMapDeadzone(${$name})`;
    }
    case "InputMap.get_actions":
      return "$gdInputMapActionsList()";
    case "InputMap.action_add_event":
    case "InputMap.action_erase_event":
    case "InputMap.action_has_event": {
      const action = args[0];
      const event = args[1];
      if (action === undefined || event === undefined) throw new UnsupportedError(`${expression.callee} is missing its arguments`, expression.span);
      const $actionArg = `String(${emitExpression(action)})`;
      const $eventArg = emitExpression(event);
      if (expression.callee === "InputMap.action_add_event") return `$gdInputMapActionAddEvent(${$actionArg}, ${$eventArg})`;
      if (expression.callee === "InputMap.action_erase_event") return `$gdInputMapActionEraseEvent(${$actionArg}, ${$eventArg})`;
      return `$gdInputMapActionHasEvent(${$actionArg}, ${$eventArg})`;
    }
    case "InputMap.action_set_deadzone": {
      const action = args[0];
      const deadzone = args[1];
      if (action === undefined || deadzone === undefined) throw new UnsupportedError("InputMap.action_set_deadzone is missing its arguments", expression.span);
      return `$gdInputMapSetDeadzone(String(${emitExpression(action)}), Number(${emitExpression(deadzone)}))`;
    }
    case "InputMap.event_is_action": {
      const event = args[0];
      const action = args[1];
      if (event === undefined || action === undefined) throw new UnsupportedError("InputMap.event_is_action is missing its arguments", expression.span);
      const exact = args[2];
      return exact === undefined
        ? `$gdInputMapEventIsAction(${emitExpression(event)}, String(${emitExpression(action)}))`
        : `$gdInputMapEventIsAction(${emitExpression(event)}, String(${emitExpression(action)}), Boolean(${emitExpression(exact)}))`;
    }
    case "InputMap.load_from_project_settings":
      return "$gdInputMapLoadFromProjectSettings()";
    case "Engine.get_version_info":
      return 'new GdDict([["major", variantInt(4)], ["minor", variantInt(6)], ["patch", variantInt(3)], ["hex", variantInt(263683)], ["status", variantString("stable")], ["build", variantString("official")], ["hash", variantString("7d41c59c457bd5a245092b4e7eb2d833e3b3f8c3")], ["timestamp", variantInt(0)], ["string", variantString("4.6.3-stable (official)")]], undefined)';
    case "Engine.get_author_info":
      return '($gdEngineMetaGet("authors") as never as GdDict)';
    case "Engine.get_copyright_info":
      return '($gdEngineMetaGet("copyright") as never as GdArray)';
    case "Engine.get_donor_info":
      return '($gdEngineMetaGet("donors") as never as GdDict)';
    case "Engine.get_license_info":
      return '($gdEngineMetaGet("licenses") as never as GdDict)';
    case "Engine.get_license_text":
      return '($gdEngineMetaGet("text") as never as string)';
    case "Engine.get_write_movie_path":
      return '""';
    case "Engine.get_main_loop":
      return "$gdSceneTreeGet()";
    case "Engine.is_in_physics_frame":
      return "false";
    case "Engine.get_physics_ticks_per_second":
      return "$gdEngineStateGet(host).physicsTicks";
    case "Engine.set_physics_ticks_per_second": {
      const value = args[0];
      if (value === undefined) throw new UnsupportedError("Engine.set_physics_ticks_per_second is missing its value", expression.span);
      return `(() => { $gdEngineStateGet(host).physicsTicks = Math.trunc(${emitExpression(value)}); })()`;
    }
    case "Engine.get_max_physics_steps_per_frame":
      return "$gdEngineStateGet(host).maxPhysicsSteps";
    case "Engine.set_max_physics_steps_per_frame": {
      const value = args[0];
      if (value === undefined) throw new UnsupportedError("Engine.set_max_physics_steps_per_frame is missing its value", expression.span);
      return `(() => { $gdEngineStateGet(host).maxPhysicsSteps = Math.trunc(${emitExpression(value)}); })()`;
    }
    case "Engine.get_physics_jitter_fix":
      return "$gdEngineStateGet(host).physicsJitterFix";
    case "Engine.set_physics_jitter_fix": {
      const value = args[0];
      if (value === undefined) throw new UnsupportedError("Engine.set_physics_jitter_fix is missing its value", expression.span);
      return `(() => { $gdEngineStateGet(host).physicsJitterFix = Number(${emitExpression(value)}); })()`;
    }
    case "Engine.get_physics_interpolation_fraction":
      return "0.0";
    case "Engine.get_max_fps":
      return "$gdEngineStateGet(host).maxFps";
    case "Engine.set_max_fps": {
      const value = args[0];
      if (value === undefined) throw new UnsupportedError("Engine.set_max_fps is missing its value", expression.span);
      return `(() => { $gdEngineStateGet(host).maxFps = Math.trunc(${emitExpression(value)}); })()`;
    }
    case "Engine.get_time_scale":
      return "$gdEngineStateGet(host).timeScale";
    case "Engine.set_time_scale": {
      const value = args[0];
      if (value === undefined) throw new UnsupportedError("Engine.set_time_scale is missing its value", expression.span);
      return `(() => { $gdEngineStateGet(host).timeScale = Number(${emitExpression(value)}); })()`;
    }
    case "Engine.get_frames_drawn":
    case "Engine.get_physics_frames":
    case "Engine.get_process_frames":
      return "0";
    case "Engine.is_embedded_in_editor":
      return "false";
    case "Engine.is_printing_to_stdout":
      return "$gdEngineStateGet(host).printingToStdout";
    case "Engine.set_print_to_stdout": {
      const value = args[0];
      if (value === undefined) throw new UnsupportedError("Engine.set_print_to_stdout is missing its value", expression.span);
      return `(() => { $gdEngineStateGet(host).printingToStdout = ${emitExpression(value)}; })()`;
    }
    case "Engine.is_printing_error_messages":
      return "$gdEngineStateGet(host).printingErrorMessages";
    case "Engine.set_print_error_messages": {
      const value = args[0];
      if (value === undefined) throw new UnsupportedError("Engine.set_print_error_messages is missing its value", expression.span);
      return `(() => { $gdEngineStateGet(host).printingErrorMessages = ${emitExpression(value)}; })()`;
    }
    case "Engine.get_architecture_name":
      return '(() => { const $value = host.os.getEnvironment("GD2JS_ARCHITECTURE_NAME"); return $value === "" ? "x86_64" : $value; })()';
    case "Engine.get_script_language_count":
      return "1";
    case "Engine.is_editor_hint":
      return '(() => { const $raw = host.os.getEnvironment("GD2JS_IS_EDITOR_HINT"); if ($raw === "") return true; const $value = $raw.toLowerCase(); return !($value === "0" || $value === "false"); })()';
    case "Engine.get_frames_per_second":
      return '(() => { const $raw = host.os.getEnvironment("GD2JS_ENGINE_FPS"); if ($raw === "") return 1.0; const $value = Number($raw); return Number.isFinite($value) ? $value : 1.0; })()';
    case "Engine.has_singleton": {
      const name = args[0];
      if (name === undefined) throw new UnsupportedError("Engine.has_singleton is missing its name", expression.span);
      return `(() => { const $name = String(${emitExpression(name)}); return ["Engine", "OS", "ProjectSettings", "Time", "ResourceLoader", "ResourceSaver", "ResourceUID", "Input", "InputMap", "DisplayServer", "RenderingServer", "AudioServer", "PhysicsServer2D", "PhysicsServer3D", "NavigationServer2D", "NavigationServer3D", "XRServer", "ThemeDB", "TranslationServer", "TextServerManager", "CameraServer", "EngineDebugger"].includes($name) || $gdEngineStateGet(host).singletons.has($name); })()`;
    }
    case "Engine.get_singleton": {
      const name = args[0];
      if (name === undefined) throw new UnsupportedError("Engine.get_singleton is missing its name", expression.span);
      return `(() => { const $value = $gdEngineStateGet(host).singletons.get(String(${emitExpression(name)})); return $value === undefined ? variantNull() : $value; })()`;
    }
    case "Engine.get_singleton_list":
      return '(() => { const $names = ["Engine", "OS", "ProjectSettings", "Time", "ResourceLoader", "ResourceSaver", "ResourceUID", "Input", "InputMap", "DisplayServer", "RenderingServer", "AudioServer", "PhysicsServer2D", "PhysicsServer3D", "NavigationServer2D", "NavigationServer3D", "XRServer", "ThemeDB", "TranslationServer", "TextServerManager", "CameraServer", "EngineDebugger"]; for (const $name of $gdEngineStateGet(host).singletons.keys()) { if (!$names.includes($name)) $names.push($name); } return new GdPackedStringArray($names); })()';
    case "Engine.register_singleton": {
      const name = args[0];
      const instance = args[1];
      if (name === undefined || instance === undefined) throw new UnsupportedError("Engine.register_singleton is missing its arguments", expression.span);
      return `(() => { $gdEngineStateGet(host).singletons.set(String(${emitExpression(name)}), ${emitVariantOperand(instance)}); })()`;
    }
    case "Engine.unregister_singleton": {
      const name = args[0];
      if (name === undefined) throw new UnsupportedError("Engine.unregister_singleton is missing its name", expression.span);
      return `(() => { $gdEngineStateGet(host).singletons.delete(String(${emitExpression(name)})); })()`;
    }
    case "ProjectSettings.get_setting": {
      const name = args[0];
      if (name === undefined) throw new UnsupportedError("ProjectSettings.get_setting is missing its name", expression.span);
      const fallback = args[1];
      return `$gdProjectSettingsGet(host, ${emitExpression(name)}, ${fallback === undefined ? "variantNull()" : emitVariantOperand(fallback)})`;
    }
    case "ProjectSettings.set_setting": {
      const name = args[0];
      const value = args[1];
      if (name === undefined || value === undefined) {
        throw new UnsupportedError("ProjectSettings.set_setting is missing its arguments", expression.span);
      }
      return `$gdProjectSettingsSet(host, ${emitExpression(name)}, ${emitVariantOperand(value)})`;
    }
    case "ProjectSettings.has_setting": {
      const name = args[0];
      if (name === undefined) throw new UnsupportedError("ProjectSettings.has_setting is missing its name", expression.span);
      return `$gdProjectSettingsHas(host, ${emitExpression(name)})`;
    }
    case "ProjectSettings.clear": {
      const name = args[0];
      if (name === undefined) throw new UnsupportedError("ProjectSettings.clear is missing its name", expression.span);
      return `$gdProjectSettingsClear(host, ${emitExpression(name)})`;
    }
    case "ProjectSettings.set_order": {
      const name = args[0];
      const position = args[1];
      if (name === undefined || position === undefined) {
        throw new UnsupportedError("ProjectSettings.set_order is missing its arguments", expression.span);
      }
      return `$gdProjectSettingsSetOrder(host, ${emitExpression(name)}, ${emitExpression(position)})`;
    }
    case "ProjectSettings.get_order": {
      const name = args[0];
      if (name === undefined) throw new UnsupportedError("ProjectSettings.get_order is missing its name", expression.span);
      return `$gdProjectSettingsGetOrder(host, ${emitExpression(name)})`;
    }
    case "ProjectSettings.localize_path": {
      const path = args[0];
      if (path === undefined) throw new UnsupportedError("ProjectSettings.localize_path is missing its path", expression.span);
      return `$gdProjectSettingsLocalize(host, ${emitExpression(path)})`;
    }
    case "ProjectSettings.globalize_path": {
      const path = args[0];
      if (path === undefined) throw new UnsupportedError("ProjectSettings.globalize_path is missing its path", expression.span);
      return `$gdProjectSettingsGlobalize(host, ${emitExpression(path)})`;
    }
    case "ProjectSettings.get_setting_with_override": {
      const name = args[0];
      if (name === undefined) {
        throw new UnsupportedError("ProjectSettings.get_setting_with_override is missing its name", expression.span);
      }
      return `$gdProjectSettingsGet(host, ${emitExpression(name)}, variantNull())`;
    }
    case "ProjectSettings.save":
      return '$gdProjectSettingsSaveCustom(host, "res://project.godot")';
    case "ProjectSettings.save_custom": {
      const path = args[0];
      if (path === undefined) throw new UnsupportedError("ProjectSettings.save_custom is missing its path", expression.span);
      return `$gdProjectSettingsSaveCustom(host, ${emitExpression(path)})`;
    }
    case "ProjectSettings.get_changed_settings":
      return "(() => { $gdProjectSettingsReset(host); return new GdPackedStringArray([...$gdProjectSettingsChanged].sort()); })()";
    case "ProjectSettings.check_changed_settings_in_group": {
      const prefix = args[0];
      if (prefix === undefined) throw new UnsupportedError("ProjectSettings.check_changed_settings_in_group is missing its prefix", expression.span);
      return `(() => { $gdProjectSettingsReset(host); const $prefix = ${emitExpression(prefix)}; for (const $name of $gdProjectSettingsChanged) if ($name.startsWith($prefix)) return true; return false; })()`;
    }
    case "ProjectSettings.get_setting_with_override_and_custom_features": {
      const name = args[0];
      const features = args[1];
      if (name === undefined || features === undefined) {
        throw new UnsupportedError("ProjectSettings.get_setting_with_override_and_custom_features is missing its arguments", expression.span);
      }
      return `(() => { void (${emitExpression(features)}); return $gdProjectSettingsGet(host, ${emitExpression(name)}, variantNull()); })()`;
    }
    case "ProjectSettings.set_initial_value": {
      const name = args[0];
      const value = args[1];
      if (name === undefined || value === undefined) {
        throw new UnsupportedError("ProjectSettings.set_initial_value is missing its arguments", expression.span);
      }
      return `(() => { void (${emitExpression(name)}); void (${emitVariantOperand(value)}); })()`;
    }
    case "ProjectSettings.get_global_class_list":
      return 'new GdArray([], "Variant")';
    case "ProjectSettings.set_as_basic":
    case "ProjectSettings.set_as_internal":
    case "ProjectSettings.set_restart_if_changed": {
      const name = args[0];
      const flag = args[1];
      if (name === undefined || flag === undefined) {
        throw new UnsupportedError(`${expression.callee} is missing its arguments`, expression.span);
      }
      return `(() => { void (${emitExpression(name)}); void (${emitExpression(flag)}); })()`;
    }
    case "ProjectSettings.add_property_info": {
      const info = args[0];
      if (info === undefined) {
        throw new UnsupportedError("ProjectSettings.add_property_info is missing its dictionary", expression.span);
      }
      return `(() => { void (${emitExpression(info)}); })()`;
    }
    case "TranslationServer.set_locale": {
      const locale = args[0];
      if (locale === undefined) throw new UnsupportedError("TranslationServer.set_locale is missing its locale", expression.span);
      return `(() => { $gdTranslationApi.setLocale(host, ${emitExpression(locale)}); })()`;
    }
    case "TranslationServer.get_locale":
      return "$gdTranslationApi.getLocale(host)";
    case "TranslationServer.get_tool_locale":
      return "$gdTranslationApi.getToolLocale(host)";
    case "TranslationServer.add_translation": {
      const translation = args[0];
      if (translation === undefined) throw new UnsupportedError("TranslationServer.add_translation is missing its translation", expression.span);
      return `(() => { $gdTranslationApi.addTranslation(host, ${emitVariantOperand(translation)}); })()`;
    }
    case "TranslationServer.remove_translation": {
      const translation = args[0];
      if (translation === undefined) throw new UnsupportedError("TranslationServer.remove_translation is missing its translation", expression.span);
      return `(() => { $gdTranslationApi.removeTranslation(host, ${emitVariantOperand(translation)}); })()`;
    }
    case "TranslationServer.has_translation": {
      const translation = args[0];
      if (translation === undefined) throw new UnsupportedError("TranslationServer.has_translation is missing its translation", expression.span);
      return `$gdTranslationApi.hasTranslation(host, ${emitVariantOperand(translation)})`;
    }
    case "TranslationServer.get_translations":
      return "$gdTranslationApi.getTranslations(host)";
    case "TranslationServer.find_translations": {
      const locale = args[0];
      if (locale === undefined) throw new UnsupportedError("TranslationServer.find_translations is missing its locale", expression.span);
      const exact = args[1] === undefined ? "false" : emitExpression(args[1]);
      return `$gdTranslationApi.findTranslations(host, ${emitExpression(locale)}, ${exact})`;
    }
    case "TranslationServer.has_translation_for_locale": {
      const locale = args[0];
      if (locale === undefined) throw new UnsupportedError("TranslationServer.has_translation_for_locale is missing its locale", expression.span);
      const exact = args[1] === undefined ? "false" : emitExpression(args[1]);
      return `$gdTranslationApi.hasTranslationForLocale(host, ${emitExpression(locale)}, ${exact})`;
    }
    case "TranslationServer.get_translation_object": {
      const locale = args[0];
      if (locale === undefined) throw new UnsupportedError("TranslationServer.get_translation_object is missing its locale", expression.span);
      return `$gdTranslationApi.getTranslationObject(host, ${emitExpression(locale)})`;
    }
    case "TranslationServer.translate": {
      const message = args[0];
      if (message === undefined) throw new UnsupportedError("TranslationServer.translate is missing its message", expression.span);
      const context = args[1] === undefined ? '""' : emitExpression(args[1]);
      return `$gdTranslationApi.translate(host, ${emitExpression(message)}, ${context})`;
    }
    case "TranslationServer.translate_plural": {
      const message = args[0];
      const plural = args[1];
      const n = args[2];
      if (message === undefined || plural === undefined || n === undefined) throw new UnsupportedError("TranslationServer.translate_plural is missing its arguments", expression.span);
      const context = args[3] === undefined ? '""' : emitExpression(args[3]);
      return `$gdTranslationApi.translatePlural(host, ${emitExpression(message)}, ${emitExpression(plural)}, ${emitExpression(n)}, ${context})`;
    }
    case "TranslationServer.get_loaded_locales":
      return "$gdTranslationApi.getLoadedLocales(host)";
    case "TranslationServer.has_domain": {
      const domain = args[0];
      if (domain === undefined) throw new UnsupportedError("TranslationServer.has_domain is missing its domain", expression.span);
      return `$gdTranslationApi.hasDomain(host, ${emitExpression(domain)})`;
    }
    case "TranslationServer.get_or_add_domain": {
      const domain = args[0];
      if (domain === undefined) throw new UnsupportedError("TranslationServer.get_or_add_domain is missing its domain", expression.span);
      return `$gdTranslationApi.getOrAddDomain(host, ${emitExpression(domain)})`;
    }
    case "TranslationServer.remove_domain": {
      const domain = args[0];
      if (domain === undefined) throw new UnsupportedError("TranslationServer.remove_domain is missing its domain", expression.span);
      return `(() => { $gdTranslationApi.removeDomain(host, ${emitExpression(domain)}); })()`;
    }
    case "TranslationServer.clear":
      return "(() => { $gdTranslationApi.clear(host); })()";
    case "ClassDB.class_call_static": {
      const aside = args.slice(2).map(emitVariantOperand);
      return `$gdClassCallStatic(host, ${emitExpression(args[0]!)}, ${emitExpression(args[1]!)}, new GdArray([${aside.join(", ")}], "Variant"))`;
    }
    case "ClassDB.instantiate": {
      const className = emitExpression(args[0]!);
      return `(() => { const $className: string = ${className}; if ($className === "Node2D") { const $node = new $GdNode2D("", "Node2D", ""); return ({ kind: "json", printValue: "<Node#-1>", jsonValue: "null", rawValue: null, $variantType: "object", $typeCode: 24, $object: $node } as never as Variant); } if ($className === "Node") { const $node = new $GdSceneNode("", "Node", ""); return ({ kind: "json", printValue: "<Node#-1>", jsonValue: "null", rawValue: null, $variantType: "object", $typeCode: 24, $object: $node } as never as Variant); } if ($className === "Resource") return $gdResourceLoaderTextResource("", "tres", "Resource"); if ($className === "PackedScene") return $gdResourceLoaderTextResource("", "tscn", "PackedScene"); if ($className === "ConfigFile") return $gdConfigFileNew(); if ($className === "RegExMatch") { const $match = new $GdRegExMatch("", [], [], [], [], new Map()); return ({ kind: "json", printValue: "<RegExMatch#-1>", jsonValue: "null", rawValue: null, $variantType: "object", $typeCode: 24, $object: $match } as never as Variant); } if ($className === "RegEx") return $gdRegExNew(); if ($className === "RandomNumberGenerator") return $gdRandomNumberGeneratorNew(); if ($className === "PackedDataContainer") return $gdPackedDataContainerNew(); if ($className === "JSON") return $gdJsonNew(); if ($className === "StreamPeerBuffer") return $gdStreamPeerBufferNew(); if ($className === "Object") return $gdPlainObjectNew("Object"); if ($className === "RefCounted") return $gdPlainObjectNew("RefCounted"); if ($className === "GDScript") return $gdScriptResourceNew(host, "", ""); const $textureClass = $gdTextureClassNew($className); if ($textureClass.kind !== "null") return $textureClass; const $curveClass = $gdCurveClassNew($className); if ($curveClass.kind !== "null") return $curveClass; const $astarClass = $gdAStarClassNew($className); if ($astarClass.kind !== "null") return $astarClass; const $auxClass = $gdAuxClassNew($className); if ($auxClass.kind !== "null") return $auxClass; return variantNull(); })()`;
    }
    case "ClassDB.class_get_property":
      return `$variantMemberRead(${emitVariantOperand(args[0]!)}, ${emitExpression(args[1]!)})`;
    case "ClassDB.class_set_property":
      return `$variantMemberWrite(${emitVariantOperand(args[0]!)}, ${emitExpression(args[1]!)}, ${emitVariantOperand(args[2]!)})`;
    case "ClassDB.class_exists":
      return `$gdClassDbClassExists(${emitExpression(args[0]!)})`;
    case "ClassDB.get_class_list":
      return "$gdClassDbClassList()";
    case "ClassDB.get_inheriters_from_class":
      return `$gdClassDbInheriters(${emitExpression(args[0]!)})`;
    case "ClassDB.get_parent_class":
      return `$gdClassDbParent(${emitExpression(args[0]!)})`;
    case "ClassDB.is_parent_class":
      return `$gdClassDbIsParent(${emitExpression(args[0]!)}, ${emitExpression(args[1]!)})`;
    case "ClassDB.can_instantiate":
      return `$gdClassDbCanInstantiate(${emitExpression(args[0]!)})`;
    case "ClassDB.is_class_enabled":
      return `$gdClassDbEnabled(${emitExpression(args[0]!)})`;
    case "ClassDB.class_get_api_type":
      return `$gdClassDbApi(${emitExpression(args[0]!)})`;
    case "ClassDB.class_has_signal":
      return `$gdClassDbHasSignal(${emitExpression(args[0]!)}, ${emitExpression(args[1]!)})`;
    case "ClassDB.class_get_signal":
      return `$gdClassDbSignal(${emitExpression(args[0]!)}, ${emitExpression(args[1]!)})`;
    case "ClassDB.class_get_signal_list":
      return `$gdClassDbSignalList(${emitExpression(args[0]!)}, ${args[1] === undefined ? "false" : emitExpression(args[1])})`;
    case "ClassDB.class_get_property_list":
      return `$gdClassDbPropertyList(${emitExpression(args[0]!)}, ${args[1] === undefined ? "false" : emitExpression(args[1])})`;
    case "ClassDB.class_get_property_getter":
      return `$gdClassDbPropertyMeta(${emitExpression(args[0]!)}, ${emitExpression(args[1]!)}, "getters")`;
    case "ClassDB.class_get_property_setter":
      return `$gdClassDbPropertyMeta(${emitExpression(args[0]!)}, ${emitExpression(args[1]!)}, "setters")`;
    case "ClassDB.class_get_property_default_value":
      return `$gdClassDbPropertyDefault(${emitExpression(args[0]!)}, ${emitExpression(args[1]!)})`;
    case "ClassDB.class_has_method":
      return `$gdClassDbHasMethod(${emitExpression(args[0]!)}, ${emitExpression(args[1]!)}, ${args[2] === undefined ? "false" : emitExpression(args[2])})`;
    case "ClassDB.class_get_method_argument_count":
      return `$gdClassDbMethodArgumentCount(${emitExpression(args[0]!)}, ${emitExpression(args[1]!)}, ${args[2] === undefined ? "false" : emitExpression(args[2])})`;
    case "ClassDB.class_get_method_list":
      return `$gdClassDbMethodList(${emitExpression(args[0]!)}, ${args[1] === undefined ? "false" : emitExpression(args[1])})`;
    case "ClassDB.class_get_integer_constant_list":
      return `$gdClassDbConstantList(${emitExpression(args[0]!)}, ${args[1] === undefined ? "false" : emitExpression(args[1])})`;
    case "ClassDB.class_has_integer_constant":
      return `$gdClassDbHasConstant(${emitExpression(args[0]!)}, ${emitExpression(args[1]!)})`;
    case "ClassDB.class_get_integer_constant":
      return `$gdClassDbConstant(${emitExpression(args[0]!)}, ${emitExpression(args[1]!)})`;
    case "ClassDB.class_has_enum":
      return `$gdClassDbHasEnum(${emitExpression(args[0]!)}, ${emitExpression(args[1]!)}, ${args[2] === undefined ? "false" : emitExpression(args[2])})`;
    case "ClassDB.class_get_enum_list":
      return `$gdClassDbEnumList(${emitExpression(args[0]!)}, ${args[1] === undefined ? "false" : emitExpression(args[1])})`;
    case "ClassDB.class_get_enum_constants":
      return `$gdClassDbEnumConstants(${emitExpression(args[0]!)}, ${emitExpression(args[1]!)}, ${args[2] === undefined ? "false" : emitExpression(args[2])})`;
    case "ClassDB.class_get_integer_constant_enum":
      return `$gdClassDbConstantEnum(${emitExpression(args[0]!)}, ${emitExpression(args[1]!)}, ${args[2] === undefined ? "false" : emitExpression(args[2])})`;
    case "ClassDB.is_class_enum_bitfield":
      return `$gdClassDbEnumBitfield(${emitExpression(args[0]!)}, ${emitExpression(args[1]!)}, ${args[2] === undefined ? "false" : emitExpression(args[2])})`;
    case "ResourceLoader.exists": {
      const path = args[0];
      if (path === undefined) throw new UnsupportedError("ResourceLoader.exists is missing its path", expression.span);
      const hint = args[1];
      return `$gdResourceLoaderExists(host, ${emitExpression(path)}, ${hint === undefined ? '""' : emitExpression(hint)})`;
    }
    case "ResourceLoader.has_cached": {
      const path = args[0];
      if (path === undefined) throw new UnsupportedError("ResourceLoader.has_cached is missing its path", expression.span);
      return `$gdResourceLoaderHasCached(host, ${emitExpression(path)})`;
    }
    case "ResourceLoader.get_cached_ref": {
      const path = args[0];
      if (path === undefined) throw new UnsupportedError("ResourceLoader.get_cached_ref is missing its path", expression.span);
      return `$gdResourceLoaderGetCached(host, ${emitExpression(path)})`;
    }
    case "ResourceLoader.load": {
      const path = args[0];
      if (path === undefined) throw new UnsupportedError("ResourceLoader.load is missing its path", expression.span);
      const hint = args[1];
      const cacheMode = args[2];
      return `$gdResourceLoaderLoad(host, ${emitExpression(path)}, ${hint === undefined ? '""' : emitExpression(hint)}, ${cacheMode === undefined ? "1" : emitExpression(cacheMode)})`;
    }
    case "ResourceLoader.load_threaded_request": {
      const path = args[0];
      if (path === undefined) throw new UnsupportedError("ResourceLoader.load_threaded_request is missing its path", expression.span);
      const hint = args[1];
      const subThreads = args[2];
      const cacheMode = args[3];
      return `$gdResourceLoaderThreadRequest(host, ${emitExpression(path)}, ${hint === undefined ? '""' : emitExpression(hint)}, ${subThreads === undefined ? "false" : emitExpression(subThreads)}, ${cacheMode === undefined ? "1" : emitExpression(cacheMode)})`;
    }
    case "ResourceLoader.load_threaded_get_status": {
      const path = args[0];
      if (path === undefined) throw new UnsupportedError("ResourceLoader.load_threaded_get_status is missing its path", expression.span);
      const progress = args[1];
      return `$gdResourceLoaderThreadStatus(host, ${emitExpression(path)}, ${progress === undefined ? "null" : emitExpression(progress)})`;
    }
    case "ResourceLoader.load_threaded_get": {
      const path = args[0];
      if (path === undefined) throw new UnsupportedError("ResourceLoader.load_threaded_get is missing its path", expression.span);
      return `$gdResourceLoaderThreadGet(host, ${emitExpression(path)})`;
    }
    case "ResourceLoader.get_recognized_extensions_for_type": {
      const type = args[0];
      if (type === undefined) throw new UnsupportedError("ResourceLoader.get_recognized_extensions_for_type is missing its type", expression.span);
      return `$gdResourceLoaderExtensionsForType(${emitExpression(type)})`;
    }
    case "ResourceLoader.get_resource_uid": {
      const path = args[0];
      if (path === undefined) throw new UnsupportedError("ResourceLoader.get_resource_uid is missing its path", expression.span);
      return `$gdResourceLoaderGetResourceUid(host, ${emitExpression(path)})`;
    }
    case "ResourceLoader.get_dependencies": {
      const path = args[0];
      if (path === undefined) throw new UnsupportedError("ResourceLoader.get_dependencies is missing its path", expression.span);
      return `$gdResourceLoaderDependencies(host, ${emitExpression(path)})`;
    }
    case "ResourceLoader.list_directory": {
      const path = args[0];
      if (path === undefined) throw new UnsupportedError("ResourceLoader.list_directory is missing its path", expression.span);
      return `$gdResourceLoaderListDirectory(host, ${emitExpression(path)})`;
    }
    case "ResourceLoader.set_abort_on_missing_resources": {
      const enabled = args[0];
      if (enabled === undefined) throw new UnsupportedError("ResourceLoader.set_abort_on_missing_resources is missing its bool", expression.span);
      return `(() => { void (${emitExpression(enabled)}); })()`;
    }
    case "ResourceUID.id_to_text": {
      const id = args[0];
      if (id === undefined) throw new UnsupportedError("ResourceUID.id_to_text is missing its id", expression.span);
      return `$gdResourceUidIdToText(host, ${emitExpression(id)})`;
    }
    case "ResourceUID.text_to_id": {
      const text = args[0];
      if (text === undefined) throw new UnsupportedError("ResourceUID.text_to_id is missing its text", expression.span);
      return `$gdResourceUidTextToId(host, ${emitExpression(text)})`;
    }
    case "ResourceUID.create_id":
      return "$gdResourceUidCreateId(host)";
    case "ResourceUID.create_id_for_path": {
      const path = args[0];
      if (path === undefined) throw new UnsupportedError("ResourceUID.create_id_for_path is missing its path", expression.span);
      return `$gdResourceUidCreateIdForPath(host, ${emitExpression(path)})`;
    }
    case "ResourceUID.has_id": {
      const id = args[0];
      if (id === undefined) throw new UnsupportedError("ResourceUID.has_id is missing its id", expression.span);
      return `$gdResourceUidHasId(host, ${emitExpression(id)})`;
    }
    case "ResourceUID.add_id":
    case "ResourceUID.set_id": {
      const id = args[0];
      const path = args[1];
      if (id === undefined || path === undefined) {
        throw new UnsupportedError(`${expression.callee} is missing its arguments`, expression.span);
      }
      const helper = expression.callee === "ResourceUID.add_id" ? "$gdResourceUidAddId" : "$gdResourceUidSetId";
      return `${helper}(host, ${emitExpression(id)}, ${emitExpression(path)})`;
    }
    case "ResourceUID.get_id_path": {
      const id = args[0];
      if (id === undefined) throw new UnsupportedError("ResourceUID.get_id_path is missing its id", expression.span);
      return `$gdResourceUidGetIdPath(host, ${emitExpression(id)})`;
    }
    case "ResourceUID.remove_id": {
      const id = args[0];
      if (id === undefined) throw new UnsupportedError("ResourceUID.remove_id is missing its id", expression.span);
      return `$gdResourceUidRemoveId(host, ${emitExpression(id)})`;
    }
    case "ResourceUID.uid_to_path": {
      const uid = args[0];
      if (uid === undefined) throw new UnsupportedError("ResourceUID.uid_to_path is missing its uid", expression.span);
      return `$gdResourceUidUidToPath(host, ${emitExpression(uid)})`;
    }
    case "ResourceUID.path_to_uid": {
      const path = args[0];
      if (path === undefined) throw new UnsupportedError("ResourceUID.path_to_uid is missing its path", expression.span);
      return `$gdResourceUidPathToUid(host, ${emitExpression(path)})`;
    }
    case "ResourceUID.ensure_path": {
      const path = args[0];
      if (path === undefined) throw new UnsupportedError("ResourceUID.ensure_path is missing its path", expression.span);
      return `$gdResourceUidEnsurePath(host, ${emitExpression(path)})`;
    }
    case "Time.get_ticks_usec":
      return "host.os.ticksUsec()";
    case "Time.get_unix_time_from_datetime_dict":
    case "Time.get_datetime_dict_from_unix_time":
    case "Time.get_date_dict_from_unix_time":
    case "Time.get_time_dict_from_unix_time":
    case "Time.get_date_string_from_unix_time":
    case "Time.get_time_string_from_unix_time":
    case "Time.get_datetime_string_from_unix_time": {
      const map: Readonly<Record<string, string>> = {
        "Time.get_unix_time_from_datetime_dict": "gdTimeUnixFromDatetimeDict",
        "Time.get_datetime_dict_from_unix_time": "gdTimeDatetimeDictFromUnix",
        "Time.get_date_dict_from_unix_time": "gdTimeDateDictFromUnix",
        "Time.get_time_dict_from_unix_time": "gdTimeTimeDictFromUnix",
        "Time.get_date_string_from_unix_time": "gdTimeDateStringFromUnix",
        "Time.get_time_string_from_unix_time": "gdTimeTimeStringFromUnix",
        "Time.get_datetime_string_from_unix_time": "gdTimeDatetimeStringFromUnix",
      };
      const helper = map[expression.callee];
      if (helper === undefined) throw new UnsupportedError(`cannot emit ${expression.callee}`, expression.span);
      if (expression.callee === "Time.get_datetime_string_from_unix_time") {
        const value = args[0];
        if (value === undefined) throw new UnsupportedError("Time.get_datetime_string_from_unix_time is missing its time", expression.span);
        return `${helper}(${emitExpression(value)}, ${args[1] === undefined ? "false" : emitExpression(args[1])})`;
      }
      const rendered = args.map(emitExpression);
      return `${helper}(${rendered.join(", ")})`;
    }
    case "Time.get_datetime_dict_from_system":
    case "Time.get_date_dict_from_system":
    case "Time.get_time_dict_from_system":
    case "Time.get_date_string_from_system":
    case "Time.get_time_string_from_system":
    case "Time.get_datetime_string_from_system": {
      const map: Readonly<Record<string, string>> = {
        "Time.get_datetime_dict_from_system": "gdTimeDatetimeDictFromSystem",
        "Time.get_date_dict_from_system": "gdTimeDateDictFromSystem",
        "Time.get_time_dict_from_system": "gdTimeTimeDictFromSystem",
        "Time.get_date_string_from_system": "gdTimeDateStringFromSystem",
        "Time.get_time_string_from_system": "gdTimeTimeStringFromSystem",
        "Time.get_datetime_string_from_system": "gdTimeDatetimeStringFromSystem",
      };
      const helper = map[expression.callee];
      if (helper === undefined) throw new UnsupportedError(`cannot emit ${expression.callee}`, expression.span);
      const utc = args[0] === undefined ? "false" : emitExpression(args[0]);
      if (expression.callee === "Time.get_datetime_string_from_system") {
        const useSpace = args[1] === undefined ? "false" : emitExpression(args[1]);
        return `${helper}(host, ${utc}, ${useSpace})`;
      }
      return `${helper}(host, ${utc})`;
    }
    case "Time.get_time_zone_from_system":
      return "gdTimeZoneFromSystem(host)";
    case "Time.get_datetime_dict_from_datetime_string": {
      const datetime = args[0];
      const weekday = args[1];
      if (datetime === undefined || weekday === undefined) {
        throw new UnsupportedError("Time.get_datetime_dict_from_datetime_string expects a String and a bool", expression.span);
      }
      return `$gdTimeDatetimeDictFromString(${emitExpression(datetime)}, ${emitExpression(weekday)})`;
    }
    case "Time.get_datetime_string_from_datetime_dict": {
      const datetime = args[0];
      const useSpace = args[1];
      if (datetime === undefined || useSpace === undefined) {
        throw new UnsupportedError("Time.get_datetime_string_from_datetime_dict expects a Dictionary and a bool", expression.span);
      }
      return `$gdTimeDatetimeStringFromDict(${emitExpression(datetime)}, ${emitExpression(useSpace)})`;
    }
    case "Time.get_unix_time_from_datetime_string": {
      const datetime = args[0];
      if (datetime === undefined) throw new UnsupportedError("Time.get_unix_time_from_datetime_string is missing its datetime", expression.span);
      return `$gdTimeUnixFromString(${emitExpression(datetime)})`;
    }
    case "Time.get_offset_string_from_offset_minutes": {
      const minutes = args[0];
      if (minutes === undefined) throw new UnsupportedError("Time.get_offset_string_from_offset_minutes is missing its minutes", expression.span);
      return `$gdTimeOffsetString(${emitExpression(minutes)})`;
    }
    case "OS.get_environment": {
      const key = args[0];
      if (key === undefined) throw new UnsupportedError("OS.get_environment is missing its key", expression.span);
      return `$gdOsEnvGet(host, ${emitExpression(key)})`;
    }
    case "OS.has_environment": {
      const key = args[0];
      if (key === undefined) throw new UnsupportedError("OS.has_environment is missing its key", expression.span);
      return `$gdOsEnvHas(host, ${emitExpression(key)})`;
    }
    case "OS.set_environment": {
      const key = args[0];
      const value = args[1];
      if (key === undefined || value === undefined) {
        throw new UnsupportedError("OS.set_environment is missing its arguments", expression.span);
      }
      return `$gdOsEnvSet(host, ${emitExpression(key)}, ${emitExpression(value)})`;
    }
    case "OS.unset_environment": {
      const key = args[0];
      if (key === undefined) throw new UnsupportedError("OS.unset_environment is missing its key", expression.span);
      return `$gdOsEnvUnset(host, ${emitExpression(key)})`;
    }
    case "Time.get_ticks_msec":
      return "host.os.ticksMsec()";
    case "Time.get_unix_time_from_system":
      return "host.os.unixTime()";
    case "Marshalls.utf8_to_base64": {
      const text = args[0];
      if (text === undefined) throw new UnsupportedError("Marshalls.utf8_to_base64 is missing its text", expression.span);
      return `$gdBase64EncodeBytes(gdStringToUtf8Buffer(${emitExpression(text)}))`;
    }
    case "Marshalls.base64_to_utf8": {
      const text = args[0];
      if (text === undefined) throw new UnsupportedError("Marshalls.base64_to_utf8 is missing its text", expression.span);
      return `(() => { const $bytes = $gdBase64DecodeBytes(${emitExpression(text)}); return $bytes.length === 0 ? "" : new GdPackedByteArray($bytes).getStringFromUtf8(); })()`;
    }
    case "Marshalls.raw_to_base64": {
      const bytes = args[0];
      if (bytes === undefined) throw new UnsupportedError("Marshalls.raw_to_base64 is missing its bytes", expression.span);
      return `$gdBase64EncodeBytes((${emitExpression(bytes)}).values())`;
    }
    case "Marshalls.base64_to_raw": {
      const text = args[0];
      if (text === undefined) throw new UnsupportedError("Marshalls.base64_to_raw is missing its text", expression.span);
      return `new GdPackedByteArray($gdBase64DecodeBytes(${emitExpression(text)}))`;
    }
    case "Marshalls.variant_to_base64": {
      const value = args[0];
      if (value === undefined) throw new UnsupportedError("Marshalls.variant_to_base64 is missing its value", expression.span);
      return `$gdBase64EncodeBytes(gdVarToBytes(${emitExpression(value)}, ${JSON.stringify(varToStrKind(value, expression.span))}))`;
    }
    case "Marshalls.base64_to_variant": {
      const text = args[0];
      if (text === undefined) throw new UnsupportedError("Marshalls.base64_to_variant is missing its text", expression.span);
      return `gdBytesToVar(new GdPackedByteArray($gdBase64DecodeBytes(${emitExpression(text)})))`;
    }
    case "JSON.new":
      return "$gdJsonNew()";
    case "ConfigFile.new":
      return "$gdConfigFileNew()";
    case "Expression.new":
      return "$gdExpressionNew()";
    case "HashingContext.new":
      return "$gdHashingContextNew()";
    case "HMACContext.new":
      return "$gdHmacContextNew()";
    case "AESContext.new":
      return "$gdAesContextNew()";
    case "Crypto.new":
      return "$gdCryptoNew()";
    case "CryptoKey.new":
      return "$gdCryptoKeyNew()";
    case "X509Certificate.new":
      return "$gdX509CertificateNew()";
    case "RegEx.new":
      return "$gdRegExNew()";
    case "PackedDataContainer.new":
      return "$gdPackedDataContainerNew()";
    case "RandomNumberGenerator.new":
      return "$gdRandomNumberGeneratorNew()";
    case "RegEx.create_from_string": {
      const pattern = args[0];
      if (pattern === undefined) throw new UnsupportedError("RegEx.create_from_string is missing its pattern", expression.span);
      return `$gdRegExCreateFromString(${emitExpression(pattern)})`;
    }
    case "StreamPeerBuffer.new":
      return "$gdStreamPeerBufferNew()";
    case "Node.new":
      return '(() => { const $node = new $GdSceneNode("Node", "Node", ""); $node.name = "Node"; return ({ kind: "json", printValue: "<Node#-1>", jsonValue: "null", rawValue: null, $variantType: "object", $typeCode: 24, $object: $node } as never as Variant); })()';
    case "PackedScene.new":
      return '$gdResourceLoaderTextResource("", "tscn", "PackedScene")';
    case "Resource.new":
      return '$gdResourceLoaderTextResource("", "tres", "Resource")';
    case "AudioStreamWAV.new":
      return '$gdAudioStreamNew("AudioStreamWAV")';
    case "AudioStreamMP3.new":
      return '$gdAudioStreamNew("AudioStreamMP3")';
    case "AudioStreamOggVorbis.new":
      return '$gdAudioStreamNew("AudioStreamOggVorbis")';
    case "AudioStreamWAV.load_from_buffer":
    case "AudioStreamMP3.load_from_buffer":
    case "AudioStreamOggVorbis.load_from_buffer": {
      const bytes = args[0];
      if (bytes === undefined) throw new UnsupportedError(`${expression.callee} is missing its bytes`, expression.span);
      const className = expression.callee.slice(0, expression.callee.indexOf("."));
      return `$gdAudioStreamLoadFromBytes(${JSON.stringify(className)}, ${emitExpression(bytes)})`;
    }
    case "AudioStreamWAV.load_from_file":
    case "AudioStreamMP3.load_from_file":
    case "AudioStreamOggVorbis.load_from_file": {
      const path = args[0];
      if (path === undefined) throw new UnsupportedError(`${expression.callee} is missing its path`, expression.span);
      const className = expression.callee.slice(0, expression.callee.indexOf("."));
      return `$gdAudioStreamLoadFromFile(host, ${JSON.stringify(className)}, ${emitExpression(path)})`;
    }
    case "JSON.from_native": {
      const value = args[0];
      if (value === undefined) throw new UnsupportedError("JSON.from_native is missing its value", expression.span);
      const fullObjects = args[1] === undefined ? "false" : emitExpression(args[1]);
      return `$gdJsonFromNative(${emitVariantOperand(value)}, ${fullObjects})`;
    }
    case "JSON.to_native": {
      const value = args[0];
      if (value === undefined) throw new UnsupportedError("JSON.to_native is missing its value", expression.span);
      const allowObjects = args[1] === undefined ? "false" : emitExpression(args[1]);
      return `$gdJsonToNative(${emitVariantOperand(value)}, ${allowObjects})`;
    }
    case "JSON.stringify": {
      const values = args.map(emitExpression);
      while (values.length < 4) {
        values.push(values.length === 1 ? '""' : values.length === 2 ? "true" : "false");
      }
      return `$gdJsonStringifyCompat(${values.join(", ")})`;
    }
    case "JSON.parse_string": {
      const text = args[0];
      if (text === undefined) throw new UnsupportedError("JSON.parse_string is missing its text", expression.span);
      return `gdJsonParse(${emitExpression(text)})`;
    }
    case "ResourceSaver.save": {
      const resource = args[0];
      if (resource === undefined) throw new UnsupportedError("ResourceSaver.save is missing its resource", expression.span);
      const path = args[1] === undefined ? '""' : emitExpression(args[1]);
      const flags = args[2] === undefined ? "0" : emitExpression(args[2]);
      return `$gdResourceSaverSave(host, ${emitVariantOperand(resource)}, ${path}, ${flags})`;
    }
    case "ResourceSaver.get_recognized_extensions": {
      const resource = args[0];
      if (resource === undefined) throw new UnsupportedError("ResourceSaver.get_recognized_extensions is missing its resource", expression.span);
      return `$gdResourceSaverExtensions(host, ${emitVariantOperand(resource)})`;
    }
    case "ResourceSaver.get_resource_id_for_path": {
      const path = args[0];
      if (path === undefined) throw new UnsupportedError("ResourceSaver.get_resource_id_for_path is missing its path", expression.span);
      return `$gdResourceSaverResourceId(${emitExpression(path)})`;
    }
    default:
      throw new UnsupportedError(`cannot emit builtin '${expression.callee}'`, expression.span);
  }
}

