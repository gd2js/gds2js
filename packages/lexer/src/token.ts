import type { SourceSpan } from "@gd2js/common";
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
