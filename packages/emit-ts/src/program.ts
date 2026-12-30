import { addTypeHelpers, collectExpressionHelpers } from "./collect/helpers.ts";
import { importClause } from "./collect/index.ts";
import { collectStatementHelpers } from "./collect/statements.ts";
import { emitExpression } from "./expressions.ts";
import { emitClass, emitEnum, emitFunction, emitStatements } from "./statements.ts";
import { customMathVariantInfo, dictObjectPrintHelperName, emitType, mathClass, packedClass } from "./type-mapping.ts";
import type { ImportSets } from "./collect/types.ts";
import type { IrProgram } from "@gd2js/ir";
export function emitTypeScript(program: IrProgram): string {
  const enums = program.enums.flatMap((declaration) => emitEnum(declaration));
  const classes = program.classes.flatMap(emitClass);
  const functions = program.functions.flatMap((declaration) => emitFunction(declaration));
  const sets: ImportSets = {
    runtimeValues: new Set<string>(),
    runtimeTypes: new Set<string>(["Host"]),
    containerValues: new Set<string>(),
    containerTypes: new Set<string>(),
    nodePathHelpers: false,
    nodePathHashHelper: false,
    stringFormatHelpers: false,
    variantAsIntHelper: false,
    variantAsFloatHelper: false,
    variantAsStringHelper: false,
    variantAsBoolHelper: false,
    variantAsMathKinds: new Set<string>(),
    variantAsPackedKinds: new Set<string>(),
    dictMathKeyEncodeKinds: new Set<string>(),
    dictMathKeyDecodeKinds: new Set<string>(),
    mathKeyDictPrintSpecs: new Set<string>(),
    objectKeyDictPrintSpecs: new Set<string>(),
    typedValueDictPrintSpecs: new Set<string>(),
    typedArrayPrintSpecs: new Set<string>(),
    callableFormatHelper: false,
    signalFormatHelper: false,
    callableResultHelper: false,
    variantFormatHelpers: false,
    variantArrayHelperKinds: new Set<string>(),
    boxDictKeyHelper: false,
    untypedDictKeyHelpers: false,
    untypedDictBoxKeyHelper: false,
    variantMemberReadHelper: false,
    variantMemberWriteHelper: false,
    variantMemberCallHelper: false,
    variantIndexReadHelper: false,
    variantIndexWriteHelper: false,
    callableHashHelper: false,
    variantLenHelper: false,
    floatKeyDictPrintSpecs: new Set<string>(),
    packedDictKeyHelper: false,
    dictGetVariantHelper: false,
    variantIsTypedArrayHelper: false,
    variantIsTypedDictHelper: false,
    variantAsArrayHelper: false,
    variantAsDictionaryHelper: false,
    variantTypeCodeHelper: false,
    typedScriptHelper: false,
    godotObjectFormatHelper: false,
    godotObjectIdHelper: false,
    scriptSelfHelper: false,
    variantDeepEqualsHelper: false,
    dictDeepCopyHelper: false,
    variantAsStringNameHelper: false,
    variantAsNodePathHelper: false,
    variantEqualsValueHelper: false,
    variantOrderHelper: false,
    variantTruthHelpers: false,
    variantInHelpers: false,
    compressionHelpers: false,
    variantArithOps: new Set<string>(),
    variantMatchArrayHelpers: false,
    variantMatchDictHelpers: false,
    variantMatchEqualsHelper: false,
    variantIterHelpers: false,
    typeStringHelper: false,
    isSameHelper: false,
    signalType: false,
    customMathKinds: new Set<string>(),
  };
  for (const declaration of program.functions) {
    addTypeHelpers(declaration.returnType, declaration.returnContainer, sets);
    for (const param of declaration.params) {
      addTypeHelpers(param.type, param.container, sets);
    }
    if (declaration.params.some((param) => param.rest === true)) sets.containerValues.add("GdArray");
    collectStatementHelpers(declaration.body, sets);
  }
  for (const variable of program.scriptVars ?? []) {
    addTypeHelpers(variable.type, variable.container, sets);
    if (variable.initializer !== undefined) {
      collectExpressionHelpers(variable.initializer, sets);
    }
  }
  collectStatementHelpers(program.statements, sets);
  for (const declaration of program.classes) {
    for (const field of declaration.fields) {
      addTypeHelpers(field.type, field.container, sets);
      if (field.initializer !== undefined) {
        collectExpressionHelpers(field.initializer, sets);
      } else if (field.type === "array") {
        sets.containerValues.add("GdArray");
      } else if (field.type === "dict") {
        sets.containerValues.add("GdDict");
      }
    }
    for (const method of declaration.methods) {
      addTypeHelpers(method.returnType, method.returnContainer, sets);
      for (const param of method.params) {
        addTypeHelpers(param.type, param.container, sets);
      }
      if (method.params.some((param) => param.rest === true)) sets.containerValues.add("GdArray");
      collectStatementHelpers(method.body, sets);
    }
  }

  if (sets.untypedDictKeyHelpers) {
    sets.containerTypes.add("Variant");
    sets.containerValues.add("variantNull");
    sets.runtimeValues.add("gdFormatFloat");
    sets.godotObjectFormatHelper = true;
  }
  if (sets.untypedDictBoxKeyHelper) {
    sets.containerTypes.add("Variant");
    sets.containerValues.add("variantInt");
    sets.containerValues.add("variantString");
    sets.containerValues.add("variantBool");
    sets.containerValues.add("variantNull");
  }
  if (sets.packedDictKeyHelper) sets.containerTypes.add("Variant");
  if (sets.variantMemberCallHelper) {
    sets.callableHashHelper = true;
    sets.godotObjectFormatHelper = true;
    sets.godotObjectIdHelper = true;
    sets.nodePathHashHelper = true;
  }
  const variantMemberBox = sets.variantMemberReadHelper || sets.variantMemberCallHelper || sets.variantIndexReadHelper;
  const variantMemberUnwrap =
    sets.variantMemberWriteHelper || sets.variantMemberCallHelper || sets.variantIndexReadHelper || sets.variantIndexWriteHelper;
  if (variantMemberBox || variantMemberUnwrap) {
    sets.containerTypes.add("Variant");
  }
  if (sets.variantMemberCallHelper) {
    sets.containerValues.add("gdHashValue");
    sets.containerValues.add("gdStringFormat");
    sets.containerValues.add("GdPackedByteArray");
    sets.containerValues.add("GdPackedStringArray");
    sets.containerValues.add("GdPackedFloat64Array");
    for (const name of [
      "gdStringUpper",
      "gdStringLower",
      "gdStringSubstr",
      "gdStringReplace",
      "gdStringFind",
      "gdStringContains",
      "gdStringBeginsWith",
      "gdStringEndsWith",
      "gdStringCount",
      "gdStringRfind",
      "gdStringTrimPrefix",
      "gdStringTrimSuffix",
      "gdStringLeft",
      "gdStringRight",
      "gdStringLpad",
      "gdStringRpad",
      "gdStringStripEdges",
      "gdStringLstrip",
      "gdStringRstrip",
      "gdStringRepeat",
      "gdStringReverse",
      "gdStringToInt",
      "gdStringToFloat",
      "gdStringIsEmpty",
      "gdStringGetSlice",
      "gdStringGetSliceCount",
      "gdStringToCamelCase",
      "gdStringToPascalCase",
      "gdStringToSnakeCase",
      "gdStringToKebabCase",
      "gdStringCapitalize",
      "gdStringHash",
      "gdStringHexToInt",
      "gdStringBinToInt",
      "gdStringIsValidHexNumber",
      "gdStringIsValidInt",
      "gdStringIsValidFloat",
      "gdStringIsValidAsciiIdentifier",
      "gdStringIsValidHtmlColor",
      "gdStringIsValidUnicodeIdentifier",
      "gdStringIsValidIpAddress",
      "gdStringIsValidFilename",
      "gdStringValidateFilename",
      "gdStringValidateNodeName",
      "gdStringFindN",
      "gdStringRfindN",
      "gdStringCountN",
      "gdStringContainsN",
      "gdStringReplaceN",
      "gdStringInsert",
      "gdStringErase",
      "gdStringGetSliceC",
      "gdStringRemoveChar",
      "gdStringRemoveChars",
      "gdStringReplaceChar",
      "gdStringReplaceChars",
      "gdStringUnicodeAt",
      "gdStringUriEncode",
      "gdStringUriDecode",
      "gdStringUriFileDecode",
      "gdStringCEscape",
      "gdStringCUnescape",
      "gdStringJsonEscape",
      "gdStringXmlEscape",
      "gdStringXmlUnescape",
      "gdStringStripEscapes",
      "gdStringGetBaseDir",
      "gdStringGetBasename",
      "gdStringGetExtension",
      "gdStringGetFile",
      "gdStringPathJoin",
      "gdStringSimplifyPath",
      "gdStringIsAbsolutePath",
      "gdStringIsRelativePath",
      "gdStringMatch",
      "gdStringDedent",
      "gdStringIndent",
      "gdStringSimilarity",
      "gdStringIsSubsequenceOf",
      "gdStringCaseCompareTo",
      "gdStringNaturalCompare",
      "gdStringSplitFloats",
      "gdStringRsplit",
      "gdStringToAsciiBuffer",
      "gdStringToUtf8Buffer",
      "gdStringToUtf16Buffer",
      "gdStringToUtf32Buffer",
      "gdStringToWcharBuffer",
      "gdStringHexDecode",
      "gdStringMd5Bytes",
      "gdStringMd5Text",
      "gdStringSha1Bytes",
      "gdStringSha1Text",
      "gdStringSha256Bytes",
      "gdStringSha256Text",
      "gdStringPadDecimals",
      "gdStringPadZeros",
      "gdStringJoin",
      "gdStringBigrams",
    ]) {
      sets.runtimeValues.add(name);
    }
  }
  if (variantMemberBox) {
    sets.containerValues.add("variantInt");
    sets.containerValues.add("variantFloat");
    sets.containerValues.add("variantString");
    sets.containerValues.add("variantBool");
    sets.containerValues.add("variantNull");
    sets.containerValues.add("GdArray");
    sets.containerValues.add("GdDict");
    sets.containerValues.add("GdVector2");
    sets.containerValues.add("GdVector2i");
    sets.containerValues.add("GdVector3");
    sets.containerValues.add("GdVector3i");
    sets.containerValues.add("GdVector4");
    sets.containerValues.add("GdVector4i");
    sets.containerValues.add("GdRect2");
    sets.containerValues.add("GdRect2i");
    sets.containerValues.add("GdColor");
    sets.containerValues.add("GdPlane");
    sets.containerValues.add("GdQuaternion");
    sets.godotObjectFormatHelper = true;
  }
  for (const kind of [
    ...sets.variantAsMathKinds,
    ...sets.dictMathKeyEncodeKinds,
    ...sets.dictMathKeyDecodeKinds,
    ...[...sets.mathKeyDictPrintSpecs].map((spec) => spec.split("|")[0] ?? ""),
  ]) {
    if (customMathVariantInfo(kind) !== undefined) sets.customMathKinds.add(kind);
  }
  if (sets.customMathKinds.has("transform3d")) {
    sets.customMathKinds.add("basis");
    sets.customMathKinds.add("aabb");
  }
  if (sets.customMathKinds.has("transform2d")) {
    sets.containerValues.add("GdVector2");
    sets.containerValues.add("GdRect2");
  }
  if (sets.customMathKinds.has("projection")) {
    sets.customMathKinds.add("aabb");
    sets.containerValues.add("GdVector2");
    sets.containerValues.add("GdVector3");
    sets.containerValues.add("GdRect2");
    sets.containerValues.add("GdPlane");
  }
  if (
    sets.customMathKinds.has("basis") ||
    sets.customMathKinds.has("transform3d") ||
    sets.customMathKinds.has("aabb")
  ) {
    sets.containerValues.add("GdVector3");
  }
  if (sets.customMathKinds.has("aabb")) sets.containerValues.add("GdPlane");
  if (sets.customMathKinds.has("basis")) sets.containerValues.add("GdQuaternion");
  if (sets.customMathKinds.has("projection")) sets.containerValues.add("GdVector4");
  const runtimeImport = `import { ${importClause(sets.runtimeValues, sets.runtimeTypes)} } from "@gd2js/runtime";`;
  const containerClause = importClause(sets.containerValues, sets.containerTypes);
  const containerImport = containerClause === "" ? [] : [`import { ${containerClause} } from "@gd2js/containers";`];
  const hasSignals =
    sets.signalType || program.classes.some((declaration) => declaration.signals.length > 0) || program.signals.length > 0;
  const signalHelper = hasSignals
    ? [
        "class $GdSignal {",
        "  readonly $name: string;",
        "  readonly $owner: object | null;",
        "  $listeners: Array<{ callback: (...args: never[]) => void; flags: number }> = [];",
        "  constructor($name = \"\", $owner: object | null = null) {",
        "    this.$name = $name;",
        "    this.$owner = $owner;",
        "  }",
        "  connect(callable: (...args: never[]) => void, flags = 0): void {",
        "    if (!this.is_connected(callable)) this.$listeners.push({ callback: callable, flags });",
        "  }",
        "  disconnect(callable: (...args: never[]) => void): void {",
        "    const index = this.$listeners.findIndex((entry) => entry.callback === callable);",
        "    if (index >= 0) {",
        "      this.$listeners.splice(index, 1);",
        "    }",
        "  }",
        "  is_connected(callable: (...args: never[]) => void): boolean {",
        "    return this.$listeners.some((entry) => entry.callback === callable);",
        "  }",
        "  emit(...args: never[]): void {",
        "    for (const entry of [...this.$listeners]) {",
        "      if ((entry.flags & 4) !== 0) this.disconnect(entry.callback);",
        "      entry.callback(...args);",
        "    }",
        "  }",
        "}",
        "",
      ]
    : [];
  const transform2dHelper = sets.customMathKinds.has("transform2d")
    ? [
        "class $GdTransform2D {",
        "  x: GdVector2;",
        "  y: GdVector2;",
        "  origin: GdVector2;",
        "  constructor(a?: $GdTransform2D | number | GdVector2, b?: GdVector2, c?: number | GdVector2, d?: GdVector2) {",
        "    if (a === undefined) {",
        "      this.x = new GdVector2(1, 0);",
        "      this.y = new GdVector2(0, 1);",
        "      this.origin = new GdVector2(0, 0);",
        "      return;",
        "    }",
        "    if (a instanceof $GdTransform2D) {",
        "      this.x = a.x.copy();",
        "      this.y = a.y.copy();",
        "      this.origin = a.origin.copy();",
        "      return;",
        "    }",
        "    if (typeof a === \"number\") {",
        "      const rotation = Math.fround(a);",
        "      if (b !== undefined && c === undefined) {",
        "        const cos = Math.fround(Math.cos(rotation));",
        "        const sin = Math.fround(Math.sin(rotation));",
        "        this.x = new GdVector2(cos, sin);",
        "        this.y = new GdVector2(-sin, cos);",
        "        this.origin = b.copy();",
        "        return;",
        "      }",
        "      if (b !== undefined && typeof c === \"number\" && d !== undefined) {",
        "        const cos = Math.fround(Math.cos(rotation));",
        "        const sin = Math.fround(Math.sin(rotation));",
        "        const skew = Math.fround(rotation + c);",
        "        this.x = new GdVector2(cos * b.x, sin * b.x);",
        "        this.y = new GdVector2(-Math.sin(skew) * b.y, Math.cos(skew) * b.y);",
        "        this.origin = d.copy();",
        "        return;",
        "      }",
        "    }",
        "    if (a instanceof GdVector2 && b !== undefined && c instanceof GdVector2) {",
        "      this.x = a.copy();",
        "      this.y = b.copy();",
        "      this.origin = c.copy();",
        "      return;",
        "    }",
        "    this.x = new GdVector2(1, 0);",
        "    this.y = new GdVector2(0, 1);",
        "    this.origin = new GdVector2(0, 0);",
        "  }",
        "  copy(): $GdTransform2D { return new $GdTransform2D(this.x.copy(), this.y.copy(), this.origin.copy()); }",
        "  equals(other: $GdTransform2D): boolean { return this.x.equals(other.x) && this.y.equals(other.y) && this.origin.equals(other.origin); }",
        "  negate(): $GdTransform2D { return new $GdTransform2D(this.x.negate(), this.y.negate(), this.origin.negate()); }",
        "  toPrintString(): string { return \"[X: \" + this.x.toPrintString() + \", Y: \" + this.y.toPrintString() + \", O: \" + this.origin.toPrintString() + \"]\"; }",
        "  scale(scalar: number): $GdTransform2D { return new $GdTransform2D(this.x.scale(scalar), this.y.scale(scalar), this.origin.scale(scalar)); }",
        "  divScalar(scalar: number): $GdTransform2D { return new $GdTransform2D(this.x.divScalar(scalar), this.y.divScalar(scalar), this.origin.divScalar(scalar)); }",
        "  mulTransform(other: $GdTransform2D): $GdTransform2D {",
        "    const rx = this.x.scale(other.x.x).add(this.y.scale(other.x.y));",
        "    const ry = this.x.scale(other.y.x).add(this.y.scale(other.y.y));",
        "    const ro = this.x.scale(other.origin.x).add(this.y.scale(other.origin.y)).add(this.origin);",
        "    return new $GdTransform2D(rx, ry, ro);",
        "  }",
        "  xform(v: GdVector2): GdVector2 { return this.basisXform(v).add(this.origin); }",
        "  basisXform(v: GdVector2): GdVector2 { return this.x.scale(v.x).add(this.y.scale(v.y)); }",
        "  basisXformInv(v: GdVector2): GdVector2 { return new GdVector2(this.x.dot(v), this.y.dot(v)); }",
        "  determinant(): number { return Math.fround(this.x.x * this.y.y - this.x.y * this.y.x); }",
        "  inverse(): $GdTransform2D {",
        "    const invX = new GdVector2(this.x.x, this.y.x);",
        "    const invY = new GdVector2(this.x.y, this.y.y);",
        "    const invOrigin = this.basisXform(this.origin.negate());",
        "    return new $GdTransform2D(invX, invY, invOrigin);",
        "  }",
        "  affineInverse(): $GdTransform2D {",
        "    const det = this.determinant();",
        "    const invX = new GdVector2(this.y.y / det, -this.x.y / det);",
        "    const invY = new GdVector2(-this.y.x / det, this.x.x / det);",
        "    const invOrigin = invX.scale(-this.origin.x).add(invY.scale(-this.origin.y));",
        "    return new $GdTransform2D(invX, invY, invOrigin);",
        "  }",
        "  getOrigin(): GdVector2 { return this.origin.copy(); }",
        "  getRotation(): number { return this.x.angle(); }",
        "  getScale(): GdVector2 { const sx = this.determinant() < 0 ? -this.x.length() : this.x.length(); return new GdVector2(sx, this.y.length()); }",
        "  getSkew(): number { return Math.fround(this.x.angleTo(this.y) - Math.fround(Math.PI / 2)); }",
        "  isEqualApprox(other: $GdTransform2D): boolean { return this.x.isEqualApprox(other.x) && this.y.isEqualApprox(other.y) && this.origin.isEqualApprox(other.origin); }",
        "  isFinite(): boolean { return this.x.isFinite() && this.y.isFinite() && this.origin.isFinite(); }",
        "  isConformal(): boolean { const lx = this.x.lengthSquared(); const ly = this.y.lengthSquared(); return Math.abs(lx - ly) <= 0.00001 && Math.abs(this.x.dot(this.y)) <= 0.00001; }",
        "  orthonormalized(): $GdTransform2D { const nx = this.x.normalized(); let ny = this.y.sub(nx.scale(nx.dot(this.y))); if (nx.cross(ny) < 0) ny = ny.negate(); return new $GdTransform2D(nx, ny.normalized(), this.origin.copy()); }",
        "  rotated(angle: number): $GdTransform2D { const r = new $GdTransform2D(angle, new GdVector2(0, 0)); return r.mulTransform(this); }",
        "  rotatedLocal(angle: number): $GdTransform2D { const r = new $GdTransform2D(angle, new GdVector2(0, 0)); return this.mulTransform(r); }",
        "  scaled(scale: GdVector2): $GdTransform2D { return new $GdTransform2D(this.x.mul(scale), this.y.mul(scale), this.origin.mul(scale)); }",
        "  scaledLocal(scale: GdVector2): $GdTransform2D { return new $GdTransform2D(this.x.mul(scale), this.y.mul(scale), this.origin.copy()); }",
        "  translated(offset: GdVector2): $GdTransform2D { return new $GdTransform2D(this.x.copy(), this.y.copy(), this.origin.add(offset)); }",
        "  translatedLocal(offset: GdVector2): $GdTransform2D { return new $GdTransform2D(this.x.copy(), this.y.copy(), this.x.scale(offset.x).add(this.y.scale(offset.y)).add(this.origin)); }",
        "  lookingAt(target: GdVector2): $GdTransform2D { const dir = target.sub(this.origin); if (dir.lengthSquared() === 0) return new $GdTransform2D(new GdVector2(1, 0), new GdVector2(0, 1), this.origin.copy()); const d = dir.normalized(); return new $GdTransform2D(new GdVector2(d.x, d.y), new GdVector2(-d.y, d.x), this.origin.copy()); }",
        "  interpolateWith(other: $GdTransform2D, weight: number): $GdTransform2D {",
        "    const p = Math.fround(weight);",
        "    const r1 = this.getRotation(); const r2 = other.getRotation();",
        "    const k1 = this.getSkew(); const k2 = other.getSkew();",
        "    const rotation = r1 + Math.atan2(Math.sin(r2 - r1), Math.cos(r2 - r1)) * p;",
        "    const skew = k1 + Math.atan2(Math.sin(k2 - k1), Math.cos(k2 - k1)) * p;",
        "    const scale = this.getScale().lerp(other.getScale(), p);",
        "    const origin = this.origin.lerp(other.origin, p);",
        "    return new $GdTransform2D(rotation, scale, skew, origin);",
        "  }",
        "  mulRect(rect: GdRect2): GdRect2 {",
        "    const position = rect.getPosition();",
        "    const size = rect.getSize();",
        "    const a = this.xform(position);",
        "    const b = this.xform(new GdVector2(position.x + size.x, position.y));",
        "    const c = this.xform(new GdVector2(position.x, position.y + size.y));",
        "    const d = this.xform(new GdVector2(position.x + size.x, position.y + size.y));",
        "    const minX = Math.min(a.x, b.x, c.x, d.x);",
        "    const minY = Math.min(a.y, b.y, c.y, d.y);",
        "    const maxX = Math.max(a.x, b.x, c.x, d.x);",
        "    const maxY = Math.max(a.y, b.y, c.y, d.y);",
        "    return new GdRect2(new GdVector2(minX, minY), new GdVector2(maxX - minX, maxY - minY));",
        "  }",
        "  at(index: number): GdVector2 { if (index === 0) return this.x.copy(); if (index === 1) return this.y.copy(); if (index === 2) return this.origin.copy(); throw new RangeError(\"Transform2D index out of range\"); }",
        "}",
        "",
      ]
    : [];
  const basisHelper = sets.customMathKinds.has("basis")
    ? [
        "class $GdBasis {",
        "  x: GdVector3;",
        "  y: GdVector3;",
        "  z: GdVector3;",
        "  constructor(a?: $GdBasis | GdVector3 | number, b?: GdVector3 | number, c?: GdVector3) {",
        "    if (a === undefined) {",
        "      this.x = new GdVector3(1, 0, 0);",
        "      this.y = new GdVector3(0, 1, 0);",
        "      this.z = new GdVector3(0, 0, 1);",
        "      return;",
        "    }",
        "    if (a instanceof $GdBasis) {",
        "      this.x = a.x.copy();",
        "      this.y = a.y.copy();",
        "      this.z = a.z.copy();",
        "      return;",
        "    }",
        "    if (a instanceof GdVector3 && typeof b === \"number\") {",
        "      const axis = a.normalized();",
        "      const angle = Math.fround(b);",
        "      const cos = Math.fround(Math.cos(angle));",
        "      const sin = Math.fround(Math.sin(angle));",
        "      const t = Math.fround(1 - cos);",
        "      this.x = new GdVector3(t * axis.x * axis.x + cos, t * axis.x * axis.y + sin * axis.z, t * axis.x * axis.z - sin * axis.y);",
        "      this.y = new GdVector3(t * axis.x * axis.y - sin * axis.z, t * axis.y * axis.y + cos, t * axis.y * axis.z + sin * axis.x);",
        "      this.z = new GdVector3(t * axis.x * axis.z + sin * axis.y, t * axis.y * axis.z - sin * axis.x, t * axis.z * axis.z + cos);",
        "      return;",
        "    }",
        "    if (a instanceof GdVector3 && b instanceof GdVector3 && c instanceof GdVector3) {",
        "      this.x = a.copy();",
        "      this.y = b.copy();",
        "      this.z = c.copy();",
        "      return;",
        "    }",
        "    this.x = new GdVector3(1, 0, 0);",
        "    this.y = new GdVector3(0, 1, 0);",
        "    this.z = new GdVector3(0, 0, 1);",
        "  }",
        "  copy(): $GdBasis { return new $GdBasis(this.x.copy(), this.y.copy(), this.z.copy()); }",
        "  equals(other: $GdBasis): boolean { return this.x.equals(other.x) && this.y.equals(other.y) && this.z.equals(other.z); }",
        "  toPrintString(): string { return \"[X: \" + this.x.toPrintString() + \", Y: \" + this.y.toPrintString() + \", Z: \" + this.z.toPrintString() + \"]\"; }",
        "  toKeyString(): string { return [this.x.x, this.x.y, this.x.z, this.y.x, this.y.y, this.y.z, this.z.x, this.z.y, this.z.z].map(String).join(\",\"); }",
        "  static fromKeyString(key: string): $GdBasis { const p = key.split(\",\").map(Number); return new $GdBasis(new GdVector3(p[0] ?? 0, p[1] ?? 0, p[2] ?? 0), new GdVector3(p[3] ?? 0, p[4] ?? 0, p[5] ?? 0), new GdVector3(p[6] ?? 0, p[7] ?? 0, p[8] ?? 0)); }",
        "  mulVector(v: GdVector3): GdVector3 { return this.x.scale(v.x).add(this.y.scale(v.y)).add(this.z.scale(v.z)); }",
        "  mulBasis(other: $GdBasis): $GdBasis { return new $GdBasis(this.mulVector(other.x), this.mulVector(other.y), this.mulVector(other.z)); }",
        "  determinant(): number { return Math.fround(this.x.dot(this.y.cross(this.z))); }",
        "  transposed(): $GdBasis { return new $GdBasis(new GdVector3(this.x.x, this.y.x, this.z.x), new GdVector3(this.x.y, this.y.y, this.z.y), new GdVector3(this.x.z, this.y.z, this.z.z)); }",
        "  inverse(): $GdBasis {",
        "    const det = this.determinant();",
        "    const c0 = this.y.cross(this.z);",
        "    const c1 = this.z.cross(this.x);",
        "    const c2 = this.x.cross(this.y);",
        "    return new $GdBasis(new GdVector3(c0.x / det, c1.x / det, c2.x / det), new GdVector3(c0.y / det, c1.y / det, c2.y / det), new GdVector3(c0.z / det, c1.z / det, c2.z / det));",
        "  }",
        "  scale(scalar: number): $GdBasis { return new $GdBasis(this.x.scale(scalar), this.y.scale(scalar), this.z.scale(scalar)); }",
        "  scaled(scale: GdVector3): $GdBasis { return new $GdBasis(this.x.mul(scale), this.y.mul(scale), this.z.mul(scale)); }",
        "  getScale(): GdVector3 { return new GdVector3(this.x.length(), this.y.length(), this.z.length()); }",
        "  tdotx(withVec: GdVector3): number { return this.x.dot(withVec); }",
        "  tdoty(withVec: GdVector3): number { return this.y.dot(withVec); }",
        "  tdotz(withVec: GdVector3): number { return this.z.dot(withVec); }",
        "  getEuler(order = 2): GdVector3 { return this.getRotationQuaternion().getEuler(order); }",
        "  getRotationQuaternion(): GdQuaternion {",
        "    const xx = this.x.x; const xy = this.x.y; const xz = this.x.z;",
        "    const yx = this.y.x; const yy = this.y.y; const yz = this.y.z;",
        "    const zx = this.z.x; const zy = this.z.y; const zz = this.z.z;",
        "    const trace = xx + yy + zz;",
        "    if (trace > 0) { const s = Math.sqrt(trace + 1) * 2; return new GdQuaternion((yz - zy) / s, (zx - xz) / s, (xy - yx) / s, 0.25 * s); }",
        "    if (xx > yy && xx > zz) { const s = Math.sqrt(1 + xx - yy - zz) * 2; return new GdQuaternion(0.25 * s, (yx + xy) / s, (zx + xz) / s, (yz - zy) / s); }",
        "    if (yy > zz) { const s = Math.sqrt(1 + yy - xx - zz) * 2; return new GdQuaternion((yx + xy) / s, 0.25 * s, (zy + yz) / s, (zx - xz) / s); }",
        "    const s = Math.sqrt(1 + zz - xx - yy) * 2;",
        "    return new GdQuaternion((zx + xz) / s, (zy + yz) / s, 0.25 * s, (xy - yx) / s);",
        "  }",
        "  static fromQuaternion(q: GdQuaternion): $GdBasis {",
        "    const x = q.x; const y = q.y; const z = q.z; const w = q.w;",
        "    const xx = x * x; const yy = y * y; const zz = z * z;",
        "    const xy = x * y; const xz = x * z; const yz = y * z;",
        "    const wx = w * x; const wy = w * y; const wz = w * z;",
        "    return new $GdBasis(new GdVector3(1 - 2 * (yy + zz), 2 * (xy + wz), 2 * (xz - wy)), new GdVector3(2 * (xy - wz), 1 - 2 * (xx + zz), 2 * (yz + wx)), new GdVector3(2 * (xz + wy), 2 * (yz - wx), 1 - 2 * (xx + yy)));",
        "  }",
        "  slerp(to: $GdBasis, weight: number): $GdBasis {",
        "    const fromQ = this.getRotationQuaternion();",
        "    const toQ = to.getRotationQuaternion();",
        "    const basis = $GdBasis.fromQuaternion(fromQ.slerp(toQ, weight));",
        "    return basis.scaled(this.getScale().lerp(to.getScale(), weight));",
        "  }",
        "  isEqualApprox(other: $GdBasis): boolean { return this.x.isEqualApprox(other.x) && this.y.isEqualApprox(other.y) && this.z.isEqualApprox(other.z); }",
        "  isFinite(): boolean { return this.x.isFinite() && this.y.isFinite() && this.z.isFinite(); }",
        "  static fromScale(scale: GdVector3): $GdBasis { return new $GdBasis(new GdVector3(scale.x, 0, 0), new GdVector3(0, scale.y, 0), new GdVector3(0, 0, scale.z)); }",
        "  static fromEuler(euler: GdVector3, order = 2): $GdBasis {",
        "    const cx = Math.cos(euler.x); const sx = Math.sin(euler.x);",
        "    const cy = Math.cos(euler.y); const sy = Math.sin(euler.y);",
        "    const cz = Math.cos(euler.z); const sz = Math.sin(euler.z);",
        "    const rx = new $GdBasis(new GdVector3(1, 0, 0), new GdVector3(0, cx, sx), new GdVector3(0, -sx, cx));",
        "    const ry = new $GdBasis(new GdVector3(cy, 0, -sy), new GdVector3(0, 1, 0), new GdVector3(sy, 0, cy));",
        "    const rz = new $GdBasis(new GdVector3(cz, sz, 0), new GdVector3(-sz, cz, 0), new GdVector3(0, 0, 1));",
        "    if (order === 1) return rx.mulBasis(rz).mulBasis(ry);",
        "    if (order === 2) return ry.mulBasis(rx).mulBasis(rz);",
        "    if (order === 3) return ry.mulBasis(rz).mulBasis(rx);",
        "    if (order === 4) return rz.mulBasis(rx).mulBasis(ry);",
        "    if (order === 5) return rz.mulBasis(ry).mulBasis(rx);",
        "    return rx.mulBasis(ry).mulBasis(rz);",
        "  }",
        "  static lookAtDirection(direction: GdVector3, up: GdVector3, useModelFront: boolean): $GdBasis {",
        "    if (direction.lengthSquared() === 0) return new $GdBasis();",
        "    const unit = direction.normalized();",
        "    const z = useModelFront ? unit : unit.negate();",
        "    let x = up.cross(z);",
        "    if (x.lengthSquared() < 0.0000001) x = new GdVector3(1, 0, 0);",
        "    x = x.normalized();",
        "    const y = z.cross(x).normalized();",
        "    return new $GdBasis(x, y, z);",
        "  }",
        "  static lookingAt(target: GdVector3, up: GdVector3 = new GdVector3(0, 1, 0), useModelFront = false): $GdBasis { return $GdBasis.lookAtDirection(target, up, useModelFront); }",
        "  rotated(axis: GdVector3, angle: number): $GdBasis { return new $GdBasis(axis, angle).mulBasis(this); }",
        "  orthonormalized(): $GdBasis {",
        "    const nx = this.x.normalized();",
        "    const ny = this.y.sub(nx.scale(nx.dot(this.y))).normalized();",
        "    let nz = this.z.sub(nx.scale(nx.dot(this.z))).sub(ny.scale(ny.dot(this.z))).normalized();",
        "    if (this.determinant() < 0) nz = nz.negate();",
        "    return new $GdBasis(nx, ny, nz);",
        "  }",
        "}",
        "",
      ]
    : [];
  const aabbHelper = sets.customMathKinds.has("aabb")
    ? [
        "class $GdAABB {",
        "  position: GdVector3;",
        "  size: GdVector3;",
        "  constructor(a?: $GdAABB | GdVector3, b?: GdVector3) {",
        "    if (a === undefined) {",
        "      this.position = new GdVector3(0, 0, 0);",
        "      this.size = new GdVector3(0, 0, 0);",
        "      return;",
        "    }",
        "    if (a instanceof $GdAABB) {",
        "      this.position = a.position.copy();",
        "      this.size = a.size.copy();",
        "      return;",
        "    }",
        "    if (a instanceof GdVector3 && b !== undefined) {",
        "      this.position = a.copy();",
        "      this.size = b.copy();",
        "      return;",
        "    }",
        "    this.position = new GdVector3(0, 0, 0);",
        "    this.size = new GdVector3(0, 0, 0);",
        "  }",
        "  copy(): $GdAABB { return new $GdAABB(this.position.copy(), this.size.copy()); }",
        "  equals(other: $GdAABB): boolean { return this.position.equals(other.position) && this.size.equals(other.size); }",
        "  toPrintString(): string { return \"[P: \" + this.position.toPrintString() + \", S: \" + this.size.toPrintString() + \"]\"; }",
        "  toKeyString(): string { return [this.position.x, this.position.y, this.position.z, this.size.x, this.size.y, this.size.z].map(String).join(\",\"); }",
        "  static fromKeyString(key: string): $GdAABB { const p = key.split(\",\").map(Number); return new $GdAABB(new GdVector3(p[0] ?? 0, p[1] ?? 0, p[2] ?? 0), new GdVector3(p[3] ?? 0, p[4] ?? 0, p[5] ?? 0)); }",
        "  getCenter(): GdVector3 { return this.position.add(this.size.scale(0.5)); }",
        "  getVolume(): number { return Math.fround(this.size.x * this.size.y * this.size.z); }",
        "  hasPoint(point: GdVector3): boolean { return point.x >= this.position.x && point.x <= this.position.x + this.size.x && point.y >= this.position.y && point.y <= this.position.y + this.size.y && point.z >= this.position.z && point.z <= this.position.z + this.size.z; }",
        "  intersects(other: $GdAABB): boolean { const end = this.position.add(this.size); const otherEnd = other.position.add(other.size); return this.position.x < otherEnd.x && end.x > other.position.x && this.position.y < otherEnd.y && end.y > other.position.y && this.position.z < otherEnd.z && end.z > other.position.z; }",
        "  encloses(other: $GdAABB): boolean { const end = this.position.add(this.size); const otherEnd = other.position.add(other.size); return other.position.x >= this.position.x && other.position.y >= this.position.y && other.position.z >= this.position.z && otherEnd.x <= end.x && otherEnd.y <= end.y && otherEnd.z <= end.z; }",
        "  merge(other: $GdAABB): $GdAABB {",
        "    const end = this.position.add(this.size);",
        "    const otherEnd = other.position.add(other.size);",
        "    const min = new GdVector3(Math.min(this.position.x, other.position.x), Math.min(this.position.y, other.position.y), Math.min(this.position.z, other.position.z));",
        "    const max = new GdVector3(Math.max(end.x, otherEnd.x), Math.max(end.y, otherEnd.y), Math.max(end.z, otherEnd.z));",
        "    return new $GdAABB(min, max.sub(min));",
        "  }",
        "  expand(point: GdVector3): $GdAABB { return this.merge(new $GdAABB(point, new GdVector3(0, 0, 0))); }",
        "  intersection(other: $GdAABB): $GdAABB { if (!this.intersects(other)) return new $GdAABB(); const min = new GdVector3(Math.max(this.position.x, other.position.x), Math.max(this.position.y, other.position.y), Math.max(this.position.z, other.position.z)); const end = this.position.add(this.size); const otherEnd = other.position.add(other.size); const max = new GdVector3(Math.min(end.x, otherEnd.x), Math.min(end.y, otherEnd.y), Math.min(end.z, otherEnd.z)); return new $GdAABB(min, max.sub(min)); }",
        "  grow(amount: number): $GdAABB { const delta = new GdVector3(amount, amount, amount); return new $GdAABB(this.position.sub(delta), this.size.add(delta.scale(2))); }",
        "  abs(): $GdAABB { const end = this.position.add(this.size); const min = new GdVector3(Math.min(this.position.x, end.x), Math.min(this.position.y, end.y), Math.min(this.position.z, end.z)); const max = new GdVector3(Math.max(this.position.x, end.x), Math.max(this.position.y, end.y), Math.max(this.position.z, end.z)); return new $GdAABB(min, max.sub(min)); }",
        "  isEqualApprox(other: $GdAABB): boolean { return this.position.isEqualApprox(other.position) && this.size.isEqualApprox(other.size); }",
        "  isFinite(): boolean { return this.position.isFinite() && this.size.isFinite(); }",
        "  hasVolume(): boolean { return this.size.x > 0 && this.size.y > 0 && this.size.z > 0; }",
        "  hasSurface(): boolean { return this.size.x !== 0 || this.size.y !== 0 || this.size.z !== 0; }",
        "  getSupport(direction: GdVector3): GdVector3 { return new GdVector3(direction.x > 0 ? this.position.x + this.size.x : this.position.x, direction.y > 0 ? this.position.y + this.size.y : this.position.y, direction.z > 0 ? this.position.z + this.size.z : this.position.z); }",
        "  getLongestAxisIndex(): number { const s = [this.size.x, this.size.y, this.size.z]; let axis = 0; for (let i = 1; i < 3; i += 1) { if ((s[i] ?? 0) > (s[axis] ?? 0)) axis = i; } return axis; }",
        "  getLongestAxis(): GdVector3 { const axis = this.getLongestAxisIndex(); return axis === 0 ? new GdVector3(1, 0, 0) : axis === 1 ? new GdVector3(0, 1, 0) : new GdVector3(0, 0, 1); }",
        "  getLongestAxisSize(): number { const axis = this.getLongestAxisIndex(); return axis === 0 ? this.size.x : axis === 1 ? this.size.y : this.size.z; }",
        "  getShortestAxisIndex(): number { const s = [this.size.x, this.size.y, this.size.z]; let axis = 0; for (let i = 1; i < 3; i += 1) { if ((s[i] ?? 0) < (s[axis] ?? 0)) axis = i; } return axis; }",
        "  getShortestAxis(): GdVector3 { const axis = this.getShortestAxisIndex(); return axis === 0 ? new GdVector3(1, 0, 0) : axis === 1 ? new GdVector3(0, 1, 0) : new GdVector3(0, 0, 1); }",
        "  getShortestAxisSize(): number { const axis = this.getShortestAxisIndex(); return axis === 0 ? this.size.x : axis === 1 ? this.size.y : this.size.z; }",
        "  getEndpoint(index: number): GdVector3 { const end = this.position.add(this.size); return new GdVector3((index & 4) !== 0 ? end.x : this.position.x, (index & 2) !== 0 ? end.y : this.position.y, (index & 1) !== 0 ? end.z : this.position.z); }",
        "  intersectsPlane(plane: GdPlane): boolean { const n = plane.normal; const base = n.dot(this.position) - plane.d; const dx = n.x * this.size.x; const dy = n.y * this.size.y; const dz = n.z * this.size.z; const min = base + Math.min(0, dx) + Math.min(0, dy) + Math.min(0, dz); const max = base + Math.max(0, dx) + Math.max(0, dy) + Math.max(0, dz); return min <= 0 && max >= 0; }",
        "  intersectsRay(from: GdVector3, direction: GdVector3): { readonly kind: \"vector3\"; readonly value: GdVector3 } | { readonly kind: \"null\" } { return this.intersectRaySegment(from, direction, false); }",
        "  intersectsSegment(from: GdVector3, to: GdVector3): { readonly kind: \"vector3\"; readonly value: GdVector3 } | { readonly kind: \"null\" } { return this.intersectRaySegment(from, to.sub(from), true); }",
        "  intersectRaySegment(from: GdVector3, direction: GdVector3, segment: boolean): { readonly kind: \"vector3\"; readonly value: GdVector3 } | { readonly kind: \"null\" } {",
        "    let tmin = segment ? 0 : -Infinity;",
        "    let tmax = segment ? 1 : Infinity;",
        "    const pos = [this.position.x, this.position.y, this.position.z];",
        "    const size = [this.size.x, this.size.y, this.size.z];",
        "    const origin = [from.x, from.y, from.z];",
        "    const dir = [direction.x, direction.y, direction.z];",
        "    for (let i = 0; i < 3; i += 1) {",
        "      const d = dir[i] ?? 0;",
        "      const o = origin[i] ?? 0;",
        "      const lo = pos[i] ?? 0;",
        "      const hi = lo + (size[i] ?? 0);",
        "      if (Math.abs(d) < 1e-12) {",
        "        if (o < lo || o > hi) return { kind: \"null\" };",
        "        continue;",
        "      }",
        "      let t1 = (lo - o) / d;",
        "      let t2 = (hi - o) / d;",
        "      if (t1 > t2) { const tmp = t1; t1 = t2; t2 = tmp; }",
        "      if (t1 > tmin) tmin = t1;",
        "      if (t2 < tmax) tmax = t2;",
        "      if (tmin > tmax) return { kind: \"null\" };",
        "    }",
        "    if (tmax < 0 || tmin > tmax) return { kind: \"null\" };",
        "    const t = tmin < 0 ? 0 : tmin;",
        "    return { kind: \"vector3\", value: from.add(direction.scale(t)) };",
        "  }",
        "}",
        "",
      ]
    : [];
  const transform3dHelper = sets.customMathKinds.has("transform3d")
    ? [
        "class $GdTransform3D {",
        "  basis: $GdBasis;",
        "  origin: GdVector3;",
        "  constructor(a?: $GdTransform3D | $GdBasis | GdVector3, b?: GdVector3, c?: GdVector3, d?: GdVector3) {",
        "    if (a === undefined) {",
        "      this.basis = new $GdBasis();",
        "      this.origin = new GdVector3(0, 0, 0);",
        "      return;",
        "    }",
        "    if (a instanceof $GdTransform3D) {",
        "      this.basis = a.basis.copy();",
        "      this.origin = a.origin.copy();",
        "      return;",
        "    }",
        "    if (a instanceof $GdBasis && b instanceof GdVector3) {",
        "      this.basis = a.copy();",
        "      this.origin = b.copy();",
        "      return;",
        "    }",
        "    if (a instanceof GdVector3 && b instanceof GdVector3 && c instanceof GdVector3 && d instanceof GdVector3) {",
        "      this.basis = new $GdBasis(a, b, c);",
        "      this.origin = d.copy();",
        "      return;",
        "    }",
        "    this.basis = new $GdBasis();",
        "    this.origin = new GdVector3(0, 0, 0);",
        "  }",
        "  copy(): $GdTransform3D { return new $GdTransform3D(this.basis.copy(), this.origin.copy()); }",
        "  equals(other: $GdTransform3D): boolean { return this.basis.equals(other.basis) && this.origin.equals(other.origin); }",
        "  toPrintString(): string { return \"[X: \" + this.basis.x.toPrintString() + \", Y: \" + this.basis.y.toPrintString() + \", Z: \" + this.basis.z.toPrintString() + \", O: \" + this.origin.toPrintString() + \"]\"; }",
        "  toKeyString(): string { return [this.basis.x.x, this.basis.x.y, this.basis.x.z, this.basis.y.x, this.basis.y.y, this.basis.y.z, this.basis.z.x, this.basis.z.y, this.basis.z.z, this.origin.x, this.origin.y, this.origin.z].map(String).join(\",\"); }",
        "  static fromKeyString(key: string): $GdTransform3D { const p = key.split(\",\").map(Number); return new $GdTransform3D(new $GdBasis(new GdVector3(p[0] ?? 0, p[1] ?? 0, p[2] ?? 0), new GdVector3(p[3] ?? 0, p[4] ?? 0, p[5] ?? 0), new GdVector3(p[6] ?? 0, p[7] ?? 0, p[8] ?? 0)), new GdVector3(p[9] ?? 0, p[10] ?? 0, p[11] ?? 0)); }",
        "  xform(v: GdVector3): GdVector3 { return this.basis.mulVector(v).add(this.origin); }",
        "  basisXform(v: GdVector3): GdVector3 { return this.basis.mulVector(v); }",
        "  basisXformInv(v: GdVector3): GdVector3 { return this.basis.transposed().mulVector(v); }",
        "  inverse(): $GdTransform3D { const invBasis = this.basis.transposed(); return new $GdTransform3D(invBasis, invBasis.mulVector(this.origin.negate())); }",
        "  affineInverse(): $GdTransform3D { const invBasis = this.basis.inverse(); return new $GdTransform3D(invBasis, invBasis.mulVector(this.origin.negate())); }",
        "  orthonormalized(): $GdTransform3D { return new $GdTransform3D(this.basis.orthonormalized(), this.origin.copy()); }",
        "  rotated(axis: GdVector3, angle: number): $GdTransform3D { const $r = new $GdBasis(axis, angle); return new $GdTransform3D($r.mulBasis(this.basis), $r.mulVector(this.origin)); }",
        "  rotatedLocal(axis: GdVector3, angle: number): $GdTransform3D { const $r = new $GdBasis(axis, angle); return new $GdTransform3D(this.basis.mulBasis($r), this.origin.copy()); }",
        "  scaled(scale: GdVector3): $GdTransform3D { return new $GdTransform3D(this.basis.scaled(scale), this.origin.mul(scale)); }",
        "  scaledLocal(scale: GdVector3): $GdTransform3D { return new $GdTransform3D(this.basis.scaled(scale), this.origin.copy()); }",
        "  translated(offset: GdVector3): $GdTransform3D { return new $GdTransform3D(this.basis.copy(), this.origin.add(offset)); }",
        "  translatedLocal(offset: GdVector3): $GdTransform3D { return new $GdTransform3D(this.basis.copy(), this.origin.add(this.basis.mulVector(offset))); }",
        "  lookingAt(target: GdVector3, up: GdVector3 = new GdVector3(0, 1, 0), useModelFront = false): $GdTransform3D { return new $GdTransform3D($GdBasis.lookAtDirection(target.sub(this.origin), up, useModelFront), this.origin.copy()); }",
        "  interpolateWith(other: $GdTransform3D, weight: number): $GdTransform3D { return new $GdTransform3D(this.basis.slerp(other.basis, weight), this.origin.lerp(other.origin, Math.fround(weight))); }",
        "  isEqualApprox(other: $GdTransform3D): boolean { return this.basis.x.isEqualApprox(other.basis.x) && this.basis.y.isEqualApprox(other.basis.y) && this.basis.z.isEqualApprox(other.basis.z) && this.origin.isEqualApprox(other.origin); }",
        "  isFinite(): boolean { return this.basis.x.isFinite() && this.basis.y.isFinite() && this.basis.z.isFinite() && this.origin.isFinite(); }",
        "  mulTransform(other: $GdTransform3D): $GdTransform3D { return new $GdTransform3D(this.basis.mulBasis(other.basis), this.xform(other.origin)); }",
        "  mulAabb(box: $GdAABB): $GdAABB {",
        "    const p = box.position;",
        "    const s = box.size;",
        "    let minX = Infinity; let minY = Infinity; let minZ = Infinity;",
        "    let maxX = -Infinity; let maxY = -Infinity; let maxZ = -Infinity;",
        "    for (let i = 0; i < 8; i += 1) {",
        "      const corner = this.xform(new GdVector3(p.x + (i & 1 ? s.x : 0), p.y + (i & 2 ? s.y : 0), p.z + (i & 4 ? s.z : 0)));",
        "      if (corner.x < minX) minX = corner.x; if (corner.x > maxX) maxX = corner.x;",
        "      if (corner.y < minY) minY = corner.y; if (corner.y > maxY) maxY = corner.y;",
        "      if (corner.z < minZ) minZ = corner.z; if (corner.z > maxZ) maxZ = corner.z;",
        "    }",
        "    return new $GdAABB(new GdVector3(minX, minY, minZ), new GdVector3(maxX - minX, maxY - minY, maxZ - minZ));",
        "  }",
        "}",
        "",
      ]
    : [];
  const projectionHelper = sets.customMathKinds.has("projection")
    ? [
        "class $GdProjection {",
        "  x: GdVector4;",
        "  y: GdVector4;",
        "  z: GdVector4;",
        "  w: GdVector4;",
        "  constructor(a?: $GdProjection | GdVector4, b?: GdVector4, c?: GdVector4, d?: GdVector4) {",
        "    if (a === undefined) {",
        "      this.x = new GdVector4(1, 0, 0, 0);",
        "      this.y = new GdVector4(0, 1, 0, 0);",
        "      this.z = new GdVector4(0, 0, 1, 0);",
        "      this.w = new GdVector4(0, 0, 0, 1);",
        "      return;",
        "    }",
        "    if (a instanceof $GdProjection) {",
        "      this.x = a.x.copy();",
        "      this.y = a.y.copy();",
        "      this.z = a.z.copy();",
        "      this.w = a.w.copy();",
        "      return;",
        "    }",
        "    if (a instanceof GdVector4 && b instanceof GdVector4 && c instanceof GdVector4 && d instanceof GdVector4) {",
        "      this.x = a.copy();",
        "      this.y = b.copy();",
        "      this.z = c.copy();",
        "      this.w = d.copy();",
        "      return;",
        "    }",
        "    this.x = new GdVector4(1, 0, 0, 0);",
        "    this.y = new GdVector4(0, 1, 0, 0);",
        "    this.z = new GdVector4(0, 0, 1, 0);",
        "    this.w = new GdVector4(0, 0, 0, 1);",
        "  }",
        "  copy(): $GdProjection { return new $GdProjection(this.x.copy(), this.y.copy(), this.z.copy(), this.w.copy()); }",
        "  equals(other: $GdProjection): boolean { return this.x.equals(other.x) && this.y.equals(other.y) && this.z.equals(other.z) && this.w.equals(other.w); }",
        "  toPrintString(): string { return \"[X: \" + this.x.toPrintString() + \", Y: \" + this.y.toPrintString() + \", Z: \" + this.z.toPrintString() + \", W: \" + this.w.toPrintString() + \"]\"; }",
        "  toKeyString(): string { return [this.x.x, this.x.y, this.x.z, this.x.w, this.y.x, this.y.y, this.y.z, this.y.w, this.z.x, this.z.y, this.z.z, this.z.w, this.w.x, this.w.y, this.w.z, this.w.w].map(String).join(\",\"); }",
        "  static fromKeyString(key: string): $GdProjection { const p = key.split(\",\").map(Number); return new $GdProjection(new GdVector4(p[0] ?? 0, p[1] ?? 0, p[2] ?? 0, p[3] ?? 0), new GdVector4(p[4] ?? 0, p[5] ?? 0, p[6] ?? 0, p[7] ?? 0), new GdVector4(p[8] ?? 0, p[9] ?? 0, p[10] ?? 0, p[11] ?? 0), new GdVector4(p[12] ?? 0, p[13] ?? 0, p[14] ?? 0, p[15] ?? 0)); }",
        "  xform(v: GdVector4): GdVector4 { return this.x.scale(v.x).add(this.y.scale(v.y)).add(this.z.scale(v.z)).add(this.w.scale(v.w)); }",
        "  mulProjection(other: $GdProjection): $GdProjection { return new $GdProjection(this.xform(other.x), this.xform(other.y), this.xform(other.z), this.xform(other.w)); }",
        "  flippedY(): $GdProjection { return new $GdProjection(this.x.copy(), this.y.negate(), this.z.copy(), this.w.copy()); }",
        "  getAspect(): number { return Math.fround(this.y.y / this.x.x); }",
        "  jitterOffseted(offset: GdVector2): $GdProjection { return new $GdProjection(this.x.copy(), this.y.copy(), this.z.copy(), new GdVector4(this.w.x + offset.x, this.w.y + offset.y, this.w.z, this.w.w)); }",
        "  getFarPlaneHalfExtents(): GdVector2 { const $d = this.w.z / (this.z.z + 1); return new GdVector2($d / this.x.x, $d / this.y.y); }",
        "  isOrthogonal(): boolean { return Math.abs(this.w.w - 1) <= 0.00001; }",
        "  getZNear(): number { if (this.isOrthogonal()) return Math.fround((this.w.z + 1) / this.z.z); return Math.fround(this.w.z / Math.fround(this.z.z - 1)); }",
        "  getZFar(): number { if (this.isOrthogonal()) return Math.fround((this.w.z - 1) / this.z.z); return Math.fround(this.w.z / Math.fround(this.z.z + 1)); }",
        "  getFov(): number { return Math.fround(2 * Math.atan(1 / this.x.x) * 180 / Math.PI); }",
        "  getViewportHalfExtents(): GdVector2 { if (this.isOrthogonal()) return new GdVector2(1 / this.x.x, 1 / this.y.y); const $n = this.getZNear(); return new GdVector2($n / this.x.x, $n / this.y.y); }",
        "  getPixelsPerMeter(forPixelWidth: number): number { const $w = Math.trunc(forPixelWidth); return Math.trunc($w / (2 * this.getViewportHalfExtents().x)); }",
        "  getLodMultiplier(): number { return Math.fround(2 / this.x.x); }",
        "  perspectiveZnearAdjusted(newZnear: number): $GdProjection { const $f = this.getZFar(); const $n = Math.fround(newZnear); const $wz = Math.fround(-2 * $f * $n / ($f - $n)); return new $GdProjection(this.x.copy(), this.y.copy(), new GdVector4(0, 0, $wz / $n + 1, -1), new GdVector4(0, 0, $wz, 0)); }",
        "  getProjectionPlane(index: number): GdPlane {",
        "    const r0 = [this.x.x, this.y.x, this.z.x, this.w.x];",
        "    const r1 = [this.x.y, this.y.y, this.z.y, this.w.y];",
        "    const r2 = [this.x.z, this.y.z, this.z.z, this.w.z];",
        "    const r3 = [this.x.w, this.y.w, this.z.w, this.w.w];",
        "    let $s: number[];",
        "    if (index === 0) $s = [-(r2[0] ?? 0) - (r3[0] ?? 0), -(r2[1] ?? 0) - (r3[1] ?? 0), -(r2[2] ?? 0) - (r3[2] ?? 0), -(r2[3] ?? 0) - (r3[3] ?? 0)];",
        "    else if (index === 1) $s = [(r2[0] ?? 0) - (r3[0] ?? 0), (r2[1] ?? 0) - (r3[1] ?? 0), (r2[2] ?? 0) - (r3[2] ?? 0), (r2[3] ?? 0) - (r3[3] ?? 0)];",
        "    else if (index === 2) $s = [-(r0[0] ?? 0) - (r3[0] ?? 0), -(r0[1] ?? 0) - (r3[1] ?? 0), -(r0[2] ?? 0) - (r3[2] ?? 0), -(r0[3] ?? 0) - (r3[3] ?? 0)];",
        "    else if (index === 3) $s = [(r1[0] ?? 0) - (r3[0] ?? 0), (r1[1] ?? 0) - (r3[1] ?? 0), (r1[2] ?? 0) - (r3[2] ?? 0), (r1[3] ?? 0) - (r3[3] ?? 0)];",
        "    else if (index === 4) $s = [(r0[0] ?? 0) - (r3[0] ?? 0), (r0[1] ?? 0) - (r3[1] ?? 0), (r0[2] ?? 0) - (r3[2] ?? 0), (r0[3] ?? 0) - (r3[3] ?? 0)];",
        "    else if (index === 5) $s = [-(r1[0] ?? 0) - (r3[0] ?? 0), -(r1[1] ?? 0) - (r3[1] ?? 0), -(r1[2] ?? 0) - (r3[2] ?? 0), -(r1[3] ?? 0) - (r3[3] ?? 0)];",
        "    else throw new RangeError(\"Projection plane index out of range\");",
        "    const $len = Math.hypot($s[0] ?? 0, $s[1] ?? 0, $s[2] ?? 0);",
        "    if ($len === 0) return new GdPlane();",
        "    return new GdPlane(new GdVector3(($s[0] ?? 0) / $len, ($s[1] ?? 0) / $len, ($s[2] ?? 0) / $len), -($s[3] ?? 0) / $len);",
        "  }",
        "  inverse(): $GdProjection {",
        "    const m: number[][] = [[this.x.x, this.y.x, this.z.x, this.w.x], [this.x.y, this.y.y, this.z.y, this.w.y], [this.x.z, this.y.z, this.z.z, this.w.z], [this.x.w, this.y.w, this.z.w, this.w.w]];",
        "    const inv: number[][] = [[1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1]];",
        "    for (let col = 0; col < 4; col += 1) {",
        "      let pivot = col; let best = Math.abs(m[col]?.[col] ?? 0);",
        "      for (let row = col + 1; row < 4; row += 1) { const val = Math.abs(m[row]?.[col] ?? 0); if (val > best) { best = val; pivot = row; } }",
        "      if (best < 0.000000000001) return new $GdProjection();",
        "      if (pivot !== col) { const tm = m[col] ?? []; m[col] = m[pivot] ?? []; m[pivot] = tm; const ti = inv[col] ?? []; inv[col] = inv[pivot] ?? []; inv[pivot] = ti; }",
        "      const diag = m[col]?.[col] ?? 1; const mrow = m[col] ?? []; const irow = inv[col] ?? [];",
        "      for (let j = 0; j < 4; j += 1) { mrow[j] = (mrow[j] ?? 0) / diag; irow[j] = (irow[j] ?? 0) / diag; }",
        "      for (let row = 0; row < 4; row += 1) { if (row === col) continue; const rr = m[row] ?? []; const ir = inv[row] ?? []; const factor = rr[col] ?? 0; if (factor === 0) continue; for (let j = 0; j < 4; j += 1) { rr[j] = (rr[j] ?? 0) - factor * (mrow[j] ?? 0); ir[j] = (ir[j] ?? 0) - factor * (irow[j] ?? 0); } }",
        "    }",
        "    const $clean = (v: number): number => Math.abs(v) < 0.000000001 ? 0 : v;",
        "    const $invCol = (c: number): GdVector4 => new GdVector4($clean(inv[0]?.[c] ?? 0), $clean(inv[1]?.[c] ?? 0), $clean(inv[2]?.[c] ?? 0), $clean(inv[3]?.[c] ?? 0));",
        "    return new $GdProjection($invCol(0), $invCol(1), $invCol(2), $invCol(3));",
        "  }",
        "  static getFovy(fovx: number, aspect: number): number { return Math.fround(2 * Math.atan(Math.tan(fovx * Math.PI / 360) * aspect) * 180 / Math.PI); }",
        "  static orthogonalAspect(size: number, aspect: number, zNear: number, zFar: number): $GdProjection { return new $GdProjection(new GdVector4(2 / (size * aspect), 0, 0, 0), new GdVector4(0, 2 / size, 0, 0), new GdVector4(0, 0, -2 / (zFar - zNear), 0), new GdVector4(0, 0, -(zFar + zNear) / (zFar - zNear), 1)); }",
        "  static frustumAspect(size: number, aspect: number, offset: GdVector2, zNear: number, zFar: number, flipFov = false): $GdProjection { const $w = flipFov ? size : size * aspect; const $h = flipFov ? size / aspect : size; return $GdProjection.frustum(-$w / 2 + offset.x, $w / 2 + offset.x, -$h / 2 + offset.y, $h / 2 + offset.y, zNear, zFar); }",
        "  static fitAabb(box: $GdAABB): $GdProjection { const $s = box.size; const $c = box.getCenter(); return new $GdProjection(new GdVector4(2 / $s.x, 0, 0, 0), new GdVector4(0, 2 / $s.y, 0, 0), new GdVector4(0, 0, 2 / $s.z, 0), new GdVector4(-2 * $c.x / $s.x, -2 * $c.y / $s.y, -2 * $c.z / $s.z, 1)); }",
        "  static perspectiveHmd(fovy: number, aspect: number, zNear: number, zFar: number, flipFov: boolean, eye: number, intraocularDist: number, convergenceDist: number): $GdProjection { const $base = $GdProjection.perspective(fovy, aspect, zNear, zFar, flipFov); const $sign = eye === 1 ? 1 : eye === 2 ? -1 : 0; if ($sign === 0) return $base; const $shift = $sign * (intraocularDist * 0.5 / convergenceDist) * $base.x.x; return new $GdProjection($base.x.copy(), $base.y.copy(), new GdVector4($shift, $base.z.y, $base.z.z, $base.z.w), new GdVector4($shift * 2, $base.w.y, $base.w.z, $base.w.w)); }",
        "  static forHmd(eye: number, aspect: number, intraocularDist: number, displayWidth: number, displayToLens: number, oversample: number, zNear: number, zFar: number): $GdProjection { if (eye !== 1 && eye !== 2) return new $GdProjection(); const $sign = eye === 1 ? 1 : -1; const $x = (4 * displayToLens / displayWidth) / oversample; const $y = $x * aspect; const $zx = $sign * (intraocularDist - displayWidth * 0.5) * 2 / (displayWidth * oversample); return new $GdProjection(new GdVector4($x, 0, 0, 0), new GdVector4(0, $y, 0, 0), new GdVector4($zx, 0, -(zFar + zNear) / (zFar - zNear), -1), new GdVector4(0, 0, -2 * zFar * zNear / (zFar - zNear), 0)); }",
        "  static lightAtlasRect(rect: GdRect2): $GdProjection { const $p = rect.getPosition(); const $s = rect.getSize(); return new $GdProjection(new GdVector4($s.x, 0, 0, 0), new GdVector4(0, $s.y, 0, 0), new GdVector4(0, 0, 1, 0), new GdVector4($p.x, $p.y, 0, 1)); }",
        "  static depthCorrection(flipY: boolean): $GdProjection { return new $GdProjection(new GdVector4(1, 0, 0, 0), new GdVector4(0, flipY ? -1 : 1, 0, 0), new GdVector4(0, 0, -0.5, 0), new GdVector4(0, 0, 0.5, 1)); }",
        "  static orthogonal(left: number, right: number, bottom: number, top: number, zNear: number, zFar: number): $GdProjection { return new $GdProjection(new GdVector4(2 / (right - left), 0, 0, 0), new GdVector4(0, 2 / (top - bottom), 0, 0), new GdVector4(0, 0, -2 / (zFar - zNear), 0), new GdVector4(-(right + left) / (right - left), -(top + bottom) / (top - bottom), -(zFar + zNear) / (zFar - zNear), 1)); }",
        "  static perspective(fovy: number, aspect: number, zNear: number, zFar: number, flipFov: boolean): $GdProjection { const $y = 1 / Math.tan((fovy * Math.PI) / 360); const $x = flipFov ? $y : $y / aspect; const $yy = flipFov ? $y * aspect : $y; return new $GdProjection(new GdVector4($x, 0, 0, 0), new GdVector4(0, $yy, 0, 0), new GdVector4(0, 0, -(zFar + zNear) / (zFar - zNear), -1), new GdVector4(0, 0, -2 * zFar * zNear / (zFar - zNear), 0)); }",
        "  static frustum(left: number, right: number, bottom: number, top: number, zNear: number, zFar: number): $GdProjection { return new $GdProjection(new GdVector4(2 * zNear / (right - left), 0, 0, 0), new GdVector4(0, 2 * zNear / (top - bottom), 0, 0), new GdVector4((right + left) / (right - left), (top + bottom) / (top - bottom), -(zFar + zNear) / (zFar - zNear), -1), new GdVector4(0, 0, -2 * zFar * zNear / (zFar - zNear), 0)); }",
        "  determinant(): number {",
        "    const a00 = this.x.x; const a01 = this.y.x; const a02 = this.z.x; const a03 = this.w.x;",
        "    const a10 = this.x.y; const a11 = this.y.y; const a12 = this.z.y; const a13 = this.w.y;",
        "    const a20 = this.x.z; const a21 = this.y.z; const a22 = this.z.z; const a23 = this.w.z;",
        "    const a30 = this.x.w; const a31 = this.y.w; const a32 = this.z.w; const a33 = this.w.w;",
        "    const s0 = a00 * a11 - a01 * a10;",
        "    const s1 = a00 * a12 - a02 * a10;",
        "    const s2 = a00 * a13 - a03 * a10;",
        "    const s3 = a01 * a12 - a02 * a11;",
        "    const s4 = a01 * a13 - a03 * a11;",
        "    const s5 = a02 * a13 - a03 * a12;",
        "    const c5 = a22 * a33 - a23 * a32;",
        "    const c4 = a21 * a33 - a23 * a31;",
        "    const c3 = a21 * a32 - a22 * a31;",
        "    const c2 = a20 * a33 - a23 * a30;",
        "    const c1 = a20 * a32 - a22 * a30;",
        "    const c0 = a20 * a31 - a21 * a30;",
        "    return Math.fround(s0 * c5 - s1 * c4 + s2 * c3 + s3 * c2 - s4 * c1 + s5 * c0);",
        "  }",
        "}",
        "",
      ]
    : [];
  const variantLenHelper = sets.variantLenHelper
    ? [
        "function $variantLen(value: Variant): number {",
        "  if (value.kind === \"string\") return [...value.value].length;",
        "  if (value.kind === \"array\" || value.kind === \"dict\" || value.kind === \"packed\") return value.value.size();",
        "  throw new Error(\"len expects a String, Array, Dictionary or packed array\");",
        "}",
        "",
      ]
    : [];
  const callableHashHelper = sets.callableHashHelper
    ? [
        "const $callableHashIds = new Map<object, number>();",
        "let $callableHashNext = 1;",
        "function $callableHash(value: object | null | undefined): number {",
        "  if (value === null || value === undefined) return 0;",
        "  let $id = $callableHashIds.get(value);",
        "  if ($id === undefined) {",
        "    $id = $callableHashNext;",
        "    $callableHashNext += 1;",
        "    $callableHashIds.set(value, $id);",
        "  }",
        "  return $id;",
        "}",
        "",
      ]
    : [];
  const variantFormatHelpers = sets.variantFormatHelpers
    ? [
        "function $toVariantArray(array: GdArray): Variant[] {",
        "  const kind = array.elementKind;",
        "  const values = array.values();",
        "  if (kind === \"Variant\") return values.map((item) => item as Variant);",
        "  if (kind === \"int\") return values.map((item) => variantInt(Number(item)));",
        "  if (kind === \"float\") return values.map((item) => variantFloat(Number(item)));",
        "  if (kind === \"String\") return values.map((item) => variantString(String(item)));",
        "  if (kind === \"bool\") return values.map((item) => variantBool(Boolean(item)));",
        "  if (kind === \"null\") return values.map(() => variantNull());",
        "  throw new Error(\"Unsupported array element kind for string formatting\");",
        "}",
        "function $fmtVariantNumber(value: Variant, truncate: boolean): number {",
        "  let number: number;",
        "  if (value.kind === \"int\" || value.kind === \"float\") {",
        "    number = value.value;",
        "  } else if (value.kind === \"bool\") {",
        "    number = value.value ? 1 : 0;",
        "  } else if (value.kind === \"string\") {",
        "    const parsed = Number(value.value.trim());",
        "    number = Number.isNaN(parsed) ? 0 : parsed;",
        "  } else {",
        "    throw new Error(\"Invalid numeric argument for format string\");",
        "  }",
        "  return truncate ? Math.trunc(number) : number;",
        "}",
        "function $formatPercent(format: string, args: readonly Variant[]): string {",
        "  let result = \"\";",
        "  let index = 0;",
        "  let argIndex = 0;",
        "  while (index < format.length) {",
        "    const char = format.charAt(index);",
        "    if (char !== \"%\") {",
        "      result += char;",
        "      index += 1;",
        "      continue;",
        "    }",
        "    if (format.charAt(index + 1) === \"%\") {",
        "      result += \"%\";",
        "      index += 2;",
        "      continue;",
        "    }",
        "    index += 1;",
        "    let left = false;",
        "    let zero = false;",
        "    let plus = false;",
        "    let space = false;",
        "    for (;;) {",
        "      const flag = format.charAt(index);",
        "      if (flag === \"-\") left = true;",
        "      else if (flag === \"0\") zero = true;",
        "      else if (flag === \"+\") plus = true;",
        "      else if (flag === \" \") space = true;",
        "      else break;",
        "      index += 1;",
        "    }",
        "    let widthText = \"\";",
        "    while (/[0-9]/.test(format.charAt(index))) {",
        "      widthText += format.charAt(index);",
        "      index += 1;",
        "    }",
        "    const width = widthText === \"\" ? 0 : Number(widthText);",
        "    let precision: number | undefined;",
        "    if (format.charAt(index) === \".\") {",
        "      index += 1;",
        "      let precisionText = \"\";",
        "      while (/[0-9]/.test(format.charAt(index))) {",
        "        precisionText += format.charAt(index);",
        "        index += 1;",
        "      }",
        "      precision = precisionText === \"\" ? 0 : Number(precisionText);",
        "    }",
        "    const conversion = format.charAt(index);",
        "    if (conversion === \"\") {",
        "      throw new Error(\"Unterminated format specifier\");",
        "    }",
        "    index += 1;",
        "    const arg = args[argIndex];",
        "    argIndex += 1;",
        "    if (arg === undefined) {",
        "      throw new Error(\"Not enough arguments for format string\");",
        "    }",
        "    const sign = plus ? \"+\" : space ? \" \" : \"\";",
        "    let text: string;",
        "    switch (conversion) {",
        "      case \"s\":",
        "        text = variantToPrint(arg);",
        "        if (precision !== undefined) text = text.slice(0, precision);",
        "        break;",
        "      case \"d\":",
        "        text = $fmtInt($fmtVariantNumber(arg, true), sign);",
        "        break;",
        "      case \"f\":",
        "        text = $fmtFloat($fmtVariantNumber(arg, false), precision ?? 6, sign);",
        "        break;",
        "      case \"x\":",
        "      case \"X\":",
        "      case \"o\": {",
        "        const radix = conversion === \"o\" ? 8 : 16;",
        "        text = $fmtRadix($fmtVariantNumber(arg, true), radix, conversion === \"X\", sign);",
        "        break;",
        "      }",
        "      case \"c\":",
        "        text = $fmtChar($fmtVariantNumber(arg, true));",
        "        break;",
        "      default:",
        "        throw new Error(\"Unsupported format conversion: \" + conversion);",
        "    }",
        "    if (width > 0) {",
        "      text = $fmtPad(text, width, zero && !left && conversion !== \"s\", left);",
        "    }",
        "    result += text;",
        "  }",
        "  if (argIndex !== args.length) {",
        "    throw new Error(\"Not all arguments converted during string formatting\");",
        "  }",
        "  return result;",
        "}",
        "",
      ]
    : [];
  const variantPackedBoxHelper = sets.variantIterHelpers || sets.variantInHelpers
    ? [
        "function $variantPackedBox(item: number | string | boolean | null | Variant | object, packedKind: string): Variant {",
        "  if (typeof item === \"number\") {",
        "    if (packedKind === \"float32\" || packedKind === \"float64\") return variantFloat(item);",
        "    return variantInt(Math.trunc(item));",
        "  }",
        "  if (typeof item === \"string\") return variantString(item);",
        "  if (packedKind === \"vector2\") return { kind: \"vector2\", value: item as GdVector2 };",
        "  if (packedKind === \"vector3\") return { kind: \"vector3\", value: item as GdVector3 };",
        "  if (packedKind === \"vector4\") return { kind: \"vector4\", value: item as GdVector4 };",
        "  if (packedKind === \"color\") return { kind: \"color\", value: item as GdColor };",
        "  throw new Error(\"Cannot box packed value: \" + packedKind);",
        "}",
        "",
      ]
    : [];
  const typeStringHelper = sets.typeStringHelper
    ? [
        "function $typeString(code: number): string {",
        "  const names = [\"Nil\", \"bool\", \"int\", \"float\", \"String\", \"Vector2\", \"Vector2i\", \"Rect2\", \"Rect2i\", \"Vector3\", \"Vector3i\", \"Transform2D\", \"Vector4\", \"Vector4i\", \"Plane\", \"Quaternion\", \"AABB\", \"Basis\", \"Transform3D\", \"Projection\", \"Color\", \"StringName\", \"NodePath\", \"RID\", \"Object\", \"Callable\", \"Signal\", \"Dictionary\", \"Array\", \"PackedByteArray\", \"PackedInt32Array\", \"PackedInt64Array\", \"PackedFloat32Array\", \"PackedFloat64Array\", \"PackedStringArray\", \"PackedVector2Array\", \"PackedVector3Array\", \"PackedColorArray\", \"PackedVector4Array\"];",
        "  return names[code] ?? \"<invalid type>\";",
        "}",
        "",
      ]
    : [];
  const isSameHelper = sets.isSameHelper
    ? [
        "function $isSameVariant(left: Variant, right: Variant): boolean {",
        "  if (left.kind !== right.kind) return false;",
        "  if (left.kind === \"int\" || left.kind === \"float\") {",
        "    return (left as { kind: \"int\" | \"float\"; value: number }).value === (right as { kind: \"int\" | \"float\"; value: number }).value;",
        "  }",
        "  if (left.kind === \"string\") {",
        "    return (left as { kind: \"string\"; value: string }).value === (right as { kind: \"string\"; value: string }).value;",
        "  }",
        "  if (left.kind === \"bool\") {",
        "    return (left as { kind: \"bool\"; value: boolean }).value === (right as { kind: \"bool\"; value: boolean }).value;",
        "  }",
        "  if (left.kind === \"null\") return true;",
        "  if (left.kind === \"vector2\" || left.kind === \"vector2i\" || left.kind === \"vector3\" || left.kind === \"vector3i\" || left.kind === \"vector4\" || left.kind === \"vector4i\" || left.kind === \"rect2\" || left.kind === \"rect2i\" || left.kind === \"color\" || left.kind === \"plane\" || left.kind === \"quaternion\") {",
        "    return (left as never as { readonly value: { toPrintString(): string } }).value.toPrintString() === (right as never as { readonly value: { toPrintString(): string } }).value.toPrintString();",
        "  }",
        "  if (left.kind === \"array\" || left.kind === \"dict\" || left.kind === \"packed\") {",
        "    return (left as never as { readonly value: object }).value === (right as never as { readonly value: object }).value;",
        "  }",
        "  return left === right;",
        "}",
        "",
      ]
    : [];
  const variantIterHelpers = sets.variantIterHelpers
    ? [
        "function $variantBoxIterValue(item: number | string | boolean | null | Variant | object, kind: string | undefined): Variant {",
        "  if (item === null) return variantNull();",
        "  if (typeof item === \"number\") {",
        "    if (kind === \"float\") return variantFloat(item);",
        "    if (kind === \"int\") return variantInt(item);",
        "    return Number.isInteger(item) ? variantInt(item) : variantFloat(item);",
        "  }",
        "  if (typeof item === \"string\") return variantString(item);",
        "  if (typeof item === \"boolean\") return variantBool(item);",
        "  if (\"kind\" in item) return item as Variant;",
        "  throw new Error(\"Cannot iterate over this Variant element\");",
        "}",
        "function $variantIterable(value: Variant): readonly Variant[] {",
        "  if (value.kind === \"int\") {",
        "    const result: Variant[] = [];",
        "    for (let index = 0; index < value.value; index += 1) result.push(variantInt(index));",
        "    return result;",
        "  }",
        "  if (value.kind === \"string\") {",
        "    const result: Variant[] = [];",
        "    for (const char of value.value) result.push(variantString(char));",
        "    return result;",
        "  }",
        "  if (value.kind === \"array\") {",
        "    const kind = value.value.elementKind;",
        "    return value.value.values().map((item) => $variantBoxIterValue(item, kind));",
        "  }",
        "  if (value.kind === \"dict\") {",
        "    return value.value.keys().map((key) => (typeof key === \"string\" ? variantString(key) : variantInt(key)));",
        "  }",
        "  if (value.kind === \"packed\") {",
        "    const packedKind = value.packedKind;",
        "    return value.value.values().map((item) => $variantPackedBox(item, packedKind));",
        "  }",
        "  throw new Error(\"Cannot iterate over Variant of kind \" + value.kind);",
        "}",
        "",
      ]
    : [];
  const variantMatchHelpers = [
    ...(sets.variantMatchArrayHelpers || sets.variantMatchDictHelpers
      ? [
          "function $variantBoxMatchValue(item: number | string | boolean | null | Variant | object, kind: string | undefined): Variant {",
          "  if (item === null) return variantNull();",
          "  if (typeof item === \"number\") {",
          "    if (kind === \"float\") return variantFloat(item);",
          "    if (kind === \"int\") return variantInt(item);",
          "    return Number.isInteger(item) ? variantInt(item) : variantFloat(item);",
          "  }",
          "  if (typeof item === \"string\") return variantString(item);",
          "  if (typeof item === \"boolean\") return variantBool(item);",
          "  if (\"kind\" in item) return item as Variant;",
          "  throw new Error(\"Cannot convert match value to Variant\");",
          "}",
        ]
      : []),
    ...(sets.variantMatchArrayHelpers
      ? [
          "function $variantArraySize(value: Variant): number {",
          "  if (value.kind !== \"array\") throw new Error(\"Expected Array\");",
          "  return value.value.size();",
          "}",
          "function $variantArrayElementAt(value: Variant, index: number): Variant {",
          "  if (value.kind !== \"array\") throw new Error(\"Expected Array\");",
          "  return $variantBoxMatchValue(value.value.get(index), value.value.elementKind);",
          "}",
        ]
      : []),
    ...(sets.variantMatchDictHelpers
      ? [
          "function $variantDictSize(value: Variant): number {",
          "  if (value.kind !== \"dict\") throw new Error(\"Expected Dictionary\");",
          "  return value.value.size();",
          "}",
          "function $variantDictRawKey(key: Variant): number | string {",
          "  if (key.kind === \"string\") return key.value;",
          "  if (key.kind === \"int\" || key.kind === \"float\") return key.value;",
          "  throw new Error(\"Dictionary match key must be int or String\");",
          "}",
          "function $variantDictHas(value: Variant, key: Variant): boolean {",
          "  if (value.kind !== \"dict\") throw new Error(\"Expected Dictionary\");",
          "  return value.value.has($variantDictRawKey(key));",
          "}",
          "function $variantDictGet(value: Variant, key: Variant): Variant {",
          "  if (value.kind !== \"dict\") throw new Error(\"Expected Dictionary\");",
          "  return $variantBoxMatchValue(value.value.get($variantDictRawKey(key)), value.value.valueKind);",
          "}",
        ]
      : []),
    ...(sets.variantMatchEqualsHelper
      ? [
          "function $variantMatchEquals(left: Variant, right: Variant): boolean {",
          "  if ((left.kind === \"int\" || left.kind === \"float\") && (right.kind === \"int\" || right.kind === \"float\")) {",
          "    return left.value === right.value;",
          "  }",
          "  if (left.kind !== right.kind) {",
          "    const leftMeta = left as never as { $scriptNull?: boolean; $variantType?: string };",
          "    const rightMeta = right as never as { $scriptNull?: boolean; $variantType?: string };",
          "    if (leftMeta.$variantType !== undefined || rightMeta.$variantType !== undefined) return false;",
          "    if ((leftMeta.$scriptNull === true && right.kind === \"null\") || (rightMeta.$scriptNull === true && left.kind === \"null\")) return true;",
          "    return false;",
          "  }",
          "  const leftKind = left.kind;",
          "  if (leftKind === \"vector2\" || leftKind === \"vector2i\" || leftKind === \"vector3\" || leftKind === \"vector3i\" || leftKind === \"vector4\" || leftKind === \"vector4i\" || leftKind === \"rect2\" || leftKind === \"rect2i\" || leftKind === \"plane\" || leftKind === \"quaternion\" || leftKind === \"color\") {",
          "    const leftValue = (left as never as { value: { equals(other: never): boolean } }).value;",
          "    const rightValue = (right as never as { value: never }).value;",
          "    return leftValue.equals(rightValue);",
          "  }",
          "  return $variantEqualsValue(left, right);",
          "}",
        ]
      : []),
    ...(sets.variantMatchArrayHelpers || sets.variantMatchDictHelpers || sets.variantMatchEqualsHelper ? [""] : []),
  ];
  const compressionHelpers = sets.compressionHelpers
    ? `
function $gdCrc32(data: readonly number[]): number {
  let crc = 0xffffffff;
  for (let i = 0; i < data.length; i += 1) {
    crc ^= (data[i] ?? 0) & 255;
    for (let bit = 0; bit < 8; bit += 1) {
      crc = (crc >>> 1) ^ (0xedb88320 & -(crc & 1));
    }
  }
  return (crc ^ 0xffffffff) >>> 0;
}
function $gdAdler32(data: readonly number[]): number {
  let a = 1;
  let b = 0;
  for (let i = 0; i < data.length; i += 1) {
    a = (a + ((data[i] ?? 0) & 255)) % 65521;
    b = (b + a) % 65521;
  }
  return ((b << 16) | a) >>> 0;
}
function $gdReadU16(data: readonly number[], p: number): number {
  return ((data[p] ?? 0) | ((data[p + 1] ?? 0) << 8)) & 0xffff;
}
function $gdFastHash(data: readonly number[], ip: number): number {
  let h = $gdReadU16(data, ip);
  h ^= $gdReadU16(data, ip + 1) ^ (h >> 3);
  return h & 8191;
}
function $gdFastlz1Compress(input: readonly number[]): number[] {
  const length = input.length;
  const out: number[] = [];
  for (let i = 0; i < length + Math.floor(length * 6 / 100) + 80; i += 1) out.push(0);
  let ip = 0;
  let ipBound = length - 2;
  const ipLimit = length - 13;
  let op = 0;
  const htab: number[] = [];
  for (let i = 0; i < 8192; i += 1) htab.push(0);
  let copy = 0;
  if (length < 4) {
    if (length) {
      out[op++] = length - 1;
      ipBound += 1;
      while (ip <= ipBound) out[op++] = input[ip++] ?? 0;
      return out.slice(0, op);
    }
    return [];
  }
  copy = 2;
  out[op++] = 31;
  out[op++] = input[ip++] ?? 0;
  out[op++] = input[ip++] ?? 0;
  while (ip < ipLimit) {
    let len = 3;
    let anchor = ip;
    const hval = $gdFastHash(input, ip);
    let ref = htab[hval] ?? 0;
    htab[hval] = anchor;
    let distance = anchor - ref;
    let matched = true;
    if (distance === 0 || distance >= 8192) matched = false;
    else if ((input[ref++] ?? 0) !== (input[ip++] ?? 0)) matched = false;
    else if ((input[ref++] ?? 0) !== (input[ip++] ?? 0)) matched = false;
    else if ((input[ref++] ?? 0) !== (input[ip++] ?? 0)) matched = false;
    if (!matched) {
      out[op++] = input[anchor++] ?? 0;
      ip = anchor;
      copy += 1;
      if (copy === 32) {
        copy = 0;
        out[op++] = 31;
      }
      continue;
    }
    ip = anchor + len;
    distance -= 1;
    if (distance === 0) {
      const x = input[ip - 1] ?? 0;
      while (ip < ipBound) {
        if ((input[ref++] ?? 0) !== x) break;
        ip += 1;
      }
    } else {
      let brk = false;
      for (let k = 0; k < 8; k += 1) {
        const a = input[ref++] ?? 0;
        const b = input[ip++] ?? 0;
        if (a !== b) {
          brk = true;
          break;
        }
      }
      if (!brk) {
        while (ip < ipBound) {
          const a = input[ref++] ?? 0;
          const b = input[ip++] ?? 0;
          if (a !== b) break;
        }
      }
    }
    if (copy) out[op - copy - 1] = copy - 1;
    else op -= 1;
    copy = 0;
    ip -= 3;
    len = ip - anchor;
    while (len > 262) {
      out[op++] = (7 << 5) + (distance >> 8);
      out[op++] = 253;
      out[op++] = distance & 255;
      len -= 262;
    }
    if (len < 7) {
      out[op++] = (len << 5) + (distance >> 8);
      out[op++] = distance & 255;
    } else {
      out[op++] = (7 << 5) + (distance >> 8);
      out[op++] = len - 7;
      out[op++] = distance & 255;
    }
    const h1 = $gdFastHash(input, ip);
    htab[h1] = ip++;
    const h2 = $gdFastHash(input, ip);
    htab[h2] = ip++;
    out[op++] = 31;
  }
  ipBound += 1;
  while (ip <= ipBound) {
    out[op++] = input[ip++] ?? 0;
    copy += 1;
    if (copy === 32) {
      copy = 0;
      out[op++] = 31;
    }
  }
  if (copy) out[op - copy - 1] = copy - 1;
  else op -= 1;
  return out.slice(0, op);
}
function $gdFastlz2Compress(input: readonly number[]): number[] {
  const length = input.length;
  const out: number[] = [];
  for (let i = 0; i < length + Math.floor(length * 6 / 100) + 80; i += 1) out.push(0);
  let ip = 0;
  let ipBound = length - 2;
  const ipLimit = length - 13;
  let op = 0;
  const htab: number[] = [];
  for (let i = 0; i < 8192; i += 1) htab.push(0);
  let copy = 0;
  if (length < 4) {
    if (length) {
      out[op++] = length - 1;
      ipBound += 1;
      while (ip <= ipBound) out[op++] = input[ip++] ?? 0;
      return out.slice(0, op);
    }
    return [];
  }
  copy = 2;
  out[op++] = 31;
  out[op++] = input[ip++] ?? 0;
  out[op++] = input[ip++] ?? 0;
  while (ip < ipLimit) {
    let len = 3;
    let anchor = ip;
    let distance = 0;
    let ref = 0;
    let matched = true;
    if (input[ip] === input[ip - 1] && input[ip] === input[ip + 1] && input[ip + 1] === input[ip + 2]) {
      distance = 1;
      ip += 3;
      ref = anchor - 1 + 3;
    } else {
      const hval = $gdFastHash(input, ip);
      ref = htab[hval] ?? 0;
      htab[hval] = anchor;
      distance = anchor - ref;
      if (distance === 0 || distance >= 65535 + 8191 - 1) matched = false;
      else if ((input[ref++] ?? 0) !== (input[ip++] ?? 0)) matched = false;
      else if ((input[ref++] ?? 0) !== (input[ip++] ?? 0)) matched = false;
      else if ((input[ref++] ?? 0) !== (input[ip++] ?? 0)) matched = false;
      if (matched && distance >= 8191) {
        if ((input[ip++] ?? 0) !== (input[ref++] ?? 0) || (input[ip++] ?? 0) !== (input[ref++] ?? 0)) matched = false;
        else len += 2;
      }
      if (!matched) {
        out[op++] = input[anchor++] ?? 0;
        ip = anchor;
        copy += 1;
        if (copy === 32) {
          copy = 0;
          out[op++] = 31;
        }
        continue;
      }
    }
    ip = anchor + len;
    distance -= 1;
    if (distance === 0) {
      const x = input[ip - 1] ?? 0;
      while (ip < ipBound) {
        if ((input[ref++] ?? 0) !== x) break;
        ip += 1;
      }
    } else {
      let brk = false;
      for (let k = 0; k < 8; k += 1) {
        const a = input[ref++] ?? 0;
        const b = input[ip++] ?? 0;
        if (a !== b) {
          brk = true;
          break;
        }
      }
      if (!brk) {
        while (ip < ipBound) {
          const a = input[ref++] ?? 0;
          const b = input[ip++] ?? 0;
          if (a !== b) break;
        }
      }
    }
    if (copy) out[op - copy - 1] = copy - 1;
    else op -= 1;
    copy = 0;
    ip -= 3;
    len = ip - anchor;
    if (distance < 8191) {
      if (len < 7) {
        out[op++] = (len << 5) + (distance >> 8);
        out[op++] = distance & 255;
      } else {
        out[op++] = (7 << 5) + (distance >> 8);
        for (len -= 7; len >= 255; len -= 255) out[op++] = 255;
        out[op++] = len;
        out[op++] = distance & 255;
      }
    } else {
      if (len < 7) {
        distance -= 8191;
        out[op++] = (len << 5) + 31;
        out[op++] = 255;
        out[op++] = distance >> 8;
        out[op++] = distance & 255;
      } else {
        distance -= 8191;
        out[op++] = (7 << 5) + 31;
        for (len -= 7; len >= 255; len -= 255) out[op++] = 255;
        out[op++] = len;
        out[op++] = 255;
        out[op++] = distance >> 8;
        out[op++] = distance & 255;
      }
    }
    const h1 = $gdFastHash(input, ip);
    htab[h1] = ip++;
    const h2 = $gdFastHash(input, ip);
    htab[h2] = ip++;
    out[op++] = 31;
  }
  ipBound += 1;
  while (ip <= ipBound) {
    out[op++] = input[ip++] ?? 0;
    copy += 1;
    if (copy === 32) {
      copy = 0;
      out[op++] = 31;
    }
  }
  if (copy) out[op - copy - 1] = copy - 1;
  else op -= 1;
  out[0] = (out[0] ?? 0) | (1 << 5);
  return out.slice(0, op);
}
function $gdFastlzDecompressRaw(input: readonly number[], maxout: number): number[] | null {
  if (input.length === 0) return null;
  const level = ((input[0] ?? 0) >> 5) + 1;
  if (level !== 1 && level !== 2) return null;
  const out: number[] = [];
  for (let i = 0; i < maxout; i += 1) out.push(0);
  let op = 0;
  let ip = 0;
  const ipLimit = input.length;
  const ipBound = ipLimit - 2;
  let ctrl = (input[ip++] ?? 0) & 31;
  for (;;) {
    if (ctrl >= 32) {
      let len = (ctrl >> 5) - 1;
      let ofs = (ctrl & 31) << 8;
      let ref = op - ofs - 1;
      if (level === 2) {
        let code = 0;
        if (len === 6) {
          do {
            if (ip > ipBound) return null;
            code = input[ip++] ?? 0;
            len += code;
          } while (code === 255);
        }
        if (ip >= ipLimit) return null;
        code = input[ip++] ?? 0;
        ref -= code;
        if (code === 255 && ofs === (31 << 8)) {
          if (ip >= ipBound) return null;
          if (ip + 1 >= ipLimit) return null;
          ofs = (input[ip++] ?? 0) << 8;
          ofs += input[ip++] ?? 0;
          ref = op - ofs - 8192;
        }
      } else {
        if (len === 6) {
          if (ip > ipBound) return null;
          len += input[ip++] ?? 0;
        }
        if (ip >= ipLimit) return null;
        ref -= input[ip++] ?? 0;
      }
      len += 3;
      if (op + len > maxout) return null;
      if (ref < 0) return null;
      for (let i = 0; i < len; i += 1) {
        const value = out[ref + i];
        if (value === undefined) return null;
        out[op++] = value;
      }
    } else {
      ctrl += 1;
      if (op + ctrl > maxout) return null;
      if (ip + ctrl > ipLimit) return null;
      for (let i = 0; i < ctrl; i += 1) out[op++] = input[ip++] ?? 0;
    }
    if (level === 1 ? ip > ipBound : ip >= ipLimit) break;
    if (ip >= ipLimit) return null;
    ctrl = input[ip++] ?? 0;
  }
  return out.slice(0, op);
}
function $gdFastlzCompress(input: readonly number[]): number[] {
  if (input.length === 0) return [];
  let data = input;
  if (input.length < 16) {
    const padded: number[] = [];
    for (let i = 0; i < input.length; i += 1) padded.push(input[i] ?? 0);
    while (padded.length < 16) padded.push(0);
    data = padded;
  }
  if (data.length < 65536) return $gdFastlz1Compress(data);
  return $gdFastlz2Compress(data);
}
function $gdFastlzDecompress(input: readonly number[], maxout: number): number[] {
  if (input.length === 0 || maxout <= 0) return [];
  if (maxout < 16) {
    const raw = $gdFastlzDecompressRaw(input, 16);
    if (raw === null) return [];
    const out = raw.slice(0, maxout);
    while (out.length < maxout) out.push(0);
    return out;
  }
  const raw = $gdFastlzDecompressRaw(input, maxout);
  return raw === null ? [] : raw;
}
function $gdReverseBits(code: number, len: number): number {
  let value = 0;
  for (let i = 0; i < len; i += 1) value = (value << 1) | ((code >> i) & 1);
  return value;
}
function $gdHuffmanBuild(lengths: readonly number[], table: number[]): void {
  for (let i = 0; i < 16; i += 1) table[i] = 0;
  for (let i = 0; i < lengths.length; i += 1) {
    const len = lengths[i] ?? 0;
    table[len] = (table[len] ?? 0) + 1;
  }
  table[0] = 0;
  const offs: number[] = [];
  let total = 0;
  for (let len = 1; len <= 15; len += 1) {
    offs[len] = total;
    total += table[len] ?? 0;
  }
  while (table.length < 16 + total) table.push(0);
  for (let sym = 0; sym < lengths.length; sym += 1) {
    const len = lengths[sym] ?? 0;
    if (len !== 0) {
      const slot = offs[len] ?? 0;
      table[16 + slot] = sym;
      offs[len] = slot + 1;
    }
  }
}
function $gdReadBits(data: readonly number[], state: number[], end: number, count: number): number {
  let pos = state[0] ?? 0;
  let bitBuf = state[1] ?? 0;
  let bitCount = state[2] ?? 0;
  while (bitCount < count) {
    if (pos >= end) {
      state[0] = pos;
      state[1] = bitBuf;
      state[2] = bitCount;
      return -1;
    }
    bitBuf |= ((data[pos++] ?? 0) & 255) << bitCount;
    bitCount += 8;
  }
  const value = bitBuf & ((1 << count) - 1);
  bitBuf >>>= count;
  bitCount -= count;
  state[0] = pos;
  state[1] = bitBuf;
  state[2] = bitCount;
  return value;
}
function $gdHuffmanDecode(data: readonly number[], state: number[], end: number, table: readonly number[]): number {
  let code = 0;
  let first = 0;
  let index = 0;
  for (let len = 1; len <= 15; len += 1) {
    const bit = $gdReadBits(data, state, end, 1);
    if (bit < 0) return -1;
    code |= bit;
    const count = table[len] ?? 0;
    if (code - count < first) {
      const sym = table[16 + index + (code - first)];
      return sym === undefined ? -1 : sym;
    }
    index += count;
    first = (first + count) << 1;
    code <<= 1;
  }
  return -1;
}
const $gdLengthBase: readonly number[] = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258];
const $gdLengthExtra: readonly number[] = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0];
const $gdDistBase: readonly number[] = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577];
const $gdDistExtra: readonly number[] = [0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13];
function $gdInflateRaw(data: readonly number[], start: number, end: number): number[] | null {
  const state: number[] = [start, 0, 0];
  const fixedLiteralTable: number[] = [];
  const fixedLengths: number[] = [];
  for (let i = 0; i <= 143; i += 1) fixedLengths.push(8);
  for (let i = 144; i <= 255; i += 1) fixedLengths.push(9);
  for (let i = 256; i <= 279; i += 1) fixedLengths.push(7);
  for (let i = 280; i <= 287; i += 1) fixedLengths.push(8);
  $gdHuffmanBuild(fixedLengths, fixedLiteralTable);
  const fixedDistanceTable: number[] = [];
  const fixedDistLengths: number[] = [];
  for (let i = 0; i < 32; i += 1) fixedDistLengths.push(5);
  $gdHuffmanBuild(fixedDistLengths, fixedDistanceTable);
  const out: number[] = [];
  let finalBlock = 0;
  while (!finalBlock) {
    finalBlock = $gdReadBits(data, state, end, 1);
    if (finalBlock < 0) return null;
    const type = $gdReadBits(data, state, end, 2);
    if (type < 0) return null;
    if (type === 0) {
      state[1] = 0;
      state[2] = 0;
      let pos = state[0] ?? 0;
      if (pos + 4 > end) return null;
      const len = (data[pos] ?? 0) | ((data[pos + 1] ?? 0) << 8);
      const nlen = (data[pos + 2] ?? 0) | ((data[pos + 3] ?? 0) << 8);
      pos += 4;
      if ((len ^ 0xffff) !== nlen) return null;
      if (pos + len > end) return null;
      for (let i = 0; i < len; i += 1) out.push(data[pos++] ?? 0);
      state[0] = pos;
      continue;
    }
    if (type === 3) return null;
    let literalTable = fixedLiteralTable;
    let distanceTable = fixedDistanceTable;
    if (type === 2) {
      const hlit = $gdReadBits(data, state, end, 5);
      const hdist = $gdReadBits(data, state, end, 5);
      const hclen = $gdReadBits(data, state, end, 4);
      if (hlit < 0 || hdist < 0 || hclen < 0) return null;
      const nlit = hlit + 257;
      const ndist = hdist + 1;
      const nclen = hclen + 4;
      const order: readonly number[] = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15];
      const clen: number[] = [];
      for (let i = 0; i < 19; i += 1) clen.push(0);
      for (let i = 0; i < nclen; i += 1) {
        const value = $gdReadBits(data, state, end, 3);
        if (value < 0) return null;
        clen[order[i] ?? 0] = value;
      }
      const clenTable: number[] = [];
      $gdHuffmanBuild(clen, clenTable);
      const lengths: number[] = [];
      for (let i = 0; i < nlit + ndist; i += 1) lengths.push(0);
      let idx = 0;
      while (idx < nlit + ndist) {
        const sym = $gdHuffmanDecode(data, state, end, clenTable);
        if (sym < 0) return null;
        if (sym < 16) {
          lengths[idx++] = sym;
        } else if (sym === 16) {
          if (idx === 0) return null;
          const repeat = $gdReadBits(data, state, end, 2);
          if (repeat < 0) return null;
          const prev = lengths[idx - 1] ?? 0;
          for (let i = 0; i < repeat + 3; i += 1) lengths[idx++] = prev;
        } else if (sym === 17) {
          const repeat = $gdReadBits(data, state, end, 3);
          if (repeat < 0) return null;
          for (let i = 0; i < repeat + 3; i += 1) lengths[idx++] = 0;
        } else if (sym === 18) {
          const repeat = $gdReadBits(data, state, end, 7);
          if (repeat < 0) return null;
          for (let i = 0; i < repeat + 11; i += 1) lengths[idx++] = 0;
        } else {
          return null;
        }
        if (idx > nlit + ndist) return null;
      }
      literalTable = [];
      distanceTable = [];
      $gdHuffmanBuild(lengths.slice(0, nlit), literalTable);
      $gdHuffmanBuild(lengths.slice(nlit, nlit + ndist), distanceTable);
    }
    for (;;) {
      const sym = $gdHuffmanDecode(data, state, end, literalTable);
      if (sym < 0) return null;
      if (sym < 256) {
        out.push(sym);
        continue;
      }
      if (sym === 256) break;
      const lengthIndex = sym - 257;
      if (lengthIndex < 0 || lengthIndex >= 29) return null;
      const extraLen = $gdLengthExtra[lengthIndex] ?? 0;
      const extraBits = extraLen === 0 ? 0 : $gdReadBits(data, state, end, extraLen);
      if (extraBits < 0) return null;
      const copyLen = ($gdLengthBase[lengthIndex] ?? 0) + extraBits;
      const distSym = $gdHuffmanDecode(data, state, end, distanceTable);
      if (distSym < 0 || distSym >= 30) return null;
      const distExtra = $gdDistExtra[distSym] ?? 0;
      const distBits = distExtra === 0 ? 0 : $gdReadBits(data, state, end, distExtra);
      if (distBits < 0) return null;
      const distance = ($gdDistBase[distSym] ?? 0) + distBits;
      if (distance > out.length) return null;
      const copyStart = out.length - distance;
      for (let i = 0; i < copyLen; i += 1) {
        const value = out[copyStart + i];
        if (value === undefined) return null;
        out.push(value);
      }
    }
  }
  return out;
}
function $gdWriteBits(out: number[], state: number[], value: number, count: number): void {
  let cur = state[0] ?? 0;
  let n = state[1] ?? 0;
  cur |= value << n;
  n += count;
  while (n >= 8) {
    out.push(cur & 255);
    cur >>>= 8;
    n -= 8;
  }
  state[0] = cur;
  state[1] = n;
}
function $gdWriteCode(out: number[], state: number[], code: number, len: number): void {
  $gdWriteBits(out, state, $gdReverseBits(code, len), len);
}
function $gdDeflateHash(input: readonly number[], pos: number): number {
  const b0 = input[pos] ?? 0;
  const b1 = input[pos + 1] ?? 0;
  const b2 = input[pos + 2] ?? 0;
  return ((b0 * 251 + b1) * 251 + b2) & 32767;
}
function $gdEmitLiteral(out: number[], state: number[], sym: number): void {
  if (sym <= 143) $gdWriteCode(out, state, 0x30 + sym, 8);
  else $gdWriteCode(out, state, 0x190 + (sym - 144), 9);
}
function $gdDeflateFixed(input: readonly number[]): number[] {
  const out: number[] = [];
  const state: number[] = [0, 0];
  $gdWriteBits(out, state, 1, 1);
  $gdWriteBits(out, state, 1, 2);
  const n = input.length;
  let pos = 0;
  const head: number[] = [];
  for (let i = 0; i < 32768; i += 1) head.push(-1);
  const prev: number[] = [];
  for (let i = 0; i < n; i += 1) prev.push(-1);
  while (pos < n) {
    let bestLen = 0;
    let bestDist = 0;
    if (pos + 3 <= n) {
      const h = $gdDeflateHash(input, pos);
      let candidate = head[h] ?? -1;
      let steps = 0;
      while (candidate >= 0 && pos - candidate <= 32768 && steps < 64) {
        let len = 0;
        while (len < 258 && pos + len < n && input[candidate + len] === input[pos + len]) len += 1;
        if (len > bestLen) {
          bestLen = len;
          bestDist = pos - candidate;
          if (len === 258) break;
        }
        candidate = prev[candidate] ?? -1;
        steps += 1;
      }
      prev[pos] = head[h] ?? -1;
      head[h] = pos;
    }
    if (bestLen >= 3) {
      let lenIdx = 0;
      for (let i = 0; i < 29; i += 1) {
        if (bestLen >= ($gdLengthBase[i] ?? 0) && (i === 28 || bestLen < ($gdLengthBase[i + 1] ?? 0))) {
          lenIdx = i;
          break;
        }
      }
      const lenSym = 257 + lenIdx;
      if (lenSym <= 279) $gdWriteCode(out, state, lenSym - 256, 7);
      else $gdWriteCode(out, state, 0xc0 + (lenSym - 280), 8);
      const lenExtra = $gdLengthExtra[lenIdx] ?? 0;
      if (lenExtra > 0) $gdWriteBits(out, state, bestLen - ($gdLengthBase[lenIdx] ?? 0), lenExtra);
      let distIdx = 0;
      for (let i = 0; i < 30; i += 1) {
        if (bestDist >= ($gdDistBase[i] ?? 0) && (i === 29 || bestDist < ($gdDistBase[i + 1] ?? 0))) {
          distIdx = i;
          break;
        }
      }
      $gdWriteCode(out, state, distIdx, 5);
      const distExtra = $gdDistExtra[distIdx] ?? 0;
      if (distExtra > 0) $gdWriteBits(out, state, bestDist - ($gdDistBase[distIdx] ?? 0), distExtra);
      for (let i = 1; i < bestLen && pos + i + 2 < n; i += 1) {
        const p = pos + i;
        const h = $gdDeflateHash(input, p);
        prev[p] = head[h] ?? -1;
        head[h] = p;
      }
      pos += bestLen;
    } else {
      $gdEmitLiteral(out, state, input[pos] ?? 0);
      pos += 1;
    }
  }
  $gdWriteCode(out, state, 0, 7);
  if ((state[1] ?? 0) > 0) out.push((state[0] ?? 0) & 255);
  return out;
}
function $gdDeflateStored(input: readonly number[]): number[] {
  const out: number[] = [];
  const n = input.length;
  if (n === 0) {
    out.push(1, 0, 0, 255, 255);
    return out;
  }
  let pos = 0;
  while (pos < n) {
    const len = Math.min(65535, n - pos);
    const last = pos + len >= n ? 1 : 0;
    out.push(last, len & 255, (len >>> 8) & 255, (~len) & 255, ((~len) >>> 8) & 255);
    for (let i = 0; i < len; i += 1) out.push(input[pos + i] ?? 0);
    pos += len;
  }
  return out;
}
function $gdZlibWrap(input: readonly number[], deflate: readonly number[]): number[] {
  const out = [0x78, 0x9c];
  for (let i = 0; i < deflate.length; i += 1) out.push(deflate[i] ?? 0);
  const adler = $gdAdler32(input);
  out.push((adler >>> 24) & 255, (adler >>> 16) & 255, (adler >>> 8) & 255, adler & 255);
  return out;
}
function $gdGzipWrap(input: readonly number[], deflate: readonly number[]): number[] {
  const out = [31, 139, 8, 0, 0, 0, 0, 0, 0, 10];
  for (let i = 0; i < deflate.length; i += 1) out.push(deflate[i] ?? 0);
  const crc = $gdCrc32(input);
  const size = input.length >>> 0;
  out.push(crc & 255, (crc >>> 8) & 255, (crc >>> 16) & 255, (crc >>> 24) & 255);
  out.push(size & 255, (size >>> 8) & 255, (size >>> 16) & 255, (size >>> 24) & 255);
  return out;
}
function $gdZlibDecompress(input: readonly number[]): number[] {
  if (input.length < 6) return [];
  const cmf = input[0] ?? 0;
  const flg = input[1] ?? 0;
  if ((cmf & 15) !== 8 || cmf >> 4 > 7) return [];
  if (((cmf << 8) | flg) % 31 !== 0) return [];
  if ((flg & 32) !== 0) return [];
  const raw = $gdInflateRaw(input, 2, input.length - 4);
  if (raw === null) return [];
  const trailer = input.length - 4;
  const expected = ((((input[trailer] ?? 0) << 24) | ((input[trailer + 1] ?? 0) << 16) | ((input[trailer + 2] ?? 0) << 8) | (input[trailer + 3] ?? 0)) >>> 0);
  if ($gdAdler32(raw) !== expected) return [];
  return raw;
}
function $gdGzipDecompress(input: readonly number[]): number[] {
  if (input.length < 18) return [];
  if ((input[0] ?? 0) !== 31 || (input[1] ?? 0) !== 139 || (input[2] ?? 0) !== 8) return [];
  const flags = input[3] ?? 0;
  if ((flags & 224) !== 0) return [];
  let pos = 10;
  if ((flags & 4) !== 0) {
    if (pos + 2 > input.length) return [];
    const xlen = (input[pos] ?? 0) | ((input[pos + 1] ?? 0) << 8);
    pos += 2 + xlen;
  }
  if ((flags & 8) !== 0) {
    while (pos < input.length && (input[pos] ?? 0) !== 0) pos += 1;
    pos += 1;
  }
  if ((flags & 16) !== 0) {
    while (pos < input.length && (input[pos] ?? 0) !== 0) pos += 1;
    pos += 1;
  }
  if ((flags & 2) !== 0) pos += 2;
  if (pos > input.length - 8) return [];
  const raw = $gdInflateRaw(input, pos, input.length - 8);
  if (raw === null) return [];
  const trailer = input.length - 8;
  const expectedCrc = (((input[trailer] ?? 0) | ((input[trailer + 1] ?? 0) << 8) | ((input[trailer + 2] ?? 0) << 16) | ((input[trailer + 3] ?? 0) << 24)) >>> 0);
  const expectedSize = (((input[trailer + 4] ?? 0) | ((input[trailer + 5] ?? 0) << 8) | ((input[trailer + 6] ?? 0) << 16) | ((input[trailer + 7] ?? 0) << 24)) >>> 0);
  if ($gdCrc32(raw) !== expectedCrc || (raw.length >>> 0) !== expectedSize) return [];
  return raw;
}
function $gdZstdCompress(input: readonly number[]): number[] {
  if (input.length === 0) return [];
  const out = [0x28, 0xb5, 0x2f, 0xfd, 0xa0];
  const size = input.length >>> 0;
  out.push(size & 255, (size >>> 8) & 255, (size >>> 16) & 255, (size >>> 24) & 255);
  let pos = 0;
  do {
    const len = Math.min(131072, input.length - pos);
    const last = pos + len >= input.length ? 1 : 0;
    const header = last | (len << 3);
    out.push(header & 255, (header >>> 8) & 255, (header >>> 16) & 255);
    for (let i = 0; i < len; i += 1) out.push(input[pos + i] ?? 0);
    pos += len;
  } while (pos < input.length);
  return out;
}


type $GdZstdVal = any;


var $gdZstdSlc = function (v: $GdZstdVal, s?: $GdZstdVal, e?: $GdZstdVal): $GdZstdVal {
    if (Uint8Array.prototype.slice)
        return Uint8Array.prototype.slice.call(v, s, e);
    if (s == null || s < 0)
        s = 0;
    if (e == null || e > v.length)
        e = v.length;
    var n: $GdZstdVal = new Uint8Array(e - s);
    n.set(v.subarray(s, e));
    return n;
};
var $gdZstdFill = function (v: $GdZstdVal, n: number, s?: $GdZstdVal, e?: $GdZstdVal): $GdZstdVal {
    if (Uint8Array.prototype.fill)
        return Uint8Array.prototype.fill.call(v, n, s, e);
    if (s == null || s < 0)
        s = 0;
    if (e == null || e > v.length)
        e = v.length;
    for (; s < e; ++s)
        v[s] = n;
    return v;
};
var $gdZstdCpw = function (v: $GdZstdVal, t: number, s: number, e?: $GdZstdVal): $GdZstdVal {
    if (Uint8Array.prototype.copyWithin)
        return Uint8Array.prototype.copyWithin.call(v, t, s, e);
    if (s == null || s < 0)
        s = 0;
    if (e == null || e > v.length)
        e = v.length;
    while (s < e) {
        v[t++] = v[s++];
    }
};


var $gdZstdEc: $GdZstdVal = [
    'invalid zstd data',
    'window size too large (>2046MB)',
    'invalid block type',
    'FSE accuracy too high',
    'match distance too far back',
    'unexpected EOF'
];
var $gdZstdErr = function (ind: number, msg?: $GdZstdVal, nt?: $GdZstdVal): $GdZstdVal {
    var e: $GdZstdVal = new Error(msg || $gdZstdEc[ind]);
    e.code = ind;
    
    if (!nt)
        throw e;
    return e;
};
var $gdZstdRb = function (d: $GdZstdVal, b: number, n: number): number {
    var i: $GdZstdVal = 0, o = 0;
    for (; i < n; ++i)
        o |= d[b++] << (i << 3);
    return o;
};
var $gdZstdB4 = function (d: $GdZstdVal, b: number): number { return (d[b] | (d[b + 1] << 8) | (d[b + 2] << 16) | (d[b + 3] << 24)) >>> 0; };

var $gdZstdRzfh = function (dat: $GdZstdVal, w?: $GdZstdVal): $GdZstdVal {
    var n3: $GdZstdVal = dat[0] | (dat[1] << 8) | (dat[2] << 16);
    if (n3 == 0x2FB528 && dat[3] == 253) {
        var flg: $GdZstdVal = dat[4];
        var ss: $GdZstdVal = (flg >> 5) & 1, cc = (flg >> 2) & 1, df = flg & 3, fcf = flg >> 6;
        if (flg & 8)
            $gdZstdErr(0);
        var bt: $GdZstdVal = 6 - ss;
        var db: $GdZstdVal = df == 3 ? 4 : df;
        var di: $GdZstdVal = $gdZstdRb(dat, bt, db);
        bt += db;
        var fsb: $GdZstdVal = fcf ? (1 << fcf) : ss;
        var fss: $GdZstdVal = $gdZstdRb(dat, bt, fsb) + (fcf == 1 ? 256 : 0);
        var ws: $GdZstdVal = fss;
        if (!ss) {
            var wb: $GdZstdVal = 1 << (10 + (dat[5] >> 3));
            ws = wb + (wb >> 3) * (dat[5] & 7);
        }
        if (ws > 2145386496)
            $gdZstdErr(1);
        var buf: $GdZstdVal = new Uint8Array((w == 1 ? (fss || ws) : w ? 0 : ws) + 12);
        buf[0] = 1, buf[4] = 4, buf[8] = 8;
        return {
            b: bt + fsb,
            y: 0,
            l: 0,
            d: di,
            w: (w && w != 1) ? w : buf.subarray(12),
            e: ws,
            o: new Int32Array(buf.buffer, 0, 3),
            u: fss,
            c: cc,
            m: Math.min(131072, ws)
        };
    }
    else if (((n3 >> 4) | (dat[3] << 20)) == 0x184D2A5) {
        return $gdZstdB4(dat, 4) + 8;
    }
    $gdZstdErr(0);
};

var $gdZstdMsb = function (val: number): number {
    var bits: $GdZstdVal = 0;
    for (; (1 << bits) <= val; ++bits)
        ;
    return bits - 1;
};

var $gdZstdRfse = function (dat: $GdZstdVal, bt: number, mal: number): $GdZstdVal {
    var tpos: $GdZstdVal = (bt << 3) + 4;
    var al: $GdZstdVal = (dat[bt] & 15) + 5;
    if (al > mal)
        $gdZstdErr(3);
    var sz: $GdZstdVal = 1 << al;
    var probs: $GdZstdVal = sz, sym = -1, re = -1, i = -1, ht = sz;
    var buf: $GdZstdVal = new ArrayBuffer(512 + (sz << 2));
    var freq: $GdZstdVal = new Int16Array(buf, 0, 256);
    var dstate: $GdZstdVal = new Uint16Array(buf, 0, 256);
    var nstate: $GdZstdVal = new Uint16Array(buf, 512, sz);
    var bb1: $GdZstdVal = 512 + (sz << 1);
    var syms: $GdZstdVal = new Uint8Array(buf, bb1, sz);
    var nbits: $GdZstdVal = new Uint8Array(buf, bb1 + sz);
    while (sym < 255 && probs > 0) {
        var bits: $GdZstdVal = $gdZstdMsb(probs + 1);
        var cbt: $GdZstdVal = tpos >> 3;
        var msk: $GdZstdVal = (1 << (bits + 1)) - 1;
        var val: $GdZstdVal = ((dat[cbt] | (dat[cbt + 1] << 8) | (dat[cbt + 2] << 16)) >> (tpos & 7)) & msk;
        var msk1fb: $GdZstdVal = (1 << bits) - 1;
        var msv: $GdZstdVal = msk - probs - 1;
        var sval: $GdZstdVal = val & msk1fb;
        if (sval < msv)
            tpos += bits, val = sval;
        else {
            tpos += bits + 1;
            if (val > msk1fb)
                val -= msv;
        }
        freq[++sym] = --val;
        if (val == -1) {
            probs += val;
            syms[--ht] = sym;
        }
        else
            probs -= val;
        if (!val) {
            do {
                var rbt: $GdZstdVal = tpos >> 3;
                re = ((dat[rbt] | (dat[rbt + 1] << 8)) >> (tpos & 7)) & 3;
                tpos += 2;
                sym += re;
            } while (re == 3);
        }
    }
    if (sym > 255 || probs)
        $gdZstdErr(0);
    var sympos: $GdZstdVal = 0;
    var sstep: $GdZstdVal = (sz >> 1) + (sz >> 3) + 3;
    var smask: $GdZstdVal = sz - 1;
    for (var s = 0; s <= sym; ++s) {
        var sf: number = Number(freq[s] ?? 0);
        if (sf < 1) {
            dstate[s] = -Number(sf);
            continue;
        }
        for (i = 0; i < sf; ++i) {
            syms[sympos] = s;
            do {
                sympos = (sympos + sstep) & smask;
            } while (sympos >= ht);
        }
    }
    if (sympos)
        $gdZstdErr(0);
    for (i = 0; i < sz; ++i) {
        var symIndex: number = Number(syms[i] ?? 0);
        var ns: number = Number(dstate[symIndex] ?? 0);
        dstate[symIndex] = ns + 1;
        var nb: number = al - $gdZstdMsb(ns);
        nbits[i] = nb;
        nstate[i] = (ns << nb) - sz;
    }
    return [(tpos + 7) >> 3, {
            b: al,
            s: syms,
            n: nbits,
            t: nstate
        }];
};

var $gdZstdRhu = function (dat: $GdZstdVal, bt: number): $GdZstdVal {
    var i: $GdZstdVal = 0, wc = -1;
    var buf: $GdZstdVal = new Uint8Array(292), hb = dat[bt];
    var hw: $GdZstdVal = buf.subarray(0, 256);
    var rc: $GdZstdVal = buf.subarray(256, 268);
    var ri: $GdZstdVal = new Uint16Array(buf.buffer, 268);
    if (hb < 128) {
        var _a: $GdZstdVal = $gdZstdRfse(dat, bt + 1, 6), ebt = _a[0], fdt = _a[1];
        bt += hb;
        var epos: $GdZstdVal = ebt << 3;
        var lb: $GdZstdVal = dat[bt];
        if (!lb)
            $gdZstdErr(0);
        var st1: $GdZstdVal = 0, st2 = 0, btr1 = fdt.b, btr2 = btr1;
        var fpos: $GdZstdVal = (++bt << 3) - 8 + $gdZstdMsb(lb);
        for (;;) {
            fpos -= btr1;
            if (fpos < epos)
                break;
            var cbt: $GdZstdVal = fpos >> 3;
            st1 += ((dat[cbt] | (dat[cbt + 1] << 8)) >> (fpos & 7)) & ((1 << btr1) - 1);
            hw[++wc] = fdt.s[st1];
            fpos -= btr2;
            if (fpos < epos)
                break;
            cbt = fpos >> 3;
            st2 += ((dat[cbt] | (dat[cbt + 1] << 8)) >> (fpos & 7)) & ((1 << btr2) - 1);
            hw[++wc] = fdt.s[st2];
            btr1 = fdt.n[st1];
            st1 = fdt.t[st1];
            btr2 = fdt.n[st2];
            st2 = fdt.t[st2];
        }
        if (++wc > 255)
            $gdZstdErr(0);
    }
    else {
        wc = hb - 127;
        for (; i < wc; i += 2) {
            var byte: $GdZstdVal = dat[++bt];
            hw[i] = byte >> 4;
            hw[i + 1] = byte & 15;
        }
        ++bt;
    }
    var wes: $GdZstdVal = 0;
    for (i = 0; i < wc; ++i) {
        var wt: $GdZstdVal = hw[i];
        if (wt > 11)
            $gdZstdErr(0);
        wes += wt ? (1 << (wt - 1)) : 0;
    }
    var mb: $GdZstdVal = $gdZstdMsb(wes) + 1;
    var ts: $GdZstdVal = 1 << mb;
    var rem: $GdZstdVal = ts - wes;
    if (rem & (rem - 1))
        $gdZstdErr(0);
    hw[wc++] = $gdZstdMsb(rem) + 1;
    for (i = 0; i < wc; ++i) {
        var wt: $GdZstdVal = hw[i];
        var weightIndex: number = wt ? (mb + 1 - wt) : 0;
        hw[i] = weightIndex;
        rc[weightIndex] = Number(rc[weightIndex] ?? 0) + 1;
    }
    var hbuf: $GdZstdVal = new Uint8Array(ts << 1);
    var syms: $GdZstdVal = hbuf.subarray(0, ts), nb = hbuf.subarray(ts);
    ri[mb] = 0;
    for (i = mb; i > 0; --i) {
        var pv: $GdZstdVal = ri[i];
        $gdZstdFill(nb, i, pv, ri[i - 1] = pv + rc[i] * (1 << (mb - i)));
    }
    if (ri[0] != ts)
        $gdZstdErr(0);
    for (i = 0; i < wc; ++i) {
        var bits: $GdZstdVal = hw[i];
        if (bits) {
            var code: $GdZstdVal = ri[bits];
            $gdZstdFill(syms, i, code, ri[bits] = code + (1 << (mb - bits)));
        }
    }
    return [bt, {
            n: nb,
            b: mb,
            s: syms
        }];
};



var $gdZstdDllt: $GdZstdVal =  $gdZstdRfse( new Uint8Array([
    81, 16, 99, 140, 49, 198, 24, 99, 12, 33, 196, 24, 99, 102, 102, 134, 70, 146, 4
]), 0, 6)[1];

var $gdZstdDmlt: $GdZstdVal =  $gdZstdRfse( new Uint8Array([
    33, 20, 196, 24, 99, 140, 33, 132, 16, 66, 8, 33, 132, 16, 66, 8, 33, 68, 68, 68, 68, 68, 68, 68, 68, 36, 9
]), 0, 6)[1];

var $gdZstdDoct: $GdZstdVal =  $gdZstdRfse( new Uint8Array([
    32, 132, 16, 66, 102, 70, 68, 68, 68, 68, 36, 73, 2
]), 0, 5)[1];

var $gdZstdB2bl = function (b: $GdZstdVal, s: number): $GdZstdVal {
    var len: $GdZstdVal = b.length, bl = new Int32Array(len);
    for (var i = 0; i < len; ++i) {
        bl[i] = s;
        s += 1 << b[i];
    }
    return bl;
};

var $gdZstdLlb: $GdZstdVal =  new Uint8Array(( new Int32Array([
    0, 0, 0, 0, 16843009, 50528770, 134678020, 202050057, 269422093
])).buffer, 0, 36);

var $gdZstdLlbl: $GdZstdVal =  $gdZstdB2bl($gdZstdLlb, 0);

var $gdZstdMlb: $GdZstdVal =  new Uint8Array(( new Int32Array([
    0, 0, 0, 0, 0, 0, 0, 0, 16843009, 50528770, 117769220, 185207048, 252579084, 16
])).buffer, 0, 53);

var $gdZstdMlbl: $GdZstdVal =  $gdZstdB2bl($gdZstdMlb, 3);

var $gdZstdDhu = function (dat: $GdZstdVal, out: $GdZstdVal, hu: $GdZstdVal): void {
    var len: $GdZstdVal = dat.length, ss = out.length, lb = dat[len - 1], msk = (1 << hu.b) - 1, eb = -hu.b;
    if (!lb)
        $gdZstdErr(0);
    var st: $GdZstdVal = 0, btr = hu.b, pos = (len << 3) - 8 + $gdZstdMsb(lb) - btr, i = -1;
    for (; pos > eb && i < ss;) {
        var cbt: $GdZstdVal = pos >> 3;
        var val: $GdZstdVal = (dat[cbt] | (dat[cbt + 1] << 8) | (dat[cbt + 2] << 16)) >> (pos & 7);
        st = ((st << btr) | val) & msk;
        out[++i] = hu.s[st];
        pos -= (btr = hu.n[st]);
    }
    if (pos != eb || i + 1 != ss)
        $gdZstdErr(0);
};


var $gdZstdDhu4 = function (dat: $GdZstdVal, out: $GdZstdVal, hu: $GdZstdVal): void {
    var bt: $GdZstdVal = 6;
    var ss: $GdZstdVal = out.length, sz1 = (ss + 3) >> 2, sz2 = sz1 << 1, sz3 = sz1 + sz2;
    $gdZstdDhu(dat.subarray(bt, bt += dat[0] | (dat[1] << 8)), out.subarray(0, sz1), hu);
    $gdZstdDhu(dat.subarray(bt, bt += dat[2] | (dat[3] << 8)), out.subarray(sz1, sz2), hu);
    $gdZstdDhu(dat.subarray(bt, bt += dat[4] | (dat[5] << 8)), out.subarray(sz2, sz3), hu);
    $gdZstdDhu(dat.subarray(bt), out.subarray(sz3), hu);
};

var $gdZstdRzb = function (dat: $GdZstdVal, st: $GdZstdVal, out: $GdZstdVal): $GdZstdVal {
    var _a: $GdZstdVal;
    var bt: $GdZstdVal = st.b;
    var b0: $GdZstdVal = dat[bt], btype = (b0 >> 1) & 3;
    st.l = b0 & 1;
    var sz: $GdZstdVal = (b0 >> 3) | (dat[bt + 1] << 5) | (dat[bt + 2] << 13);
    var ebt: $GdZstdVal = (bt += 3) + sz;
    if (btype == 1) {
        if (bt >= dat.length)
            return;
        st.b = bt + 1;
        if (out) {
            $gdZstdFill(out, dat[bt], st.y, st.y += sz);
            return out;
        }
        return $gdZstdFill(new Uint8Array(sz), dat[bt]);
    }
    if (ebt > dat.length)
        return;
    if (btype == 0) {
        st.b = ebt;
        if (out) {
            out.set(dat.subarray(bt, ebt), st.y);
            st.y += sz;
            return out;
        }
        return $gdZstdSlc(dat, bt, ebt);
    }
    if (btype == 2) {
        var b3: $GdZstdVal = dat[bt], lbt = b3 & 3, sf = (b3 >> 2) & 3;
        var lss: $GdZstdVal = b3 >> 4, lcs = 0, s4 = 0;
        if (lbt < 2) {
            if (sf & 1)
                lss |= (dat[++bt] << 4) | ((sf & 2) && (dat[++bt] << 12));
            else
                lss = b3 >> 3;
        }
        else {
            s4 = sf;
            if (sf < 2)
                lss |= ((dat[++bt] & 63) << 4), lcs = (dat[bt] >> 6) | (dat[++bt] << 2);
            else if (sf == 2)
                lss |= (dat[++bt] << 4) | ((dat[++bt] & 3) << 12), lcs = (dat[bt] >> 2) | (dat[++bt] << 6);
            else
                lss |= (dat[++bt] << 4) | ((dat[++bt] & 63) << 12), lcs = (dat[bt] >> 6) | (dat[++bt] << 2) | (dat[++bt] << 10);
        }
        ++bt;
        var buf: $GdZstdVal = out ? out.subarray(st.y, st.y + st.m) : new Uint8Array(st.m);
        var spl: $GdZstdVal = buf.length - lss;
        if (lbt == 0)
            buf.set(dat.subarray(bt, bt += lss), spl);
        else if (lbt == 1)
            $gdZstdFill(buf, dat[bt++], spl);
        else {
            var hu: $GdZstdVal = st.h;
            if (lbt == 2) {
                var hud: $GdZstdVal = $gdZstdRhu(dat, bt);
                lcs += bt - (bt = hud[0]);
                st.h = hu = hud[1];
            }
            else if (!hu)
                $gdZstdErr(0);
            (s4 ? $gdZstdDhu4 : $gdZstdDhu)(dat.subarray(bt, bt += lcs), buf.subarray(spl), hu);
        }
        var ns: $GdZstdVal = dat[bt++];
        if (ns) {
            if (ns == 255)
                ns = (dat[bt++] | (dat[bt++] << 8)) + 0x7F00;
            else if (ns > 127)
                ns = ((ns - 128) << 8) | dat[bt++];
            var scm: $GdZstdVal = dat[bt++];
            if (scm & 3)
                $gdZstdErr(0);
            var dts: $GdZstdVal = [$gdZstdDmlt, $gdZstdDoct, $gdZstdDllt];
            for (var i = 2; i > -1; --i) {
                var md: $GdZstdVal = (scm >> ((i << 1) + 2)) & 3;
                if (md == 1) {
                    var rbuf: $GdZstdVal = new Uint8Array([0, 0, dat[bt++]]);
                    dts[i] = {
                        s: rbuf.subarray(2, 3),
                        n: rbuf.subarray(0, 1),
                        t: new Uint16Array(rbuf.buffer, 0, 1),
                        b: 0
                    };
                }
                else if (md == 2) {
                    _a = $gdZstdRfse(dat, bt, 9 - (i & 1)), bt = _a[0], dts[i] = _a[1];
                }
                else if (md == 3) {
                    if (!st.t)
                        $gdZstdErr(0);
                    dts[i] = st.t[i];
                }
            }
            var _b: $GdZstdVal = st.t = dts, mlt = _b[0], oct = _b[1], llt = _b[2];
            var lb: $GdZstdVal = dat[ebt - 1];
            if (!lb)
                $gdZstdErr(0);
            var spos: $GdZstdVal = (ebt << 3) - 8 + $gdZstdMsb(lb) - llt.b, cbt = spos >> 3, oubt = 0;
            var lst: $GdZstdVal = ((dat[cbt] | (dat[cbt + 1] << 8)) >> (spos & 7)) & ((1 << llt.b) - 1);
            cbt = (spos -= oct.b) >> 3;
            var ost: $GdZstdVal = ((dat[cbt] | (dat[cbt + 1] << 8)) >> (spos & 7)) & ((1 << oct.b) - 1);
            cbt = (spos -= mlt.b) >> 3;
            var mst: $GdZstdVal = ((dat[cbt] | (dat[cbt + 1] << 8)) >> (spos & 7)) & ((1 << mlt.b) - 1);
            for (++ns; --ns;) {
                var llc: $GdZstdVal = llt.s[lst];
                var lbtr: $GdZstdVal = llt.n[lst];
                var mlc: $GdZstdVal = mlt.s[mst];
                var mbtr: $GdZstdVal = mlt.n[mst];
                var ofc: $GdZstdVal = oct.s[ost];
                var obtr: $GdZstdVal = oct.n[ost];
                cbt = (spos -= ofc) >> 3;
                var ofp: $GdZstdVal = 1 << ofc;
                var off: $GdZstdVal = ofp + (((dat[cbt] | (dat[cbt + 1] << 8) | (dat[cbt + 2] << 16) | (dat[cbt + 3] << 24)) >>> (spos & 7)) & (ofp - 1));
                cbt = (spos -= $gdZstdMlb[mlc]) >> 3;
                var ml: $GdZstdVal = $gdZstdMlbl[mlc] + (((dat[cbt] | (dat[cbt + 1] << 8) | (dat[cbt + 2] << 16)) >> (spos & 7)) & ((1 << $gdZstdMlb[mlc]) - 1));
                cbt = (spos -= $gdZstdLlb[llc]) >> 3;
                var ll: $GdZstdVal = $gdZstdLlbl[llc] + (((dat[cbt] | (dat[cbt + 1] << 8) | (dat[cbt + 2] << 16)) >> (spos & 7)) & ((1 << $gdZstdLlb[llc]) - 1));
                cbt = (spos -= lbtr) >> 3;
                lst = llt.t[lst] + (((dat[cbt] | (dat[cbt + 1] << 8)) >> (spos & 7)) & ((1 << lbtr) - 1));
                cbt = (spos -= mbtr) >> 3;
                mst = mlt.t[mst] + (((dat[cbt] | (dat[cbt + 1] << 8)) >> (spos & 7)) & ((1 << mbtr) - 1));
                cbt = (spos -= obtr) >> 3;
                ost = oct.t[ost] + (((dat[cbt] | (dat[cbt + 1] << 8)) >> (spos & 7)) & ((1 << obtr) - 1));
                if (off > 3) {
                    st.o[2] = st.o[1];
                    st.o[1] = st.o[0];
                    st.o[0] = off -= 3;
                }
                else {
                    var idx: $GdZstdVal = off - (ll != 0 ? 1 : 0);
                    if (idx) {
                        off = idx == 3 ? st.o[0] - 1 : st.o[idx];
                        if (idx > 1)
                            st.o[2] = st.o[1];
                        st.o[1] = st.o[0];
                        st.o[0] = off;
                    }
                    else
                        off = st.o[0];
                }
                for (var i = 0; i < ll; ++i) {
                    buf[oubt + i] = buf[spl + i];
                }
                oubt += ll, spl += ll;
                var stin: $GdZstdVal = oubt - off;
                if (stin < 0) {
                    var len: $GdZstdVal = -stin;
                    var bs: $GdZstdVal = st.e + stin;
                    if (len > ml)
                        len = ml;
                    for (var i = 0; i < len; ++i) {
                        buf[oubt + i] = st.w[bs + i];
                    }
                    oubt += len, ml -= len, stin = 0;
                }
                for (var i = 0; i < ml; ++i) {
                    buf[oubt + i] = buf[stin + i];
                }
                oubt += ml;
            }
            if (oubt != spl) {
                while (spl < buf.length) {
                    buf[oubt++] = buf[spl++];
                }
            }
            else
                oubt = buf.length;
            if (out)
                st.y += oubt;
            else
                buf = $gdZstdSlc(buf, 0, oubt);
        }
        else if (out) {
            st.y += lss;
            if (spl) {
                for (var i = 0; i < lss; ++i) {
                    buf[i] = buf[spl + i];
                }
            }
        }
        else if (spl)
            buf = $gdZstdSlc(buf, spl);
        st.b = ebt;
        return buf;
    }
    $gdZstdErr(2);
};

var $gdZstdCct = function (bufs: $GdZstdVal, ol: number): $GdZstdVal {
    if (bufs.length == 1)
        return bufs[0];
    var buf: $GdZstdVal = new Uint8Array(ol);
    for (var i = 0, b = 0; i < bufs.length; ++i) {
        var chk: $GdZstdVal = bufs[i];
        buf.set(chk, b);
        b += chk.length;
    }
    return buf;
};
function $gdZstdDecompressRaw(dat: $GdZstdVal, buf?: $GdZstdVal): $GdZstdVal {
    var bufs: $GdZstdVal = [], nb = +!buf;
    var bt: $GdZstdVal = 0, ol = 0;
    for (; dat.length;) {
        var st: $GdZstdVal = $gdZstdRzfh(dat, nb || buf);
        if (typeof st == 'object') {
            if (nb) {
                buf = null;
                if (st.w.length == st.u) {
                    bufs.push(buf = st.w);
                    ol += st.u;
                }
            }
            else {
                bufs.push(buf);
                st.e = 0;
            }
            for (; !st.l;) {
                var blk: $GdZstdVal = $gdZstdRzb(dat, st, buf);
                if (!blk)
                    $gdZstdErr(5);
                if (buf)
                    st.e = st.y;
                else {
                    bufs.push(blk);
                    ol += blk.length;
                    $gdZstdCpw(st.w, 0, blk.length);
                    st.w.set(blk, st.w.length - blk.length);
                }
            }
            bt = st.b + (st.c * 4);
        }
        else
            bt = st;
        dat = dat.subarray(bt);
    }
    return $gdZstdCct(bufs, ol);
}
function $gdZstdDecompress(input: readonly number[], maxout: number): number[] {
  if (input.length === 0) return [];
  const src = new Uint8Array(input.length);
  for (let i = 0; i < input.length; i += 1) src[i] = input[i] ?? 0;
  let raw: Uint8Array;
  try {
    raw = $gdZstdDecompressRaw(src);
  } catch {
    return [];
  }
  if (raw.length > maxout) return [];
  const out: number[] = [];
  for (let i = 0; i < raw.length; i += 1) out.push(raw[i] ?? 0);
  return out;
}
function $gdCompressBytes(input: readonly number[], mode: number): number[] {
  if (input.length === 0) return [];
  if (mode === 0) return $gdFastlzCompress(input);
  if (mode === 1) {
    const fixed = $gdDeflateFixed(input);
    const stored = $gdDeflateStored(input);
    return $gdZlibWrap(input, fixed.length <= stored.length ? fixed : stored);
  }
  if (mode === 2) return $gdZstdCompress(input);
  if (mode === 3) {
    const fixed = $gdDeflateFixed(input);
    const stored = $gdDeflateStored(input);
    return $gdGzipWrap(input, fixed.length <= stored.length ? fixed : stored);
  }
  return [];
}
function $gdDecompressBytes(input: readonly number[], bufferSize: number, mode: number): number[] {
  if (bufferSize <= 0 || input.length === 0) return [];
  let out: number[] = [];
  if (mode === 0) out = $gdFastlzDecompress(input, bufferSize);
  else if (mode === 1) out = $gdZlibDecompress(input);
  else if (mode === 2) out = $gdZstdDecompress(input, bufferSize);
  else if (mode === 3) out = $gdGzipDecompress(input);
  else return [];
  if (out.length > bufferSize) return [];
  return out;
}
function $gdDecompressDynamicBytes(input: readonly number[], maxOutputSize: number, mode: number): number[] {
  if (input.length === 0) return [];
  if (mode !== 1 && mode !== 3) return [];
  const out = mode === 1 ? $gdZlibDecompress(input) : $gdGzipDecompress(input);
  if (maxOutputSize >= 0 && out.length > maxOutputSize) return [];
  return out;
}
`.trim().split("\n")
    : [];
  const variantArithOps = sets.variantArithOps;
  const variantArithNeedNumber =
    variantArithOps.has("sub") || variantArithOps.has("mul") || variantArithOps.has("div") || variantArithOps.has("pow");
  const variantArithHelpers = (() => {
    const lines: string[] = [];
    if (variantArithNeedNumber) {
      lines.push(
        "function $variantNumber(value: Variant): number {",
        "  if (value.kind === \"int\" || value.kind === \"float\") return value.value;",
        "  throw new Error(\"Variant arithmetic requires numeric operands\");",
        "}",
      );
    }
    if (variantArithOps.has("sub")) {
      lines.push(
        "function $variantSub(left: Variant, right: Variant): Variant {",
        "  const result = $variantNumber(left) - $variantNumber(right);",
        "  return left.kind === \"int\" && right.kind === \"int\" ? variantInt(result) : variantFloat(result);",
        "}",
      );
    }
    if (variantArithOps.has("mul")) {
      lines.push(
        "function $variantMul(left: Variant, right: Variant): Variant {",
        "  const result = $variantNumber(left) * $variantNumber(right);",
        "  return left.kind === \"int\" && right.kind === \"int\" ? variantInt(result) : variantFloat(result);",
        "}",
      );
    }
    if (variantArithOps.has("div")) {
      lines.push(
        "function $variantDiv(left: Variant, right: Variant): Variant {",
        "  const dividend = $variantNumber(left);",
        "  const divisor = $variantNumber(right);",
        "  if (left.kind === \"int\" && right.kind === \"int\") {",
        "    if (divisor === 0) throw new Error(\"Division by zero\");",
        "    return variantInt(Math.trunc(dividend / divisor));",
        "  }",
        "  return variantFloat(dividend / divisor);",
        "}",
      );
    }
    if (variantArithOps.has("mod")) {
      lines.push(
        "function $variantMod(left: Variant, right: Variant): Variant {",
        "  if (left.kind === \"int\" && right.kind === \"int\") {",
        "    if (right.value === 0) throw new Error(\"Division by zero\");",
        "    return variantInt(left.value % right.value);",
        "  }",
        "  throw new Error(\"Variant % requires int operands\");",
        "}",
      );
    }
    if (variantArithOps.has("neg")) {
      lines.push(
        "function $variantNeg(value: Variant): Variant {",
        "  if (value.kind === \"int\") return variantInt(-value.value);",
        "  if (value.kind === \"float\") return variantFloat(-value.value);",
        "  throw new Error(\"Variant unary minus requires numeric operand\");",
        "}",
      );
    }
    if (variantArithOps.has("pow")) {
      lines.push(
        "function $variantPow(left: Variant, right: Variant): Variant {",
        "  const base = $variantNumber(left);",
        "  const exponent = $variantNumber(right);",
        "  const result = Math.pow(base, exponent);",
        "  return left.kind === \"int\" && right.kind === \"int\" ? variantInt(result) : variantFloat(result);",
        "}",
      );
    }
    if (variantArithOps.has("bitwise")) {
      lines.push(
        "function $variantBitwise(left: Variant, right: Variant, operator: string): Variant {",
        "  if (left.kind !== \"int\" || right.kind !== \"int\") throw new Error(\"Variant bitwise operators require int operands\");",
        "  const first = BigInt(left.value);",
        "  const second = BigInt(right.value);",
        "  if (operator === \"&\") return variantInt(Number(first & second));",
        "  if (operator === \"|\") return variantInt(Number(first | second));",
        "  if (operator === \"^\") return variantInt(Number(first ^ second));",
        "  if (operator === \"<<\") return variantInt(Number(first << second));",
        "  return variantInt(Number(first >> second));",
        "}",
      );
    }
    if (variantArithOps.has("bitnot")) {
      lines.push(
        "function $variantBitNot(value: Variant): Variant {",
        "  if (value.kind !== \"int\") throw new Error(\"Variant bitwise not requires an int operand\");",
        "  return variantInt(Number(~BigInt(value.value)));",
        "}",
      );
    }
    if (lines.length > 0) lines.push("");
    return lines;
  })();
  const variantInHelpers = sets.variantInHelpers
    ? [
        "function $variantInEquals(left: Variant, right: Variant): boolean {",
        "  if ((left.kind === \"int\" || left.kind === \"float\") && (right.kind === \"int\" || right.kind === \"float\")) {",
        "    return left.value === right.value;",
        "  }",
        "  const leftMeta = left as never as { $variantType?: string; $transform2d?: { equals(other: never): boolean }; $mathValue?: { equals(other: never): boolean } };",
        "  const rightMeta = right as never as { $variantType?: string; $transform2d?: { equals(other: never): boolean }; $mathValue?: { equals(other: never): boolean } };",
        "  if (leftMeta.$variantType === \"transform2d\" || rightMeta.$variantType === \"transform2d\") {",
        "    return leftMeta.$transform2d !== undefined && rightMeta.$transform2d !== undefined && leftMeta.$transform2d.equals(rightMeta.$transform2d as never);",
        "  }",
        "  if (",
        "    leftMeta.$variantType === \"transform3d\" || leftMeta.$variantType === \"basis\" || leftMeta.$variantType === \"aabb\" || leftMeta.$variantType === \"projection\" ||",
        "    rightMeta.$variantType === \"transform3d\" || rightMeta.$variantType === \"basis\" || rightMeta.$variantType === \"aabb\" || rightMeta.$variantType === \"projection\"",
        "  ) {",
        "    if (leftMeta.$variantType !== rightMeta.$variantType) return false;",
        "    return leftMeta.$mathValue !== undefined && rightMeta.$mathValue !== undefined && leftMeta.$mathValue.equals(rightMeta.$mathValue as never);",
        "  }",
        "  if (left.kind !== right.kind) return false;",
        "  if (left.kind === \"string\") {",
        "    return (left as { kind: \"string\"; value: string }).value === (right as { kind: \"string\"; value: string }).value;",
        "  }",
        "  if (left.kind === \"bool\") {",
        "    return (left as { kind: \"bool\"; value: boolean }).value === (right as { kind: \"bool\"; value: boolean }).value;",
        "  }",
        "  if (left.kind === \"null\") return true;",
        "  if (left.kind === \"vector2\" || left.kind === \"vector2i\" || left.kind === \"vector3\" || left.kind === \"vector3i\" || left.kind === \"vector4\" || left.kind === \"vector4i\" || left.kind === \"rect2\" || left.kind === \"rect2i\" || left.kind === \"color\" || left.kind === \"plane\" || left.kind === \"quaternion\") {",
        "    return (left as never as { readonly value: { toPrintString(): string } }).value.toPrintString() === (right as never as { readonly value: { toPrintString(): string } }).value.toPrintString();",
        "  }",
        "  return left === right;",
        "}",
        "function $variantIn(container: Variant, value: Variant): boolean {",
        "  if (container.kind === \"array\") {",
        "    for (const item of container.value.values()) {",
        "      if (item === null) {",
        "        if (value.kind === \"null\") return true;",
        "      } else if (typeof item === \"number\") {",
        "        if ((value.kind === \"int\" || value.kind === \"float\") && value.value === item) return true;",
        "      } else if (typeof item === \"string\") {",
        "        if (value.kind === \"string\" && value.value === item) return true;",
        "      } else if (typeof item === \"boolean\") {",
        "        if (value.kind === \"bool\" && value.value === item) return true;",
        "      } else if (\"kind\" in item) {",
        "        if ($variantInEquals(item as Variant, value)) return true;",
        "      }",
        "    }",
        "    return false;",
        "  }",
        "  if (container.kind === \"dict\") {",
        "    for (const key of container.value.keys()) {",
        "      if (typeof key === \"string\") {",
        "        if (value.kind === \"string\" && value.value === key) return true;",
        "      } else if ((value.kind === \"int\" || value.kind === \"float\") && value.value === key) {",
        "        return true;",
        "      }",
        "    }",
        "    return false;",
        "  }",
        "  if (container.kind === \"string\") {",
        "    return value.kind === \"string\" && container.value.includes(value.value);",
        "  }",
        "  if (container.kind === \"packed\") {",
        "    const packedKind = container.packedKind;",
        "    for (const item of container.value.values()) {",
        "      if ($variantInEquals($variantPackedBox(item, packedKind), value)) return true;",
        "    }",
        "    return false;",
        "  }",
        "  throw new Error(\"'in' requires an Array, Dictionary, String or packed array\");",
        "}",
        "",
      ]
    : [];
  const variantTruthHelpers = sets.variantTruthHelpers
    ? [
        "function $variantToBool(value: Variant): boolean {",
        "  if ((value as never as { $scriptNull?: boolean }).$scriptNull === true) return false;",
        "  if (value.kind === \"null\") return false;",
        "  if (value.kind === \"bool\") return value.value;",
        "  if (value.kind === \"int\" || value.kind === \"float\") return value.value !== 0;",
        "  if (value.kind === \"string\") return value.value !== \"\";",
        "  if (value.kind === \"array\") return !value.value.isEmpty();",
        "  if (value.kind === \"dict\") return value.value.size() > 0;",
        "  if (value.kind === \"vector2\" || value.kind === \"vector2i\") return value.value.x !== 0 || value.value.y !== 0;",
        "  if (value.kind === \"vector3\" || value.kind === \"vector3i\") return value.value.x !== 0 || value.value.y !== 0 || value.value.z !== 0;",
        "  if (value.kind === \"vector4\" || value.kind === \"vector4i\") return value.value.x !== 0 || value.value.y !== 0 || value.value.z !== 0 || value.value.w !== 0;",
        "  return true;",
        "}",
        "",
      ]
    : [];
  const variantEqualsValueHelper = sets.variantEqualsValueHelper
    ? [
        "function $variantEqualsValue(left: Variant, right: Variant): boolean {",
        "  const leftMeta = left as never as { $scriptNull?: boolean; $variantType?: string; $callable?: object; $signal?: object; $object?: object; $transform2d?: object };",
        "  const rightMeta = right as never as { $scriptNull?: boolean; $variantType?: string; $callable?: object; $signal?: object; $object?: object; $transform2d?: object };",
        "  const leftNull = left.kind === \"null\" || leftMeta.$scriptNull === true;",
        "  const rightNull = right.kind === \"null\" || rightMeta.$scriptNull === true;",
        "  if (leftNull || rightNull) return leftNull && rightNull;",
        "  if (leftMeta.$variantType === \"callable\" || rightMeta.$variantType === \"callable\") {",
        "    return leftMeta.$callable === rightMeta.$callable;",
        "  }",
        "  if (leftMeta.$variantType === \"signal\" || rightMeta.$variantType === \"signal\") {",
        "    return leftMeta.$signal === rightMeta.$signal;",
        "  }",
        "  if (leftMeta.$variantType === \"object\" || rightMeta.$variantType === \"object\") {",
        "    return leftMeta.$object === rightMeta.$object;",
        "  }",
        "  if (leftMeta.$variantType === \"transform2d\" || rightMeta.$variantType === \"transform2d\") {",
        "    const leftTransform = leftMeta.$transform2d as never as { equals(other: never): boolean } | undefined;",
        "    const rightTransform = rightMeta.$transform2d as never as { equals(other: never): boolean } | undefined;",
        "    return leftTransform !== undefined && rightTransform !== undefined && leftTransform.equals(rightTransform as never);",
        "  }",
        "  const customMathLeft = leftMeta.$variantType;",
        "  const customMathRight = rightMeta.$variantType;",
        "  if (",
        "    customMathLeft === \"transform3d\" || customMathLeft === \"basis\" || customMathLeft === \"aabb\" || customMathLeft === \"projection\" ||",
        "    customMathRight === \"transform3d\" || customMathRight === \"basis\" || customMathRight === \"aabb\" || customMathRight === \"projection\"",
        "  ) {",
        "    if (customMathLeft !== customMathRight) return false;",
        "    const leftValue = (leftMeta as never as { $mathValue?: { equals(other: never): boolean } }).$mathValue;",
        "    const rightValue = (rightMeta as never as { $mathValue?: { equals(other: never): boolean } }).$mathValue;",
        "    return leftValue !== undefined && rightValue !== undefined && leftValue.equals(rightValue as never);",
        "  }",
        "  if ((left.kind === \"int\" || left.kind === \"float\") && (right.kind === \"int\" || right.kind === \"float\")) {",
        "    return left.value === right.value;",
        "  }",
        "  if (left.kind !== right.kind) throw new Error(\"Invalid operands in Variant comparison\");",
        "  const kind = left.kind;",
        "  if (kind === \"string\") {",
        "    return (left as { kind: \"string\"; value: string }).value === (right as { kind: \"string\"; value: string }).value;",
        "  }",
        "  if (kind === \"bool\") {",
        "    return (left as { kind: \"bool\"; value: boolean }).value === (right as { kind: \"bool\"; value: boolean }).value;",
        "  }",
        "  if (kind === \"vector2\" || kind === \"vector2i\" || kind === \"vector3\" || kind === \"vector3i\" || kind === \"vector4\" || kind === \"vector4i\" || kind === \"rect2\" || kind === \"rect2i\" || kind === \"color\" || kind === \"plane\" || kind === \"quaternion\") {",
        "    return (left as never as { readonly value: { equals(other: never): boolean } }).value.equals((right as never as { readonly value: never }).value);",
        "  }",
        "  if (kind === \"packed\") {",
        "    const leftPacked = left as never as { packedKind: string; value: { equals(other: never): boolean } };",
        "    const rightPacked = right as never as { packedKind: string; value: never };",
        "    return leftPacked.packedKind === rightPacked.packedKind && leftPacked.value.equals(rightPacked.value);",
        "  }",
        "  return left === right;",
        "}",
        "",
      ]
    : [];
  const variantDeepEqualsHelper = sets.variantDeepEqualsHelper
    ? [
        "function $asVariantElement(value: GdElement): Variant {",
        "  if (value !== null && typeof value === \"object\" && \"kind\" in value) {",
        "    return value as never as Variant;",
        "  }",
        "  if (value === null) return variantNull();",
        "  if (typeof value === \"number\") return Number.isInteger(value) ? variantInt(value) : variantFloat(value);",
        "  if (typeof value === \"string\") return variantString(value);",
        "  if (typeof value === \"boolean\") return variantBool(value);",
        "  if (value instanceof GdArray) return { kind: \"array\", value: value };",
        "  if (value instanceof GdDict) return { kind: \"dict\", value: value };",
        "  return variantNull();",
        "}",
        "function $variantDeepEquals(left: Variant, right: Variant, recursionCount: number): boolean {",
        "  if (recursionCount > 1024) return true;",
        "  if (left.kind === \"array\" && right.kind === \"array\") {",
        "    if (left.value.size() !== right.value.size()) return false;",
        "    for (let index = 0; index < left.value.size(); index += 1) {",
        "      if (!$elementDeepEquals(left.value.get(index), right.value.get(index), recursionCount + 1)) return false;",
        "    }",
        "    return true;",
        "  }",
        "  if (left.kind === \"dict\" && right.kind === \"dict\") {",
        "    return $dictRecursiveEqual(left.value, right.value, recursionCount + 1);",
        "  }",
        "  const leftMeta = left as never as { $scriptNull?: boolean; $variantType?: string };",
        "  const rightMeta = right as never as { $scriptNull?: boolean; $variantType?: string };",
        "  const leftNull = left.kind === \"null\" || leftMeta.$scriptNull === true;",
        "  const rightNull = right.kind === \"null\" || rightMeta.$scriptNull === true;",
        "  if (leftNull || rightNull) return leftNull && rightNull;",
        "  if (leftMeta.$variantType !== undefined || rightMeta.$variantType !== undefined) {",
        "    return $variantEqualsValue(left, right);",
        "  }",
        "  if (left.kind !== right.kind) return false;",
        "  return $variantEqualsValue(left, right);",
        "}",
        "function $elementDeepEquals(left: GdElement, right: GdElement, recursionCount: number): boolean {",
        "  if (left === right) return true;",
        "  if (left instanceof GdArray && right instanceof GdArray) {",
        "    if (left.size() !== right.size()) return false;",
        "    for (let index = 0; index < left.size(); index += 1) {",
        "      if (!$elementDeepEquals(left.get(index), right.get(index), recursionCount + 1)) return false;",
        "    }",
        "    return true;",
        "  }",
        "  if (left instanceof GdDict && right instanceof GdDict) {",
        "    return $dictRecursiveEqual(left, right, recursionCount + 1);",
        "  }",
        "  if (recursionCount > 1024) return true;",
        "  return $variantDeepEquals($asVariantElement(left), $asVariantElement(right), recursionCount);",
        "}",
        "function $dictRecursiveEqual(left: GdDict, right: GdDict, recursionCount: number): boolean {",
        "  if (recursionCount > 1024) return true;",
        "  if (left.size() !== right.size()) return false;",
        "  for (const key of left.keys()) {",
        "    if (!right.has(key)) return false;",
        "    if (!$variantDeepEquals($asVariantElement(left.get(key)), $asVariantElement(right.get(key)), recursionCount + 1)) return false;",
        "  }",
        "  return true;",
        "}",
        "",
      ]
    : [];
  const dictDeepCopyHelper = sets.dictDeepCopyHelper
    ? [
        "function $copyValueDeep(value: GdElement): GdElement {",
        "  if (value instanceof GdArray) {",
        "    return new GdArray(value.values().map((item) => $copyValueDeep(item)), value.elementKind);",
        "  }",
        "  if (value instanceof GdDict) return $copyDictDeep(value);",
        "  if (value !== null && typeof value === \"object\" && \"kind\" in value) {",
        "    const $variant = value as never as Variant;",
        "    if ($variant.kind === \"array\") {",
        "      return { kind: \"array\", value: new GdArray($variant.value.values().map((item) => $copyValueDeep(item)), $variant.value.elementKind) };",
        "    }",
        "    if ($variant.kind === \"dict\") {",
        "      return { kind: \"dict\", value: $copyDictDeep($variant.value) };",
        "    }",
        "  }",
        "  return value;",
        "}",
        "function $copyDictDeep(dict: GdDict): GdDict {",
        "  const $result = new GdDict(dict.keys().map((key) => [key, $copyValueDeep(dict.get(key))] as const), dict.valueKind);",
        "  const $sourceMeta = dict as never as { $keyTyping?: string; $valueTyping?: string };",
        "  const $targetMeta = $result as never as { $keyTyping?: string; $valueTyping?: string };",
        "  if ($sourceMeta.$keyTyping !== undefined) $targetMeta.$keyTyping = $sourceMeta.$keyTyping;",
        "  if ($sourceMeta.$valueTyping !== undefined) $targetMeta.$valueTyping = $sourceMeta.$valueTyping;",
        "  return $result;",
        "}",
        "",
      ]
    : [];
  const variantOrderHelper = sets.variantOrderHelper
    ? [
        "function $variantOrder(left: Variant, right: Variant): number {",
        "  if ((left.kind === \"int\" || left.kind === \"float\") && (right.kind === \"int\" || right.kind === \"float\")) {",
        "    return left.value < right.value ? -1 : left.value > right.value ? 1 : 0;",
        "  }",
        "  if (left.kind === \"string\" && right.kind === \"string\") {",
        "    return left.value < right.value ? -1 : left.value > right.value ? 1 : 0;",
        "  }",
        "  if (left.kind === \"bool\" && right.kind === \"bool\") {",
        "    return left.value === right.value ? 0 : left.value ? 1 : -1;",
        "  }",
        "  if (left.kind === \"null\" && right.kind === \"null\") return 0;",
        "  throw new Error(\"Cannot compare Variants of different types\");",
        "}",
        "",
      ]
    : [];
  const variantIsTypedArrayHelper = sets.variantIsTypedArrayHelper
    ? [
        "function $variantIsTypedArray(value: Variant, kind: string): boolean {",
        "  return value.kind === \"array\" && value.value.elementKind === kind;",
        "}",
        "",
      ]
    : [];
  const variantIsTypedDictHelper = sets.variantIsTypedDictHelper
    ? [
        "function $variantIsTypedDict(value: Variant, kind: string): boolean {",
        "  return value.kind === \"dict\" && value.value.valueKind === kind;",
        "}",
        "",
      ]
    : [];
  const variantAsArrayHelper = sets.variantAsArrayHelper
    ? [
        "function $variantAsArray(value: Variant): GdArray {",
        "  if (value.kind === \"array\") return value.value;",
        "  throw new Error(\"Invalid cast to Array\");",
        "}",
        "",
      ]
    : [];
  const variantAsDictionaryHelper = sets.variantAsDictionaryHelper
    ? [
        "function $variantAsDictionary(value: Variant): GdDict {",
        "  if (value.kind === \"dict\") return value.value;",
        "  throw new Error(\"Invalid cast to Dictionary\");",
        "}",
        "",
      ]
    : [];
  const variantTypeCodeHelper = sets.variantTypeCodeHelper
    ? [
        "function $variantTypeCode(value: Variant): number {",
        "  const custom = (value as never as { $typeCode?: number }).$typeCode;",
        "  if (custom !== undefined) return custom;",
        "  if (value.kind === \"string\") {",
        "    const stringKind = (value as never as { readonly $stringKind?: string }).$stringKind;",
        "    if (stringKind === \"stringName\") return 21;",
        "    if (stringKind === \"nodePath\") return 22;",
        "  }",
        "  return variantTypeCode(value);",
        "}",
        "",
      ]
    : [];
  const typedScriptHelper = sets.typedScriptHelper
    ? [
        "const $typedScripts = new Map<string, Variant>();",
        "function $typedScriptValue(name: string, isNull: boolean): Variant {",
        "  let value = $typedScripts.get(name);",
        "  if (value === undefined) {",
        "    value = (isNull",
        "      ? { kind: \"json\", printValue: \"<Object#null>\", jsonValue: \"null\", rawValue: null, $typeCode: 24, $scriptNull: true }",
        "      : { kind: \"json\", printValue: \"():<GDScript>\", jsonValue: \"null\", rawValue: null, $typeCode: 24 }",
        "    ) as never as Variant;",
        "    $typedScripts.set(name, value);",
        "  }",
        "  return value;",
        "}",
        "",
      ]
    : [];
  const variantAsStringNameHelper = sets.variantAsStringNameHelper
    ? [
        "function $variantAsStringName(value: Variant): string {",
        "  if (value.kind === \"string\") return value.value;",
        "  throw new Error(\"Invalid cast to StringName\");",
        "}",
        "",
      ]
    : [];
  const variantAsNodePathHelper = sets.variantAsNodePathHelper
    ? [
        "function $variantAsNodePath(value: Variant): string {",
        "  if (value.kind === \"string\") return value.value;",
        "  throw new Error(\"Invalid cast to NodePath\");",
        "}",
        "",
      ]
    : [];
  const boxDictKeyHelper = sets.boxDictKeyHelper
    ? [
        "function $boxDictKey(key: number | string): Variant {",
        "  return typeof key === \"string\" ? variantString(key) : variantInt(key);",
        "}",
        "",
      ]
    : [];
  const packedDictKeyHelpers = sets.packedDictKeyHelper
    ? [
        "const $packedDictKeyCache = new Map<string, object>();",
        "function $packedDictKey(value: object, kind: string): never {",
        "  const $print = (value as never as { toPrintString(): string }).toPrintString();",
        "  const $id = kind + \":\" + $print;",
        "  let $key = $packedDictKeyCache.get($id);",
        "  if ($key === undefined) {",
        "    $key = { $packedKind: kind, $packedValue: value, toString: () => $print } as never as object;",
        "    $packedDictKeyCache.set($id, $key);",
        "  }",
        "  return $key as never;",
        "}",
        "function $packedDictKeyValue(key: never): object {",
        "  const $meta = key as never as { $packedValue?: object };",
        "  return $meta.$packedValue ?? (key as never as object);",
        "}",
        "function $packedDictKeyVariant(key: never): Variant {",
        "  const $meta = key as never as { $packedKind?: string; $packedValue?: object };",
        "  if ($meta.$packedKind === undefined || $meta.$packedValue === undefined) throw new Error(\"Invalid packed Dictionary key\");",
        "  return ({ kind: \"packed\", packedKind: $meta.$packedKind, value: $meta.$packedValue } as never);",
        "}",
        "",
      ]
    : [];
  const untypedDictKeyHelpers = sets.untypedDictKeyHelpers
    ? [
        "const $untypedDictKeyCache = new Map<string, object>();",
        "const $untypedDictObjectKeyCache = new Map<object, object>();",
        "function $untypedDictIntern(id: string, value: Variant, printText: string): never {",
        "  let $key = $untypedDictKeyCache.get(id);",
        "  if ($key === undefined) {",
        "    $key = { $variant: value, toString: () => printText } as never as object;",
        "    $untypedDictKeyCache.set(id, $key);",
        "  }",
        "  return $key as never;",
        "}",
        "function $untypedDictObjectIntern(objectKey: object, value: Variant, printText: string): never {",
        "  let $key = $untypedDictObjectKeyCache.get(objectKey);",
        "  if ($key === undefined) {",
        "    $key = { $variant: value, toString: () => printText } as never as object;",
        "    $untypedDictObjectKeyCache.set(objectKey, $key);",
        "  }",
        "  return $key as never;",
        "}",
        "function $untypedDictKey(raw: object | number | string | boolean | null | undefined): never {",
        "  if (typeof raw === \"number\") return raw as never;",
        "  if (typeof raw === \"string\") return raw as never;",
        "  if (typeof raw === \"boolean\") return raw as never;",
        "  if (raw === null || raw === undefined) return $untypedDictIntern(\"null\", variantNull(), \"<null>\");",
        "  const $value = raw as never as Variant;",
        "  if ($value.kind === \"int\") return $value.value as never;",
        "  if ($value.kind === \"string\") return $value.value as never;",
        "  if ($value.kind === \"bool\") return $value.value as never;",
        "  if ($value.kind === \"float\") return $untypedDictIntern(\"f:\" + String($value.value), $value, gdFormatFloat($value.value));",
        "  if ($value.kind === \"null\") return $untypedDictIntern(\"null\", $value, \"<null>\");",
        "  if ($value.kind === \"vector2\") { const $v = $value.value; return $untypedDictIntern(\"vector2:\" + String($v.x) + \",\" + String($v.y), $value, $v.toPrintString()); }",
        "  if ($value.kind === \"vector2i\") { const $v = $value.value; return $untypedDictIntern(\"vector2i:\" + String($v.x) + \",\" + String($v.y), $value, $v.toPrintString()); }",
        "  if ($value.kind === \"vector3\") { const $v = $value.value; return $untypedDictIntern(\"vector3:\" + String($v.x) + \",\" + String($v.y) + \",\" + String($v.z), $value, $v.toPrintString()); }",
        "  if ($value.kind === \"vector3i\") { const $v = $value.value; return $untypedDictIntern(\"vector3i:\" + String($v.x) + \",\" + String($v.y) + \",\" + String($v.z), $value, $v.toPrintString()); }",
        "  if ($value.kind === \"vector4\") { const $v = $value.value; return $untypedDictIntern(\"vector4:\" + String($v.x) + \",\" + String($v.y) + \",\" + String($v.z) + \",\" + String($v.w), $value, $v.toPrintString()); }",
        "  if ($value.kind === \"vector4i\") { const $v = $value.value; return $untypedDictIntern(\"vector4i:\" + String($v.x) + \",\" + String($v.y) + \",\" + String($v.z) + \",\" + String($v.w), $value, $v.toPrintString()); }",
        "  if ($value.kind === \"rect2\" || $value.kind === \"rect2i\") { const $v = $value.value; const $p = $v.getPosition(); const $s = $v.getSize(); return $untypedDictIntern($value.kind + \":\" + String($p.x) + \",\" + String($p.y) + \",\" + String($s.x) + \",\" + String($s.y), $value, $v.toPrintString()); }",
        "  if ($value.kind === \"color\") { const $v = $value.value; return $untypedDictIntern(\"color:\" + String($v.r) + \",\" + String($v.g) + \",\" + String($v.b) + \",\" + String($v.a), $value, $v.toPrintString()); }",
        "  if ($value.kind === \"plane\") { const $v = $value.value; return $untypedDictIntern(\"plane:\" + String($v.normal.x) + \",\" + String($v.normal.y) + \",\" + String($v.normal.z) + \",\" + String($v.d), $value, $v.toPrintString()); }",
        "  if ($value.kind === \"quaternion\") { const $v = $value.value; return $untypedDictIntern(\"quaternion:\" + String($v.x) + \",\" + String($v.y) + \",\" + String($v.z) + \",\" + String($v.w), $value, $v.toPrintString()); }",
        "  if ($value.kind === \"packed\") { const $v = $value.value; return $untypedDictIntern(\"packed:\" + $value.packedKind + \":\" + $v.toPrintString(), $value, $v.toPrintString()); }",
        "  if ($value.kind === \"json\") {",
        "    const $meta = $value as never as { $variantType?: string; $transform2d?: { x: { x: number; y: number }; y: { x: number; y: number }; origin: { x: number; y: number }; toPrintString(): string }; $mathValue?: { toKeyString(): string; toPrintString(): string }; $object?: object; $callable?: object; $signal?: object };",
        "    if ($meta.$variantType === \"transform2d\" && $meta.$transform2d !== undefined) { const $t = $meta.$transform2d; return $untypedDictIntern(\"transform2d:\" + String($t.x.x) + \",\" + String($t.x.y) + \",\" + String($t.y.x) + \",\" + String($t.y.y) + \",\" + String($t.origin.x) + \",\" + String($t.origin.y), $value, $t.toPrintString()); }",
        "    if (($meta.$variantType === \"transform3d\" || $meta.$variantType === \"basis\" || $meta.$variantType === \"aabb\" || $meta.$variantType === \"projection\") && $meta.$mathValue !== undefined) { return $untypedDictIntern($meta.$variantType + \":\" + $meta.$mathValue.toKeyString(), $value, $meta.$mathValue.toPrintString()); }",
        "    if ($meta.$variantType === \"object\" && $meta.$object !== undefined) { const $o = $meta.$object; return $untypedDictObjectIntern($o, $value, $formatGodotObject($o)); }",
        "    if ($meta.$variantType === \"callable\" && $meta.$callable !== undefined) { const $fn = $meta.$callable; const $name = ($fn as never as { $gdName?: string }).$gdName; return $untypedDictObjectIntern($fn, $value, ($name === undefined ? \"<anonymous lambda>\" : $name) + \"(lambda)\"); }",
        "    if ($meta.$variantType === \"signal\" && $meta.$signal !== undefined) { const $sig = $meta.$signal; const $name = ($sig as never as { $name?: string }).$name ?? \"\"; return $untypedDictObjectIntern($sig, $value, \"[signal]\" + $name); }",
        "  }",
        "  throw new Error(\"Unsupported Dictionary key type\");",
        "}",
        "",
      ]
    : [];
  const untypedDictBoxKeyHelper = sets.untypedDictBoxKeyHelper
    ? [
        "function $boxUntypedDictKey(raw: object | number | string | boolean | null | undefined): Variant {",
        "  if (typeof raw === \"number\") return variantInt(raw);",
        "  if (typeof raw === \"string\") return variantString(raw);",
        "  if (typeof raw === \"boolean\") return variantBool(raw);",
        "  if (raw !== null && raw !== undefined && typeof raw === \"object\") {",
        "    const $meta = raw as never as { $variant?: Variant };",
        "    if ($meta.$variant !== undefined) return $meta.$variant;",
        "  }",
        "  return variantNull();",
        "}",
        "",
      ]
    : [];
  const variantMemberUnwrapHelper = variantMemberUnwrap
    ? [
        "function $variantUnwrapRaw(value: object | number | string | boolean | null | undefined): object | number | string | boolean | null {",
        "  if (value === null || value === undefined) return null;",
        "  if (typeof value !== \"object\") return value;",
        "  const $meta = value as never as { kind?: string; value?: object | number | string | boolean | null; $variantType?: string; $transform2d?: object; $mathValue?: object; $object?: object; $callable?: object; $signal?: object };",
        "  if ($meta.kind === undefined) return value;",
        "  if ($meta.kind === \"json\") {",
        "    if ($meta.$variantType === \"transform2d\") return $meta.$transform2d ?? null;",
        "    if ($meta.$variantType === \"object\") return $meta.$object ?? null;",
        "    if ($meta.$variantType === \"callable\") return $meta.$callable ?? null;",
        "    if ($meta.$variantType === \"signal\") return $meta.$signal ?? null;",
        "    if ($meta.$variantType === \"transform3d\" || $meta.$variantType === \"basis\" || $meta.$variantType === \"aabb\" || $meta.$variantType === \"projection\") return $meta.$mathValue ?? null;",
        "    return null;",
        "  }",
        "  if ($meta.kind === \"null\") return null;",
        "  if ($meta.kind === \"int\" || $meta.kind === \"float\" || $meta.kind === \"string\" || $meta.kind === \"bool\" || $meta.kind === \"vector2\" || $meta.kind === \"vector2i\" || $meta.kind === \"vector3\" || $meta.kind === \"vector3i\" || $meta.kind === \"vector4\" || $meta.kind === \"vector4i\" || $meta.kind === \"rect2\" || $meta.kind === \"rect2i\" || $meta.kind === \"color\" || $meta.kind === \"plane\" || $meta.kind === \"quaternion\" || $meta.kind === \"packed\" || $meta.kind === \"array\" || $meta.kind === \"dict\") return $meta.value ?? null;",
        "  return value;",
        "}",
        "",
      ]
    : [];
  const variantMemberBoxHelper = variantMemberBox
    ? [
        "function $variantBoxRaw(raw: object | number | string | boolean | null | undefined): Variant {",
        "  if (raw === null || raw === undefined) return variantNull();",
        "  if (typeof raw === \"number\") return Number.isInteger(raw) ? variantInt(raw) : variantFloat(raw);",
        "  if (typeof raw === \"string\") return variantString(raw);",
        "  if (typeof raw === \"boolean\") return variantBool(raw);",
        "  if (typeof raw === \"function\") {",
        "    const $fnName = (raw as never as { $gdName?: string }).$gdName;",
        "    return ({ kind: \"json\", printValue: ($fnName === undefined ? \"<anonymous lambda>\" : $fnName) + \"(lambda)\", jsonValue: \"null\", rawValue: null, $variantType: \"callable\", $typeCode: 25, $callable: raw } as never);",
        "  }",
        "  const $wrapperKind = (raw as never as { kind?: string }).kind;",
        "  if ($wrapperKind !== undefined) return raw as never as Variant;",
        "  if (raw instanceof GdArray) return ({ kind: \"array\", value: raw } as never as Variant);",
        "  if (raw instanceof GdDict) return ({ kind: \"dict\", value: raw } as never as Variant);",
        "  if (raw instanceof GdVector2) return ({ kind: \"vector2\", value: raw } as never as Variant);",
        "  if (raw instanceof GdVector2i) return ({ kind: \"vector2i\", value: raw } as never as Variant);",
        "  if (raw instanceof GdVector3) return ({ kind: \"vector3\", value: raw } as never as Variant);",
        "  if (raw instanceof GdVector3i) return ({ kind: \"vector3i\", value: raw } as never as Variant);",
        "  if (raw instanceof GdVector4) return ({ kind: \"vector4\", value: raw } as never as Variant);",
        "  if (raw instanceof GdVector4i) return ({ kind: \"vector4i\", value: raw } as never as Variant);",
        "  if (raw instanceof GdRect2) return ({ kind: \"rect2\", value: raw } as never as Variant);",
        "  if (raw instanceof GdRect2i) return ({ kind: \"rect2i\", value: raw } as never as Variant);",
        "  if (raw instanceof GdColor) return ({ kind: \"color\", value: raw } as never as Variant);",
        "  if (raw instanceof GdPlane) return ({ kind: \"plane\", value: raw } as never as Variant);",
        "  if (raw instanceof GdQuaternion) return ({ kind: \"quaternion\", value: raw } as never as Variant);",
        "  const $custom = raw as never as { toPrintString?: () => string; toKeyString?: () => string; determinant?: () => number; origin?: object; basis?: object; position?: object; size?: object; x?: object; y?: object; z?: object; w?: object };",
        "  if (typeof $custom.toPrintString === \"function\") {",
        "    const $print = $custom.toPrintString();",
        "    if ($custom.basis !== undefined && $custom.origin !== undefined && typeof $custom.toKeyString === \"function\") return ({ kind: \"json\", printValue: $print, jsonValue: \"null\", rawValue: null, $variantType: \"transform3d\", $typeCode: 18, $mathValue: raw } as never as Variant);",
        "    if ($custom.origin !== undefined && $custom.x !== undefined && $custom.y !== undefined && $custom.basis === undefined) return ({ kind: \"json\", printValue: $print, jsonValue: \"null\", rawValue: null, $variantType: \"transform2d\", $typeCode: 11, $transform2d: raw } as never as Variant);",
        "    if ($custom.position !== undefined && $custom.size !== undefined) return ({ kind: \"json\", printValue: $print, jsonValue: \"null\", rawValue: null, $variantType: \"aabb\", $typeCode: 16, $mathValue: raw } as never as Variant);",
        "    if ($custom.x !== undefined && $custom.y !== undefined && $custom.z !== undefined && $custom.w !== undefined) return ({ kind: \"json\", printValue: $print, jsonValue: \"null\", rawValue: null, $variantType: \"projection\", $typeCode: 19, $mathValue: raw } as never as Variant);",
        "    if ($custom.x !== undefined && $custom.y !== undefined && $custom.z !== undefined && typeof $custom.determinant === \"function\") return ({ kind: \"json\", printValue: $print, jsonValue: \"null\", rawValue: null, $variantType: \"basis\", $typeCode: 17, $mathValue: raw } as never as Variant);",
        "  }",
        "  return ({ kind: \"json\", printValue: $formatGodotObject(raw as object), jsonValue: \"null\", rawValue: null, $variantType: \"object\", $typeCode: 24, $object: raw } as never as Variant);",
        "}",
        "",
      ]
    : [];
  const variantMemberReadHelper = sets.variantMemberReadHelper
    ? [
        "function $variantMemberRead(receiver: Variant, name: string): Variant {",
        "  if (receiver.kind === \"vector2\") { const $v = receiver.value; if (name === \"x\") return variantFloat($v.x); if (name === \"y\") return variantFloat($v.y); }",
        "  if (receiver.kind === \"vector3\") { const $v = receiver.value; if (name === \"x\") return variantFloat($v.x); if (name === \"y\") return variantFloat($v.y); if (name === \"z\") return variantFloat($v.z); }",
        "  if (receiver.kind === \"vector4\") { const $v = receiver.value; if (name === \"x\") return variantFloat($v.x); if (name === \"y\") return variantFloat($v.y); if (name === \"z\") return variantFloat($v.z); if (name === \"w\") return variantFloat($v.w); }",
        "  if (receiver.kind === \"vector2i\") { const $v = receiver.value; if (name === \"x\") return variantInt($v.x); if (name === \"y\") return variantInt($v.y); }",
        "  if (receiver.kind === \"vector3i\") { const $v = receiver.value; if (name === \"x\") return variantInt($v.x); if (name === \"y\") return variantInt($v.y); if (name === \"z\") return variantInt($v.z); }",
        "  if (receiver.kind === \"vector4i\") { const $v = receiver.value; if (name === \"x\") return variantInt($v.x); if (name === \"y\") return variantInt($v.y); if (name === \"z\") return variantInt($v.z); if (name === \"w\") return variantInt($v.w); }",
        "  if (receiver.kind === \"color\") { const $v = receiver.value; if (name === \"r\") return variantFloat($v.r); if (name === \"g\") return variantFloat($v.g); if (name === \"b\") return variantFloat($v.b); if (name === \"a\") return variantFloat($v.a); }",
        "  if (receiver.kind === \"plane\") { const $v = receiver.value; if (name === \"normal\") return ({ kind: \"vector3\", value: $v.normal } as never as Variant); if (name === \"d\") return variantFloat($v.d); }",
        "  if (receiver.kind === \"quaternion\") { const $v = receiver.value; if (name === \"x\") return variantFloat($v.x); if (name === \"y\") return variantFloat($v.y); if (name === \"z\") return variantFloat($v.z); if (name === \"w\") return variantFloat($v.w); }",
        "  if (receiver.kind === \"rect2\") { const $v = receiver.value; if (name === \"position\") return ({ kind: \"vector2\", value: $v.getPosition() } as never as Variant); if (name === \"size\") return ({ kind: \"vector2\", value: $v.getSize() } as never as Variant); if (name === \"end\") return ({ kind: \"vector2\", value: $v.getEnd() } as never as Variant); }",
        "  if (receiver.kind === \"rect2i\") { const $v = receiver.value; if (name === \"position\") return ({ kind: \"vector2i\", value: $v.getPosition() } as never as Variant); if (name === \"size\") return ({ kind: \"vector2i\", value: $v.getSize() } as never as Variant); if (name === \"end\") return ({ kind: \"vector2i\", value: $v.getEnd() } as never as Variant); }",
        "  if (receiver.kind === \"json\") {",
        "    const $meta = receiver as never as { $variantType?: string; $transform2d?: { x: object; y: object; origin: object }; $mathValue?: { x?: object; y?: object; z?: object; w?: object; position?: object; size?: object; basis?: object; origin?: object }; $object?: object };",
        "    if ($meta.$variantType === \"transform2d\" && $meta.$transform2d !== undefined) { const $t = $meta.$transform2d; if (name === \"x\") return ({ kind: \"vector2\", value: $t.x } as never as Variant); if (name === \"y\") return ({ kind: \"vector2\", value: $t.y } as never as Variant); if (name === \"origin\") return ({ kind: \"vector2\", value: $t.origin } as never as Variant); }",
        "    if ($meta.$variantType === \"basis\" && $meta.$mathValue !== undefined) { const $m = $meta.$mathValue; if (name === \"x\" && $m.x !== undefined) return ({ kind: \"vector3\", value: $m.x } as never as Variant); if (name === \"y\" && $m.y !== undefined) return ({ kind: \"vector3\", value: $m.y } as never as Variant); if (name === \"z\" && $m.z !== undefined) return ({ kind: \"vector3\", value: $m.z } as never as Variant); }",
        "    if ($meta.$variantType === \"transform3d\" && $meta.$mathValue !== undefined) { const $m = $meta.$mathValue; if (name === \"basis\" && $m.basis !== undefined) return ({ kind: \"json\", printValue: ($m.basis as never as { toPrintString(): string }).toPrintString(), jsonValue: \"null\", rawValue: null, $variantType: \"basis\", $typeCode: 17, $mathValue: $m.basis } as never as Variant); if (name === \"origin\" && $m.origin !== undefined) return ({ kind: \"vector3\", value: $m.origin } as never as Variant); }",
        "    if ($meta.$variantType === \"aabb\" && $meta.$mathValue !== undefined) { const $m = $meta.$mathValue; if (name === \"position\" && $m.position !== undefined) return ({ kind: \"vector3\", value: $m.position } as never as Variant); if (name === \"size\" && $m.size !== undefined) return ({ kind: \"vector3\", value: $m.size } as never as Variant); }",
        "    if ($meta.$variantType === \"projection\" && $meta.$mathValue !== undefined) { const $m = $meta.$mathValue; if (name === \"x\" && $m.x !== undefined) return ({ kind: \"vector4\", value: $m.x } as never as Variant); if (name === \"y\" && $m.y !== undefined) return ({ kind: \"vector4\", value: $m.y } as never as Variant); if (name === \"z\" && $m.z !== undefined) return ({ kind: \"vector4\", value: $m.z } as never as Variant); if (name === \"w\" && $m.w !== undefined) return ({ kind: \"vector4\", value: $m.w } as never as Variant); }",
        "    if ($meta.$variantType === \"object\" && $meta.$object !== undefined) { const $obj = $meta.$object as never as { [key: string]: object | number | string | boolean | null | undefined }; return $variantBoxRaw($obj[name]); }",
        "  }",
        "  throw new Error(\"Invalid member '\" + name + \"' on Variant\");",
        "}",
        "",
      ]
    : [];
  const variantMemberWriteHelper = sets.variantMemberWriteHelper
    ? [
        "function $variantMemberWrite(receiver: Variant, name: string, value: Variant): void {",
        "  const $raw = $variantUnwrapRaw(value);",
        "  if (receiver.kind === \"vector2\" || receiver.kind === \"vector3\" || receiver.kind === \"vector4\" || receiver.kind === \"vector2i\" || receiver.kind === \"vector3i\" || receiver.kind === \"vector4i\" || receiver.kind === \"color\" || receiver.kind === \"quaternion\" || receiver.kind === \"plane\") {",
        "    const $target = receiver.value as never as { [key: string]: object | number | string | boolean | null | undefined };",
        "    $target[name] = $raw;",
        "    return;",
        "  }",
        "  if (receiver.kind === \"rect2\" || receiver.kind === \"rect2i\") {",
        "    const $target = receiver.value as never as { setPosition(value: never): void; setSize(value: never): void; setEnd(value: never): void };",
        "    if (name === \"position\") { $target.setPosition($raw as never); return; }",
        "    if (name === \"size\") { $target.setSize($raw as never); return; }",
        "    if (name === \"end\") { $target.setEnd($raw as never); return; }",
        "  }",
        "  if (receiver.kind === \"json\") {",
        "    const $meta = receiver as never as { $transform2d?: object; $mathValue?: object; $object?: object };",
        "    if ($meta.$transform2d !== undefined) { const $target = $meta.$transform2d as never as { [key: string]: object | number | string | boolean | null | undefined }; $target[name] = $raw; return; }",
        "    if ($meta.$mathValue !== undefined) { const $target = $meta.$mathValue as never as { [key: string]: object | number | string | boolean | null | undefined }; $target[name] = $raw; return; }",
        "    if ($meta.$object !== undefined) { const $target = $meta.$object as never as { [key: string]: object | number | string | boolean | null | undefined }; const $current = $target[name]; if ($current !== null && $current !== undefined && typeof $current === \"object\" && \"kind\" in $current) { $target[name] = value as never; } else { $target[name] = $raw; } return; }",
        "  }",
        "  throw new Error(\"Cannot assign member '\" + name + \"' on Variant\");",
        "}",
        "",
      ]
    : [];
  const variantMemberCallHelper = sets.variantMemberCallHelper
    ? [
        "function $variantCamelName(name: string): string {",
        "  if (!name.includes(\"_\")) return name;",
        "  const $parts = name.split(\"_\");",
        "  let $out = $parts[0] ?? \"\";",
        "  for (let $i = 1; $i < $parts.length; $i += 1) { const $part = $parts[$i] ?? \"\"; if ($part.length > 0) $out += $part.charAt(0).toUpperCase() + $part.slice(1); }",
        "  return $out;",
        "}",
        "function $typingCode(spec: string | undefined): number {",
        "  if (spec === undefined || spec === \"\" || spec === \"Variant\") return 0;",
        "  if (spec === \"int\") return 2;",
        "  if (spec === \"float\") return 3;",
        "  if (spec === \"String\") return 4;",
        "  if (spec === \"bool\") return 1;",
        "  if (spec === \"null\") return 0;",
        "  if (spec === \"StringName\") return 21;",
        "  if (spec === \"NodePath\") return 22;",
        "  if (spec === \"Callable\") return 25;",
        "  if (spec === \"Signal\") return 26;",
        "  if (spec.startsWith(\"class:\") || spec === \"FileAccess\" || spec === \"DirAccess\") return 24;",
        "  if (spec.startsWith(\"math:\")) { const $k = spec.slice(5); if ($k === \"vector2\") return 5; if ($k === \"vector2i\") return 6; if ($k === \"rect2\") return 7; if ($k === \"rect2i\") return 8; if ($k === \"vector3\") return 9; if ($k === \"vector3i\") return 10; if ($k === \"transform2d\") return 11; if ($k === \"vector4\") return 12; if ($k === \"vector4i\") return 13; if ($k === \"plane\") return 14; if ($k === \"quaternion\") return 15; if ($k === \"aabb\") return 16; if ($k === \"basis\") return 17; if ($k === \"transform3d\") return 18; if ($k === \"projection\") return 19; if ($k === \"color\") return 20; return 0; }",
        "  if (spec.startsWith(\"packed:\")) { const $k = spec.slice(7); if ($k === \"byte\") return 29; if ($k === \"int32\") return 30; if ($k === \"int64\") return 31; if ($k === \"float32\") return 32; if ($k === \"float64\") return 33; if ($k === \"string\") return 34; if ($k === \"vector2\") return 35; if ($k === \"vector3\") return 36; if ($k === \"color\") return 37; if ($k === \"vector4\") return 38; return 0; }",
        "  return 0;",
        "}",
        "function $variantCallBool(callback: (...a: never[]) => object | number | string | boolean | null | undefined, ...cbArgs: never[]): boolean {",
        "  return Boolean($variantUnwrapRaw(callback(...cbArgs) as never));",
        "}",
        "function $copyArrayTyping(source: GdArray, target: GdArray): GdArray {",
        "  const $meta = source as never as { $elementTyping?: string };",
        "  if ($meta.$elementTyping !== undefined) (target as never as { $elementTyping?: string }).$elementTyping = $meta.$elementTyping;",
        "  return target;",
        "}",
        "function $variantValueEquals(left: object | number | string | boolean | null | undefined, right: object | number | string | boolean | null | undefined): boolean {",
        "  const $l = $variantUnwrapRaw(left);",
        "  const $r = $variantUnwrapRaw(right);",
        "  if ($l === $r) return true;",
        "  if ($l === null || $l === undefined || $r === null || $r === undefined) return false;",
        "  if (typeof $l === \"object\" && typeof $r === \"object\") {",
        "    const $equals = ($l as never as { equals?: (other: never) => boolean }).equals;",
        "    if (typeof $equals === \"function\") return Boolean($equals.call($l, $r as never));",
        "  }",
        "  return false;",
        "}",
        "function $variantValueCompare(left: object | number | string | boolean | null | undefined, right: object | number | string | boolean | null | undefined): number | undefined {",
        "  const $l = $variantUnwrapRaw(left);",
        "  const $r = $variantUnwrapRaw(right);",
        "  if (typeof $l === \"number\" && typeof $r === \"number\") return $l < $r ? -1 : $l > $r ? 1 : 0;",
        "  if (typeof $l === \"string\" && typeof $r === \"string\") return $l < $r ? -1 : $l > $r ? 1 : 0;",
        "  if (typeof $l === \"boolean\" && typeof $r === \"boolean\") return $l === $r ? 0 : $l ? 1 : -1;",
        "  if ($l === null && $r === null) return 0;",
        "  return undefined;",
        "}",
        "function $variantMemberCall(host: Host, receiver: Variant, name: string, ...args: (object | number | string | boolean | null | undefined)[]): Variant {",
        "  const $rawArgs = args.map((arg: object | number | string | boolean | null | undefined) => $variantUnwrapRaw(arg));",
        "  const $floatMethods = [\"length\", \"length_squared\", \"lengthSquared\", \"distance_to\", \"distanceTo\", \"distance_squared_to\", \"distanceSquaredTo\", \"dot\", \"angle\", \"angle_to\", \"angleTo\", \"angle_to_point\", \"angleToPoint\", \"determinant\", \"get_volume\", \"getVolume\", \"get_area\", \"getArea\", \"get_luminance\", \"getLuminance\", \"aspect\", \"get_rotation\", \"getRotation\", \"get_skew\", \"getSkew\"];",
        "  const $callMath = (target: object): Variant => {",
        "    const $methods = target as never as { [key: string]: (...a: never[]) => object | number | string | boolean | null | undefined };",
        "    const $camel = $variantCamelName(name);",
        "    const $fn = $methods[$camel];",
        "    if (typeof $fn !== \"function\") throw new Error(\"Invalid method '\" + name + \"' on Variant\");",
        "    const $invoke = $fn as never as { call(thisArg: object, ...a: never[]): object | number | string | boolean | null | undefined };",
        "    const $result = $invoke.call(target, ...($rawArgs as never[]));",
        "    if (typeof $result === \"number\" && ($floatMethods.includes(name) || $floatMethods.includes($camel))) return variantFloat($result);",
        "    if (typeof $result === \"boolean\") return variantBool($result);",
        "    if (typeof $result === \"string\") return variantString($result);",
        "    if ($result === null || $result === undefined) return variantNull();",
        "    return $variantBoxRaw($result);",
        "  };",
        "  if (receiver.kind === \"json\") {",
        "    const $meta = receiver as never as { $variantType?: string; $object?: object; $transform2d?: object; $mathValue?: object; $signal?: object };",
        "    if ($meta.$variantType === \"callable\" && ($meta as never as { $callable?: object }).$callable !== undefined) {",
        "      const $fn = ($meta as never as { $callable: { $gdName?: string; $gdArity?: number; $gdStandard?: boolean; $gdBoundArgs?: (object | number | string | boolean | null)[]; $gdUnbound?: number; $gdObject?: object | null } }).$callable;",
        "      const $wrapCallable = ($bound: object): Variant => ({ kind: \"json\", printValue: \"<anonymous lambda>(lambda)\", jsonValue: \"null\", rawValue: null, $variantType: \"callable\", $typeCode: 25, $callable: $bound } as never as Variant);",
        "      if (name === \"get_method\") return ({ kind: \"string\", value: $fn.$gdName ?? \"<anonymous lambda>\", $stringKind: \"stringName\" } as never as Variant);",
        "      if (name === \"get_argument_count\") return variantInt($fn.$gdArity ?? 0);",
        "      if (name === \"get_object\") { const $obj = $fn.$gdObject; return $obj === undefined || $obj === null ? variantNull() : ({ kind: \"json\", printValue: $formatGodotObject($obj), jsonValue: \"null\", rawValue: null, $variantType: \"object\", $typeCode: 24, $object: $obj } as never as Variant); }",
        "      if (name === \"get_object_id\") return variantInt($godotObjectId($fn.$gdObject));",
        "      if (name === \"get_bound_arguments_count\") return variantInt(($fn.$gdBoundArgs ?? []).length);",
        "      if (name === \"get_unbound_arguments_count\") return variantInt($fn.$gdUnbound ?? 0);",
        "      if (name === \"get_bound_arguments\") return ({ kind: \"array\", value: new GdArray(($fn.$gdBoundArgs ?? []) as never, \"Variant\") } as never as Variant);",
        "      if (name === \"is_null\") return variantBool(false);",
        "      if (name === \"is_valid\") return variantBool(true);",
        "      if (name === \"is_custom\") return variantBool($fn.$gdStandard !== true);",
        "      if (name === \"is_standard\") return variantBool($fn.$gdStandard === true);",
        "      if (name === \"hash\") return variantInt($callableHash($fn as never as object));",
        "      if (name === \"bindv\") {",
        "        const $values = (($rawArgs[0] as never as GdArray).values() as never[]);",
        "        const $call = $fn as never as (...args: never[]) => object | number | string | boolean | null | undefined;",
        "        const $bound = ((...$args: never[]) => $call(...$args, ...$values)) as never;",
        "        const $meta2 = $bound as never as { $gdName?: string; $gdStandard?: boolean; $gdArity?: number; $gdBoundArgs?: (object | number | string | boolean | null)[]; $gdUnbound?: number; $gdObject?: object | null };",
        "        if ($fn.$gdName !== undefined) $meta2.$gdName = $fn.$gdName;",
        "        if ($fn.$gdStandard === true) $meta2.$gdStandard = true;",
        "        $meta2.$gdArity = Math.max(0, ($fn.$gdArity ?? 0) - $values.length);",
        "        $meta2.$gdBoundArgs = [...($fn.$gdBoundArgs ?? []), ...($values as never as (object | number | string | boolean | null)[])];",
        "        if ($fn.$gdUnbound !== undefined) $meta2.$gdUnbound = $fn.$gdUnbound;",
        "        if ($fn.$gdObject !== undefined) $meta2.$gdObject = $fn.$gdObject;",
        "        return $wrapCallable($bound);",
        "      }",
        "      if (name === \"unbind\") {",
        "        const $n = Math.max(0, Number($rawArgs[0] ?? 0));",
        "        const $call = $fn as never as (...args: never[]) => object | number | string | boolean | null | undefined;",
        "        const $bound = ((...$args: never[]) => $n > 0 ? $call(...$args.slice(0, Math.max(0, $args.length - $n))) : $call(...$args)) as never;",
        "        const $meta2 = $bound as never as { $gdName?: string; $gdStandard?: boolean; $gdArity?: number; $gdBoundArgs?: (object | number | string | boolean | null)[]; $gdUnbound?: number; $gdObject?: object | null };",
        "        if ($fn.$gdName !== undefined) $meta2.$gdName = $fn.$gdName;",
        "        if ($fn.$gdStandard === true) $meta2.$gdStandard = true;",
        "        $meta2.$gdArity = ($fn.$gdArity ?? 0) + $n;",
        "        $meta2.$gdBoundArgs = [...($fn.$gdBoundArgs ?? [])];",
        "        $meta2.$gdUnbound = ($fn.$gdUnbound ?? 0) + $n;",
        "        if ($fn.$gdObject !== undefined) $meta2.$gdObject = $fn.$gdObject;",
        "        return $wrapCallable($bound);",
        "      }",
        "    }",
        "    if ($meta.$variantType === \"signal\" && $meta.$signal !== undefined) {",
        "      const $sig = $meta.$signal as never as { $name?: string; $owner?: object | null; $listeners?: readonly { callback: (...args: never[]) => void; flags: number }[] };",
        "      if (name === \"get_object\") { const $obj = $sig.$owner; return $obj === undefined || $obj === null ? variantNull() : ({ kind: \"json\", printValue: $formatGodotObject($obj), jsonValue: \"null\", rawValue: null, $variantType: \"object\", $typeCode: 24, $object: $obj } as never as Variant); }",
        "      if (name === \"get_object_id\") return variantInt($godotObjectId($sig.$owner));",
        "      if (name === \"get_name\") return ({ kind: \"string\", value: $sig.$name ?? \"\", $stringKind: \"stringName\" } as never as Variant);",
        "      if (name === \"is_null\") return variantBool(false);",
        "      if (name === \"has_connections\") return variantBool(($sig.$listeners ?? []).length > 0);",
        "    }",
        "    if ($meta.$variantType === \"object\" && $meta.$object !== undefined) {",
        "      const $methods = $meta.$object as never as { [key: string]: (host: Host, ...a: never[]) => object | number | string | boolean | null | undefined };",
        "      const $fn = $methods[name];",
        "      if (typeof $fn !== \"function\") throw new Error(\"Invalid method '\" + name + \"' on Variant\");",
        "      const $invoke = $fn as never as { call(thisArg: object, host: Host, ...a: never[]): object | number | string | boolean | null | undefined };",
        "      return $variantBoxRaw($invoke.call($meta.$object, host, ...($rawArgs as never[])));",
        "    }",
        "    if ($meta.$variantType === \"transform2d\" && $meta.$transform2d !== undefined) return $callMath($meta.$transform2d);",
        "    if (($meta.$variantType === \"transform3d\" || $meta.$variantType === \"basis\" || $meta.$variantType === \"aabb\" || $meta.$variantType === \"projection\") && $meta.$mathValue !== undefined) return $callMath($meta.$mathValue);",
        "  }",
        "  if (receiver.kind === \"vector2\" || receiver.kind === \"vector2i\" || receiver.kind === \"vector3\" || receiver.kind === \"vector3i\" || receiver.kind === \"vector4\" || receiver.kind === \"vector4i\" || receiver.kind === \"rect2\" || receiver.kind === \"rect2i\" || receiver.kind === \"color\" || receiver.kind === \"plane\" || receiver.kind === \"quaternion\") return $callMath(receiver.value as never as object);",
        "  if (receiver.kind === \"array\") {",
        "    if ([\"append\", \"push_back\", \"set\", \"push_front\", \"insert\", \"remove_at\", \"fill\", \"resize\", \"erase\", \"clear\", \"append_array\", \"sort\", \"sort_custom\", \"shuffle\", \"pop_back\", \"pop_front\", \"pop_at\", \"reverse\"].includes(name) && ((receiver.value as never as { $readOnly?: boolean }).$readOnly === true)) return variantNull();",
        "    const $arrayVals = receiver.value.values();",
        "    if (name === \"has\") { for (const $item of $arrayVals) { if ($variantValueEquals($item, $rawArgs[0])) return variantBool(true); } return variantBool(false); }",
        "    if (name === \"count\") { let $n = 0; for (const $item of $arrayVals) { if ($variantValueEquals($item, $rawArgs[0])) $n += 1; } return variantInt($n); }",
        "    if (name === \"erase\") { for (let $i = 0; $i < $arrayVals.length; $i += 1) { if ($variantValueEquals($arrayVals[$i], $rawArgs[0])) { receiver.value.removeAt($i); return variantNull(); } } return variantNull(); }",
        "    if (name === \"find\" || name === \"rfind\") { const $reverse = name === \"rfind\"; const $rawFrom = $rawArgs.length > 1 ? Number($rawArgs[1]) : ($reverse ? -1 : 0); let $start = $reverse ? ($rawFrom < 0 ? $arrayVals.length + $rawFrom : Math.min($rawFrom, $arrayVals.length - 1)) : $rawFrom; if ($start < 0) return variantInt(-1); for (let $i = $start; $reverse ? $i >= 0 : $i < $arrayVals.length; $i += $reverse ? -1 : 1) { if ($variantValueEquals($arrayVals[$i], $rawArgs[0])) return variantInt($i); } return variantInt(-1); }",
        "    if (name === \"bsearch\") { const $value = $rawArgs[0]; const $before = args.length < 2 ? true : Boolean($rawArgs[1]); let $lo = 0; let $hi = $arrayVals.length; while ($lo < $hi) { const $mid = Math.floor(($lo + $hi) / 2); const $cmp = $variantValueCompare($arrayVals[$mid], $value); if ($cmp === undefined) throw new Error(\"Cannot compare values in bsearch\"); if ($before ? $cmp < 0 : $cmp <= 0) $lo = $mid + 1; else $hi = $mid; } return variantInt($lo); }",
        "    if (name === \"sort\") { for (const $left of $arrayVals) { for (const $right of $arrayVals) { if ($variantValueCompare($left, $right) === undefined) return variantNull(); } } const $sorted = $arrayVals.slice(); $sorted.sort(($left, $right) => $variantValueCompare($left, $right) ?? 0); const $arr = receiver.value; $arr.clear(); for (const $item of $sorted) $arr.append($item as never); return variantNull(); }",
        "    if (name === \"min\" || name === \"max\") { if ($arrayVals.length === 0) return variantNull(); const $maximum = name === \"max\"; let $best = $arrayVals[0]; for (let $i = 1; $i < $arrayVals.length; $i += 1) { const $cmp = $variantValueCompare($arrayVals[$i], $best); if ($cmp === undefined) return variantNull(); if ($maximum ? $cmp > 0 : $cmp < 0) $best = $arrayVals[$i]; } return $variantBoxRaw($best as never); }",
        "    if (name === \"pop_at\") {",
        "      const $array = receiver.value;",
        "      const $rawIndex = Number($rawArgs[0] ?? 0);",
        "      const $index = $rawIndex < 0 ? $array.size() + $rawIndex : $rawIndex;",
        "      if ($index < 0 || $index >= $array.size()) return variantNull();",
        "      const $value = $array.get($index);",
        "      $array.removeAt($index);",
        "      return $variantBoxRaw($value as never);",
        "    }",
        "    if (name === \"hash\") {",
        "      const $kind = receiver.value.elementKind === undefined ? \"Variant\" : receiver.value.elementKind;",
        "      return variantInt(gdHashValue(receiver.value, \"array:\" + $kind));",
        "    }",
        "    if (name === \"reverse\") { const $arr = receiver.value; const $vals = $arr.values().slice().reverse(); $arr.clear(); for (const $item of $vals) $arr.append($item as never); return variantNull(); }",
        "    if (name === \"duplicate_deep\") return ({ kind: \"array\", value: $copyArrayTyping(receiver.value, receiver.value.duplicate(true)) } as never as Variant);",
        "    if (name === \"assign\") { const $src = $rawArgs[0]; if (!($src instanceof GdArray)) throw new Error(\"Array.assign expects an Array\"); const $arr = receiver.value; $arr.clear(); for (const $item of $src.values()) $arr.append($item as never); return variantNull(); }",
        "    if (name === \"is_read_only\") return variantBool(((receiver.value as never as { $readOnly?: boolean }).$readOnly === true));",
        "    if (name === \"make_read_only\") { (receiver.value as never as { $readOnly?: boolean }).$readOnly = true; return variantNull(); }",
        "    if (name === \"is_typed\" || name === \"get_typed_builtin\" || name === \"get_typed_class_name\" || name === \"get_typed_script\" || name === \"is_same_typed\") {",
        "      const $metaA = receiver.value as never as { $elementTyping?: string };",
        "      const $spec = $metaA.$elementTyping;",
        "      const $has = $spec !== undefined && $spec !== \"\";",
        "      if (name === \"is_typed\") return variantBool($has);",
        "      if (name === \"get_typed_builtin\") return variantInt($typingCode($spec));",
        "      if (name === \"get_typed_class_name\") return variantString($has && $spec.startsWith(\"class:\") ? $spec.slice(6) : \"\");",
        "      if (name === \"get_typed_script\") return variantNull();",
        "      const $other = $rawArgs[0]; if (!($other instanceof GdArray)) return variantBool(false);",
        "      const $otherSpec = ($other as never as { $elementTyping?: string }).$elementTyping;",
        "      return variantBool(($spec ?? \"\") === ($otherSpec ?? \"\"));",
        "    }",
        "    if (name === \"map\" || name === \"filter\" || name === \"any\" || name === \"all\" || name === \"reduce\" || name === \"find_custom\" || name === \"rfind_custom\" || name === \"sort_custom\" || name === \"bsearch_custom\") {",
        "      const $cb = $rawArgs[0];",
        "      if (name === \"bsearch_custom\") { const $bc = $rawArgs[1]; if (typeof $bc !== \"function\") throw new Error(\"Array.bsearch_custom expects a Callable\"); }",
        "      if (typeof $cb !== \"function\" && name !== \"bsearch_custom\") throw new Error(\"Array.\" + name + \" expects a Callable\");",
        "      const $call = (name === \"bsearch_custom\" ? $rawArgs[1] : $cb) as never as (...cbArgs: never[]) => object | number | string | boolean | null | undefined;",
        "      const $arr = receiver.value;",
        "      const $vals = $arr.values();",
        "      if (name === \"map\") { const $out = $vals.map(($item) => $variantBoxRaw($call($variantBoxRaw($item as never) as never))); return ({ kind: \"array\", value: new GdArray($out as never, \"Variant\") } as never as Variant); }",
        "      if (name === \"filter\") { const $out = $vals.filter(($item) => $variantCallBool($call, $variantBoxRaw($item as never) as never)); return ({ kind: \"array\", value: $copyArrayTyping($arr, new GdArray($out as never, $arr.elementKind)) } as never as Variant); }",
        "      if (name === \"any\") return variantBool($vals.some(($item) => $variantCallBool($call, $variantBoxRaw($item as never) as never)));",
        "      if (name === \"all\") return variantBool($vals.every(($item) => $variantCallBool($call, $variantBoxRaw($item as never) as never)));",
        "      if (name === \"bsearch_custom\") { const $value = $variantBoxRaw($rawArgs[0]); const $before = args.length < 3 ? true : Boolean($rawArgs[2]); let $lo = 0; let $hi = $vals.length; while ($lo < $hi) { const $mid = Math.floor(($lo + $hi) / 2); const $item = $variantBoxRaw(($vals[$mid] ?? null) as never); if ($before) { if ($variantCallBool($call, $item as never, $value as never)) $lo = $mid + 1; else $hi = $mid; } else { if ($variantCallBool($call, $value as never, $item as never)) $hi = $mid; else $lo = $mid + 1; } } return variantInt($lo); }",
        "      if (name === \"find_custom\" || name === \"rfind_custom\") { const $reverse = name === \"rfind_custom\"; const $rawFrom = $rawArgs.length > 1 ? Number($rawArgs[1]) : ($reverse ? -1 : 0); let $start = $reverse ? ($rawFrom < 0 ? $vals.length + $rawFrom : Math.min($rawFrom, $vals.length - 1)) : $rawFrom; if (!$reverse && $start < 0) return variantInt(-1); if ($start < 0) return variantInt(-1); for (let $i = $start; $reverse ? $i >= 0 : $i < $vals.length; $i += $reverse ? -1 : 1) { if ($variantCallBool($call, $variantBoxRaw(($vals[$i] ?? null) as never) as never)) return variantInt($i); } return variantInt(-1); }",
        "      if (name === \"reduce\") { let $acc: Variant; let $start = 0; if (args.length > 1) { $acc = $variantBoxRaw($rawArgs[1]); } else { $acc = $variantBoxRaw(($vals[0] ?? null) as never); $start = 1; } for (let $i = $start; $i < $vals.length; $i += 1) { const $res = $call($acc as never, $variantBoxRaw(($vals[$i] ?? null) as never) as never); $acc = $variantBoxRaw($res); } return $acc; }",
        "      if (name === \"sort_custom\") { const $sorted = $vals.slice(); $sorted.sort(($left, $right) => $variantCallBool($call, $variantBoxRaw($left as never) as never, $variantBoxRaw($right as never) as never) ? -1 : $variantCallBool($call, $variantBoxRaw($right as never) as never, $variantBoxRaw($left as never) as never) ? 1 : 0); $arr.clear(); for (const $item of $sorted) $arr.append($item as never); return variantNull(); }",
        "    }",
        "    const $target = receiver.value as never as object;",
        "    const $methods = $target as never as { [key: string]: (...a: never[]) => object | number | string | boolean | null | undefined };",
        "    const $camel = name === \"push_back\" ? \"append\" : $variantCamelName(name);",
        "    const $fn = $methods[$camel];",
        "    if (typeof $fn !== \"function\") throw new Error(\"Invalid method '\" + name + \"' on Variant\");",
        "    const $invoke = $fn as never as { call(thisArg: object, ...a: never[]): object | number | string | boolean | null | undefined };",
        "    const $result = $invoke.call($target, ...($rawArgs as never[]));",
        "    if ($result instanceof GdArray) return ({ kind: \"array\", value: $copyArrayTyping(receiver.value, $result) } as never as Variant);",
        "    if (name === \"size\" || name === \"count\" || name === \"rfind\" || name === \"bsearch\" || name === \"bsearch_custom\") return variantInt(Number($result));",
        "    if (typeof $result === \"boolean\") return variantBool($result);",
        "    if ($result === null || $result === undefined) return variantNull();",
        "    return $variantBoxRaw($result);",
        "  }",
        "  if (receiver.kind === \"dict\") {",
        "    if ([\"clear\", \"erase\", \"merge\", \"set\", \"get_or_add\", \"sort\"].includes(name) && ((receiver.value as never as { $readOnly?: boolean }).$readOnly === true)) return variantNull();",
        "    if (name === \"keys\") {",
        "      const $rawKeys = receiver.value.keys() as never as (object | number | string | boolean | null)[];",
        "      return ({ kind: \"array\", value: new GdArray($rawKeys.map((key: object | number | string | boolean | null) => $variantBoxRaw(key)), \"Variant\") } as never as Variant);",
        "    }",
        "    if (name === \"hash\") return variantInt(gdHashValue(receiver.value, \"dict:Variant:Variant\"));",
        "    if (name === \"is_read_only\") return variantBool(((receiver.value as never as { $readOnly?: boolean }).$readOnly === true));",
        "    if (name === \"make_read_only\") { (receiver.value as never as { $readOnly?: boolean }).$readOnly = true; return variantNull(); }",
        "    if (name === \"is_typed\" || name === \"is_typed_key\" || name === \"is_typed_value\" || name === \"get_typed_key_builtin\" || name === \"get_typed_value_builtin\" || name === \"get_typed_key_class_name\" || name === \"get_typed_value_class_name\" || name === \"get_typed_key_script\" || name === \"get_typed_value_script\" || name === \"is_same_typed\" || name === \"is_same_typed_key\" || name === \"is_same_typed_value\") {",
        "      const $metaD = receiver.value as never as { $keyTyping?: string; $valueTyping?: string };",
        "      const $keySpec = $metaD.$keyTyping; const $valueSpec = $metaD.$valueTyping;",
        "      const $hasKey = $keySpec !== undefined && $keySpec !== \"\";",
        "      const $hasValue = $valueSpec !== undefined && $valueSpec !== \"\";",
        "      if (name === \"is_typed\") return variantBool($hasKey || $hasValue);",
        "      if (name === \"is_typed_key\") return variantBool($hasKey);",
        "      if (name === \"is_typed_value\") return variantBool($hasValue);",
        "      if (name === \"get_typed_key_builtin\") return variantInt($typingCode($keySpec));",
        "      if (name === \"get_typed_value_builtin\") return variantInt($typingCode($valueSpec));",
        "      if (name === \"get_typed_key_class_name\" || name === \"get_typed_value_class_name\") { const $spec = name === \"get_typed_key_class_name\" ? $keySpec : $valueSpec; return variantString($spec !== undefined && $spec.startsWith(\"class:\") ? $spec.slice(6) : \"\"); }",
        "      if (name === \"get_typed_key_script\" || name === \"get_typed_value_script\") return variantNull();",
        "      const $other = $rawArgs[0]; if (!($other instanceof GdDict)) return variantBool(false);",
        "      const $otherMeta = $other as never as { $keyTyping?: string; $valueTyping?: string };",
        "      const $otherKey = $otherMeta.$keyTyping; const $otherValue = $otherMeta.$valueTyping;",
        "      if (name === \"is_same_typed_key\") return variantBool(($keySpec ?? \"\") === ($otherKey ?? \"\"));",
        "      if (name === \"is_same_typed_value\") return variantBool(($valueSpec ?? \"\") === ($otherValue ?? \"\"));",
        "      return variantBool(($keySpec ?? \"\") === ($otherKey ?? \"\") && ($valueSpec ?? \"\") === ($otherValue ?? \"\"));",
        "    }",
        "    if (name === \"assign\") { const $src = $rawArgs[0]; if (!($src instanceof GdDict)) throw new Error(\"Dictionary.assign expects a Dictionary\"); const $dst = receiver.value; $dst.clear(); for (const $key of $src.keys()) $dst.set($key, $src.get($key) as never); return variantNull(); }",
        "    if (name === \"sort\") { const $dst = receiver.value; const $entries = $dst.keys().map((key) => [key, $dst.get(key)] as const); $entries.sort((left, right) => { const $a = left[0]; const $b = right[0]; if (typeof $a === \"number\" && typeof $b === \"number\") return Number($a) - Number($b); if (typeof $a === \"string\" && typeof $b === \"string\") return $a < $b ? -1 : $a > $b ? 1 : 0; if (typeof $a === \"boolean\" && typeof $b === \"boolean\") return Number($a) - Number($b); return 0; }); $dst.clear(); for (const [$key, $value] of $entries) $dst.set($key, $value as never); return variantNull(); }",
        "    const $target = receiver.value as never as object;",
        "    const $methods = $target as never as { [key: string]: (...a: never[]) => object | number | string | boolean | null | undefined };",
        "    const $fn = $methods[$variantCamelName(name)];",
        "    if (typeof $fn !== \"function\") throw new Error(\"Invalid method '\" + name + \"' on Variant\");",
        "    const $invoke = $fn as never as { call(thisArg: object, ...a: never[]): object | number | string | boolean | null | undefined };",
        "    const $result = $invoke.call($target, ...($rawArgs as never[]));",
        "    if (name === \"size\" || name === \"hash\") return variantInt(Number($result));",
        "    if (typeof $result === \"boolean\") return variantBool($result);",
        "    if (typeof $result === \"string\") return variantString($result);",
        "    if ($result === null || $result === undefined) return variantNull();",
        "    return $variantBoxRaw($result);",
        "  }",
        "  if (receiver.kind === \"string\") {",
        "    const $text = receiver.value;",
        "    if (name === \"length\") return variantInt($text.length);",
        "    if (name === \"to_upper\") return variantString(gdStringUpper($text));",
        "    if (name === \"to_lower\") return variantString(gdStringLower($text));",
        "    if (name === \"substr\") { const $start = Number($rawArgs[0] ?? 0); if ($start < 0) return variantString(\"\"); return variantString(gdStringSubstr($text, $start, $rawArgs.length > 1 ? Number($rawArgs[1]) : -1)); }",
        "    if (name === \"replace\") return variantString(gdStringReplace($text, String($rawArgs[0] ?? \"\"), String($rawArgs[1] ?? \"\")));",
        "    if (name === \"find\") { if ($rawArgs.length > 1) return variantInt($text.indexOf(String($rawArgs[0] ?? \"\"), Number($rawArgs[1]))); return variantInt(gdStringFind($text, String($rawArgs[0] ?? \"\"))); }",
        "    if (name === \"rfind\") return variantInt(gdStringRfind($text, String($rawArgs[0] ?? \"\"), $rawArgs.length > 1 ? Number($rawArgs[1]) : -1));",
        "    if (name === \"contains\") return variantBool(gdStringContains($text, String($rawArgs[0] ?? \"\")));",
        "    if (name === \"begins_with\") return variantBool(gdStringBeginsWith($text, String($rawArgs[0] ?? \"\")));",
        "    if (name === \"ends_with\") return variantBool(gdStringEndsWith($text, String($rawArgs[0] ?? \"\")));",
        "    if (name === \"count\") return variantInt(gdStringCount($text, String($rawArgs[0] ?? \"\"), Number($rawArgs[1] ?? 0), Number($rawArgs[2] ?? 0)));",
        "    if (name === \"split\") return ({ kind: \"packed\", packedKind: \"string\", value: new GdPackedStringArray($text.split(String($rawArgs[0] ?? \"\"))) } as never as Variant);",
        "    if (name === \"get_slice\") { const $slice = Number($rawArgs[1] ?? 0); if ($slice < 0) return variantString(\"\"); return variantString(gdStringGetSlice($text, String($rawArgs[0] ?? \"\"), $slice)); }",
        "    if (name === \"get_slice_count\") return variantInt(gdStringGetSliceCount($text, String($rawArgs[0] ?? \"\")));",
        "    if (name === \"trim_prefix\") return variantString(gdStringTrimPrefix($text, String($rawArgs[0] ?? \"\")));",
        "    if (name === \"trim_suffix\") return variantString(gdStringTrimSuffix($text, String($rawArgs[0] ?? \"\")));",
        "    if (name === \"left\") return variantString(gdStringLeft($text, Number($rawArgs[0] ?? 0)));",
        "    if (name === \"right\") return variantString(gdStringRight($text, Number($rawArgs[0] ?? 0)));",
        "    if (name === \"lpad\") return variantString(gdStringLpad($text, Number($rawArgs[0] ?? 0), String($rawArgs[1] ?? \" \")));",
        "    if (name === \"rpad\") return variantString(gdStringRpad($text, Number($rawArgs[0] ?? 0), String($rawArgs[1] ?? \" \")));",
        "    if (name === \"strip_edges\") return variantString(gdStringStripEdges($text, Boolean($rawArgs[0] ?? true), Boolean($rawArgs[1] ?? true)));",
        "    if (name === \"lstrip\") return variantString(gdStringLstrip($text, String($rawArgs[0] ?? \"\")));",
        "    if (name === \"rstrip\") return variantString(gdStringRstrip($text, String($rawArgs[0] ?? \"\")));",
        "    if (name === \"repeat\") return variantString(gdStringRepeat($text, Number($rawArgs[0] ?? 0)));",
        "    if (name === \"reverse\") return variantString(gdStringReverse($text));",
        "    if (name === \"to_int\") return variantInt(gdStringToInt($text));",
        "    if (name === \"to_float\") return variantFloat(gdStringToFloat($text));",
        "    if (name === \"is_empty\") return variantBool(gdStringIsEmpty($text));",
        "    if (name === \"to_camel_case\") return variantString(gdStringToCamelCase($text));",
        "    if (name === \"to_pascal_case\") return variantString(gdStringToPascalCase($text));",
        "    if (name === \"to_snake_case\") return variantString(gdStringToSnakeCase($text));",
        "    if (name === \"to_kebab_case\") return variantString(gdStringToKebabCase($text));",
        "    if (name === \"capitalize\") return variantString(gdStringCapitalize($text));",
        "    if (name === \"hash\") { const $stringKind = (receiver as never as { $stringKind?: string }).$stringKind; return variantInt($stringKind === \"nodePath\" ? $gdNodePathHash($text) : gdStringHash($text)); }",
        "    if (name === \"hex_to_int\") return variantInt(gdStringHexToInt($text));",
        "    if (name === \"bin_to_int\") return variantInt(gdStringBinToInt($text));",
        "    if (name === \"is_valid_hex_number\") return variantBool(gdStringIsValidHexNumber($text, Boolean($rawArgs[0] ?? false)));",
        "    if (name === \"is_valid_int\") return variantBool(gdStringIsValidInt($text));",
        "    if (name === \"is_valid_float\") return variantBool(gdStringIsValidFloat($text));",
        "    if (name === \"is_valid_ascii_identifier\" || name === \"is_valid_identifier\") return variantBool(gdStringIsValidAsciiIdentifier($text));",
        "    if (name === \"is_valid_html_color\") return variantBool(gdStringIsValidHtmlColor($text));",
        "    if (name === \"is_valid_unicode_identifier\") return variantBool(gdStringIsValidUnicodeIdentifier($text));",
        "    if (name === \"is_valid_ip_address\") return variantBool(gdStringIsValidIpAddress($text));",
        "    if (name === \"is_valid_filename\") return variantBool(gdStringIsValidFilename($text));",
        "    if (name === \"validate_filename\") return variantString(gdStringValidateFilename($text));",
        "    if (name === \"validate_node_name\") return variantString(gdStringValidateNodeName($text));",
        "    if (name === \"findn\") return variantInt(gdStringFindN($text, String($rawArgs[0] ?? \"\"), Number($rawArgs[1] ?? 0)));",
        "    if (name === \"rfindn\") return variantInt(gdStringRfindN($text, String($rawArgs[0] ?? \"\"), Number($rawArgs[1] ?? -1)));",
        "    if (name === \"countn\") return variantInt(gdStringCountN($text, String($rawArgs[0] ?? \"\"), Number($rawArgs[1] ?? 0), Number($rawArgs[2] ?? 0)));",
        "    if (name === \"containsn\") return variantBool(gdStringContainsN($text, String($rawArgs[0] ?? \"\")));",
        "    if (name === \"replacen\") return variantString(gdStringReplaceN($text, String($rawArgs[0] ?? \"\"), String($rawArgs[1] ?? \"\")));",
        "    if (name === \"insert\") return variantString(gdStringInsert($text, Number($rawArgs[0] ?? 0), String($rawArgs[1] ?? \"\")));",
        "    if (name === \"erase\") return variantString(gdStringErase($text, Number($rawArgs[0] ?? 0), Number($rawArgs[1] ?? 1)));",
        "    if (name === \"get_slicec\") return variantString(gdStringGetSliceC($text, Number($rawArgs[0] ?? 0), Number($rawArgs[1] ?? 0)));",
        "    if (name === \"remove_char\") return variantString(gdStringRemoveChar($text, Number($rawArgs[0] ?? 0)));",
        "    if (name === \"remove_chars\") return variantString(gdStringRemoveChars($text, String($rawArgs[0] ?? \"\")));",
        "    if (name === \"replace_char\") return variantString(gdStringReplaceChar($text, Number($rawArgs[0] ?? 0), Number($rawArgs[1] ?? 0)));",
        "    if (name === \"replace_chars\") return variantString(gdStringReplaceChars($text, String($rawArgs[0] ?? \"\"), Number($rawArgs[1] ?? 0)));",
        "    if (name === \"unicode_at\") return variantInt(gdStringUnicodeAt($text, Number($rawArgs[0] ?? 0)));",
        "    if (name === \"uri_encode\") return variantString(gdStringUriEncode($text));",
        "    if (name === \"uri_decode\") return variantString(gdStringUriDecode($text));",
        "    if (name === \"uri_file_decode\") return variantString(gdStringUriFileDecode($text));",
        "    if (name === \"c_escape\") return variantString(gdStringCEscape($text));",
        "    if (name === \"c_unescape\") return variantString(gdStringCUnescape($text));",
        "    if (name === \"json_escape\") return variantString(gdStringJsonEscape($text));",
        "    if (name === \"xml_escape\") return variantString(gdStringXmlEscape($text, Boolean($rawArgs[0] ?? false)));",
        "    if (name === \"xml_unescape\") return variantString(gdStringXmlUnescape($text));",
        "    if (name === \"strip_escapes\") return variantString(gdStringStripEscapes($text));",
        "    if (name === \"get_base_dir\") return variantString(gdStringGetBaseDir($text));",
        "    if (name === \"get_basename\") return variantString(gdStringGetBasename($text));",
        "    if (name === \"get_extension\") return variantString(gdStringGetExtension($text));",
        "    if (name === \"get_file\") return variantString(gdStringGetFile($text));",
        "    if (name === \"path_join\") return variantString(gdStringPathJoin($text, String($rawArgs[0] ?? \"\")));",
        "    if (name === \"simplify_path\") return variantString(gdStringSimplifyPath($text));",
        "    if (name === \"is_absolute_path\") return variantBool(gdStringIsAbsolutePath($text));",
        "    if (name === \"is_relative_path\") return variantBool(gdStringIsRelativePath($text));",
        "    if (name === \"match\") return variantBool(gdStringMatch($text, String($rawArgs[0] ?? \"\"), true));",
        "    if (name === \"matchn\") return variantBool(gdStringMatch($text, String($rawArgs[0] ?? \"\"), false));",
        "    if (name === \"dedent\") return variantString(gdStringDedent($text));",
        "    if (name === \"indent\") return variantString(gdStringIndent($text, String($rawArgs[0] ?? \"\")));",
        "    if (name === \"similarity\") return variantFloat(gdStringSimilarity($text, String($rawArgs[0] ?? \"\")));",
        "    if (name === \"is_subsequence_of\") return variantBool(gdStringIsSubsequenceOf($text, String($rawArgs[0] ?? \"\"), false));",
        "    if (name === \"is_subsequence_ofn\") return variantBool(gdStringIsSubsequenceOf($text, String($rawArgs[0] ?? \"\"), true));",
        "    if (name === \"casecmp_to\") return variantInt(gdStringCaseCompareTo($text, String($rawArgs[0] ?? \"\"), false));",
        "    if (name === \"nocasecmp_to\") return variantInt(gdStringCaseCompareTo($text, String($rawArgs[0] ?? \"\"), true));",
        "    if (name === \"naturalcasecmp_to\") return variantInt(gdStringNaturalCompare($text, String($rawArgs[0] ?? \"\"), false, false));",
        "    if (name === \"naturalnocasecmp_to\") return variantInt(gdStringNaturalCompare($text, String($rawArgs[0] ?? \"\"), true, false));",
        "    if (name === \"filecasecmp_to\") return variantInt(gdStringNaturalCompare($text, String($rawArgs[0] ?? \"\"), false, true));",
        "    if (name === \"filenocasecmp_to\") return variantInt(gdStringNaturalCompare($text, String($rawArgs[0] ?? \"\"), true, true));",
        "    if (name === \"split_floats\") return ({ kind: \"packed\", packedKind: \"float64\", value: new GdPackedFloat64Array(gdStringSplitFloats($text, String($rawArgs[0] ?? \"\"), Boolean($rawArgs[1] ?? true))) } as never as Variant);",
        "    if (name === \"rsplit\") return ({ kind: \"packed\", packedKind: \"string\", value: new GdPackedStringArray(gdStringRsplit($text, String($rawArgs[0] ?? \"\"), Boolean($rawArgs[1] ?? true), Number($rawArgs[2] ?? 0))) } as never as Variant);",
        "    if (name === \"to_ascii_buffer\") return ({ kind: \"packed\", packedKind: \"byte\", value: new GdPackedByteArray(gdStringToAsciiBuffer($text)) } as never as Variant);",
        "    if (name === \"to_utf8_buffer\") return ({ kind: \"packed\", packedKind: \"byte\", value: new GdPackedByteArray(gdStringToUtf8Buffer($text)) } as never as Variant);",
        "    if (name === \"to_multibyte_char_buffer\") return ({ kind: \"packed\", packedKind: \"byte\", value: new GdPackedByteArray([...gdStringToUtf8Buffer($text), 0]) } as never as Variant);",
        "    if (name === \"to_utf16_buffer\") return ({ kind: \"packed\", packedKind: \"byte\", value: new GdPackedByteArray(gdStringToUtf16Buffer($text)) } as never as Variant);",
        "    if (name === \"to_utf32_buffer\") return ({ kind: \"packed\", packedKind: \"byte\", value: new GdPackedByteArray(gdStringToUtf32Buffer($text)) } as never as Variant);",
        "    if (name === \"to_wchar_buffer\") return ({ kind: \"packed\", packedKind: \"byte\", value: new GdPackedByteArray(gdStringToWcharBuffer($text)) } as never as Variant);",
        "    if (name === \"hex_decode\") return ({ kind: \"packed\", packedKind: \"byte\", value: new GdPackedByteArray(gdStringHexDecode($text)) } as never as Variant);",
        "    if (name === \"md5_buffer\") return ({ kind: \"packed\", packedKind: \"byte\", value: new GdPackedByteArray(gdStringMd5Bytes($text)) } as never as Variant);",
        "    if (name === \"md5_text\") return variantString(gdStringMd5Text($text));",
        "    if (name === \"sha1_buffer\") return ({ kind: \"packed\", packedKind: \"byte\", value: new GdPackedByteArray(gdStringSha1Bytes($text)) } as never as Variant);",
        "    if (name === \"sha1_text\") return variantString(gdStringSha1Text($text));",
        "    if (name === \"sha256_buffer\") return ({ kind: \"packed\", packedKind: \"byte\", value: new GdPackedByteArray(gdStringSha256Bytes($text)) } as never as Variant);",
        "    if (name === \"sha256_text\") return variantString(gdStringSha256Text($text));",
        "    if (name === \"pad_decimals\") return variantString(gdStringPadDecimals($text, Number($rawArgs[0] ?? 0)));",
        "    if (name === \"pad_zeros\") return variantString(gdStringPadZeros($text, Number($rawArgs[0] ?? 0)));",
        "    if (name === \"format\") return variantString(gdStringFormat($text, ($rawArgs[0] as never as GdArray | GdDict), String($rawArgs[1] ?? \"{_}\")));",
        "    if (name === \"join\") return variantString(gdStringJoin($text, (($rawArgs[0] as never as { values(): readonly never[] }).values()).map((item) => String(item))));",
        "    if (name === \"bigrams\") return ({ kind: \"packed\", packedKind: \"string\", value: new GdPackedStringArray(gdStringBigrams($text)) } as never as Variant);",
        "  }",
        "  if (receiver.kind === \"packed\") {",
        "    if (name === \"get_string_from_multibyte_char\" && receiver.packedKind === \"byte\") { const $b = receiver.value as never as { size(): number; get(i: number): number; slice(a: number, b: number): { getStringFromUtf8(): string } }; let $end = $b.size(); for (let $i = 0; $i < $b.size(); $i += 1) { if (Number($b.get($i)) === 0) { $end = $i; break; } } return variantString($b.slice(0, $end).getStringFromUtf8()); }",
        "    return $callMath(receiver.value as never as object);",
        "  }",
        "  throw new Error(\"Invalid method '\" + name + \"' on Variant\");",
        "}",
        "",
      ]
    : [];
  const variantIndexReadHelper = sets.variantIndexReadHelper
    ? [
        "function $variantIndexGet(receiver: Variant, index: object | number | string | boolean | null | undefined): Variant {",
        "  const $rawIndex = $variantUnwrapRaw(index);",
        "  if (receiver.kind === \"array\") { const $array = receiver.value; const $i = Number($rawIndex); return $variantBoxRaw($array.get($i) as never); }",
        "  if (receiver.kind === \"dict\") { const $dict = receiver.value; return $variantBoxRaw($dict.get($rawIndex as never) as never); }",
        "  if (receiver.kind === \"string\") { const $text = receiver.value; return variantString($text.charAt(Number($rawIndex))); }",
        "  throw new Error(\"Invalid Variant index read\");",
        "}",
        "",
      ]
    : [];
  const variantIndexWriteHelper = sets.variantIndexWriteHelper
    ? [
        "function $variantIndexSet(receiver: Variant, index: object | number | string | boolean | null | undefined, value: Variant): void {",
        "  const $rawIndex = $variantUnwrapRaw(index);",
        "  const $rawValue = $variantUnwrapRaw(value);",
        "  if (receiver.kind === \"array\") { const $array = receiver.value; if ((($array) as never as { $readOnly?: boolean }).$readOnly === true) return; const $stored = $array.elementKind === undefined || $array.elementKind === \"Variant\" ? value : $rawValue; $array.set(Number($rawIndex), $stored as never); return; }",
        "  if (receiver.kind === \"dict\") { const $dict = receiver.value; if ((($dict) as never as { $readOnly?: boolean }).$readOnly === true) return; const $stored = $dict.valueKind === undefined || $dict.valueKind === \"Variant\" ? value : $rawValue; $dict.set($rawIndex as never, $stored as never); return; }",
        "  throw new Error(\"Invalid Variant index write\");",
        "}",
        "",
      ]
    : [];
  const dictGetVariantHelper = sets.dictGetVariantHelper
    ? [
        "function $dictGetVariant(dict: GdDict, key: number | string | boolean | object | null, fallback: Variant | undefined): Variant {",
        "  if (dict.has(key as never)) return dict.get(key as never) as Variant;",
        "  return fallback === undefined ? variantNull() : fallback;",
        "}",
        "",
      ]
    : [];
  const variantArrayKinds = sets.variantArrayHelperKinds;
  const variantArrayNeedHas = variantArrayKinds.has("has");
  const variantArrayNeedErase = variantArrayKinds.has("erase");
  const variantArrayNeedCount = variantArrayKinds.has("count");
  const variantArrayNeedRfind = variantArrayKinds.has("rfind");
  const variantArrayNeedFind = variantArrayKinds.has("find");
  const variantArrayNeedSort = variantArrayKinds.has("sort");
  const variantArrayNeedMin = variantArrayKinds.has("min") || variantArrayKinds.has("max");
  const variantArrayNeedBsearch = variantArrayKinds.has("bsearch");
  const variantArrayNeedCore =
    variantArrayNeedHas ||
    variantArrayNeedErase ||
    variantArrayNeedCount ||
    variantArrayNeedRfind ||
    variantArrayNeedFind ||
    variantArrayNeedSort ||
    variantArrayNeedMin ||
    variantArrayNeedBsearch;
  const variantArrayNeedCompare = variantArrayNeedSort || variantArrayNeedMin || variantArrayNeedBsearch;
  const variantArrayHelpers = [
    ...(variantArrayNeedCore
      ? [
        "function $isVariant(value: object | number | string | boolean | null | undefined): value is Variant {",
        "  return typeof value === \"object\" && value !== null && \"kind\" in value;",
        "}",
        "function $variantEquals(left: Variant, right: Variant): boolean {",
        "  const leftMeta = left as never as { $variantType?: string; $transform2d?: { equals(other: never): boolean }; $mathValue?: { equals(other: never): boolean } };",
        "  const rightMeta = right as never as { $variantType?: string; $transform2d?: { equals(other: never): boolean }; $mathValue?: { equals(other: never): boolean } };",
        "  if (leftMeta.$variantType === \"transform2d\" || rightMeta.$variantType === \"transform2d\") {",
        "    return leftMeta.$transform2d !== undefined && rightMeta.$transform2d !== undefined && leftMeta.$transform2d.equals(rightMeta.$transform2d as never);",
        "  }",
        "  if (",
        "    leftMeta.$variantType === \"transform3d\" || leftMeta.$variantType === \"basis\" || leftMeta.$variantType === \"aabb\" || leftMeta.$variantType === \"projection\" ||",
        "    rightMeta.$variantType === \"transform3d\" || rightMeta.$variantType === \"basis\" || rightMeta.$variantType === \"aabb\" || rightMeta.$variantType === \"projection\"",
        "  ) {",
        "    if (leftMeta.$variantType !== rightMeta.$variantType) return false;",
        "    return leftMeta.$mathValue !== undefined && rightMeta.$mathValue !== undefined && leftMeta.$mathValue.equals(rightMeta.$mathValue as never);",
        "  }",
        "  const kind = left.kind;",
        "  if (kind !== right.kind) return false;",
        "  if (kind === \"int\" || kind === \"float\") {",
        "    return (left as { kind: \"int\" | \"float\"; value: number }).value === (right as { kind: \"int\" | \"float\"; value: number }).value;",
        "  }",
        "  if (kind === \"string\") {",
        "    return (left as { kind: \"string\"; value: string }).value === (right as { kind: \"string\"; value: string }).value;",
        "  }",
        "  if (kind === \"bool\") {",
        "    return (left as { kind: \"bool\"; value: boolean }).value === (right as { kind: \"bool\"; value: boolean }).value;",
        "  }",
        "  if (kind === \"null\") return true;",
        "  if (kind === \"vector2\" || kind === \"vector2i\" || kind === \"vector3\" || kind === \"vector3i\" || kind === \"vector4\" || kind === \"vector4i\" || kind === \"rect2\" || kind === \"rect2i\" || kind === \"color\" || kind === \"plane\" || kind === \"quaternion\") {",
        "    return (left as never as { readonly value: { equals(other: never): boolean } }).value.equals((right as never as { readonly value: never }).value);",
        "  }",
        "  if (kind === \"packed\") {",
        "    const leftPacked = left as never as { packedKind: string; value: { equals(other: never): boolean } };",
        "    const rightPacked = right as never as { packedKind: string; value: never };",
        "    return leftPacked.packedKind === rightPacked.packedKind && leftPacked.value.equals(rightPacked.value);",
        "  }",
        "  return left === right;",
        "}",
      ]
      : []),
    ...(variantArrayNeedHas
      ? [
        "function $variantArrayHas(array: GdArray, value: Variant): boolean {",
        "  for (const item of array.values()) {",
        "    if ($isVariant(item) && $variantEquals(item, value)) return true;",
        "  }",
        "  return false;",
        "}",
      ]
      : []),
    ...(variantArrayNeedErase
      ? [
        "function $variantArrayErase(array: GdArray, value: Variant): void {",
        "  const values = array.values();",
        "  for (let index = 0; index < values.length; index += 1) {",
        "    const item = values[index];",
        "    if ($isVariant(item) && $variantEquals(item, value)) {",
        "      array.removeAt(index);",
        "      return;",
        "    }",
        "  }",
        "}",
      ]
      : []),
    ...(variantArrayNeedCount
      ? [
        "function $variantArrayCount(array: GdArray, value: Variant): number {",
        "  let count = 0;",
        "  for (const item of array.values()) {",
        "    if ($isVariant(item) && $variantEquals(item, value)) count += 1;",
        "  }",
        "  return count;",
        "}",
      ]
      : []),
    ...(variantArrayNeedRfind
      ? [
        "function $variantArrayRfind(array: GdArray, value: Variant, from: number | undefined): number {",
        "  const values = array.values();",
        "  let start = from === undefined ? values.length - 1 : from < 0 ? values.length + from : from;",
        "  if (start >= values.length) start = values.length - 1;",
        "  for (let index = start; index >= 0; index -= 1) {",
        "    const item = values[index];",
        "    if ($isVariant(item) && $variantEquals(item, value)) return index;",
        "  }",
        "  return -1;",
        "}",
      ]
      : []),
    ...(variantArrayNeedFind
      ? [
        "function $variantArrayFind(array: GdArray, value: Variant, from: number | undefined): number {",
        "  const values = array.values();",
        "  const start = from === undefined ? 0 : from;",
        "  if (start < 0) return -1;",
        "  for (let index = start; index < values.length; index += 1) {",
        "    const item = values[index];",
        "    if ($isVariant(item) && $variantEquals(item, value)) return index;",
        "  }",
        "  return -1;",
        "}",
      ]
      : []),
    ...(variantArrayNeedCompare
      ? [
        "function $variantCompare(left: Variant, right: Variant): number | undefined {",
        "  if ((left.kind === \"int\" || left.kind === \"float\") && (right.kind === \"int\" || right.kind === \"float\")) {",
        "    return left.value < right.value ? -1 : left.value > right.value ? 1 : 0;",
        "  }",
        "  if (left.kind === \"string\" && right.kind === \"string\") {",
        "    return left.value < right.value ? -1 : left.value > right.value ? 1 : 0;",
        "  }",
        "  if (left.kind === \"bool\" && right.kind === \"bool\") {",
        "    return left.value === right.value ? 0 : left.value ? 1 : -1;",
        "  }",
        "  if (left.kind === \"null\" && right.kind === \"null\") return 0;",
        "  return undefined;",
        "}",
      ]
      : []),
    ...(variantArrayNeedSort
      ? [
        "function $variantArraySort(array: GdArray): void {",
        "  const values = array.values().slice();",
        "  for (let i = 0; i < values.length; i += 1) {",
        "    for (let j = i + 1; j < values.length; j += 1) {",
        "      const left = values[i];",
        "      const right = values[j];",
        "      if (!$isVariant(left) || !$isVariant(right) || $variantCompare(left, right) === undefined) return;",
        "    }",
        "  }",
        "  values.sort((left, right) => (($isVariant(left) && $isVariant(right) ? $variantCompare(left, right) : undefined) ?? 0));",
        "  for (let i = 0; i < values.length; i += 1) {",
        "    const value = values[i];",
        "    if (value !== undefined) array.set(i, value);",
        "  }",
        "}",
      ]
      : []),
    ...(variantArrayNeedMin
      ? [
        "function $variantArrayMin(array: GdArray, maximum: boolean): Variant {",
        "  const values = array.values();",
        "  if (values.length === 0) throw new RangeError(\"array is empty\");",
        "  let best: Variant | undefined;",
        "  for (const item of values) {",
        "    if (!$isVariant(item)) return variantNull();",
        "    if (best === undefined) {",
        "      best = item;",
        "      continue;",
        "    }",
        "    const cmp = $variantCompare(item, best);",
        "    if (cmp === undefined) return variantNull();",
        "    if (maximum ? cmp > 0 : cmp < 0) best = item;",
        "  }",
        "  return best ?? variantNull();",
        "}",
      ]
      : []),
    ...(variantArrayNeedBsearch
      ? [
        "function $variantArrayBsearch(array: GdArray, value: Variant, before: boolean): number {",
        "  const values = array.values();",
        "  let lo = 0;",
        "  let hi = values.length;",
        "  while (lo < hi) {",
        "    const mid = Math.floor((lo + hi) / 2);",
        "    const item = values[mid];",
        "    if (item === undefined) break;",
        "    const cmp = $isVariant(item) ? $variantCompare(item, value) : undefined;",
        "    if (cmp === undefined) throw new Error(\"Cannot compare values in bsearch\");",
        "    if (before ? cmp < 0 : cmp <= 0) lo = mid + 1;",
        "    else hi = mid;",
        "  }",
        "  return lo;",
        "}",
      ]
      : []),
    ...(variantArrayNeedCore ? [""] : []),
  ];
  const callableResultHelper = sets.callableResultHelper
    ? [
        "function $boxCallableResult(value: object | number | string | boolean | null | undefined): Variant {",
        "  if (value === null || value === undefined) return variantNull();",
        "  if (typeof value === \"number\") return Number.isInteger(value) ? variantInt(value) : variantFloat(value);",
        "  if (typeof value === \"string\") return variantString(value);",
        "  if (typeof value === \"boolean\") return variantBool(value);",
        "  if (\"kind\" in value) return value as never as Variant;",
        "  throw new Error(\"Callable returned an unsupported value type\");",
        "}",
        "",
      ]
    : [];
  const variantAsIntHelper = sets.variantAsIntHelper
    ? [
        "function $variantAsInt(value: Variant): number {",
        "  if (value.kind === \"int\" || value.kind === \"float\") return Math.trunc(value.value);",
        "  if (value.kind === \"bool\") return value.value ? 1 : 0;",
        "  if (value.kind === \"string\") {",
        "    const parsed = Number(value.value.trim());",
        "    return Number.isNaN(parsed) ? 0 : Math.trunc(parsed);",
        "  }",
        "  throw new Error(\"Invalid cast to int\");",
        "}",
        "",
      ]
    : [];
  const variantAsFloatHelper = sets.variantAsFloatHelper
    ? [
        "function $variantAsFloat(value: Variant): number {",
        "  if (value.kind === \"int\" || value.kind === \"float\") return value.value;",
        "  if (value.kind === \"bool\") return value.value ? 1 : 0;",
        "  if (value.kind === \"string\") {",
        "    const parsed = Number(value.value.trim());",
        "    return Number.isNaN(parsed) ? 0 : parsed;",
        "  }",
        "  throw new Error(\"Invalid cast to float\");",
        "}",
        "",
      ]
    : [];
  const variantAsStringHelper = sets.variantAsStringHelper
    ? [
        "function $variantAsString(value: Variant): string {",
        "  if (value.kind === \"string\") return value.value;",
        "  throw new Error(\"Invalid cast to String\");",
        "}",
        "",
      ]
    : [];
  const variantAsBoolHelper = sets.variantAsBoolHelper
    ? [
        "function $variantAsBool(value: Variant): boolean {",
        "  if (value.kind === \"bool\") return value.value;",
        "  throw new Error(\"Invalid cast to bool\");",
        "}",
        "",
      ]
    : [];
  const variantAsMathHelpers = [...sets.variantAsMathKinds].flatMap((kind) => {
    const custom = customMathVariantInfo(kind);
    if (custom !== undefined) {
      return [
        `function $variantAsMath_${kind}(value: Variant): ${mathClass(kind)} {`,
        `  const $v = value as never as { $variantType?: string; ${custom.field}?: ${mathClass(kind)} };`,
        `  if ($v.$variantType === ${JSON.stringify(custom.variantType)} && $v.${custom.field} !== undefined) return $v.${custom.field};`,
        `  throw new Error("Invalid cast to ${mathClass(kind)}");`,
        "}",
        "",
      ];
    }
    return [
      `function $variantAsMath_${kind}(value: Variant): ${mathClass(kind)} {`,
      `  if (value.kind === \"${kind}\") return value.value;`,
      `  throw new Error(\"Invalid cast to ${mathClass(kind)}\");`,
      "}",
      "",
    ];
  });
  const variantAsPackedHelpers = [...sets.variantAsPackedKinds].flatMap((kind) => [
    `function $variantAsPacked_${kind}(value: Variant): ${packedClass(kind)} {`,
    `  if (value.kind === \"packed\" && value.packedKind === \"${kind}\") return value.value as ${packedClass(kind)};`,
    `  throw new Error(\"Invalid cast to ${packedClass(kind)}\");`,
    "}",
    "",
  ]);
  const mathKeyParts = (kind: string, value: string): string[] => {
    switch (kind) {
      case "vector2":
        return [`${value}.x`, `${value}.y`];
      case "vector2i":
        return [`${value}.x`, `${value}.y`];
      case "vector3":
        return [`${value}.x`, `${value}.y`, `${value}.z`];
      case "vector3i":
        return [`${value}.x`, `${value}.y`, `${value}.z`];
      case "vector4":
        return [`${value}.x`, `${value}.y`, `${value}.z`, `${value}.w`];
      case "vector4i":
        return [`${value}.x`, `${value}.y`, `${value}.z`, `${value}.w`];
      case "color":
        return [`${value}.r`, `${value}.g`, `${value}.b`, `${value}.a`];
      case "quaternion":
        return [`${value}.x`, `${value}.y`, `${value}.z`, `${value}.w`];
      case "plane":
        return [`${value}.normal.x`, `${value}.normal.y`, `${value}.normal.z`, `${value}.d`];
      case "rect2":
      case "rect2i":
        return [
          `${value}.getPosition().x`,
          `${value}.getPosition().y`,
          `${value}.getSize().x`,
          `${value}.getSize().y`,
        ];
      default:
        return [];
    }
  };
  const dictMathKeyEncodeHelpers = [...sets.dictMathKeyEncodeKinds].flatMap((kind) => {
    if (customMathVariantInfo(kind) !== undefined) {
      return [
        `function $encodeDictKey_${kind}(value: ${mathClass(kind)}): string {`,
        "  return value.toKeyString();",
        "}",
        "",
      ];
    }
    const parts = mathKeyParts(kind, "value");
    if (parts.length === 0) return [];
    const encoded = parts.map((part) => `String(${part})`).join(", ");
    return [
      `function $encodeDictKey_${kind}(value: ${mathClass(kind)}): string {`,
      `  return [${encoded}].join(\",\");`,
      "}",
      "",
    ];
  });
  const dictMathKeyDecodeHelpers = [...sets.dictMathKeyDecodeKinds].flatMap((kind) => {
    if (customMathVariantInfo(kind) !== undefined) {
      return [
        `function $decodeDictKey_${kind}(key: string): ${mathClass(kind)} {`,
        `  return ${mathClass(kind)}.fromKeyString(key);`,
        "}",
        "",
      ];
    }
    const parts = mathKeyParts(kind, "value");
    if (parts.length === 0) return [];
    const ctorArgs = parts.map((_, index) => `Number(parts[${String(index)}] ?? 0)`).join(", ");
    return [
      `function $decodeDictKey_${kind}(key: string): ${mathClass(kind)} {`,
      "  const parts = key.split(\",\");",
      `  return new ${mathClass(kind)}(${ctorArgs});`,
      "}",
      "",
    ];
  });
  const mathKeyDictPrintSpecs = [...sets.mathKeyDictPrintSpecs].map((spec) => {
    const [keyKind = "", formatKind = "boxed"] = spec.split("|");
    return { keyKind, formatKind };
  });
  const objectKeyDictPrintSpecs = [...sets.objectKeyDictPrintSpecs].map((spec) => {
    const [keyKind = "", className = "", formatKind = "boxed"] = spec.split("|");
    return { keyKind, className, formatKind };
  });
  const typedValueDictPrintSpecs = [...sets.typedValueDictPrintSpecs];
  const typedArrayPrintSpecs = [...sets.typedArrayPrintSpecs].map((spec) => {
    const [kind = "", className = ""] = spec.split("|");
    return { kind, className };
  });
  const needsQuotedVariantPrint = [...mathKeyDictPrintSpecs, ...objectKeyDictPrintSpecs].some(
    (spec) => spec.formatKind === "boxed",
  );
  const quotedVariantPrintHelper = needsQuotedVariantPrint
    ? [
        "function $formatQuotedDictVariant(value: Variant): string {",
        "  if (value.kind === \"string\") return JSON.stringify(value.value);",
        "  if (value.kind === \"array\" || value.kind === \"dict\") return value.value.toPrintString();",
        "  return variantToPrint(value);",
        "}",
        "",
      ]
    : [];
  const dictPrintValueExpr = (formatKind: string): string => {
    switch (formatKind) {
      case "int":
        return "gdFormatInt(dict.get(key) as number)";
      case "float":
        return "gdFormatFloat(dict.get(key) as number)";
      case "bool":
        return "gdFormatBool(dict.get(key) as boolean)";
      case "null":
        return "\"null\"";
      case "string":
        return "JSON.stringify(dict.get(key))";
      case "class":
        return "$formatGodotObject(dict.get(key) as never as object)";
      case "callable":
        return "$formatDictKey_callable(dict.get(key) as never as object)";
      case "signal":
        return "$formatDictKey_signal(dict.get(key) as never as $GdSignal)";
      default:
        return "$formatQuotedDictVariant(dict.get(key) as Variant)";
    }
  };
  const typedValueDictPrintHelpers = typedValueDictPrintSpecs.flatMap((formatKind) => [
    `function $printTypedValueDict_${formatKind}(dict: GdDict): string {`,
    "  const keys = dict.keys();",
    "  if (keys.length === 0) return \"{  }\";",
    `  return \"{ \" + keys.map((key) => (typeof key === \"string\" ? JSON.stringify(key) : String(key)) + \": \" + ${dictPrintValueExpr(formatKind)}).join(\", \") + \" }\";`,
    "}",
    "",
  ]);
  const mathKeyDictPrintHelpers = mathKeyDictPrintSpecs.flatMap(({ keyKind, formatKind }) => {
    const valueExpr = dictPrintValueExpr(formatKind);
    return [
      `function $printMathKeyDict_${keyKind}_${formatKind}(dict: GdDict): string {`,
      "  const keys = dict.keys();",
      "  if (keys.length === 0) return \"{  }\";",
      `  return \"{ \" + keys.map((key) => $decodeDictKey_${keyKind}(String(key)).toPrintString() + \": \" + ${valueExpr}).join(\", \") + \" }\";`,
      "}",
      "",
    ];
  });
  const floatKeyDictPrintHelpers = [...sets.floatKeyDictPrintSpecs].flatMap((formatKind) => [
    `function $printFloatKeyDict_${formatKind}(dict: GdDict): string {`,
    "  const keys = dict.keys();",
    "  if (keys.length === 0) return \"{  }\";",
    `  return \"{ \" + keys.map((key) => gdFormatFloat(Number(key)) + \": \" + ${dictPrintValueExpr(formatKind)}).join(\", \") + \" }\";`,
    "}",
    "",
  ]);
  const classKeyNames = [
    ...new Set(
      objectKeyDictPrintSpecs
        .filter((spec) => spec.keyKind === "class")
        .map((spec) => (spec.className === "" ? "Object" : spec.className)),
    ),
  ];
  const needsCallableKeyFormatter =
    sets.callableFormatHelper ||
    objectKeyDictPrintSpecs.some((spec) => spec.keyKind === "callable" || spec.formatKind === "callable") ||
    typedValueDictPrintSpecs.includes("callable") ||
    typedArrayPrintSpecs.some((spec) => spec.kind === "callable");
  const needsSignalKeyFormatter =
    sets.signalFormatHelper ||
    objectKeyDictPrintSpecs.some((spec) => spec.keyKind === "signal" || spec.formatKind === "signal") ||
    typedValueDictPrintSpecs.includes("signal") ||
    typedArrayPrintSpecs.some((spec) => spec.kind === "signal");
  const godotObjectIdHelpers = sets.godotObjectIdHelper
    ? [
        "const $godotObjectIdMap = new Map<object, number>();",
        "let $godotObjectIdNext = 1;",
        "function $godotObjectId(value: object | null | undefined): number {",
        "  if (value === null || value === undefined) return 0;",
        "  let $id = $godotObjectIdMap.get(value);",
        "  if ($id === undefined) {",
        "    $id = $godotObjectIdNext;",
        "    $godotObjectIdNext += 1;",
        "    $godotObjectIdMap.set(value, $id);",
        "  }",
        "  return $id;",
        "}",
        "",
      ]
    : [];
  const godotObjectFormatHelpers =
    sets.godotObjectFormatHelper ||
    classKeyNames.length > 0 ||
    objectKeyDictPrintSpecs.some((spec) => spec.formatKind === "class") ||
    typedValueDictPrintSpecs.includes("class") ||
    typedArrayPrintSpecs.some((spec) => spec.kind === "class")
      ? [
          "const $godotObjectIds = new Map<object, number>();",
          "let $godotObjectNext = 1;",
          "function $formatGodotObject(value: object): string {",
          "  let id = $godotObjectIds.get(value);",
          "  if (id === undefined) {",
          "    id = $godotObjectNext;",
          "    $godotObjectNext += 1;",
          "    $godotObjectIds.set(value, id);",
          "  }",
          "  return \"<RefCounted#-\" + String(id) + \">\";",
          "}",
          "",
        ]
      : [];
  const objectKeyFormatHelpers = [
    ...classKeyNames.flatMap((className) => [
      `function $formatDictKey_class_${className}(key: ${className}): string {`,
      "  return $formatGodotObject(key);",
      "}",
      "",
    ]),
    ...(needsCallableKeyFormatter
      ? [
          "function $formatDictKey_callable(key: object): string {",
          "  const $name = (key as never as { $gdName?: string }).$gdName;",
          "  return ($name === undefined ? \"<anonymous lambda>\" : $name) + \"(lambda)\";",
          "}",
          "",
        ]
      : []),
    ...(needsSignalKeyFormatter
      ? [
          "function $formatDictKey_signal(key: $GdSignal): string {",
          "  return \"[signal]\" + key.$name;",
          "}",
          "",
        ]
      : []),
  ];
  const objectKeyDictPrintHelpers = objectKeyDictPrintSpecs.flatMap(({ keyKind, className, formatKind }) => {
    const keyExpr =
      keyKind === "class"
        ? `$formatDictKey_class_${className}(key as never as ${className})`
        : keyKind === "callable"
          ? "$formatDictKey_callable(key as never as object)"
          : "$formatDictKey_signal(key as never as $GdSignal)";
    return [
      `function ${dictObjectPrintHelperName(keyKind, className, formatKind)}(dict: GdDict): string {`,
      "  const keys = dict.keys();",
      "  if (keys.length === 0) return \"{  }\";",
      `  return \"{ \" + keys.map((key) => ${keyExpr} + \": \" + ${dictPrintValueExpr(formatKind)}).join(\", \") + \" }\";`,
      "}",
      "",
    ];
  });
  const typedArrayPrintHelpers = typedArrayPrintSpecs.flatMap(({ kind, className }) => {
    const elementExpr =
      kind === "class"
        ? "$formatGodotObject(item as never as object)"
        : kind === "callable"
          ? "$formatDictKey_callable(item as never as object)"
          : kind === "stringName"
            ? "(\"&\" + JSON.stringify(String(item)))"
            : "$formatDictKey_signal(item as never as $GdSignal)";
    return [
      `function $printTypedArray_${kind}_${className}(array: GdArray): string {`,
      `  return \"[\" + array.values().map((item) => ${elementExpr}).join(\", \") + \"]\";`,
      "}",
      "",
    ];
  });
  const stringFormatHelpers = sets.stringFormatHelpers
    ? [
        "function $fmtInt(value: number, sign: string): string {",
        "  const text = String(Math.trunc(value));",
        "  return value >= 0 && sign !== \"\" ? sign + text : text;",
        "}",
        "function $fmtFloat(value: number, precision: number, sign: string): string {",
        "  const text = value.toFixed(precision);",
        "  return value >= 0 && sign !== \"\" ? sign + text : text;",
        "}",
        "function $fmtRadix(value: number, radix: number, upper: boolean, sign: string): string {",
        "  const n = Math.trunc(value);",
        "  let text = Math.abs(n).toString(radix);",
        "  if (upper) text = text.toUpperCase();",
        "  if (n < 0) return \"-\" + text;",
        "  return sign === \"\" ? text : sign + text;",
        "}",
        "function $fmtChar(value: number): string { return String.fromCodePoint(Math.trunc(value)); }",
        "function $fmtPad(text: string, width: number, zero: boolean, left: boolean): string {",
        "  if (text.length >= width) return text;",
        "  if (left) return text.padEnd(width, \" \");",
        "  if (zero) {",
        "    const sign = text.startsWith(\"-\") || text.startsWith(\"+\") || text.startsWith(\" \") ? text.slice(0, 1) : \"\";",
        "    const body = sign === \"\" ? text : text.slice(1);",
        "    return sign + body.padStart(width - sign.length, \"0\");",
        "  }",
        "  return text.padStart(width, \" \");",
        "}",
        "",
      ]
    : [];
  const nodePathHashHelpers = sets.nodePathHashHelper
    ? [
        "function $gdNodePathStringHash(text: string): number {",
        "  let hash = 5381 >>> 0;",
        "  for (const char of text) {",
        "    const code = char.codePointAt(0) ?? 0;",
        "    hash = (Math.imul(hash, 33) + code) >>> 0;",
        "  }",
        "  return hash;",
        "}",
        "function $gdNodePathHash(path: string): number {",
        "  if (path === \"\") return 0;",
        "  const absolute = path.startsWith(\"/\");",
        "  const colon = path.indexOf(\":\");",
        "  const namePart = colon < 0 ? path : path.slice(0, colon);",
        "  const subPart = colon < 0 ? \"\" : path.slice(colon + 1);",
        "  const names = namePart.split(\"/\").filter((item) => item !== \"\");",
        "  const subnames = subPart === \"\" ? [] : subPart.split(\":\").filter((item) => item !== \"\");",
        "  if (names.length === 0 && subnames.length === 0 && !absolute) return 0;",
        "  const h1 = $gdNodePathStringHash(names.join(\"/\"));",
        "  const h2 = $gdNodePathStringHash(subnames.join(\":\"));",
        "  let value = (BigInt(h1) << 32n) | BigInt(h2);",
        "  value = BigInt.asUintN(64, (~value) + (value << 18n));",
        "  value ^= value >> 31n;",
        "  value = BigInt.asUintN(64, value * 21n);",
        "  value ^= value >> 11n;",
        "  value = BigInt.asUintN(64, value + (value << 6n));",
        "  value ^= value >> 22n;",
        "  const hash = Number(value & 0xffffffffn) >>> 0;",
        "  return absolute ? hash : (~hash) >>> 0;",
        "}",
        "",
      ]
    : [];
  const nodePathHelpers = sets.nodePathHelpers
    ? [
        "function $npParse(path: string): { names: string[]; subnames: string[]; absolute: boolean } {",
        "  const absolute = path.startsWith(\"/\");",
        "  const colon = path.indexOf(\":\");",
        "  const namePart = colon < 0 ? path : path.slice(0, colon);",
        "  const subPart = colon < 0 ? \"\" : path.slice(colon + 1);",
        "  const names = namePart.split(\"/\").filter((item) => item !== \"\");",
        "  const subnames = subPart === \"\" ? [] : subPart.split(\":\").filter((item) => item !== \"\");",
        "  return { names, subnames, absolute };",
        "}",
        "function $npNameCount(path: string): number { return $npParse(path).names.length; }",
        "function $npSubnameCount(path: string): number { return $npParse(path).subnames.length; }",
        "function $npName(path: string, index: number): string {",
        "  const names = $npParse(path).names;",
        "  return index >= 0 && index < names.length ? (names[index] ?? \"\") : \"\";",
        "}",
        "function $npSubname(path: string, index: number): string {",
        "  const subnames = $npParse(path).subnames;",
        "  return index >= 0 && index < subnames.length ? (subnames[index] ?? \"\") : \"\";",
        "}",
        "function $npConcatenatedNames(path: string): string { return $npParse(path).names.join(\"/\"); }",
        "function $npConcatenatedSubnames(path: string): string { return $npParse(path).subnames.join(\":\"); }",
        "function $npIsAbsolute(path: string): boolean { return path.startsWith(\"/\"); }",
        "function $npIsEmpty(path: string): boolean {",
        "  const parsed = $npParse(path);",
        "  return parsed.names.length === 0 && parsed.subnames.length === 0 && !parsed.absolute;",
        "}",
        "function $npSlice(path: string, begin: number, end: number): string {",
        "  const parsed = $npParse(path);",
        "  const names = parsed.names;",
        "  const subnames = parsed.subnames;",
        "  const total = names.length + subnames.length;",
        "  const normalize = (index: number): number => (index < 0 ? total + index : index);",
        "  const start = Math.max(0, Math.min(total, normalize(begin)));",
        "  const stop = Math.max(start, Math.min(total, normalize(end)));",
        "  const selected = [...names, ...subnames].slice(start, stop);",
        "  const nameCountInSlice = Math.max(0, Math.min(stop, names.length) - start);",
        "  const selectedNames = nameCountInSlice > 0 ? selected.slice(0, nameCountInSlice) : [];",
        "  const selectedSubs = selected.slice(nameCountInSlice);",
        "  const prefix = parsed.absolute && start === 0 && selectedNames.length > 0 ? \"/\" : \"\";",
        "  const namePart = prefix + selectedNames.join(\"/\");",
        "  const subPart = selectedSubs.join(\":\");",
        "  if (subPart === \"\") return namePart;",
        "  return `${namePart}:${subPart}`;",
        "}",
        "function $npPropertyPath(path: string): string {",
        "  if (path === \"\") return \"\";",
        "  if (path.startsWith(\":\")) return path;",
        "  return \":\" + path.replace(/^\\/+/, \"\");",
        "}",
        "",
      ]
    : [];
  const programSignalOwner = program.signals.length > 0 || sets.scriptSelfHelper
    ? ["const $scriptSelf: object = {};", ""]
    : [];
  const programSignals = program.signals.map(
    (signal) => `const ${signal.name}: $GdSignal = new $GdSignal(${JSON.stringify(signal.name)}, $scriptSelf);`,
  );
  const scriptVarDeclarations = (program.scriptVars ?? []).map(
    (variable) => `let ${variable.name}: ${emitType(variable.type, variable.container)};`,
  );
  const scriptVarInitializers = (program.scriptVars ?? [])
    .filter((variable): variable is typeof variable & { initializer: NonNullable<typeof variable.initializer> } => variable.initializer !== undefined)
    .map((variable) => `  ${variable.name} = ${emitExpression(variable.initializer)};`);
  const classStaticInitCalls = program.classes
    .filter((declaration) => declaration.methods.some((method) => method.name === "_static_init" && method.static === true))
    .map((declaration) => `  ${declaration.name}._static_init(host);`);
  const scriptHasStaticInit = program.functions.some(
    (declaration) => declaration.name === "_static_init" && declaration.static === true,
  );
  let staticInitSplit = 0;
  while (staticInitSplit < program.statements.length) {
    const kind = program.statements[staticInitSplit]?.kind;
    if (kind !== "varDecl" && kind !== "constDecl") break;
    staticInitSplit += 1;
  }
  const statementsBeforeStaticInit = emitStatements(program.statements.slice(0, staticInitSplit), "  ");
  const statementsAfterStaticInit = emitStatements(program.statements.slice(staticInitSplit), "  ");

  return [
    "// generated by gds2js; do not edit",
    runtimeImport,
    ...containerImport,
    "",
    ...signalHelper,
    ...transform2dHelper,
    ...basisHelper,
    ...aabbHelper,
    ...transform3dHelper,
    ...projectionHelper,
    ...programSignalOwner,
    ...programSignals,
    ...(programSignals.length > 0 ? [""] : []),
    ...nodePathHashHelpers,
    ...nodePathHelpers,
    ...stringFormatHelpers,
    ...variantPackedBoxHelper,
    ...typeStringHelper,
    ...isSameHelper,
    ...variantIterHelpers,
    ...variantMatchHelpers,
    ...compressionHelpers,
    ...variantArithHelpers,
    ...variantInHelpers,
    ...variantTruthHelpers,
    ...variantEqualsValueHelper,
    ...variantDeepEqualsHelper,
    ...dictDeepCopyHelper,
    ...variantOrderHelper,
    ...variantIsTypedArrayHelper,
    ...variantIsTypedDictHelper,
    ...variantAsArrayHelper,
    ...variantAsDictionaryHelper,
    ...variantTypeCodeHelper,
    ...typedScriptHelper,
    ...variantAsStringNameHelper,
    ...variantAsNodePathHelper,
    ...boxDictKeyHelper,
    ...untypedDictKeyHelpers,
    ...untypedDictBoxKeyHelper,
    ...variantMemberUnwrapHelper,
    ...variantMemberBoxHelper,
    ...variantMemberReadHelper,
    ...variantMemberWriteHelper,
    ...variantMemberCallHelper,
    ...variantIndexReadHelper,
    ...variantIndexWriteHelper,
    ...callableHashHelper,
    ...godotObjectIdHelpers,
    ...variantLenHelper,
    ...dictGetVariantHelper,
    ...variantArrayHelpers,
    ...callableResultHelper,
    ...variantAsIntHelper,
    ...variantAsFloatHelper,
    ...variantAsStringHelper,
    ...variantAsBoolHelper,
    ...variantAsMathHelpers,
    ...variantAsPackedHelpers,
    ...dictMathKeyEncodeHelpers,
    ...dictMathKeyDecodeHelpers,
    ...quotedVariantPrintHelper,
    ...mathKeyDictPrintHelpers,
    ...floatKeyDictPrintHelpers,
    ...packedDictKeyHelpers,
    ...godotObjectFormatHelpers,
    ...objectKeyFormatHelpers,
    ...objectKeyDictPrintHelpers,
    ...typedValueDictPrintHelpers,
    ...typedArrayPrintHelpers,
    ...variantFormatHelpers,
    ...scriptVarDeclarations,
    ...(scriptVarDeclarations.length > 0 ? [""] : []),
    ...enums,
    ...classes,
    ...functions,
    "export function main(host: Host): void {",
    ...classStaticInitCalls,
    ...scriptVarInitializers,
    ...statementsBeforeStaticInit,
    ...(scriptHasStaticInit ? ["  _static_init(host);"] : []),
    ...statementsAfterStaticInit,
    "}",
    "",
  ].join("\n");
}

