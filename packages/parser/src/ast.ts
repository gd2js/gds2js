import type { SourceSpan } from "@gd2js/common";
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
  readonly name?: string;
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
  readonly inferred?: boolean;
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
