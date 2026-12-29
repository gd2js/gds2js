import { UnsupportedError, type SourcePosition, type SourceSpan } from "@gd2js/common";

export type TokenKind =
  | "identifier"
  | "intLiteral"
  | "floatLiteral"
  | "stringLiteral"
  | "stringNameLiteral"
  | "nodePathLiteral"
  | "operator"
  | "newline"
  | "indent"
  | "dedent"
  | "eof";

export interface Token {
  readonly kind: TokenKind;
  readonly text: string;
  readonly value: string | undefined;
  readonly span: SourceSpan;
}

function isIdentifierStart(char: string): boolean {
  return /[A-Za-z_]/.test(char) || /\p{ID_Start}/u.test(char);
}

function isIdentifierPart(char: string): boolean {
  return /[A-Za-z0-9_]/.test(char) || /\p{ID_Continue}/u.test(char);
}

function isDigit(char: string): boolean {
  return char >= "0" && char <= "9";
}

function isHexDigit(char: string): boolean {
  return isDigit(char) || (char >= "a" && char <= "f") || (char >= "A" && char <= "F");
}

const MULTI_CHAR_OPERATORS = [
  "**=",
  "<<=",
  ">>=",
  "==",
  "!=",
  "<=",
  ">=",
  "->",
  ":=",
  "+=",
  "-=",
  "*=",
  "/=",
  "%=",
  "&=",
  "|=",
  "^=",
  "**",
  "<<",
  ">>",
  "&&",
  "||",
  "...",
  "..",
] as const;

const SINGLE_CHAR_OPERATORS = "+-*/%<>=:,[]{}() .&|^~!;@$".replace(/ /g, "");

