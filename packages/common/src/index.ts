export interface SourcePosition {
  readonly line: number;
  readonly column: number;
}

export interface SourceSpan {
  readonly start: SourcePosition;
  readonly end: SourcePosition;
}

function describe(span: SourceSpan | undefined): string {
  if (span === undefined) {
    return "";
  }
  return ` at ${span.start.line}:${span.start.column}`;
}

export class Gds2JsError extends Error {
  readonly span: SourceSpan | undefined;

  constructor(message: string, span?: SourceSpan) {
    super(`${message}${describe(span)}`);
    this.name = "Gds2JsError";
    this.span = span;
  }
}

export class UnsupportedError extends Gds2JsError {
  constructor(message: string, span?: SourceSpan) {
    super(message, span);
    this.name = "UnsupportedError";
  }
}
