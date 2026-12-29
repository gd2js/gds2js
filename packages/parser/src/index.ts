import { UnsupportedError, type SourceSpan } from "@gd2js/common";
import { tokenize, type Token } from "@gd2js/lexer";

export interface TypeAnnotation {
  readonly name: string;
  readonly args: readonly TypeAnnotation[];
  readonly span: SourceSpan;
}

export type CstExpression =
  | CstIntLiteral
  | CstFloatLiteral
  | CstStringLiteral
  | CstBoolLiteral
  | CstNullLiteral
  | CstIdentifier
  | CstCall
  | CstArrayLiteral
  | CstDictLiteral
  | CstIndex
  | CstMemberCall
  | CstMemberRef
  | CstLambda
  | CstUnary
  | CstBinary
  | CstTernary
  | CstTypeExpression;

export interface CstIntLiteral {
  readonly kind: "intLiteral";
  readonly value: string;
  readonly span: SourceSpan;
}

export interface CstFloatLiteral {
  readonly kind: "floatLiteral";
  readonly value: string;
  readonly span: SourceSpan;
}

export interface CstStringLiteral {
  readonly kind: "stringLiteral";
  readonly value: string;
  readonly stringKind: "string" | "stringName" | "nodePath";
  readonly span: SourceSpan;
}

export interface CstBoolLiteral {
  readonly kind: "boolLiteral";
  readonly value: boolean;
  readonly span: SourceSpan;
}

export interface CstNullLiteral {
  readonly kind: "nullLiteral";
  readonly span: SourceSpan;
}

export interface CstIdentifier {
  readonly kind: "identifier";
  readonly name: string;
  readonly span: SourceSpan;
}

export interface CstCall {
  readonly kind: "call";
  readonly callee: CstExpression;
  readonly args: readonly CstExpression[];
  readonly span: SourceSpan;
}

export interface CstArrayLiteral {
  readonly kind: "arrayLiteral";
  readonly items: readonly CstExpression[];
  readonly span: SourceSpan;
}

export interface CstDictEntry {
  readonly key: CstExpression;
  readonly value: CstExpression;
}

export interface CstDictLiteral {
  readonly kind: "dictLiteral";
  readonly entries: readonly CstDictEntry[];
  readonly span: SourceSpan;
}

export interface CstIndex {
  readonly kind: "index";
  readonly object: CstExpression;
  readonly index: CstExpression;
  readonly span: SourceSpan;
}

export interface CstMemberCall {
  readonly kind: "memberCall";
  readonly object: CstExpression;
  readonly method: string;
  readonly args: readonly CstExpression[];
  readonly span: SourceSpan;
}

export interface CstMemberRef {
  readonly kind: "memberRef";
  readonly object: CstExpression;
  readonly member: string;
  readonly span: SourceSpan;
}

export interface CstLambda {
  readonly kind: "lambda";
  readonly params: readonly CstParam[];
  readonly returnType: TypeAnnotation | undefined;
  readonly body: readonly CstStatement[];
  readonly span: SourceSpan;
}

export interface CstUnary {
  readonly kind: "unary";
  readonly op: string;
  readonly operand: CstExpression;
  readonly span: SourceSpan;
}

export interface CstBinary {
  readonly kind: "binary";
  readonly op: string;
  readonly left: CstExpression;
  readonly right: CstExpression;
  readonly span: SourceSpan;
}

export interface CstTernary {
  readonly kind: "ternary";
  readonly condition: CstExpression;
  readonly whenTrue: CstExpression;
  readonly whenFalse: CstExpression;
  readonly span: SourceSpan;
}

export interface CstTypeExpression {
  readonly kind: "typeExpression";
  readonly annotation: TypeAnnotation;
  readonly span: SourceSpan;
}

export type CstAssignmentTarget = CstIdentifier | CstIndex | CstMemberRef;