export function tokenize(source: string): readonly Token[] {
  const tokens: Token[] = [];
  let offset = 0;
  let line = 1;
  let column = 1;
  let atLineStart = true;
  const indentStack: number[] = [0];
  let indentChar: string | undefined;
  let lineHasTokens = false;
  let bracketDepth = 0;

  const position = (): SourcePosition => ({ line, column });

  const advance = (): void => {
    const char = source[offset];
    if (char === undefined) {
      return;
    }
    offset += 1;
    if (char === "\n") {
      line += 1;
      column = 1;
      return;
    }
    if (char === "\r") {
      if (source[offset] === "\n") {
        offset += 1;
      }
      line += 1;
      column = 1;
      return;
    }
    column += 1;
  };

  const emit = (kind: TokenKind, text: string, value: string | undefined, start: SourcePosition, end: SourcePosition): void => {
    tokens.push({ kind, text, value, span: { start, end } });
    if (kind !== "newline" && kind !== "dedent" && kind !== "eof") {
      lineHasTokens = true;
    }
  };

  const skipComment = (): void => {
    while (source[offset] !== undefined && source[offset] !== "\r" && source[offset] !== "\n") {
      advance();
    }
  };

  const readHexDigits = (count: number, start: SourcePosition): string => {
    let digits = "";
    for (let index = 0; index < count; index += 1) {
      const char = source[offset];
      if (char === undefined || !isHexDigit(char)) {
        throw new UnsupportedError("invalid unicode escape sequence", { start, end: position() });
      }
      digits += char;
      advance();
    }
    return digits;
  };

  const readStringValue = (quote: string, triple: boolean, raw: boolean, start: SourcePosition): string => {
    let value = "";
    const closing = triple ? quote.repeat(3) : quote;
    for (;;) {
      const current = source[offset];
      if (current === undefined) {
        throw new UnsupportedError("unterminated string literal", { start, end: position() });
      }
      if (!triple && (current === "\r" || current === "\n")) {
        throw new UnsupportedError("unterminated string literal", { start, end: position() });
      }
      if (current === "\r" || current === "\n") {
        value += "\n";
        advance();
        continue;
      }
      if (source.startsWith(closing, offset)) {
        for (let index = 0; index < closing.length; index += 1) {
          advance();
        }
        return value;
      }
      if (current === "\\" && !raw) {
        advance();
        const escaped = source[offset];
        if (escaped === undefined) {
          throw new UnsupportedError("unterminated escape sequence", { start, end: position() });
        }
        switch (escaped) {
          case "a":
            value += "\u0007";
            advance();
            break;
          case "b":
            value += "\b";
            advance();
            break;
          case "f":
            value += "\f";
            advance();
            break;
          case "n":
            value += "\n";
            advance();
            break;
          case "r":
            value += "\r";
            advance();
            break;
          case "t":
            value += "\t";
            advance();
            break;
          case "v":
            value += "\v";
            advance();
            break;
          case "\\":
            value += "\\";
            advance();
            break;
          case '"':
            value += '"';
            advance();
            break;
          case "'":
            value += "'";
            advance();
            break;
          case "u": {
            advance();
            const digits = readHexDigits(4, start);
            value += String.fromCodePoint(Number.parseInt(digits, 16));
            break;
          }
          case "U": {
            advance();
            const digits = readHexDigits(6, start);
            value += String.fromCodePoint(Number.parseInt(digits, 16));
            break;
          }
          default:
            throw new UnsupportedError(`unsupported escape sequence \\${escaped}`, { start, end: position() });
        }
        continue;
      }
      value += current;
      advance();
    }
  };

  const readNumber = (start: SourcePosition): void => {
    let text = "";
    let value = "";
    let isFloat = false;
    const char = source[offset] ?? "";

    if (char === ".") {
      isFloat = true;
      text += ".";
      value += ".";
      advance();
      while (isDigit(source[offset] ?? "") || source[offset] === "_") {
        const next = source[offset] ?? "";
        text += next;
        if (next !== "_") {
          value += next;
        }
        advance();
      }
    } else if (char === "0" && (source[offset + 1] === "x" || source[offset + 1] === "X")) {
      text += char;
      advance();
      text += source[offset] ?? "";
      advance();
      let digits = 0;
      while (isHexDigit(source[offset] ?? "") || source[offset] === "_") {
        const next = source[offset] ?? "";
        text += next;
        if (next !== "_") {
          value += next;
          digits += 1;
        }
        advance();
      }
      if (digits === 0) {
        throw new UnsupportedError("invalid hexadecimal literal", { start, end: position() });
      }
      if (source[offset] !== undefined && (isIdentifierStart(source[offset] ?? "") || source[offset] === "_")) {
        throw new UnsupportedError("invalid numeric notation", { start, end: position() });
      }
      emit("intLiteral", text, `0x${value}`, start, position());
      return;
    } else if (char === "0" && (source[offset + 1] === "b" || source[offset + 1] === "B")) {
      text += char;
      advance();
      text += source[offset] ?? "";
      advance();
      let digits = 0;
      while (source[offset] === "0" || source[offset] === "1" || source[offset] === "_") {
        const next = source[offset] ?? "";
        text += next;
        if (next !== "_") {
          value += next;
          digits += 1;
        }
        advance();
      }
      if (digits === 0) {
        throw new UnsupportedError("invalid binary literal", { start, end: position() });
      }
      if (source[offset] !== undefined && (isIdentifierStart(source[offset] ?? "") || source[offset] === "_")) {
        throw new UnsupportedError("invalid numeric notation", { start, end: position() });
      }
      emit("intLiteral", text, `0b${value}`, start, position());
      return;
    } else {
      while (isDigit(source[offset] ?? "") || source[offset] === "_") {
        const next = source[offset] ?? "";
        text += next;
        if (next !== "_") {
          value += next;
        }
        advance();
      }
      const next = source[offset];
      if (
        next === "." &&
        source[offset + 1] !== "." &&
        !isIdentifierStart(source[offset + 1] ?? "") &&
        source[offset + 1] !== "_"
      ) {
        isFloat = true;
        text += ".";
        value += ".";
        advance();
        while (isDigit(source[offset] ?? "") || source[offset] === "_") {
          const digit = source[offset] ?? "";
          text += digit;
          if (digit !== "_") {
            value += digit;
          }
          advance();
        }
      }
    }

    if (source[offset] === "e" || source[offset] === "E") {
      const exponentStart = offset;
      let look = offset + 1;
      if (source[look] === "+" || source[look] === "-") {
        look += 1;
      }
      if (isDigit(source[look] ?? "")) {
        isFloat = true;
        while (offset < look) {
          text += source[offset] ?? "";
          value += source[offset] ?? "";
          advance();
        }
        while (isDigit(source[offset] ?? "") || source[offset] === "_") {
          const digit = source[offset] ?? "";
          text += digit;
          if (digit !== "_") {
            value += digit;
          }
          advance();
        }
      } else {
        offset = exponentStart;
      }
    }

    if (source[offset] !== undefined && (isIdentifierStart(source[offset] ?? "") || source[offset] === "_")) {
      throw new UnsupportedError("invalid numeric notation", { start, end: position() });
    }

    emit(isFloat ? "floatLiteral" : "intLiteral", text, value, start, position());
  };

  while (offset < source.length) {
    if (atLineStart) {
      const start = position();
      let width = 0;
      let firstIndentChar: string | undefined;
      let mixedIndent = false;
      while (source[offset] === " " || source[offset] === "\t") {
        const char = source[offset] ?? "";
        if (firstIndentChar === undefined) {
          firstIndentChar = char;
        } else if (char !== firstIndentChar) {
          mixedIndent = true;
        }
        width += 1;
        advance();
      }
      const next = source[offset];
      if (next === undefined) {
        break;
      }
      if (next === "\r" || next === "\n") {
        advance();
        atLineStart = true;
        lineHasTokens = false;
        continue;
      }
      if (next === "#") {
        skipComment();
        if (source[offset] !== undefined) {
          advance();
        }
        atLineStart = true;
        lineHasTokens = false;
        continue;
      }
      if (bracketDepth === 0) {
        if (mixedIndent) {
          throw new UnsupportedError("mixed spaces and tabs for indentation", { start, end: position() });
        }
        if (firstIndentChar !== undefined) {
          if (indentChar === undefined) {
            indentChar = firstIndentChar;
          } else if (indentChar !== firstIndentChar) {
            throw new UnsupportedError("used a different indentation character than earlier in the file", {
              start,
              end: position(),
            });
          }
        }
        const top = indentStack[indentStack.length - 1] ?? 0;
        if (width > top) {
          emit("indent", "<indent>", undefined, start, position());
          indentStack.push(width);
        } else if (width < top) {
          while (indentStack.length > 1 && width < (indentStack[indentStack.length - 1] ?? 0)) {
            const here = position();
            emit("dedent", "<dedent>", undefined, here, here);
            indentStack.pop();
          }
          if (width !== (indentStack[indentStack.length - 1] ?? 0)) {
            throw new UnsupportedError("unindent does not match any outer indentation level", { start, end: position() });
          }
        }
      }
      atLineStart = false;
      lineHasTokens = false;
      continue;
    }

    const char = source[offset];
    if (char === undefined) {
      break;
    }
    const start = position();

    if (char === "\r" || char === "\n") {
      advance();
      if (bracketDepth === 0 && lineHasTokens) {
        const here = position();
        emit("newline", "\\n", undefined, start, here);
      }
      atLineStart = true;
      lineHasTokens = false;
      continue;
    }

    if (char === " " || char === "\t") {
      advance();
      continue;
    }

    if (char === "#") {
      skipComment();
      continue;
    }

    if (char === "\\") {
      let look = offset + 1;
      while (source[look] === " " || source[look] === "\t") {
        look += 1;
      }
      if (source[look] === "\r" || source[look] === "\n") {
        while (offset <= look) {
          advance();
        }
        while (source[offset] === " " || source[offset] === "\t") {
          advance();
        }
        continue;
      }
      throw new UnsupportedError('unexpected character "\\\\"', { start, end: position() });
    }

    if ((char === "&" || char === "^") && (source[offset + 1] === '"' || source[offset + 1] === "'")) {
      const literalKind = char === "&" ? "stringNameLiteral" : "nodePathLiteral";
      advance();
      const quote = source[offset] ?? '"';
      const triple = source.startsWith(quote.repeat(3), offset);
      for (let index = 0; index < (triple ? 3 : 1); index += 1) {
        advance();
      }
      const value = readStringValue(quote, triple, false, start);
      emit(literalKind, `string(${value.length})`, value, start, position());
      continue;
    }

    if ((char === "r" || char === "R") && (source[offset + 1] === '"' || source[offset + 1] === "'")) {
      advance();
      const quote = source[offset] ?? '"';
      const triple = source.startsWith(quote.repeat(3), offset);
      for (let index = 0; index < (triple ? 3 : 1); index += 1) {
        advance();
      }
      const value = readStringValue(quote, triple, true, start);
      emit("stringLiteral", `string(${value.length})`, value, start, position());
      continue;
    }

    if (char === '"' || char === "'") {
      const quote = char;
      const triple = source.startsWith(quote.repeat(3), offset);
      for (let index = 0; index < (triple ? 3 : 1); index += 1) {
        advance();
      }
      const value = readStringValue(quote, triple, false, start);
      emit("stringLiteral", `string(${value.length})`, value, start, position());
      continue;
    }

    if (isDigit(char) || (char === "." && isDigit(source[offset + 1] ?? ""))) {
      readNumber(start);
      continue;
    }

    if (isIdentifierStart(char)) {
      let text = "";
      for (;;) {
        const next = source[offset];
        if (next === undefined || !isIdentifierPart(next)) {
          break;
        }
        text += next;
        advance();
      }
      emit("identifier", text, undefined, start, position());
      continue;
    }

    let matchedOperator: string | undefined;
    for (const operator of MULTI_CHAR_OPERATORS) {
      if (source.startsWith(operator, offset)) {
        matchedOperator = operator;
        break;
      }
    }
    if (matchedOperator !== undefined) {
      for (let index = 0; index < matchedOperator.length; index += 1) {
        advance();
      }
      emit("operator", matchedOperator, undefined, start, position());
      continue;
    }

    if (SINGLE_CHAR_OPERATORS.includes(char)) {
      advance();
      emit("operator", char, undefined, start, position());
      if (char === "(" || char === "[" || char === "{") {
        bracketDepth += 1;
      } else if (char === ")" || char === "]" || char === "}") {
        bracketDepth = Math.max(0, bracketDepth - 1);
      }
      continue;
    }

    throw new UnsupportedError(`unexpected character ${JSON.stringify(char)}`, { start, end: position() });
  }

  if (lineHasTokens) {
    const here = position();
    emit("newline", "\\n", undefined, here, here);
  }
  while (indentStack.length > 1) {
    const here = position();
    emit("dedent", "<dedent>", undefined, here, here);
    indentStack.pop();
  }
  const end = position();
  emit("eof", "<eof>", undefined, end, end);
  return tokens;
}
