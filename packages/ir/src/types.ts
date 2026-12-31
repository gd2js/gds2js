import type { SourceSpan } from "@gd2js/common";
export type IrPackedKind = "string" | "int32" | "float32" | "byte" | "int64" | "float64" | "vector2" | "vector3" | "vector4" | "color";
export type IrMathKind =
  | "vector2"
  | "vector2i"
  | "vector3"
  | "vector3i"
  | "vector4"
  | "vector4i"
  | "rect2"
  | "rect2i"
  | "transform2d"
  | "transform3d"
  | "basis"
  | "aabb"
  | "projection"
  | "color"
  | "plane"
  | "quaternion";
export type IrType =
  | "int"
  | "float"
  | "string"
  | "stringName"
  | "nodePath"
  | "bool"
  | "null"
  | "void"
  | "variant"
  | "array"
  | "dict"
  | "file"
  | "dir"
  | "class"
  | "enum"
  | "callable"
  | "signal"
  | "packed"
  | "math";
export interface ContainerTypeInfo {
  readonly elementType: IrType | undefined;
  readonly keyType: IrType | undefined;
  readonly valueType: IrType | undefined;
  readonly elementContainer?: ContainerTypeInfo;
  readonly keyContainer?: ContainerTypeInfo;
  readonly valueContainer?: ContainerTypeInfo;
  readonly className?: string;
  readonly enumName?: string;
  readonly callableParams?: readonly IrType[];
  readonly callableParamContainers?: readonly ContainerTypeInfo[];
  readonly callableParamNames?: readonly string[];
  readonly callableRequired?: number;
  readonly callableRest?: boolean;
  readonly callableReturn?: IrType;
  readonly callableReturnContainer?: ContainerTypeInfo;
  readonly dictInferred?: boolean;
  readonly arrayInferred?: boolean;
  readonly packedKind?: IrPackedKind;
  readonly mathKind?: IrMathKind;
  readonly rid?: boolean;
}
export interface IrExpressionBase {
  readonly type: IrType;
  readonly container: ContainerTypeInfo;
  readonly span: SourceSpan;
}
export type IrExpression =
  | IrIntLiteral
  | IrFloatLiteral
  | IrStringLiteral
  | IrBoolLiteral
  | IrNullLiteral
  | IrVariableRef
  | IrCall
  | IrArrayLiteral
  | IrMathList
  | IrDictLiteral
  | IrIndex
  | IrMemberCall
  | IrMemberRef
  | IrLambda
  | IrCallableRef
  | IrBox
  | IrCopy
  | IrConvert
  | IrUnary
  | IrBinary
  | IrTernary;