export type CstStatement =
  | CstExpressionStatement
  | CstAssignment
  | CstVarDecl
  | CstConstDecl
  | CstIf
  | CstWhile
  | CstFor
  | CstMatch
  | CstBreak
  | CstContinue
  | CstPass
  | CstReturn
  | CstFuncDecl
  | CstClassDecl
  | CstEnumDecl
  | CstSignalDecl;

export type CstPattern =
  | CstWildcardPattern
  | CstVariablePattern
  | CstExpressionPattern
  | CstArrayPattern
  | CstDictPattern;

export interface CstWildcardPattern {
  readonly kind: "wildcard";
  readonly span: SourceSpan;
}

export interface CstVariablePattern {
  readonly kind: "variable";
  readonly name: string;
  readonly span: SourceSpan;
}

export interface CstExpressionPattern {
  readonly kind: "expression";
  readonly expression: CstExpression;
  readonly span: SourceSpan;
}

export interface CstArrayPattern {
  readonly kind: "array";
  readonly items: readonly CstPattern[];
  readonly rest: boolean;
  readonly span: SourceSpan;
}

export interface CstDictPatternEntry {
  readonly key: CstExpression;
  readonly value: CstPattern | undefined;
  readonly span: SourceSpan;
}

export interface CstDictPattern {
  readonly kind: "dict";
  readonly entries: readonly CstDictPatternEntry[];
  readonly rest: boolean;
  readonly span: SourceSpan;
}

export interface CstMatchBranch {
  readonly patterns: readonly CstPattern[];
  readonly guard: CstExpression | undefined;
  readonly body: readonly CstStatement[];
  readonly span: SourceSpan;
}

export interface CstMatch {
  readonly kind: "match";
  readonly subject: CstExpression;
  readonly branches: readonly CstMatchBranch[];
  readonly span: SourceSpan;
}

export interface CstExpressionStatement {
  readonly kind: "expressionStatement";
  readonly expression: CstExpression;
  readonly span: SourceSpan;
}

export interface CstAssignment {
  readonly kind: "assignment";
  readonly target: CstAssignmentTarget;
  readonly op: string;
  readonly value: CstExpression;
  readonly span: SourceSpan;
}

export interface CstPropertySetter {
  readonly param: string;
  readonly body: readonly CstStatement[];
  readonly span: SourceSpan;
}

export interface CstVarDecl {
  readonly kind: "varDecl";
  readonly name: string;
  readonly type: TypeAnnotation | undefined;
  readonly inferred: boolean;
  readonly isStatic: boolean;
  readonly initializer: CstExpression | undefined;
  readonly getter: readonly CstStatement[] | undefined;
  readonly setter: CstPropertySetter | undefined;
  readonly getterRef?: string;
  readonly setterRef?: string;
  readonly span: SourceSpan;
}

export interface CstConstDecl {
  readonly kind: "constDecl";
  readonly name: string;
  readonly type: TypeAnnotation | undefined;
  readonly inferred: boolean;
  readonly initializer: CstExpression;
  readonly span: SourceSpan;
}

export interface CstIfBranch {
  readonly condition: CstExpression;
  readonly body: readonly CstStatement[];
  readonly span: SourceSpan;
}

export interface CstIf {
  readonly kind: "if";
  readonly branches: readonly CstIfBranch[];
  readonly elseBody: readonly CstStatement[] | undefined;
  readonly span: SourceSpan;
}

export interface CstWhile {
  readonly kind: "while";
  readonly condition: CstExpression;
  readonly body: readonly CstStatement[];
  readonly span: SourceSpan;
}

export interface CstFor {
  readonly kind: "for";
  readonly variable: string;
  readonly variableType: TypeAnnotation | undefined;
  readonly iterable: CstExpression;
  readonly body: readonly CstStatement[];
  readonly span: SourceSpan;
}

export interface CstBreak {
  readonly kind: "break";
  readonly span: SourceSpan;
}

export interface CstContinue {
  readonly kind: "continue";
  readonly span: SourceSpan;
}

export interface CstPass {
  readonly kind: "pass";
  readonly span: SourceSpan;
}

