import { emitExpression } from "./expressions.ts";
import { EMPTY_CONTAINER } from "./type-mapping.ts";
import { emitValueArgument, emitVariantOperand } from "./values.ts";
import { UnsupportedError } from "@gd2js/common";
import type { SourceSpan } from "@gd2js/common";
import type { IrExpression } from "@gd2js/ir";
export interface FormatFlags {
  readonly left: boolean;
  readonly zero: boolean;
  readonly plus: boolean;
  readonly space: boolean;
}

export type FormatSegment =
  | { readonly kind: "literal"; readonly text: string }
  | {
      readonly kind: "spec";
      readonly flags: FormatFlags;
      readonly width?: number;
      readonly precision?: number;
      readonly conversion: string;
    };

export function parseStringFormat(format: string, span: SourceSpan): readonly FormatSegment[] {
  const segments: FormatSegment[] = [];
  let literal = "";
  let index = 0;
  while (index < format.length) {
    const char = format[index] ?? "";
    if (char !== "%") {
      literal += char;
      index += 1;
      continue;
    }
    if (format[index + 1] === "%") {
      literal += "%";
      index += 2;
      continue;
    }
    if (literal !== "") {
      segments.push({ kind: "literal", text: literal });
      literal = "";
    }
    index += 1;
    let left = false;
    let zero = false;
    let plus = false;
    let space = false;
    for (;;) {
      const flag = format[index];
      if (flag === "-") left = true;
      else if (flag === "0") zero = true;
      else if (flag === "+") plus = true;
      else if (flag === " ") space = true;
      else break;
      index += 1;
    }
    let widthText = "";
    while (/[0-9]/.test(format[index] ?? "")) {
      widthText += format[index];
      index += 1;
    }
    const width = widthText === "" ? undefined : Number(widthText);
    let precision: number | undefined;
    if (format[index] === ".") {
      index += 1;
      let precisionText = "";
      while (/[0-9]/.test(format[index] ?? "")) {
        precisionText += format[index];
        index += 1;
      }
      if (precisionText === "") {
        throw new UnsupportedError("invalid format precision", span);
      }
      precision = Number(precisionText);
    }
    const conversion = format[index];
    if (conversion === undefined) {
      throw new UnsupportedError("unterminated format specifier", span);
    }
    if (!["s", "d", "f", "x", "X", "o", "c"].includes(conversion)) {
      throw new UnsupportedError(`unsupported format specifier '%${conversion}'`, span);
    }
    index += 1;
    segments.push({
      kind: "spec",
      flags: { left, zero, plus, space },
      ...(width === undefined ? {} : { width }),
      ...(precision === undefined ? {} : { precision }),
      conversion,
    });
  }
  if (literal !== "") {
    segments.push({ kind: "literal", text: literal });
  }
  return segments;
}

export function formatArgumentExpressions(right: IrExpression, count: number, span: SourceSpan): readonly IrExpression[] {
  if (right.type === "array") {
    if (right.kind === "arrayLiteral") {
      if (right.items.length !== count) {
        throw new UnsupportedError(`format string expects ${String(count)} argument(s), got ${String(right.items.length)}`, span);
      }
      return right.items;
    }
    const elementType = right.container.elementType ?? "null";
    const args: IrExpression[] = [];
    for (let index = 0; index < count; index += 1) {
      args.push({
        kind: "index",
        object: right,
        index: { kind: "intLiteral", value: index, type: "int", container: EMPTY_CONTAINER, span },
        type: elementType,
        container: EMPTY_CONTAINER,
        span,
      });
    }
    return args;
  }
  if (count === 0) {
    throw new UnsupportedError("format string has no conversions for a scalar argument", span);
  }
  if (count !== 1) {
    throw new UnsupportedError(`format string expects ${String(count)} arguments; pass an Array`, span);
  }
  return [right];
}

export function emitStringFormat(expression: Extract<IrExpression, { kind: "binary" }>, span: SourceSpan): string {
  if (expression.left.kind !== "stringLiteral") {
    throw new UnsupportedError("String % formatting requires a literal format string", span);
  }
  const segments = parseStringFormat(expression.left.value, span);
  const specCount = segments.filter((segment) => segment.kind === "spec").length;
  const args = formatArgumentExpressions(expression.right, specCount, span);
  let argIndex = 0;
  const parts: string[] = [];
  for (const segment of segments) {
    if (segment.kind === "literal") {
      if (segment.text !== "") {
        parts.push(JSON.stringify(segment.text));
      }
      continue;
    }
    const arg = args[argIndex];
    argIndex += 1;
    if (arg === undefined) {
      throw new UnsupportedError("format string is missing an argument", span);
    }
    const emitted = emitExpression(arg);
    const sign = segment.flags.plus ? '"+"' : segment.flags.space ? '" "' : '""';
    let base: string;
    switch (segment.conversion) {
      case "s":
        base = emitValueArgument(arg);
        if (segment.precision !== undefined) {
          base = `(${base}).slice(0, ${String(segment.precision)})`;
        }
        break;
      case "d":
        if (arg.type !== "int" && arg.type !== "float") {
          throw new UnsupportedError("'%d' expects a numeric argument", span);
        }
        base = `gdFmtInt(${emitted}, ${sign})`;
        break;
      case "f":
        if (arg.type !== "int" && arg.type !== "float") {
          throw new UnsupportedError("'%f' expects a numeric argument", span);
        }
        base = `gdFmtFloat(${emitted}, ${String(segment.precision ?? 6)}, ${sign})`;
        break;
      case "x":
      case "X":
      case "o": {
        if (arg.type !== "int" && arg.type !== "float") {
          throw new UnsupportedError(`'%${segment.conversion}' expects a numeric argument`, span);
        }
        const radix = segment.conversion === "o" ? 8 : 16;
        const upper = segment.conversion === "X" ? "true" : "false";
        base = `gdFmtRadix(${emitted}, ${String(radix)}, ${upper}, ${sign})`;
        break;
      }
      case "c":
        if (arg.type !== "int") {
          throw new UnsupportedError("'%c' expects an int argument", span);
        }
        base = `gdFmtChar(${emitted})`;
        break;
      default:
        throw new UnsupportedError(`unsupported format specifier '%${segment.conversion}'`, span);
    }
    if (segment.width !== undefined) {
      const zero = segment.conversion !== "s" && segment.flags.zero && !segment.flags.left ? "true" : "false";
      const leftAlign = segment.flags.left ? "true" : "false";
      base = `gdFmtPad(${base}, ${String(segment.width)}, ${zero}, ${leftAlign})`;
    }
    parts.push(base);
  }
  return parts.length === 0 ? '""' : `(${parts.join(" + ")})`;
}

export function emitDynamicStringFormat(expression: Extract<IrExpression, { kind: "binary" }>): string {
  const format = emitExpression(expression.left);
  const right = expression.right;
  let args: string;
  if (right.type === "array") {
    if (right.kind === "arrayLiteral") {
      const items = right.items.map((item) => (item.type === "variant" ? emitExpression(item) : emitVariantOperand(item)));
      args = `[${items.join(", ")}]`;
    } else {
      args = `gdToVariantArray(${emitExpression(right)})`;
    }
  } else {
    args = `[${right.type === "variant" ? emitExpression(right) : emitVariantOperand(right)}]`;
  }
  return `gdFormatPercent(${format}, ${args})`;
}

