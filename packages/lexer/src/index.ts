import { UnsupportedError, type SourcePosition, type SourceSpan } from "@gds2js/common";

export type TokenKind =
  | "identifier"
  | "intLiteral"
  | "floatLiteral"
  | "stringLiteral"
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
  return /[A-Za-z_]/.test(char);
}

function isIdentifierPart(char: string): boolean {
  return /[A-Za-z0-9_]/.test(char);
}

function isDigit(char: string): boolean {
  return char >= "0" && char <= "9";
}

function isHexDigit(char: string): boolean {
  return isDigit(char) || (char >= "a" && char <= "f") || (char >= "A" && char <= "F");
}

export function tokenize(source: string): readonly Token[] {
  const tokens: Token[] = [];
  let offset = 0;
  let line = 1;
  let column = 1;
  let atLineStart = true;
  let indentLevel = 0;
  let lineHasTokens = false;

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

  while (offset < source.length) {
    if (atLineStart) {
      const start = position();
      let tabs = 0;
      while (source[offset] === "\t") {
        tabs += 1;
        advance();
      }
      const next = source[offset];
      if (next === undefined) {
        break;
      }
      if (next === "\r" || next === "\n" || next === "#") {
        while (source[offset] !== undefined && source[offset] !== "\r" && source[offset] !== "\n") {
          advance();
        }
        if (source[offset] !== undefined) {
          advance();
        }
        atLineStart = true;
        lineHasTokens = false;
        continue;
      }
      if (next === " ") {
        throw new UnsupportedError("space indentation is not supported; use tabs", { start, end: position() });
      }
      if (tabs > indentLevel + 1) {
        throw new UnsupportedError("indentation increased by more than one level", { start, end: position() });
      }
      while (indentLevel > tabs) {
        const here = position();
        emit("dedent", "<dedent>", undefined, here, here);
        indentLevel -= 1;
      }
      if (tabs > indentLevel) {
        emit("indent", "<indent>", undefined, start, position());
        indentLevel += 1;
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
      if (lineHasTokens) {
        const here = position();
        emit("newline", "\\n", undefined, start, here);
      }
      atLineStart = true;
      lineHasTokens = false;
      continue;
    }

    if (char === " ") {
      advance();
      continue;
    }

    if (char === "#") {
      while (source[offset] !== undefined && source[offset] !== "\r" && source[offset] !== "\n") {
        advance();
      }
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

    if (isDigit(char)) {
      let text = "";
      let isFloat = false;
      if (char === "0" && (source[offset + 1] === "x" || source[offset + 1] === "X")) {
        text += char;
        advance();
        const prefix = source[offset] ?? "";
        text += prefix;
        advance();
        let digits = "";
        for (;;) {
          const next = source[offset];
          if (next === undefined || !isHexDigit(next)) {
            break;
          }
          digits += next;
          advance();
        }
        if (digits.length === 0) {
          throw new UnsupportedError("invalid hexadecimal literal", { start, end: position() });
        }
        text += digits;
        emit("intLiteral", text, text, start, position());
        continue;
      }
      for (;;) {
        const next = source[offset];
        if (next === undefined || !isDigit(next)) {
          break;
        }
        text += next;
        advance();
      }
      if (source[offset] === "." && isDigit(source[offset + 1] ?? "")) {
        isFloat = true;
        text += ".";
        advance();
        for (;;) {
          const next = source[offset];
          if (next === undefined || !isDigit(next)) {
            break;
          }
          text += next;
          advance();
        }
      }
      emit(isFloat ? "floatLiteral" : "intLiteral", text, text, start, position());
      continue;
    }

    if (char === '"' || char === "'") {
      const quote = char;
      advance();
      let value = "";
      for (;;) {
        const current = source[offset];
        if (current === undefined || current === "\r" || current === "\n") {
          throw new UnsupportedError("unterminated string literal", { start, end: position() });
        }
        if (current === quote) {
          advance();
          break;
        }
        if (current === "\\") {
          advance();
          const escaped = source[offset];
          if (escaped === undefined) {
            throw new UnsupportedError("unterminated escape sequence", { start, end: position() });
          }
          switch (escaped) {
            case "n":
              value += "\n";
              break;
            case "r":
              value += "\r";
              break;
            case "t":
              value += "\t";
              break;
            case "\\":
              value += "\\";
              break;
            case '"':
              value += '"';
              break;
            case "'":
              value += "'";
              break;
            default:
              throw new UnsupportedError(`unsupported escape sequence \\${escaped}`, { start, end: position() });
          }
          advance();
          continue;
        }
        value += current;
        advance();
      }
      emit("stringLiteral", `string(${value.length})`, value, start, position());
      continue;
    }

    const twoChars = source.slice(offset, offset + 2);
    if (["==", "!=", "<=", ">=", "->", ":=", "+=", "-=", "*=", "/="].includes(twoChars)) {
      advance();
      advance();
      emit("operator", twoChars, undefined, start, position());
      continue;
    }

    if ("+-*/%<>=:,[]{}.".includes(char) || char === "(" || char === ")") {
      advance();
      emit("operator", char, undefined, start, position());
      continue;
    }

    throw new UnsupportedError(`unexpected character ${JSON.stringify(char)}`, { start, end: position() });
  }

  if (lineHasTokens) {
    const here = position();
    emit("newline", "\\n", undefined, here, here);
  }
  while (indentLevel > 0) {
    const here = position();
    emit("dedent", "<dedent>", undefined, here, here);
    indentLevel -= 1;
  }
  const end = position();
  emit("eof", "<eof>", undefined, end, end);
  return tokens;
}