export interface CstReturn {
  readonly kind: "return";
  readonly value: CstExpression | undefined;
  readonly span: SourceSpan;
}

export interface CstParam {
  readonly name: string;
  readonly type: TypeAnnotation | undefined;
  readonly defaultValue: CstExpression | undefined;
  readonly rest?: boolean;
  readonly span: SourceSpan;
}

export interface CstFuncDecl {
  readonly kind: "funcDecl";
  readonly name: string;
  readonly params: readonly CstParam[];
  readonly returnType: TypeAnnotation | undefined;
  readonly isStatic: boolean;
  readonly isAbstract: boolean;
  readonly body: readonly CstStatement[];
  readonly span: SourceSpan;
}

export interface CstClassDecl {
  readonly kind: "classDecl";
  readonly name: string;
  readonly extendsName: string | undefined;
  readonly isAbstract: boolean;
  readonly members: readonly CstStatement[];
  readonly span: SourceSpan;
}

export interface CstEnumMember {
  readonly name: string;
  readonly value: CstExpression | undefined;
  readonly span: SourceSpan;
}

export interface CstEnumDecl {
  readonly kind: "enumDecl";
  readonly name: string | undefined;
  readonly values: readonly CstEnumMember[];
  readonly span: SourceSpan;
}

export interface CstSignalDecl {
  readonly kind: "signalDecl";
  readonly name: string;
  readonly params: readonly CstParam[];
  readonly span: SourceSpan;
}

