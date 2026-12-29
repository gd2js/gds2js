import type { IrExpression } from "../types.ts";
import type { SourceSpan } from "@gd2js/common";
export function valueCopy(value: IrExpression, span: SourceSpan): IrExpression {
  if (value.type !== "math") {
    return value;
  }
  return { kind: "copy", value, type: value.type, container: value.container, span };
}