export interface IrIntLiteral extends IrExpressionBase {
  readonly kind: "intLiteral";
  readonly type: "int";
  readonly value: number;
  readonly bigValue?: string;
}
export interface IrFloatLiteral extends IrExpressionBase {
  readonly kind: "floatLiteral";
  readonly type: "float";
  readonly value: number;
}
export interface IrStringLiteral extends IrExpressionBase {
  readonly kind: "stringLiteral";
  readonly type: "string" | "stringName" | "nodePath";
  readonly value: string;
}
export interface IrBoolLiteral extends IrExpressionBase {
  readonly kind: "boolLiteral";
  readonly type: "bool";
  readonly value: boolean;
}
export interface IrNullLiteral extends IrExpressionBase {
  readonly kind: "nullLiteral";
  readonly type: "null";
}
export interface IrVariableRef extends IrExpressionBase {
  readonly kind: "variableRef";
  readonly name: string;
  readonly slot: number;
  readonly staticOwner?: string;
}
export interface IrCall extends IrExpressionBase {
  readonly kind: "call";
  readonly callee: string;
  readonly args: readonly IrExpression[];
  readonly builtin: boolean;
}
export interface IrArrayLiteral extends IrExpressionBase {
  readonly kind: "arrayLiteral";
  readonly items: readonly IrExpression[];
  readonly type: "array";
}
export interface IrMathList extends IrExpressionBase {
  readonly kind: "mathList";
  readonly items: readonly IrExpression[];
  readonly type: "array";
}
export interface IrDictEntry {
  readonly key: IrExpression;
  readonly value: IrExpression;
}
export interface IrDictLiteral extends IrExpressionBase {
  readonly kind: "dictLiteral";
  readonly entries: readonly IrDictEntry[];
  readonly type: "dict";
}
export interface IrIndex extends IrExpressionBase {
  readonly kind: "index";
  readonly object: IrExpression;
  readonly index: IrExpression;
}
export interface IrMemberCall extends IrExpressionBase {
  readonly kind: "memberCall";
  readonly object: IrExpression;
  readonly method: string;
  readonly args: readonly IrExpression[];
}
export interface IrMemberRef extends IrExpressionBase {
  readonly kind: "memberRef";
  readonly object: IrExpression;
  readonly member: string;
}
export interface IrCapture {
  readonly name: string;
  readonly type: IrType;
  readonly container: ContainerTypeInfo;
}
export interface IrLambda extends IrExpressionBase {
  readonly kind: "lambda";
  readonly name?: string;
  readonly type: "callable";
  readonly params: readonly IrParam[];
  readonly returnType: IrType;
  readonly returnContainer: ContainerTypeInfo;
  readonly body: readonly IrStatement[];
  readonly captures?: readonly IrCapture[];
}
export interface IrCallableRef extends IrExpressionBase {
  readonly kind: "callableRef";
  readonly name: string;
  readonly params: readonly IrParam[];
  readonly returnType: IrType;
  readonly className?: string;
  readonly receiver?: IrExpression;
  readonly type: "callable";
}
export interface IrBox extends IrExpressionBase {
  readonly kind: "box";
  readonly value: IrExpression;
  readonly sourceType: IrType;
  readonly type: "variant";
}
export interface IrCopy extends IrExpressionBase {
  readonly kind: "copy";
  readonly value: IrExpression;
}
export interface IrConvert extends IrExpressionBase {
  readonly kind: "convert";
  readonly value: IrExpression;
  readonly fromType: IrType;
  readonly type: "int" | "float";
}
export interface IrUnary extends IrExpressionBase {
  readonly kind: "unary";
  readonly op: string;
  readonly operand: IrExpression;
}
export interface IrBinary extends IrExpressionBase {
  readonly kind: "binary";
  readonly op: string;
  readonly left: IrExpression;
  readonly right: IrExpression;
}
export interface IrTernary extends IrExpressionBase {
  readonly kind: "ternary";
  readonly condition: IrExpression;
  readonly whenTrue: IrExpression;
  readonly whenFalse: IrExpression;
}
export type IrAssignmentTarget =
  | { readonly kind: "variable"; readonly name: string; readonly slot: number; readonly staticOwner?: string }
  | { readonly kind: "index"; readonly object: IrExpression; readonly index: IrExpression }
  | {
      readonly kind: "member";
      readonly object: IrExpression;
      readonly member: string;
      readonly type: IrType;
      readonly container: ContainerTypeInfo;
    };
export type IrStatement =
  | IrExpressionStatement
  | IrAssignment
  | IrVarDecl
  | IrConstDecl
  | IrIf
  | IrWhile
  | IrFor
  | IrBreak
  | IrContinue
  | IrPass
  | IrReturn;