export interface CstSourceFile {
  readonly kind: "sourceFile";
  readonly className: string | undefined;
  readonly extendsName: string | undefined;
  readonly isAbstract: boolean;
  readonly classes: readonly CstClassDecl[];
  readonly enums: readonly CstEnumDecl[];
  readonly functions: readonly CstFuncDecl[];
  readonly statements: readonly CstStatement[];
  readonly span: SourceSpan;
}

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
        let defaultValue: CstExpression | undefined;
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
        const end = defaultValue?.span.end ?? type?.span.end ?? paramName.span.end;
        params.push({
          name: paramName.text,
          type,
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

  const parseAnnotations = (): readonly string[] => {
    const names: string[] = [];
    while (isOperator("@")) {
      advance();
      const name = expectIdentifier(undefined);
      names.push(name.text);
      if (isOperator("(")) {
        parseArguments();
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
      if (lambdaNameFollows) advance();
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

  const parseUnary = (): CstExpression => {
    const token = peek();
    if (token?.kind === "identifier" && token.text === "await") {
      advance();
      const operand = parseUnary();
      return { kind: "unary", op: "await", operand, span: { start: token.span.start, end: operand.span.end } };
    }
    if (token?.kind === "operator" && (token.text === "-" || token.text === "+" || token.text === "~")) {
      advance();
      const operand = parseUnary();
      return { kind: "unary", op: token.text, operand, span: { start: token.span.start, end: operand.span.end } };
    }
    return parsePrimary();
  };

  const parsePower = (): CstExpression => {
    let left = parseUnary();
    while (isOperator("**")) {
      advance();
      const right = parseUnary();
      left = { kind: "binary", op: "**", left, right, span: { start: left.span.start, end: right.span.end } };
    }
    return left;
  };

  const parseMultiplicative = (): CstExpression => {
    let left = parsePower();
    while (peek()?.kind === "operator" && ["*", "/", "%"].includes(peek()?.text ?? "")) {
      const op = advance();
      const right = parsePower();
      left = { kind: "binary", op: op.text, left, right, span: { start: left.span.start, end: right.span.end } };
    }
    return left;
  };

  const parseAdditive = (): CstExpression => {
    let left = parseMultiplicative();
    while (peek()?.kind === "operator" && (peek()?.text === "+" || peek()?.text === "-")) {
      const op = advance();
      const right = parseMultiplicative();
      left = { kind: "binary", op: op.text, left, right, span: { start: left.span.start, end: right.span.end } };
    }
    return left;
  };

  const parseShift = (): CstExpression => {
    let left = parseAdditive();
    while (peek()?.kind === "operator" && (peek()?.text === "<<" || peek()?.text === ">>")) {
      const op = advance();
      const right = parseAdditive();
      left = { kind: "binary", op: op.text, left, right, span: { start: left.span.start, end: right.span.end } };
    }
    return left;
  };

  const parseBitAnd = (): CstExpression => {
    let left = parseShift();
    while (isOperator("&")) {
      advance();
      const right = parseShift();
      left = { kind: "binary", op: "&", left, right, span: { start: left.span.start, end: right.span.end } };
    }
    return left;
  };

  const parseBitXor = (): CstExpression => {
    let left = parseBitAnd();
    while (isOperator("^")) {
      advance();
      const right = parseBitAnd();
      left = { kind: "binary", op: "^", left, right, span: { start: left.span.start, end: right.span.end } };
    }
    return left;
  };

  const parseBitOr = (): CstExpression => {
    let left = parseBitXor();
    while (isOperator("|")) {
      advance();
      const right = parseBitXor();
      left = { kind: "binary", op: "|", left, right, span: { start: left.span.start, end: right.span.end } };
    }
    return left;
  };

  const parseComparison = (): CstExpression => {
    let left = parseBitOr();
    for (;;) {
      const token = peek();
      const isComparison = token?.kind === "operator" && ["==", "!=", "<", "<=", ">", ">="].includes(token.text);
      const isTypeOperator = token?.kind === "identifier" && (token.text === "is" || token.text === "as");
      const isIn = token?.kind === "identifier" && token.text === "in";
      const isNotIn =
        token?.kind === "identifier" &&
        token.text === "not" &&
        peek(1)?.kind === "identifier" &&
        peek(1)?.text === "in";
      if (!isComparison && !isTypeOperator && !isIn && !isNotIn) {
        break;
      }
      const op = advance();
      if (isTypeOperator) {
        const negated = op.text === "is" && isIdentifier("not");
        if (negated) advance();
        const annotation = parseTypeAnnotation();
        const rightExpression: CstExpression = { kind: "typeExpression", annotation, span: annotation.span };
        const comparison: CstExpression = {
          kind: "binary",
          op: op.text,
          left,
          right: rightExpression,
          span: { start: left.span.start, end: rightExpression.span.end },
        };
        left = negated
          ? { kind: "unary", op: "not", operand: comparison, span: comparison.span }
          : comparison;
        continue;
      }
      if (isNotIn) {
        advance();
      }
      const right = parseBitOr();
      left = {
        kind: "binary",
        op: isNotIn ? "not in" : op.text,
        left,
        right,
        span: { start: left.span.start, end: right.span.end },
      };
    }
    return left;
  };

  const parseNot = (): CstExpression => {
    if (isIdentifier("not") || isOperator("!")) {
      const token = advance();
      const operand = parseNot();
      return { kind: "unary", op: "not", operand, span: { start: token.span.start, end: operand.span.end } };
    }
    return parseComparison();
  };

  const parseAnd = (): CstExpression => {
    let left = parseNot();
    while (isIdentifier("and") || isOperator("&&")) {
      advance();
      const right = parseNot();
      left = { kind: "binary", op: "and", left, right, span: { start: left.span.start, end: right.span.end } };
    }
    return left;
  };

  const parseOr = (): CstExpression => {
    let left = parseAnd();
    while (isIdentifier("or") || isOperator("||")) {
      advance();
      const right = parseAnd();
      left = { kind: "binary", op: "or", left, right, span: { start: left.span.start, end: right.span.end } };
    }
    return left;
  };

  const parseExpression = (): CstExpression => {
    const whenTrue = parseOr();
    if (isIdentifier("if")) {
      advance();
      const condition = parseOr();
      expectIdentifier("else");
      const whenFalse = parseExpression();
      return {
        kind: "ternary",
        condition,
        whenTrue,
        whenFalse,
        span: { start: whenTrue.span.start, end: whenFalse.span.end },
      };
    }
    return whenTrue;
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
    parseAnnotations();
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
