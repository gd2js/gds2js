import { UnsupportedError, type SourceSpan } from "@gd2js/common";
import { tokenize } from "@gd2js/lexer";
import type { Token } from "@gd2js/lexer";
import type {
  CstClassDecl,
  CstDictPatternEntry,
  CstEnumDecl,
  CstEnumMember,
  CstExpression,
  CstFuncDecl,
  CstIfBranch,
  CstMatchBranch,
  CstParam,
  CstPattern,
  CstPropertySetter,
  CstSignalDecl,
  CstSourceFile,
  CstStatement,
  TypeAnnotation,
} from "./ast.ts";

function bodyEnd(body: readonly CstStatement[], fallback: SourceSpan): SourceSpan {
  const last = body[body.length - 1];
  return last === undefined ? fallback : last.span;
}

export function parse(tokens: readonly Token[]): CstSourceFile {
  let index = 0;
  let inlineStatementMode = 0;
  const peek = (offset = 0): Token | undefined => tokens[index + offset];
  const advance = (): Token => {
    const token = tokens[index];
    if (token === undefined) {
      throw new UnsupportedError("unexpected end of token stream");
    }
    index += 1;
    return token;
  };
  const skipNewlines = (): void => {
    while (peek()?.kind === "newline") {
      advance();
    }
  };
  const isIdentifier = (text: string): boolean => peek()?.kind === "identifier" && peek()?.text === text;
  const isOperator = (text: string): boolean => peek()?.kind === "operator" && peek()?.text === text;
  const expectIdentifier = (text: string | undefined): Token => {
    const token = peek();
    if (token === undefined || token.kind !== "identifier" || (text !== undefined && token.text !== text)) {
      throw new UnsupportedError(`expected identifier${text === undefined ? "" : ` '${text}'`}`, token?.span);
    }
    return advance();
  };
  const expectOperator = (text: string): Token => {
    const token = peek();
    if (token === undefined || token.kind !== "operator" || token.text !== text) {
      throw new UnsupportedError(`expected '${text}'`, token?.span);
    }
    return advance();
  };
  const canStartStatement = (token: Token): boolean => {
    if (
      token.kind === "identifier" ||
      token.kind === "intLiteral" ||
      token.kind === "floatLiteral" ||
      token.kind === "stringLiteral" ||
      token.kind === "stringNameLiteral" ||
      token.kind === "nodePathLiteral"
    ) {
      return true;
    }
    return token.kind === "operator" && ["(", "[", "{", "-", "+", "~", "!", "@"].includes(token.text);
  };
  const expectEnd = (): void => {
    const token = peek();
    if (inlineStatementMode > 0) {
      if (token === undefined) {
        return;
      }
      if (token.kind === "newline" || token.kind === "dedent" || token.kind === "eof") {
        return;
      }
      if (token.kind === "operator" && [";", ")", "]", "}", ","].includes(token.text)) {
        return;
      }
      if (canStartStatement(token)) {
        return;
      }
      throw new UnsupportedError(`unexpected token '${token.text}' at end of statement`, token.span);
    }
    if (token?.kind === "newline") {
      advance();
      return;
    }
    if (token?.kind === "dedent" || token?.kind === "eof") {
      return;
    }
    if (token?.kind === "operator" && token.text === ";") {
      return;
    }
    if (index > 0 && tokens[index - 1]?.kind === "dedent") {
      return;
    }
    throw new UnsupportedError(`unexpected token '${token?.text ?? "<eof>"}' at end of statement`, token?.span);
  };
  const parseTypeAnnotation = (): TypeAnnotation => {
    const token = expectIdentifier(undefined);
    let name = token.text;
    let end = token.span.end;
    while (isOperator(".")) {
      advance();
      const part = expectIdentifier(undefined);
      name += `.${part.text}`;
      end = part.span.end;
    }
    const args: TypeAnnotation[] = [];
    if (isOperator("[")) {
      advance();
      args.push(parseTypeAnnotation());
      if (isOperator(",")) {
        advance();
        args.push(parseTypeAnnotation());
      }
      end = expectOperator("]").span.end;
    }
    return { name, args, span: { start: token.span.start, end } };
  };

  const parseArguments = (): readonly CstExpression[] => {
    expectOperator("(");
    const args: CstExpression[] = [];
    if (!isOperator(")")) {
      for (;;) {
        args.push(parseExpression());
        if (isOperator(",")) {
          advance();
          if (isOperator(")")) {
            break;
          }
          continue;
        }
        break;
      }
    }
    expectOperator(")");
    return args;
  };

  const parseParamList = (): readonly CstParam[] => {
    expectOperator("(");
    const params: CstParam[] = [];
    if (!isOperator(")")) {
      for (;;) {
        const restToken = isOperator("...") ? advance() : undefined;
        const rest = restToken !== undefined;
        const paramName = expectIdentifier(undefined);
        let type: TypeAnnotation | undefined;
        let inferred = false;
        let defaultValue: CstExpression | undefined;
        if (isOperator(":=")) {
          if (rest) {
            throw new UnsupportedError("rest parameter cannot infer a type from a default value", peek()?.span);
          }
          advance();
          inferred = true;
          defaultValue = parseExpression();
        } else {
          if (isOperator(":")) {
            advance();
            type = parseTypeAnnotation();
          }
          if (isOperator("=")) {
            if (rest) {
              throw new UnsupportedError("rest parameter cannot have a default value", peek()?.span);
            }
            advance();
            defaultValue = parseExpression();
          }
        }
        const end = defaultValue?.span.end ?? type?.span.end ?? paramName.span.end;
        params.push({
          name: paramName.text,
          type,
          ...(inferred ? { inferred: true } : {}),
          defaultValue,
          ...(rest ? { rest: true } : {}),
          span: { start: (restToken ?? paramName).span.start, end },
        });
        if (isOperator(",")) {
          advance();
          if (isOperator(")")) {
            break;
          }
          if (rest) {
            throw new UnsupportedError("rest parameter must be the last parameter", peek()?.span);
          }
          continue;
        }
        break;
      }
    }
    expectOperator(")");
    return params;
  };

  const knownAnnotations = new Set<string>([
    "abstract",
    "tool",
    "icon",
    "static_unload",
    "onready",
    "rpc",
    "warning_ignore",
    "warning_ignore_start",
    "warning_ignore_restore",
    "export",
    "export_category",
    "export_color_no_alpha",
    "export_custom",
    "export_dir",
    "export_enum",
    "export_exp_easing",
    "export_file",
    "export_flags",
    "export_flags_2d_navigation",
    "export_flags_2d_physics",
    "export_flags_2d_render",
    "export_flags_3d_navigation",
    "export_flags_3d_physics",
    "export_flags_3d_render",
    "export_global_dir",
    "export_global_file",
    "export_group",
    "export_multiline",
    "export_node_path",
    "export_placeholder",
    "export_range",
    "export_storage",
    "export_subgroup",
    "export_tool_button",
  ]);
  const noArgumentAnnotations = new Set<string>([
    "abstract",
    "tool",
    "static_unload",
    "onready",
    "export",
    "export_color_no_alpha",
    "export_multiline",
    "export_storage",
  ]);
  const warningAnnotations = new Set<string>(["warning_ignore", "warning_ignore_start", "warning_ignore_restore"]);
  const exportAnnotations = new Set<string>([
    "export",
    "export_category",
    "export_color_no_alpha",
    "export_custom",
    "export_dir",
    "export_enum",
    "export_exp_easing",
    "export_file",
    "export_flags",
    "export_flags_2d_navigation",
    "export_flags_2d_physics",
    "export_flags_2d_render",
    "export_flags_3d_navigation",
    "export_flags_3d_physics",
    "export_flags_3d_render",
    "export_global_dir",
    "export_global_file",
    "export_group",
    "export_multiline",
    "export_node_path",
    "export_placeholder",
    "export_range",
    "export_storage",
    "export_subgroup",
    "export_tool_button",
  ]);
  const validateAnnotations = (
    annotations: readonly string[],
    category: "statement" | "var" | "func" | "class" | "header",
    span: SourceSpan | undefined,
  ): void => {
    for (const name of annotations) {
      if (warningAnnotations.has(name)) continue;
      if (category === "var" && (exportAnnotations.has(name) || name === "onready")) continue;
      if (category === "func" && (name === "rpc" || name === "abstract")) continue;
      if (category === "class" && name === "abstract") continue;
      if (category === "header" && (name === "tool" || name === "icon" || name === "static_unload" || name === "abstract")) continue;
      throw new UnsupportedError(`annotation '@${name}' is not allowed on ${category}`, span);
    }
  };
  const parseAnnotations = (): readonly string[] => {
    const names: string[] = [];
    while (isOperator("@")) {
      advance();
      const name = expectIdentifier(undefined);
      if (!knownAnnotations.has(name.text)) {
        throw new UnsupportedError(`unsupported annotation '@${name.text}'`, name.span);
      }
      names.push(name.text);
      let argumentCount = 0;
      if (isOperator("(")) {
        argumentCount = parseArguments().length;
      }
      if (noArgumentAnnotations.has(name.text) && argumentCount !== 0) {
        throw new UnsupportedError(`annotation '@${name.text}' takes no arguments`, name.span);
      }
      skipNewlines();
    }
    return names;
  };

  const parsePostfix = (base: CstExpression): CstExpression => {
    let current = base;
    for (;;) {
      if (isOperator("(")) {
        const args = parseArguments();
        current = { kind: "call", callee: current, args, span: { start: current.span.start, end: current.span.end } };
        continue;
      }
      if (isOperator("[")) {
        advance();
        const expression = parseExpression();
        const closing = expectOperator("]");
        current = {
          kind: "index",
          object: current,
          index: expression,
          span: { start: current.span.start, end: closing.span.end },
        };
        continue;
      }
      if (isOperator(".")) {
        advance();
        const member = expectIdentifier(undefined);
        if (isOperator("(")) {
          const args = parseArguments();
          current = {
            kind: "memberCall",
            object: current,
            method: member.text,
            args,
            span: { start: current.span.start, end: current.span.end },
          };
        } else {
          current = {
            kind: "memberRef",
            object: current,
            member: member.text,
            span: { start: current.span.start, end: member.span.end },
          };
        }
        continue;
      }
      break;
    }
    return current;
  };

  const parsePrimary = (): CstExpression => {
    const token = peek();
    if (token === undefined) {
      throw new UnsupportedError("expected an expression");
    }
    if (token.kind === "intLiteral") {
      advance();
      return parsePostfix({ kind: "intLiteral", value: token.value ?? token.text, span: token.span });
    }
    if (token.kind === "floatLiteral") {
      advance();
      return parsePostfix({ kind: "floatLiteral", value: token.value ?? token.text, span: token.span });
    }
    if (token.kind === "stringLiteral" || token.kind === "stringNameLiteral" || token.kind === "nodePathLiteral") {
      advance();
      const stringKind =
        token.kind === "stringNameLiteral" ? "stringName" : token.kind === "nodePathLiteral" ? "nodePath" : "string";
      return parsePostfix({ kind: "stringLiteral", value: token.value ?? "", stringKind, span: token.span });
    }
    const lambdaNameFollows =
      peek(1)?.kind === "identifier" && peek(2)?.kind === "operator" && peek(2)?.text === "(";
    if (
      token.kind === "identifier" &&
      token.text === "func" &&
      ((peek(1)?.kind === "operator" && peek(1)?.text === "(") || lambdaNameFollows)
    ) {
      const start = advance();
      let lambdaName: string | undefined;
      if (lambdaNameFollows) lambdaName = advance().text;
      const params = parseParamList();
      let returnType: TypeAnnotation | undefined;
      if (isOperator("->")) {
        advance();
        returnType = parseTypeAnnotation();
      }
      expectOperator(":");
      let body: readonly CstStatement[];
      if (peek()?.kind === "newline") {
        advance();
        body = parseIndentedBlock();
      } else {
        inlineStatementMode += 1;
        const statements: CstStatement[] = [];
        try {
          for (;;) {
            const next = peek();
            if (next === undefined) {
              break;
            }
            if (next.kind === "newline" || next.kind === "dedent" || next.kind === "eof") {
              break;
            }
            if (next.kind === "operator" && [")", "]", "}", ","].includes(next.text)) {
              break;
            }
            statements.push(parseStatement());
            while (isOperator(";")) {
              advance();
            }
          }
        } finally {
          inlineStatementMode -= 1;
        }
        if (statements.length === 0) {
          throw new UnsupportedError("expected a lambda body", start.span);
        }
        body = statements;
      }
      const end = bodyEnd(body, token.span).end;
      return parsePostfix({
        kind: "lambda",
        ...(lambdaName === undefined ? {} : { name: lambdaName }),
        params,
        returnType,
        body,
        span: { start: start.span.start, end },
      });
    }
    if (token.kind === "identifier") {
      advance();
      let base: CstExpression;
      if (token.text === "true" || token.text === "false") {
        base = { kind: "boolLiteral", value: token.text === "true", span: token.span };
      } else if (token.text === "null") {
        base = { kind: "nullLiteral", span: token.span };
      } else {
        base = { kind: "identifier", name: token.text, span: token.span };
      }
      return parsePostfix(base);
    }
    if (token.kind === "operator" && token.text === "(") {
      advance();
      const expression = parseExpression();
      const closing = expectOperator(")");
      return parsePostfix({ ...expression, span: { start: token.span.start, end: closing.span.end } });
    }
    if (token.kind === "operator" && token.text === "[") {
      advance();
      const items: CstExpression[] = [];
      if (!isOperator("]")) {
        for (;;) {
          items.push(parseExpression());
          if (isOperator(",")) {
            advance();
            if (isOperator("]")) {
              break;
            }
            continue;
          }
          break;
        }
      }
      const closing = expectOperator("]");
      return parsePostfix({ kind: "arrayLiteral", items, span: { start: token.span.start, end: closing.span.end } });
    }
    if (token.kind === "operator" && token.text === "{") {
      advance();
      const entries: { key: CstExpression; value: CstExpression }[] = [];
      if (!isOperator("}")) {
        for (;;) {
          const keyStart = peek();
          let key: CstExpression;
          if (
            keyStart?.kind === "identifier" &&
            peek(1)?.kind === "operator" &&
            peek(1)?.text === "="
          ) {
            advance();
            advance();
            key = { kind: "stringLiteral", value: keyStart.text, stringKind: "string", span: keyStart.span };
          } else {
            key = parseExpression();
            expectOperator(":");
          }
          const value = parseExpression();
          entries.push({ key, value });
          if (isOperator(",")) {
            advance();
            if (isOperator("}")) {
              break;
            }
            continue;
          }
          break;
        }
      }
      const closing = expectOperator("}");
      return parsePostfix({ kind: "dictLiteral", entries, span: { start: token.span.start, end: closing.span.end } });
    }
    throw new UnsupportedError(`unsupported primary token '${token.text}'`, token.span);
  };

  const PREC_CAST = 2;
  const PREC_TERNARY = 3;
  const PREC_LOGIC_OR = 4;
  const PREC_LOGIC_AND = 5;
  const PREC_LOGIC_NOT = 6;
  const PREC_CONTENT_TEST = 7;
  const PREC_COMPARISON = 8;
  const PREC_BIT_OR = 9;
  const PREC_BIT_XOR = 10;
  const PREC_BIT_AND = 11;
  const PREC_BIT_SHIFT = 12;
  const PREC_ADDITION = 13;
  const PREC_FACTOR = 14;
  const PREC_SIGN = 15;
  const PREC_BIT_NOT = 16;
  const PREC_TYPETEST = 18;
  const PREC_AWAIT = 19;

  const parsePrefix = (): CstExpression => {
    const token = peek();
    if (token === undefined) {
      throw new UnsupportedError("expected an expression");
    }
    if (token.kind === "identifier" && token.text === "await") {
      advance();
      const operand = parseExpression(PREC_AWAIT);
      return { kind: "unary", op: "await", operand, span: { start: token.span.start, end: operand.span.end } };
    }
    if (token.kind === "identifier" && token.text === "not") {
      advance();
      const operand = parseExpression(PREC_LOGIC_NOT);
      return { kind: "unary", op: "not", operand, span: { start: token.span.start, end: operand.span.end } };
    }
    if (token.kind === "operator" && token.text === "!") {
      advance();
      const operand = parseExpression(PREC_LOGIC_NOT);
      return { kind: "unary", op: "not", operand, span: { start: token.span.start, end: operand.span.end } };
    }
    if (token.kind === "operator" && (token.text === "-" || token.text === "+")) {
      const next = peek(1);
      const adjacent =
        next !== undefined &&
        token.span.end.line === next.span.start.line &&
        token.span.end.column === next.span.start.column;
      if (token.text === "-" && adjacent && (next?.kind === "intLiteral" || next?.kind === "floatLiteral")) {
        const raw = next.value ?? next.text;
        advance();
        advance();
        const span = { start: token.span.start, end: next.span.end };
        const literal: CstExpression =
          next.kind === "intLiteral"
            ? { kind: "intLiteral", value: raw, span: next.span }
            : { kind: "floatLiteral", value: raw, span: next.span };
        return { kind: "unary", op: "-", operand: literal, span };
      }
      advance();
      const operand = parseExpression(PREC_SIGN);
      return { kind: "unary", op: token.text, operand, span: { start: token.span.start, end: operand.span.end } };
    }
    if (token.kind === "operator" && token.text === "~") {
      advance();
      const operand = parseExpression(PREC_BIT_NOT);
      return { kind: "unary", op: "~", operand, span: { start: token.span.start, end: operand.span.end } };
    }
    return parsePrimary();
  };

  const infixOperator = (): { readonly op: string; readonly precedence: number; readonly width: number } | undefined => {
    const token = peek();
    if (token === undefined) return undefined;
    if (token.kind === "identifier") {
      if (token.text === "or") return { op: "or", precedence: PREC_LOGIC_OR, width: 1 };
      if (token.text === "and") return { op: "and", precedence: PREC_LOGIC_AND, width: 1 };
      if (token.text === "in") return { op: "in", precedence: PREC_CONTENT_TEST, width: 1 };
      if (token.text === "not" && peek(1)?.kind === "identifier" && peek(1)?.text === "in") {
        return { op: "not in", precedence: PREC_CONTENT_TEST, width: 2 };
      }
      if (token.text === "is") return { op: "is", precedence: PREC_TYPETEST, width: 1 };
      if (token.text === "as") return { op: "as", precedence: PREC_CAST, width: 1 };
      if (token.text === "if") return { op: "ternary", precedence: PREC_TERNARY, width: 1 };
      return undefined;
    }
    if (token.kind !== "operator") return undefined;
    switch (token.text) {
      case "||":
        return { op: "or", precedence: PREC_LOGIC_OR, width: 1 };
      case "&&":
        return { op: "and", precedence: PREC_LOGIC_AND, width: 1 };
      case "==":
      case "!=":
      case "<":
      case "<=":
      case ">":
      case ">=":
        return { op: token.text, precedence: PREC_COMPARISON, width: 1 };
      case "|":
        return { op: "|", precedence: PREC_BIT_OR, width: 1 };
      case "^":
        return { op: "^", precedence: PREC_BIT_XOR, width: 1 };
      case "&":
        return { op: "&", precedence: PREC_BIT_AND, width: 1 };
      case "<<":
      case ">>":
        return { op: token.text, precedence: PREC_BIT_SHIFT, width: 1 };
      case "+":
      case "-":
        return { op: token.text, precedence: PREC_ADDITION, width: 1 };
      case "*":
      case "/":
      case "%":
        return { op: token.text, precedence: PREC_FACTOR, width: 1 };
      case "**":
        return { op: "**", precedence: 17, width: 1 };
      default:
        return undefined;
    }
  };

  const parseExpression = (minPrecedence = 1): CstExpression => {
    let left = parsePrefix();
    for (;;) {
      const infix = infixOperator();
      if (infix === undefined || infix.precedence < minPrecedence) {
        return left;
      }
      if (infix.op === "is" || infix.op === "as") {
        advance();
        let negated = false;
        if (infix.op === "is" && isIdentifier("not")) {
          advance();
          negated = true;
        }
        const annotation = parseTypeAnnotation();
        const rightExpression: CstExpression = { kind: "typeExpression", annotation, span: annotation.span };
        const comparison: CstExpression = {
          kind: "binary",
          op: infix.op,
          left,
          right: rightExpression,
          span: { start: left.span.start, end: rightExpression.span.end },
        };
        left = negated
          ? { kind: "unary", op: "not", operand: comparison, span: comparison.span }
          : comparison;
        continue;
      }
      if (infix.op === "ternary") {
        advance();
        const condition = parseExpression(PREC_TERNARY);
        expectIdentifier("else");
        const whenFalse = parseExpression(PREC_TERNARY);
        left = {
          kind: "ternary",
          condition,
          whenTrue: left,
          whenFalse,
          span: { start: left.span.start, end: whenFalse.span.end },
        };
        continue;
      }
      if (infix.width === 2) {
        advance();
        advance();
      } else {
        advance();
      }
      const right = parseExpression(infix.precedence + 1);
      left = { kind: "binary", op: infix.op, left, right, span: { start: left.span.start, end: right.span.end } };
    }
  };

  const parseIndentedBlock = (): readonly CstStatement[] => {
    if (peek()?.kind !== "indent") {
      throw new UnsupportedError("expected an indented block", peek()?.span);
    }
    advance();
    const body: CstStatement[] = [];
    skipNewlines();
    while (peek()?.kind !== "dedent" && peek()?.kind !== "eof") {
      body.push(parseStatement());
      while (isOperator(";")) {
        advance();
        skipNewlines();
      }
      skipNewlines();
    }
    if (peek()?.kind !== "dedent") {
      throw new UnsupportedError("expected a dedent to close the block", peek()?.span);
    }
    advance();
    return body;
  };

  const parseSuite = (): readonly CstStatement[] => {
    expectOperator(":");
    if (peek()?.kind === "newline") {
      advance();
      return parseIndentedBlock();
    }
    const body: CstStatement[] = [];
    for (;;) {
      body.push(parseStatement());
      if (isOperator(";")) {
        advance();
        const next = peek();
        if (next?.kind === "newline" || next?.kind === "dedent" || next?.kind === "eof") {
          break;
        }
        continue;
      }
      break;
    }
    return body;
  };

  const parseVarDecl = (isStatic = false): CstStatement => {
    const start = advance();
    const name = expectIdentifier(undefined);
    let type: TypeAnnotation | undefined;
    let inferred = false;
    let initializer: CstExpression | undefined;
    let getter: readonly CstStatement[] | undefined;
    let setter: CstPropertySetter | undefined;
    let getterRef: string | undefined;
    let setterRef: string | undefined;
    let accessorEnd: SourceSpan["end"] | undefined;
    const isAccessorRefStart = (): boolean => {
      const first = peek();
      if (first?.kind !== "identifier" || (first.text !== "get" && first.text !== "set")) {
        return false;
      }
      const second = peek(1);
      return second?.kind === "operator" && second.text === "=";
    };
    const parseAccessorRef = (): void => {
      const keyword = peek();
      if (keyword?.kind !== "identifier" || (keyword.text !== "get" && keyword.text !== "set")) {
        throw new UnsupportedError("expected 'get' or 'set' in property block", keyword?.span);
      }
      advance();
      expectOperator("=");
      const ref = expectIdentifier(undefined);
      if (keyword.text === "get") {
        if (getter !== undefined || getterRef !== undefined) {
          throw new UnsupportedError("duplicate getter", keyword.span);
        }
        getterRef = ref.text;
      } else {
        if (setter !== undefined || setterRef !== undefined) {
          throw new UnsupportedError("duplicate setter", keyword.span);
        }
        setterRef = ref.text;
      }
      accessorEnd = ref.span.end;
    };
    const parseAccessorsAfterColon = (): void => {
      if (isAccessorRefStart()) {
        for (;;) {
          parseAccessorRef();
          if (isOperator(",")) {
            advance();
            continue;
          }
          break;
        }
        return;
      }
      if (peek()?.kind !== "newline") {
        throw new UnsupportedError("expected a newline after property ':'", peek()?.span);
      }
      advance();
      if (peek()?.kind !== "indent") {
        throw new UnsupportedError("expected an indented property block", peek()?.span);
      }
      advance();
      skipNewlines();
      while (peek()?.kind !== "dedent" && peek()?.kind !== "eof") {
        const member = peek();
        if (member?.kind === "identifier" && (member.text === "get" || member.text === "set")) {
          if (isAccessorRefStart()) {
            parseAccessorRef();
            if (isOperator(",")) {
              advance();
              if (!isAccessorRefStart()) {
                throw new UnsupportedError("expected 'get' or 'set' in property block", peek()?.span);
              }
              continue;
            }
          } else {
            advance();
            if (member.text === "get") {
              if (getter !== undefined || getterRef !== undefined) {
                throw new UnsupportedError("duplicate getter", member.span);
              }
              getter = parseSuite();
              accessorEnd = bodyEnd(getter, member.span).end;
            } else {
              expectOperator("(");
              const param = expectIdentifier(undefined);
              expectOperator(")");
              if (setter !== undefined || setterRef !== undefined) {
                throw new UnsupportedError("duplicate setter", member.span);
              }
              const body = parseSuite();
              setter = {
                param: param.text,
                body,
                span: { start: member.span.start, end: bodyEnd(body, param.span).end },
              };
              accessorEnd = setter.span.end;
            }
          }
        } else {
          throw new UnsupportedError("expected 'get' or 'set' in property block", member?.span);
        }
        while (isOperator(";")) {
          advance();
        }
        if (isOperator(",")) {
          advance();
          if (!isAccessorRefStart()) {
            throw new UnsupportedError("expected 'get' or 'set' in property block", peek()?.span);
          }
          continue;
        }
        skipNewlines();
      }
      if (peek()?.kind !== "dedent") {
        throw new UnsupportedError("expected a dedent to close the property block", peek()?.span);
      }
      advance();
    };
    if (isOperator(":=")) {
      advance();
      inferred = true;
      initializer = parseExpression();
    } else if (isOperator(":")) {
      advance();
      if (isOperator(":")) {
        throw new UnsupportedError("unexpected ':' in variable declaration", peek()?.span);
      }
      if (isAccessorRefStart() || peek()?.kind === "newline") {
        parseAccessorsAfterColon();
      } else {
        type = parseTypeAnnotation();
        if (isOperator("=")) {
          advance();
          initializer = parseExpression();
        }
        if (isOperator(":")) {
          advance();
          parseAccessorsAfterColon();
        }
      }
    } else if (isOperator("=")) {
      advance();
      initializer = parseExpression();
      if (isOperator(":")) {
        advance();
        parseAccessorsAfterColon();
      }
    }
    if (getterRef !== undefined && (setter !== undefined || (setterRef !== undefined && getter !== undefined))) {
      throw new UnsupportedError("property getters and setters must use the same notation", start.span);
    }
    if (setterRef !== undefined && getter !== undefined) {
      throw new UnsupportedError("property getters and setters must use the same notation", start.span);
    }
    if (getter !== undefined && setterRef !== undefined) {
      throw new UnsupportedError("property getters and setters must use the same notation", start.span);
    }
    const end =
      accessorEnd ??
      setter?.span.end ??
      (getter !== undefined ? bodyEnd(getter, name.span).end : initializer?.span.end ?? type?.span.end ?? name.span.end);
    expectEnd();
    return {
      kind: "varDecl",
      name: name.text,
      type,
      inferred,
      isStatic,
      initializer,
      getter,
      setter,
      ...(getterRef === undefined ? {} : { getterRef }),
      ...(setterRef === undefined ? {} : { setterRef }),
      span: { start: start.span.start, end },
    };
  };

  const parseConstDecl = (): CstStatement => {
    const start = advance();
    const name = expectIdentifier(undefined);
    let type: TypeAnnotation | undefined;
    let inferred = false;
    if (isOperator(":=")) {
      advance();
      inferred = true;
    } else if (isOperator(":")) {
      advance();
      type = parseTypeAnnotation();
      expectOperator("=");
    } else {
      expectOperator("=");
    }
    const initializer = parseExpression();
    const end = initializer.span.end;
    expectEnd();
    return { kind: "constDecl", name: name.text, type, inferred, initializer, span: { start: start.span.start, end } };
  };

  const parseIf = (): CstStatement => {
    const start = expectIdentifier("if");
    const branches: CstIfBranch[] = [];
    let condition = parseExpression();
    let body = parseSuite();
    branches.push({ condition, body, span: { start: start.span.start, end: bodyEnd(body, condition.span).end } });
    while (isIdentifier("elif")) {
      advance();
      condition = parseExpression();
      body = parseSuite();
      branches.push({ condition, body, span: { start: condition.span.start, end: bodyEnd(body, condition.span).end } });
    }
    let elseBody: readonly CstStatement[] | undefined;
    let end = bodyEnd(branches[branches.length - 1]?.body ?? [], condition.span).end;
    if (isIdentifier("else")) {
      advance();
      elseBody = parseSuite();
      end = bodyEnd(elseBody, condition.span).end;
    }
    return { kind: "if", branches, elseBody, span: { start: start.span.start, end } };
  };

  const parseWhile = (): CstStatement => {
    const start = expectIdentifier("while");
    const condition = parseExpression();
    const body = parseSuite();
    return { kind: "while", condition, body, span: { start: start.span.start, end: bodyEnd(body, condition.span).end } };
  };

  const parseFor = (): CstStatement => {
    const start = expectIdentifier("for");
    const variable = expectIdentifier(undefined);
    let variableType: TypeAnnotation | undefined;
    if (isOperator(":")) {
      advance();
      variableType = parseTypeAnnotation();
    }
    expectIdentifier("in");
    const iterable = parseExpression();
    const body = parseSuite();
    return {
      kind: "for",
      variable: variable.text,
      variableType,
      iterable,
      body,
      span: { start: start.span.start, end: bodyEnd(body, iterable.span).end },
    };
  };

  const parsePattern = (): CstPattern => {
    const token = peek();
    if (token === undefined) {
      throw new UnsupportedError("expected a match pattern");
    }
    if (token.kind === "operator" && token.text === "[") {
      const start = advance();
      const items: CstPattern[] = [];
      let rest = false;
      if (!isOperator("]")) {
        for (;;) {
          if (isOperator("..")) {
            advance();
            rest = true;
            if (isOperator(",")) {
              advance();
            }
            break;
          }
          items.push(parsePattern());
          if (isOperator(",")) {
            advance();
            if (isOperator("]")) {
              break;
            }
            continue;
          }
          break;
        }
      }
      const closing = expectOperator("]");
      return { kind: "array", items, rest, span: { start: start.span.start, end: closing.span.end } };
    }
    if (token.kind === "operator" && token.text === "{") {
      const start = advance();
      const entries: CstDictPatternEntry[] = [];
      let rest = false;
      if (!isOperator("}")) {
        for (;;) {
          if (isOperator("..")) {
            advance();
            rest = true;
            if (isOperator(",")) {
              advance();
            }
            break;
          }
          const key = parseExpression();
          let value: CstPattern | undefined;
          if (isOperator(":")) {
            advance();
            value = parsePattern();
          }
          entries.push({ key, value, span: { start: key.span.start, end: value?.span.end ?? key.span.end } });
          if (isOperator(",")) {
            advance();
            if (isOperator("}")) {
              break;
            }
            continue;
          }
          break;
        }
      }
      const closing = expectOperator("}");
      return { kind: "dict", entries, rest, span: { start: start.span.start, end: closing.span.end } };
    }
    if (token.kind === "identifier" && token.text === "var") {
      const start = advance();
      const name = expectIdentifier(undefined);
      return { kind: "variable", name: name.text, span: { start: start.span.start, end: name.span.end } };
    }
    if (token.kind === "identifier" && token.text === "_") {
      advance();
      return { kind: "wildcard", span: token.span };
    }
    const expression = parseExpression();
    return { kind: "expression", expression, span: expression.span };
  };

  const parseMatch = (): CstStatement => {
    const start = expectIdentifier("match");
    const subject = parseExpression();
    expectOperator(":");
    if (peek()?.kind !== "newline") {
      throw new UnsupportedError("expected a newline after match ':'", peek()?.span);
    }
    advance();
    if (peek()?.kind !== "indent") {
      throw new UnsupportedError("expected an indented match block", peek()?.span);
    }
    advance();
    const branches: CstMatchBranch[] = [];
    skipNewlines();
    while (peek()?.kind !== "dedent" && peek()?.kind !== "eof") {
      const branchStart = peek();
      const patterns: CstPattern[] = [];
      for (;;) {
        patterns.push(parsePattern());
        if (isOperator(",")) {
          advance();
          if (isOperator(":") || isIdentifier("when")) {
            break;
          }
          continue;
        }
        break;
      }
      let guard: CstExpression | undefined;
      if (isIdentifier("when")) {
        advance();
        guard = parseExpression();
      }
      const body = parseSuite();
      const lastPattern = patterns[patterns.length - 1];
      const branchSpanStart = branchStart?.span.start ?? start.span.start;
      const branchEnd = bodyEnd(body, guard?.span ?? lastPattern?.span ?? branchStart?.span ?? start.span).end;
      branches.push({
        patterns,
        guard,
        body,
        span: { start: branchSpanStart, end: branchEnd },
      });
      while (isOperator(";")) {
        advance();
        skipNewlines();
      }
      skipNewlines();
    }
    if (peek()?.kind !== "dedent") {
      throw new UnsupportedError("expected a dedent to close the match block", peek()?.span);
    }
    advance();
    const end = branches[branches.length - 1]?.span.end ?? subject.span.end;
    return { kind: "match", subject, branches, span: { start: start.span.start, end } };
  };

  const parseSimpleKeywordStatement = (): CstStatement => {
    const token = advance();
    expectEnd();
    switch (token.text) {
      case "break":
        return { kind: "break", span: token.span };
      case "continue":
        return { kind: "continue", span: token.span };
      case "pass":
        return { kind: "pass", span: token.span };
      case "breakpoint":
        return { kind: "pass", span: token.span };
      default:
        throw new UnsupportedError(`unsupported statement '${token.text}'`, token.span);
    }
  };

  const parseReturn = (): CstStatement => {
    const token = advance();
    let value: CstExpression | undefined;
    const next = peek();
    const inlineTerminator =
      inlineStatementMode > 0 && next?.kind === "operator" && [")", "]", "}", ","].includes(next.text);
    if (
      next?.kind !== "newline" &&
      next?.kind !== "dedent" &&
      next?.kind !== "eof" &&
      !(next?.kind === "operator" && next.text === ";") &&
      !inlineTerminator
    ) {
      value = parseExpression();
    }
    const end = value?.span.end ?? token.span.end;
    expectEnd();
    return { kind: "return", value, span: { start: token.span.start, end } };
  };

  const parseFuncDecl = (isStatic = false, isAbstract = false): CstFuncDecl => {
    const start = expectIdentifier("func");
    const name = expectIdentifier(undefined);
    const params = parseParamList();
    let returnType: TypeAnnotation | undefined;
    if (isOperator("->")) {
      advance();
      returnType = parseTypeAnnotation();
    }
    let body: readonly CstStatement[];
    let end: SourceSpan["end"];
    if (isAbstract) {
      if (isOperator(":")) {
        throw new UnsupportedError("abstract methods cannot have a body", peek()?.span);
      }
      expectEnd();
      body = [];
      end = returnType?.span.end ?? name.span.end;
    } else {
      body = parseSuite();
      end = bodyEnd(body, name.span).end;
    }
    return {
      kind: "funcDecl",
      name: name.text,
      params,
      returnType,
      isStatic,
      isAbstract,
      body,
      span: { start: start.span.start, end },
    };
  };

  const parseSignalDecl = (): CstSignalDecl => {
    const start = expectIdentifier("signal");
    const name = expectIdentifier(undefined);
    let params: readonly CstParam[] = [];
    if (isOperator("(")) {
      params = parseParamList();
    }
    const end = params.length > 0 ? (params[params.length - 1]?.span.end ?? name.span.end) : name.span.end;
    expectEnd();
    return { kind: "signalDecl", name: name.text, params, span: { start: start.span.start, end } };
  };

  const parseEnumDecl = (): CstEnumDecl => {
    const start = expectIdentifier("enum");
    const name = isOperator("{") ? undefined : expectIdentifier(undefined).text;
    expectOperator("{");
    const values: CstEnumMember[] = [];
    while (!isOperator("}")) {
      const memberName = expectIdentifier(undefined);
      let value: CstExpression | undefined;
      if (isOperator("=")) {
        advance();
        value = parseExpression();
      }
      const end = value?.span.end ?? memberName.span.end;
      values.push({ name: memberName.text, value, span: { start: memberName.span.start, end } });
      if (isOperator(",")) {
        advance();
        if (isOperator("}")) {
          break;
        }
        continue;
      }
      break;
    }
    const closing = expectOperator("}");
    expectEnd();
    return { kind: "enumDecl", name, values, span: { start: start.span.start, end: closing.span.end } };
  };

  const parseClassBody = (): readonly CstStatement[] => {
    expectOperator(":");
    if (peek()?.kind !== "newline") {
      throw new UnsupportedError("expected a newline after class declaration", peek()?.span);
    }
    advance();
    if (peek()?.kind !== "indent") {
      throw new UnsupportedError("expected an indented class body", peek()?.span);
    }
    advance();
    const body: CstStatement[] = [];
    skipNewlines();
    while (peek()?.kind !== "dedent" && peek()?.kind !== "eof") {
      const annotations = parseAnnotations();
      const isAbstract = annotations.includes("abstract");
      const token = peek();
      if (token?.kind !== "identifier") {
        throw new UnsupportedError("unsupported class member", token?.span);
      }
      const memberKeyword = token.text === "static" ? peek(1) : token;
      const memberCategory =
        memberKeyword?.kind === "identifier" && memberKeyword.text === "var"
          ? "var"
          : memberKeyword?.kind === "identifier" && memberKeyword.text === "func"
            ? "func"
            : memberKeyword?.kind === "identifier" && memberKeyword.text === "class"
              ? "class"
              : "statement";
      validateAnnotations(annotations, memberCategory, token.span);
      switch (token.text) {
        case "var":
          body.push(parseVarDecl());
          break;
        case "const":
          body.push(parseConstDecl());
          break;
        case "func":
          body.push(parseFuncDecl(false, isAbstract));
          break;
        case "class":
          body.push(parseClassDecl(isAbstract));
          break;
        case "enum":
          body.push(parseEnumDecl());
          break;
        case "signal":
          body.push(parseSignalDecl());
          break;
        case "pass":
          advance();
          expectEnd();
          break;
        case "static": {
          advance();
          const next = peek();
          if (next?.kind === "identifier" && next.text === "var") {
            body.push(parseVarDecl(true));
          } else if (next?.kind === "identifier" && next.text === "func") {
            body.push(parseFuncDecl(true, isAbstract));
          } else {
            throw new UnsupportedError("static must be followed by var or func", next?.span);
          }
          break;
        }
        default:
          throw new UnsupportedError(`unsupported class member '${token.text}'`, token.span);
      }
      while (isOperator(";")) {
        advance();
        skipNewlines();
      }
      skipNewlines();
    }
    if (peek()?.kind !== "dedent") {
      throw new UnsupportedError("expected a dedent to close the class body", peek()?.span);
    }
    advance();
    return body;
  };

  const parseDottedName = (): string => {
    let name = expectIdentifier(undefined).text;
    while (isOperator(".")) {
      advance();
      name += "." + expectIdentifier(undefined).text;
    }
    return name;
  };

  const parseClassDecl = (isAbstract = false): CstClassDecl => {
    const start = expectIdentifier("class");
    const name = expectIdentifier(undefined);
    let extendsName: string | undefined;
    if (isIdentifier("extends")) {
      advance();
      extendsName = parseDottedName();
    }
    const members = parseClassBody();
    return {
      kind: "classDecl",
      name: name.text,
      extendsName,
      isAbstract,
      members,
      span: { start: start.span.start, end: bodyEnd(members, name.span).end },
    };
  };

  const parseStatement = (): CstStatement => {
    const annotations = parseAnnotations();
    validateAnnotations(annotations, "statement", peek()?.span);
    const token = peek();
    if (token === undefined) {
      throw new UnsupportedError("expected a statement");
    }
    if (token.kind === "identifier") {
      switch (token.text) {
        case "var":
          return parseVarDecl();
        case "const":
          return parseConstDecl();
        case "if":
          return parseIf();
        case "while":
          return parseWhile();
        case "for":
          return parseFor();
        case "match":
          return parseMatch();
        case "break":
        case "continue":
        case "pass":
        case "breakpoint":
          return parseSimpleKeywordStatement();
        case "return":
          return parseReturn();
        case "func":
          throw new UnsupportedError("nested function definitions are outside P1", token.span);
      }
    }
    const expression = parseExpression();
    const next = peek();
    const assignmentOperators = ["=", "+=", "-=", "*=", "/=", "%=", "**=", "&=", "|=", "^=", "<<=", ">>="];
    if (next?.kind === "operator" && assignmentOperators.includes(next.text)) {
      if (expression.kind !== "identifier" && expression.kind !== "index" && expression.kind !== "memberRef") {
        throw new UnsupportedError("assignment target must be an identifier, index or member reference", expression.span);
      }
      advance();
      const value = parseExpression();
      const end = value.span.end;
      expectEnd();
      return { kind: "assignment", target: expression, op: next.text, value, span: { start: expression.span.start, end } };
    }
    expectEnd();
    return { kind: "expressionStatement", expression, span: expression.span };
  };

  const classes: CstClassDecl[] = [];
  const enums: CstEnumDecl[] = [];
  const functions: CstFuncDecl[] = [];
  const statements: CstStatement[] = [];
  let className: string | undefined;
  let extendsName: string | undefined;
  let sourceAbstract = false;
  skipNewlines();
  while (peek()?.kind !== "eof") {
    if (peek()?.kind === "dedent" || peek()?.kind === "indent") {
      throw new UnsupportedError("unexpected indentation", peek()?.span);
    }
    const topAnnotations = parseAnnotations();
    const topIsAbstract = topAnnotations.includes("abstract");
    const topToken = peek();
    const topKeyword = topToken?.kind === "identifier" && topToken.text === "static" ? peek(1) : topToken;
    const topCategory =
      topToken?.kind === "identifier" && (topToken.text === "class_name" || topToken.text === "extends")
        ? "header"
        : topKeyword?.kind === "identifier" && topKeyword.text === "class"
          ? "class"
          : topKeyword?.kind === "identifier" && topKeyword.text === "func"
            ? "func"
            : topKeyword?.kind === "identifier" && topKeyword.text === "var"
              ? "var"
              : "statement";
    validateAnnotations(topAnnotations, topCategory, topToken?.span);
    if (topIsAbstract && (isIdentifier("class_name") || isIdentifier("extends"))) {
      sourceAbstract = true;
    }
    if (isIdentifier("static")) {
      advance();
      const next = peek();
      if (next?.kind === "identifier" && next.text === "var") {
        statements.push(parseVarDecl(true));
      } else if (next?.kind === "identifier" && next.text === "func") {
        if (topIsAbstract && !sourceAbstract) {
          throw new UnsupportedError("abstract functions are only supported inside abstract classes", next.span);
        }
        functions.push(parseFuncDecl(true, topIsAbstract));
      } else {
        throw new UnsupportedError("static must be followed by var or func", next?.span);
      }
    } else if (isIdentifier("class_name")) {
      advance();
      className = expectIdentifier(undefined).text;
      if (isIdentifier("extends")) {
        advance();
        extendsName = parseDottedName();
      }
      expectEnd();
    } else if (isIdentifier("extends")) {
      advance();
      extendsName = parseDottedName();
      expectEnd();
    } else if (isIdentifier("class")) {
      classes.push(parseClassDecl(topIsAbstract));
    } else if (isIdentifier("enum")) {
      enums.push(parseEnumDecl());
    } else if (isIdentifier("signal")) {
      statements.push(parseSignalDecl());
    } else if (isIdentifier("func")) {
      if (topIsAbstract && !sourceAbstract) {
        throw new UnsupportedError("abstract functions are only supported inside abstract classes", peek()?.span);
      }
      functions.push(parseFuncDecl(false, topIsAbstract));
    } else {
      statements.push(parseStatement());
    }
    while (isOperator(";")) {
      advance();
      skipNewlines();
    }
    skipNewlines();
  }

  const eof = tokens[tokens.length - 1];
  const fallback: SourceSpan = eof?.span ?? { start: { line: 1, column: 1 }, end: { line: 1, column: 1 } };
  const all: readonly CstStatement[] = [...classes, ...enums, ...functions, ...statements];
  const span = all.length === 0 ? fallback : { start: all[0]?.span.start ?? fallback.start, end: all[all.length - 1]?.span.end ?? fallback.end };
  return { kind: "sourceFile", className, extendsName, isAbstract: sourceAbstract, classes, enums, functions, statements, span };
}

export function parseSources(sources: readonly string[]): readonly CstSourceFile[] {
  return sources.map((source) => parse(tokenize(source)));
}