export interface IrExpressionStatement {
  readonly kind: "expressionStatement";
  readonly expression: IrExpression;
  readonly span: SourceSpan;
}
export interface IrAssignment {
  readonly kind: "assignment";
  readonly target: IrAssignmentTarget;
  readonly value: IrExpression;
  readonly span: SourceSpan;
}
export interface IrVarDecl {
  readonly kind: "varDecl";
  readonly name: string;
  readonly slot: number;
  readonly type: IrType;
  readonly container: ContainerTypeInfo;
  readonly initializer: IrExpression | undefined;
  readonly global?: boolean;
  readonly constant?: boolean;
  readonly span: SourceSpan;
}
export interface IrConstDecl {
  readonly kind: "constDecl";
  readonly name: string;
  readonly slot: number;
  readonly type: IrType;
  readonly container: ContainerTypeInfo;
  readonly initializer: IrExpression;
  readonly span: SourceSpan;
}
export interface IrIfBranch {
  readonly condition: IrExpression;
  readonly body: readonly IrStatement[];
  readonly span: SourceSpan;
}
export interface IrIf {
  readonly kind: "if";
  readonly branches: readonly IrIfBranch[];
  readonly elseBody: readonly IrStatement[] | undefined;
  readonly span: SourceSpan;
}
export interface IrWhile {
  readonly kind: "while";
  readonly condition: IrExpression;
  readonly body: readonly IrStatement[];
  readonly span: SourceSpan;
}
export interface IrFor {
  readonly kind: "for";
  readonly variable: string;
  readonly slot: number;
  readonly variableType: IrType;
  readonly container: ContainerTypeInfo;
  readonly iterable: IrExpression;
  readonly body: readonly IrStatement[];
  readonly span: SourceSpan;
}
export interface IrBreak {
  readonly kind: "break";
  readonly span: SourceSpan;
}
export interface IrContinue {
  readonly kind: "continue";
  readonly span: SourceSpan;
}
export interface IrPass {
  readonly kind: "pass";
  readonly span: SourceSpan;
}
export interface IrReturn {
  readonly kind: "return";
  readonly value: IrExpression | undefined;
  readonly span: SourceSpan;
}
export interface IrParam {
  readonly name: string;
  readonly slot: number;
  readonly type: IrType;
  readonly container: ContainerTypeInfo;
  readonly defaultValue: IrExpression | undefined;
  readonly rest?: boolean;
  readonly span: SourceSpan;
}
export interface IrFunction {
  readonly kind: "function";
  readonly name: string;
  readonly params: readonly IrParam[];
  readonly returnType: IrType;
  readonly returnContainer: ContainerTypeInfo;
  readonly body: readonly IrStatement[];
  readonly override?: boolean;
  readonly static?: boolean;
  readonly abstract?: boolean;
  readonly span: SourceSpan;
}
export interface IrFunctionSignature {
  readonly name: string;
  readonly params: readonly IrParam[];
  readonly returnType: IrType;
  readonly returnContainer: ContainerTypeInfo;
  readonly span: SourceSpan;
}
export interface IrFieldDecl {
  readonly name: string;
  readonly type: IrType;
  readonly container: ContainerTypeInfo;
  readonly initializer: IrExpression | undefined;
  readonly static?: boolean;
  readonly constant?: boolean;
  readonly span: SourceSpan;
}
export interface IrEnumDecl {
  readonly name: string;
  readonly values: readonly { readonly name: string; readonly value: number }[];
  readonly span: SourceSpan;
}
export interface IrSignalDecl {
  readonly name: string;
  readonly span: SourceSpan;
}
export interface IrClassDecl {
  readonly name: string;
  readonly extendsName: string | undefined;
  readonly abstract?: boolean;
  readonly fields: readonly IrFieldDecl[];
  readonly methods: readonly IrFunction[];
  readonly enums: readonly IrEnumDecl[];
  readonly signals: readonly IrSignalDecl[];
  readonly classes: readonly IrClassDecl[];
  readonly span: SourceSpan;
}
export interface IrScriptVar {
  readonly name: string;
  readonly type: IrType;
  readonly container: ContainerTypeInfo;
  readonly initializer: IrExpression | undefined;
  readonly span: SourceSpan;
}
export interface IrProgram {
  readonly kind: "program";
  readonly classes: readonly IrClassDecl[];
  readonly enums: readonly IrEnumDecl[];
  readonly functions: readonly IrFunction[];
  readonly signals: readonly IrSignalDecl[];
  readonly scriptVars: readonly IrScriptVar[];
  readonly statements: readonly IrStatement[];
  readonly span: SourceSpan;
}

export const NO_CONTAINER: ContainerTypeInfo = { elementType: undefined, keyType: undefined, valueType: undefined };
