import { UnsupportedError, type SourceSpan } from "@gd2js/common";
import type {
  CstConstDecl,
  CstEnumDecl,
  CstExpression,
  CstFuncDecl,
  CstParam,
  CstPattern,
  CstSignalDecl,
  CstSourceFile,
  CstStatement,
  CstVarDecl,
  TypeAnnotation,
} from "@gd2js/parser";

export type IrPackedKind = "string" | "int32" | "float32" | "byte" | "int64" | "float64" | "vector2" | "vector3" | "vector4" | "color";
export type IrMathKind = "vector2" | "vector2i" | "vector3" | "vector3i" | "vector4" | "vector4i" | "rect2" | "rect2i" | "color" | "plane" | "quaternion";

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
  readonly className?: string;
  readonly enumName?: string;
  readonly callableParams?: readonly IrType[];
  readonly callableParamNames?: readonly string[];
  readonly callableRequired?: number;
  readonly callableRest?: boolean;
  readonly callableReturn?: IrType;
  readonly packedKind?: IrPackedKind;
  readonly mathKind?: IrMathKind;
}

export const NO_CONTAINER: ContainerTypeInfo = { elementType: undefined, keyType: undefined, valueType: undefined };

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
  | IrUnary
  | IrBinary
  | IrTernary;

export interface IrIntLiteral extends IrExpressionBase {
  readonly kind: "intLiteral";
  readonly type: "int";
  readonly value: number;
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

export interface IrLambda extends IrExpressionBase {
  readonly kind: "lambda";
  readonly type: "callable";
  readonly params: readonly IrParam[];
  readonly returnType: IrType;
  readonly body: readonly IrStatement[];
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

export const GLOBAL_BUILTINS: readonly string[] = [
  "print",
  "assert",
  "range",
  "str",
  "Array",
  "Dictionary",
  "StringName",
  "NodePath",
  "int",
  "float",
  "typeof",
  "type_string",
  "is_same",
  "var_to_str",
  "str_to_var",
  "var_to_bytes",
  "bytes_to_var",
  "hash",
  "abs",
  "sign",
  "floor",
  "ceil",
  "round",
  "clamp",
  "min",
  "max",
  "pow",
  "sqrt",
  "lerp",
  "deg_to_rad",
  "rad_to_deg",
  "snapped",
  "is_nan",
  "is_inf",
  "randomize",
  "seed",
  "randi",
  "randf",
  "randi_range",
  "randf_range",
  "absf",
  "absi",
  "ceilf",
  "ceili",
  "floorf",
  "floori",
  "roundf",
  "roundi",
  "signf",
  "signi",
  "clampf",
  "clampi",
  "minf",
  "mini",
  "maxf",
  "maxi",
  "snappedf",
  "snappedi",
  "posmod",
  "fposmod",
  "wrap",
  "wrapf",
  "wrapi",
  "nearest_po2",
  "step_decimals",
  "sin",
  "cos",
  "tan",
  "asin",
  "acos",
  "atan",
  "atan2",
  "sinh",
  "cosh",
  "tanh",
  "asinh",
  "acosh",
  "atanh",
  "exp",
  "log",
  "lerpf",
  "inverse_lerp",
  "smoothstep",
  "move_toward",
  "remap",
  "pingpong",
  "ease",
  "bezier_interpolate",
  "bezier_derivative",
  "cubic_interpolate",
  "cubic_interpolate_angle",
  "cubic_interpolate_in_time",
  "cubic_interpolate_angle_in_time",
  "is_finite",
  "is_equal_approx",
  "is_zero_approx",
  "randfn",
  "printerr",
  "printraw",
  "prints",
  "printt",
  "PackedStringArray",
  "PackedInt32Array",
  "PackedFloat32Array",
  "PackedByteArray",
  "PackedInt64Array",
  "PackedFloat64Array",
  "PackedVector2Array",
  "PackedVector3Array",
  "PackedVector4Array",
  "PackedColorArray",
  "Vector2",
  "Vector2i",
  "Vector3",
  "Vector3i",
  "Vector4",
  "Vector4i",
  "Plane",
  "Quaternion",
  "Rect2",
  "Rect2i",
  "Color",
];
export const GLOBAL_CONSTANTS: readonly string[] = ["PI", "TAU", "INF", "NAN"];
export const GLOBAL_INT_CONSTANTS: Readonly<Record<string, number>> = {
  TYPE_NIL: 0,
  TYPE_BOOL: 1,
  TYPE_INT: 2,
  TYPE_FLOAT: 3,
  TYPE_STRING: 4,
  TYPE_VECTOR2: 5,
  TYPE_VECTOR2I: 6,
  TYPE_RECT2: 7,
  TYPE_RECT2I: 8,
  TYPE_VECTOR3: 9,
  TYPE_VECTOR3I: 10,
  TYPE_TRANSFORM2D: 11,
  TYPE_VECTOR4: 12,
  TYPE_VECTOR4I: 13,
  TYPE_PLANE: 14,
  TYPE_QUATERNION: 15,
  TYPE_AABB: 16,
  TYPE_BASIS: 17,
  TYPE_TRANSFORM3D: 18,
  TYPE_PROJECTION: 19,
  TYPE_COLOR: 20,
  TYPE_STRING_NAME: 21,
  TYPE_NODE_PATH: 22,
  TYPE_RID: 23,
  TYPE_OBJECT: 24,
  TYPE_CALLABLE: 25,
  TYPE_SIGNAL: 26,
  TYPE_DICTIONARY: 27,
  TYPE_ARRAY: 28,
  TYPE_PACKED_BYTE_ARRAY: 29,
  TYPE_PACKED_INT32_ARRAY: 30,
  TYPE_PACKED_INT64_ARRAY: 31,
  TYPE_PACKED_FLOAT32_ARRAY: 32,
  TYPE_PACKED_FLOAT64_ARRAY: 33,
  TYPE_PACKED_STRING_ARRAY: 34,
  TYPE_PACKED_VECTOR2_ARRAY: 35,
  TYPE_PACKED_VECTOR3_ARRAY: 36,
  TYPE_PACKED_COLOR_ARRAY: 37,
  TYPE_PACKED_VECTOR4_ARRAY: 38,
  TYPE_MAX: 39,
  EULER_ORDER_XYZ: 0,
  EULER_ORDER_XZY: 1,
  EULER_ORDER_YXZ: 2,
  EULER_ORDER_YZX: 3,
  EULER_ORDER_ZXY: 4,
  EULER_ORDER_ZYX: 5,
};
export const HOST_NAMESPACES: readonly string[] = ["FileAccess", "DirAccess", "OS", "Time", "JSON"];

export const PACKED_TYPE_NAMES: Readonly<Record<string, IrPackedKind>> = {
  PackedStringArray: "string",
  PackedInt32Array: "int32",
  PackedFloat32Array: "float32",
  PackedByteArray: "byte",
  PackedInt64Array: "int64",
  PackedFloat64Array: "float64",
  PackedVector2Array: "vector2",
  PackedVector3Array: "vector3",
  PackedVector4Array: "vector4",
  PackedColorArray: "color",
};

export const MATH_TYPE_NAMES: Readonly<Record<string, IrMathKind>> = {
  Vector2: "vector2",
  Vector2i: "vector2i",
  Vector3: "vector3",
  Vector3i: "vector3i",
  Vector4: "vector4",
  Vector4i: "vector4i",
  Plane: "plane",
  Quaternion: "quaternion",
  Rect2: "rect2",
  Rect2i: "rect2i",
  Color: "color",
};

export const FILE_MODE_VALUES: Readonly<Record<string, number>> = { READ: 1, WRITE: 2, READ_WRITE: 3 };
export const VECTOR_AXIS_VALUES: Readonly<Record<string, Readonly<Record<string, number>>>> = {
  Vector2: { AXIS_X: 0, AXIS_Y: 1 },
  Vector2i: { AXIS_X: 0, AXIS_Y: 1 },
  Vector3: { AXIS_X: 0, AXIS_Y: 1, AXIS_Z: 2 },
  Vector3i: { AXIS_X: 0, AXIS_Y: 1, AXIS_Z: 2 },
  Vector4: { AXIS_X: 0, AXIS_Y: 1, AXIS_Z: 2, AXIS_W: 3 },
  Vector4i: { AXIS_X: 0, AXIS_Y: 1, AXIS_Z: 2, AXIS_W: 3 },
};
export const VECTOR_CONSTANT_VALUES: Readonly<Record<string, Readonly<Record<string, readonly number[]>>>> = {
  Vector2: {
    ZERO: [0, 0],
    ONE: [1, 1],
    INF: [Number.POSITIVE_INFINITY, Number.POSITIVE_INFINITY],
    LEFT: [-1, 0],
    RIGHT: [1, 0],
    UP: [0, -1],
    DOWN: [0, 1],
  },
  Vector2i: {
    ZERO: [0, 0],
    ONE: [1, 1],
    MIN: [-2147483648, -2147483648],
    MAX: [2147483647, 2147483647],
    LEFT: [-1, 0],
    RIGHT: [1, 0],
    UP: [0, -1],
    DOWN: [0, 1],
  },
  Vector3: {
    ZERO: [0, 0, 0],
    ONE: [1, 1, 1],
    INF: [Number.POSITIVE_INFINITY, Number.POSITIVE_INFINITY, Number.POSITIVE_INFINITY],
    LEFT: [-1, 0, 0],
    RIGHT: [1, 0, 0],
    UP: [0, 1, 0],
    DOWN: [0, -1, 0],
    FORWARD: [0, 0, -1],
    BACK: [0, 0, 1],
    MODEL_LEFT: [1, 0, 0],
    MODEL_RIGHT: [-1, 0, 0],
    MODEL_TOP: [0, 1, 0],
    MODEL_BOTTOM: [0, -1, 0],
    MODEL_FRONT: [0, 0, 1],
    MODEL_REAR: [0, 0, -1],
  },
  Vector3i: {
    ZERO: [0, 0, 0],
    ONE: [1, 1, 1],
    MIN: [-2147483648, -2147483648, -2147483648],
    MAX: [2147483647, 2147483647, 2147483647],
    LEFT: [-1, 0, 0],
    RIGHT: [1, 0, 0],
    UP: [0, 1, 0],
    DOWN: [0, -1, 0],
    FORWARD: [0, 0, -1],
    BACK: [0, 0, 1],
  },
  Vector4: {
    ZERO: [0, 0, 0, 0],
    ONE: [1, 1, 1, 1],
    INF: [Number.POSITIVE_INFINITY, Number.POSITIVE_INFINITY, Number.POSITIVE_INFINITY, Number.POSITIVE_INFINITY],
  },
  Vector4i: {
    ZERO: [0, 0, 0, 0],
    ONE: [1, 1, 1, 1],
    MIN: [-2147483648, -2147483648, -2147483648, -2147483648],
    MAX: [2147483647, 2147483647, 2147483647, 2147483647],
  },
};
export const OS_SYSTEM_DIR_VALUES: Readonly<Record<string, number>> = {
  SYSTEM_DIR_DESKTOP: 0,
  SYSTEM_DIR_DCIM: 1,
  SYSTEM_DIR_DOCUMENTS: 2,
  SYSTEM_DIR_DOWNLOADS: 3,
  SYSTEM_DIR_MOVIES: 4,
  SYSTEM_DIR_MUSIC: 5,
  SYSTEM_DIR_PICTURES: 6,
  SYSTEM_DIR_RINGTONES: 7,
};

interface Binding {
  readonly slot: number;
  readonly type: IrType;
  readonly container: ContainerTypeInfo;
  readonly constant: boolean;
  readonly staticOwner?: string;
  readonly propertyGetter?: string;
  readonly propertySetter?: string;
  readonly propertyOwner?: string;
  readonly propertyGlobal?: boolean;
  emitName?: string;
}

interface PropertyAccessorInfo {
  readonly getter?: string;
  readonly setter?: string;
}

interface PatternBinding {
  readonly name: string;
  readonly initializer: IrExpression;
  readonly span: SourceSpan;
}

interface ClassInfo {
  readonly name: string;
  readonly path: string;
  readonly abstract: boolean;
  extendsName: string | undefined;
  readonly fieldTypes: Map<string, ResolvedType>;
  readonly staticFields: Set<string>;
  readonly constFields: Set<string>;
  readonly constValues: Map<string, IrExpression>;
  readonly propertyAccessors: Map<string, PropertyAccessorInfo>;
  readonly methods: Map<string, IrFunction>;
  readonly cstFields: readonly CstVarDecl[];
  readonly cstConsts: readonly CstConstDecl[];
  readonly cstMethods: readonly CstFuncDecl[];
  readonly cstEnums: readonly CstEnumDecl[];
  readonly cstSignals: readonly CstSignalDecl[];
  readonly span: SourceSpan;
}

interface ResolvedType {
  readonly type: IrType;
  readonly container: ContainerTypeInfo;
}

function isNumeric(type: IrType): boolean {
  return type === "int" || type === "float";
}

function packedKindOf(name: string, span: SourceSpan): IrPackedKind {
  const kind = PACKED_TYPE_NAMES[name];
  if (kind === undefined) {
    throw new UnsupportedError(`unknown packed array type '${name}'`, span);
  }
  return kind;
}

function packedContainer(kind: IrPackedKind): ContainerTypeInfo {
  return { elementType: undefined, keyType: undefined, valueType: undefined, packedKind: kind };
}

function packedMathKind(kind: IrPackedKind): IrMathKind | undefined {
  return kind === "vector2" || kind === "vector3" || kind === "vector4" || kind === "color" ? kind : undefined;
}

function packedElementType(kind: IrPackedKind): IrType {
  switch (kind) {
    case "string":
      return "string";
    case "float32":
    case "float64":
      return "float";
    case "int32":
    case "byte":
    case "int64":
      return "int";
    case "vector2":
    case "vector3":
    case "vector4":
    case "color":
      return "math";
  }
}

function packedElementResolved(kind: IrPackedKind): ResolvedType {
  const mathKind = packedMathKind(kind);
  if (mathKind !== undefined) {
    return { type: "math", container: mathContainer(mathKind) };
  }
  return { type: packedElementType(kind), container: NO_CONTAINER };
}

function packedAcceptsArgument(kind: IrPackedKind, argument: IrExpression | undefined): boolean {
  if (argument === undefined) {
    return false;
  }
  const mathKind = packedMathKind(kind);
  if (mathKind !== undefined) {
    return argument.type === "math" && argument.container.mathKind === mathKind;
  }
  return packedAcceptsElement(kind, argument.type);
}

function mathKindOf(name: string, span: SourceSpan): IrMathKind {
  const kind = MATH_TYPE_NAMES[name];
  if (kind === undefined) {
    throw new UnsupportedError(`unknown math value type '${name}'`, span);
  }
  return kind;
}

function mathContainer(kind: IrMathKind): ContainerTypeInfo {
  return { elementType: undefined, keyType: undefined, valueType: undefined, mathKind: kind };
}

interface MathField {
  readonly type: IrType;
  readonly container: ContainerTypeInfo;
}

function mathFields(kind: IrMathKind): Readonly<Record<string, MathField>> {
  switch (kind) {
    case "vector2":
      return {
        x: { type: "float", container: NO_CONTAINER },
        y: { type: "float", container: NO_CONTAINER },
      };
    case "vector2i":
      return {
        x: { type: "int", container: NO_CONTAINER },
        y: { type: "int", container: NO_CONTAINER },
      };
    case "vector3":
      return {
        x: { type: "float", container: NO_CONTAINER },
        y: { type: "float", container: NO_CONTAINER },
        z: { type: "float", container: NO_CONTAINER },
      };
    case "vector3i":
      return {
        x: { type: "int", container: NO_CONTAINER },
        y: { type: "int", container: NO_CONTAINER },
        z: { type: "int", container: NO_CONTAINER },
      };
    case "vector4":
      return {
        x: { type: "float", container: NO_CONTAINER },
        y: { type: "float", container: NO_CONTAINER },
        z: { type: "float", container: NO_CONTAINER },
        w: { type: "float", container: NO_CONTAINER },
      };
    case "vector4i":
      return {
        x: { type: "int", container: NO_CONTAINER },
        y: { type: "int", container: NO_CONTAINER },
        z: { type: "int", container: NO_CONTAINER },
        w: { type: "int", container: NO_CONTAINER },
      };
    case "plane":
      return {
        normal: { type: "math", container: mathContainer("vector3") },
        d: { type: "float", container: NO_CONTAINER },
        x: { type: "float", container: NO_CONTAINER },
        y: { type: "float", container: NO_CONTAINER },
        z: { type: "float", container: NO_CONTAINER },
      };
    case "quaternion":
      return {
        x: { type: "float", container: NO_CONTAINER },
        y: { type: "float", container: NO_CONTAINER },
        z: { type: "float", container: NO_CONTAINER },
        w: { type: "float", container: NO_CONTAINER },
      };
    case "rect2":
      return {
        position: { type: "math", container: mathContainer("vector2") },
        size: { type: "math", container: mathContainer("vector2") },
        end: { type: "math", container: mathContainer("vector2") },
      };
    case "rect2i":
      return {
        position: { type: "math", container: mathContainer("vector2i") },
        size: { type: "math", container: mathContainer("vector2i") },
        end: { type: "math", container: mathContainer("vector2i") },
      };
    case "color":
      return {
        r: { type: "float", container: NO_CONTAINER },
        g: { type: "float", container: NO_CONTAINER },
        b: { type: "float", container: NO_CONTAINER },
        a: { type: "float", container: NO_CONTAINER },
      };
  }
}

function isIntegerMathKind(kind: IrMathKind): boolean {
  return kind === "vector2i" || kind === "vector3i" || kind === "vector4i";
}

function isVectorMathKind(kind: IrMathKind): boolean {
  return kind === "vector2" || kind === "vector2i" || kind === "vector3" || kind === "vector3i" || kind === "vector4" || kind === "vector4i";
}

function isRectMathKind(kind: IrMathKind): boolean {
  return kind === "rect2" || kind === "rect2i";
}

function supportsMathOperators(kind: IrMathKind): boolean {
  return isVectorMathKind(kind) || kind === "color" || kind === "plane" || kind === "quaternion";
}

function valueCopy(value: IrExpression, span: SourceSpan): IrExpression {
  if (value.type !== "math") {
    return value;
  }
  return { kind: "copy", value, type: value.type, container: value.container, span };
}

function packedAcceptsElement(kind: IrPackedKind, type: IrType | undefined): boolean {
  if (type === undefined) return false;
  // Godot converts float elements by truncation for the integer packed arrays,
  // and ints to float for PackedFloat32Array. String arrays stay string-only.
  if (kind === "string") return type === "string";
  return type === "int" || type === "float";
}

function isPrimitive(type: IrType): boolean {
  return (
    type === "int" ||
    type === "float" ||
    type === "string" ||
    type === "stringName" ||
    type === "nodePath" ||
    type === "bool" ||
    type === "null" ||
    type === "variant"
  );
}

function sameType(left: IrExpression, rightType: IrType, rightContainer: ContainerTypeInfo): boolean {
  if (left.type !== rightType) {
    return false;
  }
  if (rightType === "array") {
    return left.container.elementType === rightContainer.elementType;
  }
  if (rightType === "dict") {
    return left.container.keyType === rightContainer.keyType && left.container.valueType === rightContainer.valueType;
  }
  if (rightType === "packed") {
    return left.container.packedKind === rightContainer.packedKind;
  }
  if (rightType === "math") {
    return left.container.mathKind === rightContainer.mathKind;
  }
  return true;
}

function hasValueReturn(body: readonly CstStatement[]): boolean {
  for (const statement of body) {
    switch (statement.kind) {
      case "return":
        if (statement.value !== undefined) {
          return true;
        }
        break;
      case "if":
        if (hasValueReturn(statement.branches.flatMap((branch) => branch.body)) || (statement.elseBody !== undefined && hasValueReturn(statement.elseBody))) {
          return true;
        }
        break;
      case "while":
      case "for":
        if (hasValueReturn(statement.body)) {
          return true;
        }
        break;
      case "match":
        if (statement.branches.some((branch) => hasValueReturn(branch.body))) {
          return true;
        }
        break;
    }
  }
  return false;
}

class LowerContext {
  private readonly scopes: Map<string, Binding>[] = [new Map()];
  private readonly signatures = new Map<string, IrFunctionSignature>();
  private readonly classInfos = new Map<string, ClassInfo>();
  private readonly classPaths = new Map<string, string>();
  private readonly enumValues = new Map<string, IrEnumDecl>();
  private readonly classEnums = new Map<string, Map<string, IrEnumDecl>>();
  private nextSlotId = 0;
  private matchCounter = 0;
  private currentClass: string | undefined;
  private currentMethod: string | undefined;
  private currentStatic = false;
  private readonly expressionOverrides: Map<string, IrExpression>[] = [];
  private readonly anonymousEnumValues = new Map<string, number>();
  private readonly globalPropertyAccessors = new Map<string, { readonly field: string; readonly resolved: ResolvedType }[]>();
  private readonly globalVarNames = new Set<string>();
  private readonly topVarCandidates: {
    readonly name: string;
    readonly binding: Binding;
    readonly resolved: ResolvedType;
    readonly span: SourceSpan;
  }[] = [];

  private nextSlot(): number {
    const slot = this.nextSlotId;
    this.nextSlotId += 1;
    return slot;
  }

  private pushScope(): void {
    this.scopes.push(new Map());
  }

  private popScope(): void {
    this.scopes.pop();
  }

  private bind(
    name: string,
    type: IrType,
    container: ContainerTypeInfo,
    constant: boolean,
    span: SourceSpan,
    slotOverride?: number,
    staticOwner?: string,
    property?: PropertyAccessorInfo & { readonly owner?: string; readonly global?: boolean },
    emitName?: string,
  ): Binding {
    const scope = this.scopes[this.scopes.length - 1];
    if (scope === undefined) {
      throw new UnsupportedError("internal error: no active scope", span);
    }
    if (scope.has(name)) {
      throw new UnsupportedError(`duplicate declaration of '${name}'`, span);
    }
    const binding: Binding = {
      slot: slotOverride ?? this.nextSlot(),
      type,
      container,
      constant,
      ...(staticOwner === undefined ? {} : { staticOwner }),
      ...(property === undefined
        ? {}
        : {
            ...(property.getter === undefined ? {} : { propertyGetter: property.getter }),
            ...(property.setter === undefined ? {} : { propertySetter: property.setter }),
            ...(property.owner === undefined ? {} : { propertyOwner: property.owner }),
            ...(property.global === true ? { propertyGlobal: true } : {}),
          }),
      ...(emitName === undefined ? {} : { emitName }),
    };
    scope.set(name, binding);
    return binding;
  }

  private lookup(name: string, span: SourceSpan): Binding {
    const binding = this.findBinding(name);
    if (binding !== undefined) {
      return binding;
    }
    throw new UnsupportedError(`unknown identifier '${name}'`, span);
  }

  private findBinding(name: string): Binding | undefined {
    for (let index = this.scopes.length - 1; index >= 0; index -= 1) {
      const scope = this.scopes[index];
      const binding = scope?.get(name);
      if (binding !== undefined) {
        return binding;
      }
    }
    return undefined;
  }

  private callableRef(
    name: string,
    fn: { readonly params: readonly IrParam[]; readonly returnType: IrType; readonly returnContainer: ContainerTypeInfo },
    span: SourceSpan,
    options?: { readonly className?: string; readonly receiver?: IrExpression },
  ): IrCallableRef {
    const fixed = this.fixedParams(fn.params);
    const rest = this.hasRestParam(fn.params);
    const required = fixed.filter((param) => param.defaultValue === undefined).length;
    return {
      kind: "callableRef",
      name,
      params: fn.params,
      returnType: fn.returnType,
      ...(options?.className === undefined ? {} : { className: options.className }),
      ...(options?.receiver === undefined ? {} : { receiver: options.receiver }),
      type: "callable",
      container: {
        elementType: undefined,
        keyType: undefined,
        valueType: undefined,
        callableParams: fixed.map((param) => param.type),
        callableParamNames: fixed.map((param) => param.name),
        ...(required < fixed.length ? { callableRequired: required } : {}),
        ...(rest ? { callableRest: true } : {}),
        callableReturn: fn.returnType,
      },
      span,
    };
  }

  private resolveType(annotation: TypeAnnotation | undefined, span: SourceSpan): ResolvedType {
    if (annotation === undefined) {
      throw new UnsupportedError("type annotation is required here", span);
    }
    switch (annotation.name) {
      case "int":
      case "float":
      case "String":
      case "bool":
      case "null":
      case "void":
      case "Variant": {
        const mapped: IrType =
          annotation.name === "String" ? "string" : annotation.name === "Variant" ? "variant" : (annotation.name as IrType);
        return { type: mapped, container: NO_CONTAINER };
      }
      case "Array": {
        if (annotation.args.length === 0) {
          return {
            type: "array",
            container: { elementType: "variant", keyType: undefined, valueType: undefined },
          };
        }
        const element = annotation.args[0];
        if (element === undefined || annotation.args.length !== 1) {
          throw new UnsupportedError("Array needs exactly one element type", annotation.span);
        }
        const resolved = this.resolveType(element, annotation.span);
        if (!isPrimitive(resolved.type) || resolved.type === "void") {
          throw new UnsupportedError("nested typed arrays are not supported", annotation.span);
        }
        return { type: "array", container: { elementType: resolved.type, keyType: undefined, valueType: undefined } };
      }
      case "Dictionary": {
        if (annotation.args.length === 0) {
          return {
            type: "dict",
            container: { elementType: undefined, keyType: "variant", valueType: "variant" },
          };
        }
        const key = annotation.args[0];
        const value = annotation.args[1];
        if (key === undefined || value === undefined || annotation.args.length !== 2) {
          throw new UnsupportedError("Dictionary needs key and value types", annotation.span);
        }
        const resolvedKey = this.resolveType(key, annotation.span);
        const resolvedValue = this.resolveType(value, annotation.span);
        if (
          resolvedKey.type !== "int" &&
          resolvedKey.type !== "string" &&
          resolvedKey.type !== "stringName" &&
          resolvedKey.type !== "nodePath" &&
          resolvedKey.type !== "variant"
        ) {
          throw new UnsupportedError("dictionary keys must be int, string-like or Variant", annotation.span);
        }
        if (!isPrimitive(resolvedValue.type) || resolvedValue.type === "void") {
          throw new UnsupportedError("unsupported dictionary value type", annotation.span);
        }
        return {
          type: "dict",
          container: { elementType: undefined, keyType: resolvedKey.type, valueType: resolvedValue.type },
        };
      }
      case "StringName":
        return { type: "stringName", container: NO_CONTAINER };
      case "NodePath":
        return { type: "nodePath", container: NO_CONTAINER };
      case "Callable":
        return { type: "callable", container: NO_CONTAINER };
      case "Signal":
        if (annotation.args.length !== 0) {
          throw new UnsupportedError("Signal does not take type arguments", annotation.span);
        }
        return { type: "signal", container: NO_CONTAINER };
      case "PackedStringArray":
      case "PackedInt32Array":
      case "PackedFloat32Array":
      case "PackedByteArray":
      case "PackedInt64Array":
      case "PackedFloat64Array":
      case "PackedVector2Array":
      case "PackedVector3Array":
      case "PackedVector4Array":
      case "PackedColorArray": {
        if (annotation.args.length !== 0) {
          throw new UnsupportedError(`${annotation.name} does not take type arguments`, annotation.span);
        }
        return { type: "packed", container: packedContainer(packedKindOf(annotation.name, annotation.span)) };
      }
      case "Vector2":
      case "Vector2i":
      case "Vector3":
      case "Vector3i":
      case "Vector4":
      case "Vector4i":
      case "Plane":
      case "Quaternion":
      case "Rect2":
      case "Rect2i":
      case "Color": {
        if (annotation.args.length !== 0) {
          throw new UnsupportedError(`${annotation.name} does not take type arguments`, annotation.span);
        }
        return { type: "math", container: mathContainer(mathKindOf(annotation.name, annotation.span)) };
      }
      default: {
        if (annotation.args.length === 0) {
          const enumDecl = this.enumValues.get(annotation.name) ?? this.resolveEnumAnnotation(annotation.name);
          if (enumDecl !== undefined) {
            return { type: "int", container: NO_CONTAINER };
          }
        }
        const className = this.resolveClassPath(annotation.name);
        if (className !== undefined) {
          return { type: "class", container: { elementType: undefined, keyType: undefined, valueType: undefined, className } };
        }
        throw new UnsupportedError(`unsupported type '${annotation.name}'`, annotation.span);
      }
    }
  }

  private coerce(value: IrExpression, target: ResolvedType, span: SourceSpan): IrExpression {
    if (value.type === "void") {
      throw new UnsupportedError("a void expression cannot be used as a value", span);
    }
    if (target.type === "variant" && value.type !== "variant") {
      if (value.type === "stringName" || value.type === "nodePath") {
        throw new UnsupportedError("StringName and NodePath cannot be boxed into Variant", span);
      }
      return { kind: "box", value, sourceType: value.type, type: "variant", container: NO_CONTAINER, span };
    }
    if (
      (target.type === "stringName" || target.type === "nodePath") &&
      value.type === "string"
    ) {
      return value;
    }
    if (target.type === "string" && (value.type === "stringName" || value.type === "nodePath")) {
      return value;
    }
    if (!sameType(value, target.type, target.container)) {
      throw new UnsupportedError(`type mismatch: expected ${target.type}, got ${value.type}`, span);
    }
    return value;
  }

  private resolveIrParam(param: CstParam): IrParam {
    if (param.rest === true) {
      if (param.defaultValue !== undefined) {
        throw new UnsupportedError("rest parameter cannot have a default value", param.span);
      }
      if (param.type !== undefined && (param.type.name !== "Array" || param.type.args.length !== 0)) {
        throw new UnsupportedError("rest parameter must be an untyped Array", param.span);
      }
      const resolved: ResolvedType = {
        type: "array",
        container: { elementType: "variant", keyType: undefined, valueType: undefined },
      };
      return {
        name: param.name,
        slot: this.nextSlot(),
        type: resolved.type,
        container: resolved.container,
        defaultValue: undefined,
        rest: true,
        span: param.span,
      };
    }
    const resolved: ResolvedType =
      param.type === undefined
        ? { type: "variant", container: NO_CONTAINER }
        : this.resolveType(param.type, param.span);
    const defaultValue =
      param.defaultValue === undefined ? undefined : this.coerce(this.lowerExpression(param.defaultValue), resolved, param.span);
    return {
      name: param.name,
      slot: this.nextSlot(),
      type: resolved.type,
      container: resolved.container,
      defaultValue,
      span: param.span,
    };
  }

  private hasRestParam(params: readonly IrParam[]): boolean {
    return params.length > 0 && params[params.length - 1]?.rest === true;
  }

  private fixedParams(params: readonly IrParam[]): readonly IrParam[] {
    return this.hasRestParam(params) ? params.slice(0, -1) : params;
  }

  private callArgumentType(params: readonly IrParam[] | undefined, index: number): ResolvedType | undefined {
    if (params === undefined) return undefined;
    const fixed = this.fixedParams(params);
    const param = fixed[index];
    if (param !== undefined) return { type: param.type, container: param.container };
    if (this.hasRestParam(params)) return { type: "variant", container: NO_CONTAINER };
    return undefined;
  }

  private coerceCallArguments(
    args: readonly IrExpression[],
    params: readonly IrParam[] | undefined,
  ): readonly IrExpression[] {
    return args.map((argument, index) => {
      const target = this.callArgumentType(params, index);
      if (target === undefined) return argument;
      return valueCopy(this.coerce(argument, target, argument.span), argument.span);
    });
  }

  private buildSignature(declaration: CstFuncDecl): IrFunctionSignature {
    const params: IrParam[] = declaration.params.map((param) => this.resolveIrParam(param));
    let returnType: IrType;
    let returnContainer = NO_CONTAINER;
    if (declaration.returnType !== undefined) {
      const resolved = this.resolveType(declaration.returnType, declaration.span);
      returnType = resolved.type;
      returnContainer = resolved.container;
    } else if (hasValueReturn(declaration.body)) {
      returnType = "variant";
    } else {
      returnType = "void";
    }
    return { name: declaration.name, params, returnType, returnContainer, span: declaration.span };
  }

  registerFunctions(functions: readonly CstStatement[]): void {
    for (const declaration of functions) {
      if (declaration.kind !== "funcDecl") {
        throw new UnsupportedError("only function declarations are allowed at class scope", declaration.span);
      }
      this.signatures.set(declaration.name, this.buildSignature(declaration));
    }
  }

  private inferUnary(op: string, operand: IrExpression, span: SourceSpan): ResolvedType {
    if (op === "await") {
      if (operand.type === "signal") {
        throw new UnsupportedError("awaiting a signal is not supported without a running Godot scene tree", span);
      }
      return { type: operand.type, container: operand.container };
    }
    if (operand.type === "variant") {
      if (op === "not") {
        return { type: "bool", container: NO_CONTAINER };
      }
      if (op === "-" || op === "~") {
        return { type: "variant", container: NO_CONTAINER };
      }
      throw new UnsupportedError("only 'not', '-' and '~' are supported for Variant unary operators", span);
    }
    if (op === "not") {
      if (operand.type !== "bool") {
        throw new UnsupportedError("'not' requires a bool operand", span);
      }
      return { type: "bool", container: NO_CONTAINER };
    }
    if (op === "~") {
      if (operand.type !== "int") {
        throw new UnsupportedError("'~' requires an int operand", span);
      }
      return { type: "int", container: NO_CONTAINER };
    }
    if (operand.type === "math") {
      const kind = operand.container.mathKind;
      if (op !== "-" || kind === undefined || !supportsMathOperators(kind)) {
        throw new UnsupportedError(`unary '${op}' is not supported on this math value type`, span);
      }
      return { type: "math", container: operand.container };
    }
    if (!isNumeric(operand.type)) {
      throw new UnsupportedError(`unary '${op}' requires a numeric operand`, span);
    }
    return { type: operand.type, container: NO_CONTAINER };
  }

  private mathBinaryResult(leftKind: IrMathKind, scalarType: IrType | undefined): ResolvedType {
    if (scalarType === "float") {
      if (leftKind === "vector2i") {
        return { type: "math", container: mathContainer("vector2") };
      }
      if (leftKind === "vector3i") {
        return { type: "math", container: mathContainer("vector3") };
      }
      if (leftKind === "vector4i") {
        return { type: "math", container: mathContainer("vector4") };
      }
    }
    return { type: "math", container: mathContainer(leftKind) };
  }

  private inferBinary(op: string, left: IrExpression, right: IrExpression, span: SourceSpan): ResolvedType {
    if (op === "in" || op === "not in") {
      if (left.type === "variant" || right.type === "variant") {
        if (left.type === "void" || right.type === "void") {
          throw new UnsupportedError(`'${op}' cannot use a void value`, span);
        }
        return { type: "bool", container: NO_CONTAINER };
      }
      if (right.type === "array") {
        const element = right.container.elementType;
        if (element !== undefined && left.type !== element) {
          throw new UnsupportedError(`'${op}' element type mismatch`, span);
        }
        return { type: "bool", container: NO_CONTAINER };
      }
      if (right.type === "dict") {
        const key = right.container.keyType;
        if (key !== undefined && left.type !== key) {
          throw new UnsupportedError(`'${op}' key type mismatch`, span);
        }
        return { type: "bool", container: NO_CONTAINER };
      }
      if (right.type === "string") {
        if (left.type !== "string") {
          throw new UnsupportedError(`'${op}' requires a String left operand for String containers`, span);
        }
        return { type: "bool", container: NO_CONTAINER };
      }
      if (right.type === "packed") {
        const kind = right.container.packedKind;
        if (kind === undefined) {
          throw new UnsupportedError("packed type is missing its kind", span);
        }
        const element = packedElementResolved(kind);
        if (!sameType(left, element.type, element.container)) {
          throw new UnsupportedError(`'${op}' element type mismatch`, span);
        }
        return { type: "bool", container: NO_CONTAINER };
      }
      throw new UnsupportedError(`'${op}' requires Array, Dictionary, String or packed array on the right`, span);
    }
    if (left.type === "variant" || right.type === "variant") {
      if (op === "+" || op === "-" || op === "*" || op === "/" || op === "%" || op === "**" || op === "&" || op === "|" || op === "^" || op === "<<" || op === ">>") {
        return { type: "variant", container: NO_CONTAINER };
      }
      if (op === "==" || op === "!=" || op === "<" || op === "<=" || op === ">" || op === ">=") {
        return { type: "bool", container: NO_CONTAINER };
      }
      if (op === "and" || op === "or") {
        return { type: "bool", container: NO_CONTAINER };
      }
      throw new UnsupportedError(`only '+', comparisons, and/or are supported for Variant, got '${op}'`, span);
    }
    if (op === "**") {
      if (!isNumeric(left.type) || !isNumeric(right.type)) {
        throw new UnsupportedError("'**' requires numeric operands", span);
      }
      return { type: left.type === "int" && right.type === "int" ? "int" : "float", container: NO_CONTAINER };
    }
    if (op === "&" || op === "|" || op === "^" || op === "<<" || op === ">>") {
      if (left.type !== "int" || right.type !== "int") {
        throw new UnsupportedError(`'${op}' requires int operands`, span);
      }
      return { type: "int", container: NO_CONTAINER };
    }
    const leftMath = left.type === "math" ? left.container.mathKind : undefined;
    const rightMath = right.type === "math" ? right.container.mathKind : undefined;
    if (op === "and" || op === "or") {
      if (left.type !== "bool" || right.type !== "bool") {
        throw new UnsupportedError(`'${op}' requires bool operands`, span);
      }
      return { type: "bool", container: NO_CONTAINER };
    }
    if (["==", "!=", "<", "<=", ">", ">="].includes(op)) {
      if (leftMath !== undefined || rightMath !== undefined) {
        if (leftMath === undefined || rightMath === undefined || leftMath !== rightMath) {
          throw new UnsupportedError(`incompatible operands for '${op}'`, span);
        }
        if (op !== "==" && op !== "!=" && !isVectorMathKind(leftMath)) {
          throw new UnsupportedError(`ordering comparisons are not supported on ${leftMath} values`, span);
        }
        return { type: "bool", container: NO_CONTAINER };
      }
      const fileNull =
        ((left.type === "file" || left.type === "dir") && right.type === "null") ||
        (left.type === "null" && (right.type === "file" || right.type === "dir"));
      const packedComparable = left.type === "packed" && right.type === "packed" && left.container.packedKind === right.container.packedKind;
      const sameTypeComparable = left.type === right.type && (left.type !== "packed" || packedComparable);
      const stringLikeComparable =
        (left.type === "string" || left.type === "stringName") &&
        (right.type === "string" || right.type === "stringName");
      const comparable =
        (isNumeric(left.type) && isNumeric(right.type)) || sameTypeComparable || stringLikeComparable || fileNull;
      if (!comparable) {
        throw new UnsupportedError(`incompatible operands for '${op}'`, span);
      }
      if (["<", "<=", ">", ">="].includes(op) && left.type === "packed") {
        throw new UnsupportedError("packed arrays only support '==' and '!=' comparisons", span);
      }
      return { type: "bool", container: NO_CONTAINER };
    }
    if (
      (leftMath !== undefined && !supportsMathOperators(leftMath)) ||
      (rightMath !== undefined && !supportsMathOperators(rightMath))
    ) {
      throw new UnsupportedError(`operator '${op}' is not supported on this math value type`, span);
    }
    if (
      (leftMath === "plane" || rightMath === "plane") &&
      (op === "+" || op === "-" || op === "*" || op === "/")
    ) {
      throw new UnsupportedError(`operator '${op}' is not supported on plane values`, span);
    }
    if (op === "%") {
      if (left.type === "string" || left.type === "stringName") {
        if (right.type === "void") {
          throw new UnsupportedError("'%' cannot format a void value", span);
        }
        return { type: "string", container: NO_CONTAINER };
      }
      if (left.type !== "int" || right.type !== "int") {
        throw new UnsupportedError("'%' requires int operands or a String format string", span);
      }
      return { type: "int", container: NO_CONTAINER };
    }
    if (op === "/") {
      if (leftMath !== undefined && rightMath !== undefined) {
        if (leftMath !== rightMath) {
          throw new UnsupportedError("'/' requires the same math value types", span);
        }
        if (leftMath === "quaternion") {
          throw new UnsupportedError("'/' is not supported between quaternions", span);
        }
        return { type: "math", container: mathContainer(leftMath) };
      }
      if (leftMath !== undefined) {
        if (!isNumeric(right.type)) {
          throw new UnsupportedError("'/' requires a numeric scalar divisor", span);
        }
        return this.mathBinaryResult(leftMath, right.type);
      }
      if (rightMath !== undefined) {
        throw new UnsupportedError("'/' does not accept a math value as divisor", span);
      }
      if (!isNumeric(left.type) || !isNumeric(right.type)) {
        throw new UnsupportedError("'/' requires numeric operands", span);
      }
      return { type: left.type === "int" && right.type === "int" ? "int" : "float", container: NO_CONTAINER };
    }
    if (["+", "-", "*"].includes(op)) {
      if (
        op === "+" &&
        (left.type === "string" || left.type === "stringName") &&
        (right.type === "string" || right.type === "stringName")
      ) {
        return { type: "string", container: NO_CONTAINER };
      }
      if (op === "+" && left.type === "packed" && right.type === "packed") {
        if (left.container.packedKind !== right.container.packedKind) {
          throw new UnsupportedError("packed array '+' requires the same packed array type", span);
        }
        return { type: "packed", container: left.container };
      }
      if (op === "*") {
        if (leftMath !== undefined && rightMath !== undefined) {
          if (leftMath !== rightMath) {
            const rotatesVector =
              (leftMath === "quaternion" && rightMath === "vector3") ||
              (leftMath === "vector3" && rightMath === "quaternion");
            if (rotatesVector) {
              return { type: "math", container: mathContainer("vector3") };
            }
            throw new UnsupportedError("math '*' requires the same value types", span);
          }
          return { type: "math", container: mathContainer(leftMath) };
        }
        if (leftMath !== undefined) {
          if (!isNumeric(right.type)) {
            throw new UnsupportedError("math '*' requires a numeric scalar", span);
          }
          return this.mathBinaryResult(leftMath, right.type);
        }
        if (rightMath !== undefined) {
          if (!isNumeric(left.type)) {
            throw new UnsupportedError("math '*' requires a numeric scalar", span);
          }
          return this.mathBinaryResult(rightMath, left.type);
        }
      }
      if (op === "+" || op === "-") {
        if (leftMath !== undefined || rightMath !== undefined) {
          if (leftMath === undefined || rightMath === undefined || leftMath !== rightMath) {
            throw new UnsupportedError(`'${op}' requires math operands of the same value type`, span);
          }
          return { type: "math", container: mathContainer(leftMath) };
        }
      }
      if (!isNumeric(left.type) || !isNumeric(right.type)) {
        throw new UnsupportedError(`'${op}' requires numeric operands`, span);
      }
      return { type: left.type === "int" && right.type === "int" ? "int" : "float", container: NO_CONTAINER };
    }
    throw new UnsupportedError(`unsupported operator '${op}'`, span);
  }

  private indexResult(object: IrExpression, index: IrExpression, span: SourceSpan): ResolvedType {
    if (object.type === "array") {
      if (index.type !== "int") {
        throw new UnsupportedError("array index must be int", span);
      }
      const elementType = object.container.elementType ?? "null";
      return { type: elementType, container: NO_CONTAINER };
    }
    if (object.type === "dict") {
      const keyType = object.container.keyType ?? "null";
      if (keyType === "variant") {
        if (!["int", "string", "stringName", "nodePath"].includes(index.type)) {
          throw new UnsupportedError("untyped Dictionary keys must be int or String", span);
        }
      } else if (index.type !== keyType) {
        throw new UnsupportedError("dictionary key type mismatch", span);
      }
      const valueType = object.container.valueType ?? "null";
      return { type: valueType, container: NO_CONTAINER };
    }
    if (object.type === "packed") {
      if (index.type !== "int") {
        throw new UnsupportedError("packed array index must be int", span);
      }
      const kind = object.container.packedKind;
      if (kind === undefined) {
        throw new UnsupportedError("packed type is missing its kind", span);
      }
      return packedElementResolved(kind);
    }
    throw new UnsupportedError("indexing is only supported on Array, Dictionary and packed arrays", span);
  }

  private builtinResult(name: string, args: readonly IrExpression[], span: SourceSpan): ResolvedType {
    const first = args[0];
    switch (name) {
      case "print":
      case "assert":
      case "printerr":
      case "printraw":
      case "prints":
      case "printt":
        return { type: "void", container: NO_CONTAINER };
      case "Vector2":
      case "Vector2i":
      case "Vector3":
      case "Vector3i": {
        const kind = mathKindOf(name, span);
        const arity = name === "Vector3" || name === "Vector3i" ? 3 : 2;
        if (args.length === 0) {
          return { type: "math", container: mathContainer(kind) };
        }
        if (args.length === 1) {
          const source = args[0];
          const sourceKind = source?.type === "math" ? source.container.mathKind : undefined;
          const compatible =
            arity === 2 ? sourceKind === "vector2" || sourceKind === "vector2i" : sourceKind === "vector3" || sourceKind === "vector3i";
          if (!compatible) {
            throw new UnsupportedError(
              `${name} expects a ${arity === 2 ? "Vector2 or Vector2i" : "Vector3 or Vector3i"} argument`,
              span,
            );
          }
          return { type: "math", container: mathContainer(kind) };
        }
        if (args.length === arity) {
          if (args.some((argument) => !isNumeric(argument.type))) {
            throw new UnsupportedError(`${name} expects ${String(arity)} numeric arguments`, span);
          }
          return { type: "math", container: mathContainer(kind) };
        }
        throw new UnsupportedError(`${name} takes zero, one or ${String(arity)} arguments`, span);
      }
      case "Vector4":
      case "Vector4i": {
        const kind = mathKindOf(name, span);
        const result: ResolvedType = { type: "math", container: mathContainer(kind) };
        if (args.length === 0) {
          return result;
        }
        if (args.length === 1) {
          const sourceKind = args[0]?.type === "math" ? args[0].container.mathKind : undefined;
          if (sourceKind !== "vector4" && sourceKind !== "vector4i") {
            throw new UnsupportedError(`${name} expects a Vector4 or Vector4i argument`, span);
          }
          return result;
        }
        if (args.length === 4) {
          if (args.some((argument) => !isNumeric(argument.type))) {
            throw new UnsupportedError(`${name} expects four numeric arguments`, span);
          }
          return result;
        }
        throw new UnsupportedError(`${name} takes zero, one or four arguments`, span);
      }
      case "Plane": {
        const result: ResolvedType = { type: "math", container: mathContainer(mathKindOf(name, span)) };
        const mathKindAt = (index: number): IrMathKind | undefined => {
          const argument = args[index];
          return argument?.type === "math" ? argument.container.mathKind : undefined;
        };
        if (args.length === 0) {
          return result;
        }
        if (args.length === 1) {
          if (mathKindAt(0) === "plane") {
            return result;
          }
          throw new UnsupportedError("Plane expects a Plane, (Vector3, float), (Vector3, Vector3), three Vector3 or four numeric arguments", span);
        }
        if (args.length === 2) {
          const second = args[1];
          const secondOk = mathKindAt(1) === "vector3" || second?.type === "int" || second?.type === "float";
          if (mathKindAt(0) === "vector3" && secondOk) {
            return result;
          }
          throw new UnsupportedError("Plane expects a Vector3 normal and a float or Vector3 argument", span);
        }
        if (args.length === 3) {
          if (args.every((argument) => argument.type === "math" && argument.container.mathKind === "vector3")) {
            return result;
          }
          throw new UnsupportedError("Plane with three arguments expects three Vector3 points", span);
        }
        if (args.length === 4) {
          if (args.every((argument) => isNumeric(argument.type))) {
            return result;
          }
          throw new UnsupportedError("Plane expects four numeric arguments", span);
        }
        throw new UnsupportedError("Plane takes zero to four arguments", span);
      }
      case "Quaternion": {
        const result: ResolvedType = { type: "math", container: mathContainer(mathKindOf(name, span)) };
        const mathKindAt = (index: number): IrMathKind | undefined => {
          const argument = args[index];
          return argument?.type === "math" ? argument.container.mathKind : undefined;
        };
        if (args.length === 0) {
          return result;
        }
        if (args.length === 1) {
          if (mathKindAt(0) === "quaternion") {
            return result;
          }
          throw new UnsupportedError("Quaternion expects a Quaternion, (Vector3, float), (Vector3, Vector3) or four numeric arguments", span);
        }
        if (args.length === 2) {
          const second = args[1];
          const secondOk = mathKindAt(1) === "vector3" || second?.type === "int" || second?.type === "float";
          if (mathKindAt(0) === "vector3" && secondOk) {
            return result;
          }
          throw new UnsupportedError("Quaternion expects a Vector3 axis and an angle or Vector3 arc", span);
        }
        if (args.length === 4) {
          if (args.every((argument) => isNumeric(argument.type))) {
            return result;
          }
          throw new UnsupportedError("Quaternion expects four numeric arguments", span);
        }
        throw new UnsupportedError("Quaternion takes zero, one, two or four arguments", span);
      }
      case "Rect2":
      case "Rect2i": {
        const kind = mathKindOf(name, span);
        if (args.length === 0) {
          return { type: "math", container: mathContainer(kind) };
        }
        if (args.length === 1) {
          const sourceKind = args[0]?.type === "math" ? args[0].container.mathKind : undefined;
          if (sourceKind !== "rect2" && sourceKind !== "rect2i") {
            throw new UnsupportedError(`${name} expects a Rect2 or Rect2i argument`, span);
          }
          return { type: "math", container: mathContainer(kind) };
        }
        if (args.length === 2) {
          const vectorKind = kind === "rect2" ? "vector2" : "vector2i";
          const valid = args.every((argument) => argument.type === "math" && argument.container.mathKind === vectorKind);
          if (!valid) {
            throw new UnsupportedError(
              `${name} expects a position and size ${vectorKind === "vector2" ? "Vector2" : "Vector2i"}`,
              span,
            );
          }
          return { type: "math", container: mathContainer(kind) };
        }
        if (args.length === 4) {
          if (args.some((argument) => !isNumeric(argument.type))) {
            throw new UnsupportedError(`${name} expects four numeric arguments`, span);
          }
          return { type: "math", container: mathContainer(kind) };
        }
        throw new UnsupportedError(`${name} takes zero, one, two or four arguments`, span);
      }
      case "Color": {
        const result: ResolvedType = { type: "math", container: mathContainer(mathKindOf(name, span)) };
        const isColorArg = (argument: IrExpression | undefined): boolean =>
          argument !== undefined && argument.type === "math" && argument.container.mathKind === "color";
        if (args.length === 0) {
          return result;
        }
        if (args.length === 1) {
          if (isColorArg(args[0]) || args[0]?.type === "string") {
            return result;
          }
          throw new UnsupportedError("Color expects a Color or String argument", span);
        }
        if (args.length === 2) {
          const first = args[0];
          const second = args[1];
          if ((isColorArg(first) || first?.type === "string") && second !== undefined && isNumeric(second.type)) {
            return result;
          }
          throw new UnsupportedError("Color with two arguments expects a Color/String and a numeric alpha", span);
        }
        if (args.length === 3 || args.length === 4) {
          if (args.every((argument) => isNumeric(argument.type))) {
            return result;
          }
          throw new UnsupportedError("Color expects numeric channels", span);
        }
        throw new UnsupportedError("Color takes zero to four arguments", span);
      }
      case "PackedStringArray":
      case "PackedInt32Array":
      case "PackedFloat32Array":
      case "PackedByteArray":
      case "PackedInt64Array":
      case "PackedFloat64Array":
      case "PackedVector2Array":
      case "PackedVector3Array":
      case "PackedVector4Array":
      case "PackedColorArray": {
        const kind = packedKindOf(name, span);
        if (args.length > 1) {
          throw new UnsupportedError(`${name} takes at most one array argument`, span);
        }
        const source = args[0];
        if (source !== undefined) {
          const samePacked = source.type === "packed" && source.container.packedKind === kind;
          const mathKind = packedMathKind(kind);
          let fromArray = false;
          if (mathKind !== undefined) {
            fromArray = source.kind === "mathList" && source.container.mathKind === mathKind;
          } else {
            fromArray = source.type === "array" && packedAcceptsElement(kind, source.container.elementType);
          }
          if (!samePacked && !fromArray) {
            throw new UnsupportedError(`${name} expects an Array of ${String(mathKind ?? packedElementType(kind))} or another ${name}`, span);
          }
        }
        return { type: "packed", container: packedContainer(kind) };
      }
      case "range":
        return { type: "array", container: { elementType: "int", keyType: undefined, valueType: undefined } };
      case "type_string": {
        if (args.length !== 1 || args[0]?.type !== "int") {
          throw new UnsupportedError("type_string expects one int argument", span);
        }
        return { type: "string", container: NO_CONTAINER };
      }
      case "is_same": {
        if (args.length !== 2 || args[0]?.type === "void" || args[1]?.type === "void") {
          throw new UnsupportedError("is_same expects two arguments", span);
        }
        return { type: "bool", container: NO_CONTAINER };
      }
      case "Array": {
        const input = args[0];
        if (args.length > 1 || (input !== undefined && input.type !== "array")) {
          throw new UnsupportedError("Array expects zero or one Array argument", span);
        }
        return input === undefined
          ? {
              type: "array",
              container: { elementType: "variant", keyType: undefined, valueType: undefined },
            }
          : { type: "array", container: input.container };
      }
      case "Dictionary": {
        const input = args[0];
        if (args.length > 1 || (input !== undefined && input.type !== "dict")) {
          throw new UnsupportedError("Dictionary expects zero or one Dictionary argument", span);
        }
        return input === undefined
          ? {
              type: "dict",
              container: { elementType: undefined, keyType: "variant", valueType: "variant" },
            }
          : { type: "dict", container: input.container };
      }
      case "StringName": {
        if (args.length > 1 || (args[0] !== undefined && args[0].type !== "string" && args[0].type !== "stringName")) {
          throw new UnsupportedError("StringName expects zero or one String argument", span);
        }
        return { type: "stringName", container: NO_CONTAINER };
      }
      case "NodePath": {
        if (
          args.length > 1 ||
          (args[0] !== undefined && args[0].type !== "string" && args[0].type !== "stringName" && args[0].type !== "nodePath")
        ) {
          throw new UnsupportedError("NodePath expects zero or one String argument", span);
        }
        return { type: "nodePath", container: NO_CONTAINER };
      }
      case "str":
        return { type: "string", container: NO_CONTAINER };
      case "int":
        return { type: "int", container: NO_CONTAINER };
      case "float":
        return { type: "float", container: NO_CONTAINER };
      case "typeof":
        return { type: "int", container: NO_CONTAINER };
      case "var_to_str": {
        if (args.length !== 1 || args[0] === undefined) {
          throw new UnsupportedError("var_to_str expects one argument", span);
        }
        const argument = args[0];
        const supported =
          argument.type === "int" ||
          argument.type === "float" ||
          argument.type === "string" ||
          argument.type === "bool" ||
          argument.type === "null" ||
          argument.type === "math" ||
          argument.type === "packed" ||
          argument.type === "array" ||
          argument.type === "dict" ||
          argument.type === "variant";
        if (!supported) {
          throw new UnsupportedError("var_to_str supports int, float, String, bool, null, math values, Packed arrays, Array, Dictionary and Variant", span);
        }
        return { type: "string", container: NO_CONTAINER };
      }
      case "str_to_var":
        if (args.length !== 1 || args[0]?.type !== "string") {
          throw new UnsupportedError("str_to_var expects one String argument", span);
        }
        return { type: "variant", container: NO_CONTAINER };
      case "var_to_bytes": {
        if (args.length !== 1 || args[0] === undefined) {
          throw new UnsupportedError("var_to_bytes expects one argument", span);
        }
        const argument = args[0];
        const supported =
          argument.type === "int" ||
          argument.type === "float" ||
          argument.type === "string" ||
          argument.type === "bool" ||
          argument.type === "null" ||
          argument.type === "math" ||
          argument.type === "packed" ||
          argument.type === "array" ||
          argument.type === "dict" ||
          argument.type === "variant";
        if (!supported) {
          throw new UnsupportedError("var_to_bytes supports int, float, String, bool, null, math values, Packed arrays, Array, Dictionary and Variant", span);
        }
        return { type: "packed", container: packedContainer("byte") };
      }
      case "bytes_to_var":
        if (args.length !== 1 || args[0]?.type !== "packed" || args[0]?.container.packedKind !== "byte") {
          throw new UnsupportedError("bytes_to_var expects one PackedByteArray argument", span);
        }
        return { type: "variant", container: NO_CONTAINER };
      case "hash": {
        if (args.length !== 1 || args[0] === undefined) {
          throw new UnsupportedError("hash expects one argument", span);
        }
        const argument = args[0];
        const supported =
          argument.type === "int" ||
          argument.type === "float" ||
          argument.type === "string" ||
          argument.type === "bool" ||
          argument.type === "null" ||
          argument.type === "math" ||
          argument.type === "array" ||
          argument.type === "dict" ||
          argument.type === "packed" ||
          argument.type === "variant";
        if (!supported) {
          throw new UnsupportedError("hash supports primitives, math values, Arrays, Dictionaries, Packed arrays and Variants", span);
        }
        return { type: "int", container: NO_CONTAINER };
      }
      case "abs":
      case "sign":
      case "clamp":
      case "min":
      case "max":
        if (first === undefined || (first.type !== "int" && first.type !== "float")) {
          throw new UnsupportedError(`${name} expects numeric arguments`, span);
        }
        return { type: first.type, container: NO_CONTAINER };
      case "is_nan":
      case "is_inf":
        return { type: "bool", container: NO_CONTAINER };
      case "floor":
      case "ceil":
      case "round":
      case "pow":
      case "sqrt":
      case "lerp":
      case "deg_to_rad":
      case "rad_to_deg":
      case "snapped":
        return { type: "float", container: NO_CONTAINER };
      case "randomize":
      case "seed":
        return { type: "void", container: NO_CONTAINER };
      case "randi":
      case "randi_range":
        return { type: "int", container: NO_CONTAINER };
      case "randf":
      case "randf_range":
      case "PI":
      case "TAU":
      case "INF":
      case "NAN":
        return { type: "float", container: NO_CONTAINER };
      case "absi":
      case "ceili":
      case "floori":
      case "roundi":
      case "signi":
      case "clampi":
      case "mini":
      case "maxi":
      case "snappedi":
      case "posmod":
      case "wrap":
      case "wrapi":
      case "nearest_po2":
      case "step_decimals":
        return { type: "int", container: NO_CONTAINER };
      case "absf":
      case "ceilf":
      case "floorf":
      case "roundf":
      case "signf":
      case "clampf":
      case "minf":
      case "maxf":
      case "snappedf":
      case "fposmod":
      case "wrapf":
      case "sin":
      case "cos":
      case "tan":
      case "asin":
      case "acos":
      case "atan":
      case "atan2":
      case "sinh":
      case "cosh":
      case "tanh":
      case "asinh":
      case "acosh":
      case "atanh":
      case "exp":
      case "log":
      case "lerpf":
      case "inverse_lerp":
      case "smoothstep":
      case "move_toward":
      case "remap":
      case "pingpong":
      case "ease":
      case "bezier_interpolate":
      case "bezier_derivative":
      case "cubic_interpolate":
      case "cubic_interpolate_angle":
      case "cubic_interpolate_in_time":
      case "cubic_interpolate_angle_in_time":
      case "randfn":
        return { type: "float", container: NO_CONTAINER };
      case "is_finite":
      case "is_equal_approx":
      case "is_zero_approx":
        return { type: "bool", container: NO_CONTAINER };
      default:
        throw new UnsupportedError(`builtin '${name}' is not on the P7 whitelist`, span);
    }
  }

  private normalizeBuiltinArgs(name: string, args: readonly IrExpression[], span: SourceSpan): readonly IrExpression[] {
    const numericNames: readonly string[] = [
      "abs",
      "sign",
      "clamp",
      "min",
      "max",
      "floor",
      "ceil",
      "round",
      "pow",
      "sqrt",
      "lerp",
      "deg_to_rad",
      "rad_to_deg",
      "snapped",
      "is_nan",
      "is_inf",
      "randomize",
      "seed",
      "randi",
      "randf",
      "randi_range",
      "randf_range",
      "absf",
      "absi",
      "ceilf",
      "ceili",
      "floorf",
      "floori",
      "roundf",
      "roundi",
      "signf",
      "signi",
      "clampf",
      "clampi",
      "minf",
      "mini",
      "maxf",
      "maxi",
      "snappedf",
      "snappedi",
      "posmod",
      "fposmod",
      "wrap",
      "wrapf",
      "wrapi",
      "nearest_po2",
      "step_decimals",
      "sin",
      "cos",
      "tan",
      "asin",
      "acos",
      "atan",
      "atan2",
      "sinh",
      "cosh",
      "tanh",
      "asinh",
      "acosh",
      "atanh",
      "exp",
      "log",
      "lerpf",
      "inverse_lerp",
      "smoothstep",
      "move_toward",
      "remap",
      "pingpong",
      "ease",
      "bezier_interpolate",
      "bezier_derivative",
      "cubic_interpolate",
      "cubic_interpolate_angle",
      "cubic_interpolate_in_time",
      "cubic_interpolate_angle_in_time",
      "is_finite",
      "is_equal_approx",
      "is_zero_approx",
      "randfn",
      "PI",
      "TAU",
      "INF",
      "NAN",
    ];
    if (!numericNames.includes(name)) {
      return args;
    }
    const expectedCounts: Readonly<Record<string, number>> = {
      abs: 1,
      sign: 1,
      clamp: 3,
      min: 2,
      max: 2,
      floor: 1,
      ceil: 1,
      round: 1,
      pow: 2,
      sqrt: 1,
      lerp: 3,
      deg_to_rad: 1,
      rad_to_deg: 1,
      snapped: 2,
      is_nan: 1,
      is_inf: 1,
      randomize: 0,
      seed: 1,
      randi: 0,
      randf: 0,
      randi_range: 2,
      randf_range: 2,
      absf: 1,
      absi: 1,
      ceilf: 1,
      ceili: 1,
      floorf: 1,
      floori: 1,
      roundf: 1,
      roundi: 1,
      signf: 1,
      signi: 1,
      clampf: 3,
      clampi: 3,
      minf: 2,
      mini: 2,
      maxf: 2,
      maxi: 2,
      snappedf: 2,
      snappedi: 2,
      posmod: 2,
      fposmod: 2,
      wrap: 3,
      wrapf: 3,
      wrapi: 3,
      nearest_po2: 1,
      step_decimals: 1,
      sin: 1,
      cos: 1,
      tan: 1,
      asin: 1,
      acos: 1,
      atan: 1,
      atan2: 2,
      sinh: 1,
      cosh: 1,
      tanh: 1,
      asinh: 1,
      acosh: 1,
      atanh: 1,
      exp: 1,
      log: 1,
      lerpf: 3,
      inverse_lerp: 3,
      smoothstep: 3,
      move_toward: 3,
      remap: 5,
      pingpong: 2,
      ease: 2,
      bezier_interpolate: 5,
      bezier_derivative: 5,
      cubic_interpolate: 5,
      cubic_interpolate_angle: 5,
      cubic_interpolate_in_time: 8,
      cubic_interpolate_angle_in_time: 8,
      is_finite: 1,
      is_equal_approx: 2,
      is_zero_approx: 1,
      randfn: 2,
      PI: 0,
      TAU: 0,
      INF: 0,
      NAN: 0,
    };
    const expected = expectedCounts[name];
    if (expected !== undefined && args.length !== expected) {
      throw new UnsupportedError(`${name} expects ${String(expected)} argument(s)`, span);
    }
    const asFloat = (value: IrExpression): IrExpression => {
      if (value.type === "float") return value;
      if (value.type === "int") {
        return { kind: "call", callee: "float", args: [value], builtin: true, type: "float", container: NO_CONTAINER, span };
      }
      throw new UnsupportedError(`${name} expects numeric arguments`, span);
    };
    const intArgNames: readonly string[] = [
      "absi",
      "signi",
      "clampi",
      "mini",
      "maxi",
      "posmod",
      "wrap",
      "wrapi",
      "nearest_po2",
      "seed",
      "randi_range",
    ];
    if (intArgNames.includes(name)) {
      if (args.some((arg) => arg.type !== "int")) {
        throw new UnsupportedError(`${name} expects int arguments`, span);
      }
      return args;
    }
    if (name === "snappedi") {
      const value = args[0];
      if (value === undefined || (value.type !== "int" && value.type !== "float")) {
        throw new UnsupportedError("snappedi expects a float value and an int step", span);
      }
      if (args[1]?.type !== "int") {
        throw new UnsupportedError("snappedi expects a float value and an int step", span);
      }
      return [asFloat(value), args[1]];
    }
    if (name === "PI" || name === "TAU" || name === "INF" || name === "NAN") {
      return args;
    }
    if (name === "randomize" || name === "randi" || name === "randf") {
      return args;
    }
    if (name === "seed") {
      if (args[0]?.type !== "int") {
        throw new UnsupportedError("seed expects one int argument", span);
      }
      return args;
    }
    if (name === "randi_range") {
      if (args.some((arg) => arg.type !== "int")) {
        throw new UnsupportedError("randi_range expects two int arguments", span);
      }
      return args;
    }
    if (name === "randf_range") {
      return args.map(asFloat);
    }
    if (name === "abs" || name === "sign") {
      const value = args[0];
      if (value === undefined || (value.type !== "int" && value.type !== "float")) {
        throw new UnsupportedError(`${name} expects one int or float argument`, span);
      }
      return [value];
    }
    if (name === "clamp" || name === "min" || name === "max") {
      const first = args[0];
      if (first === undefined || (first.type !== "int" && first.type !== "float")) {
        throw new UnsupportedError(`${name} expects numeric arguments`, span);
      }
      if (!args.every((arg) => arg.type === first.type)) {
        throw new UnsupportedError(`${name} expects all arguments to have the same numeric type`, span);
      }
      return args;
    }
    return args.map(asFloat);
  }

  private staticHostCallResult(namespace: string, method: string, args: readonly IrExpression[], span: SourceSpan): ResolvedType {
    const requireCount = (expected: number): void => {
      if (args.length !== expected) {
        throw new UnsupportedError(`${namespace}.${method} expects ${String(expected)} arguments`, span);
      }
    };
    const requireString = (): void => {
      if (args[0]?.type !== "string") {
        throw new UnsupportedError(`${namespace}.${method} expects a String argument`, span);
      }
    };
    const optionalBool = (index: number): void => {
      const argument = args[index];
      if (argument !== undefined && argument.type !== "bool") {
        throw new UnsupportedError(`${namespace}.${method} expects a bool argument`, span);
      }
    };
    const intDict: ResolvedType = {
      type: "dict",
      container: { elementType: undefined, keyType: "string", valueType: "int" },
    };
    switch (`${namespace}.${method}`) {
      case "FileAccess.open":
        requireCount(2);
        requireString();
        if (args[1]?.type !== "int") {
          throw new UnsupportedError("FileAccess.open expects an int mode", span);
        }
        return { type: "file", container: NO_CONTAINER };
      case "FileAccess.file_exists":
        requireCount(1);
        requireString();
        return { type: "bool", container: NO_CONTAINER };
      case "FileAccess.get_size":
        requireCount(1);
        requireString();
        return { type: "int", container: NO_CONTAINER };
      case "FileAccess.get_md5":
      case "FileAccess.get_sha256":
        requireCount(1);
        requireString();
        return { type: "string", container: NO_CONTAINER };
      case "DirAccess.get_files_at":
        requireCount(1);
        requireString();
        return { type: "array", container: { elementType: "string", keyType: undefined, valueType: undefined } };
      case "DirAccess.open":
        requireCount(1);
        requireString();
        return { type: "dir", container: NO_CONTAINER };
      case "DirAccess.get_open_error":
        requireCount(0);
        return { type: "int", container: NO_CONTAINER };
      case "OS.get_name":
        requireCount(0);
        return { type: "string", container: NO_CONTAINER };
      case "OS.get_environment":
        requireCount(1);
        requireString();
        return { type: "string", container: NO_CONTAINER };
      case "OS.has_environment":
        requireCount(1);
        requireString();
        return { type: "bool", container: NO_CONTAINER };
      case "OS.get_version":
      case "OS.get_version_alias":
      case "OS.get_locale":
      case "OS.get_locale_language":
      case "OS.get_temp_dir":
      case "OS.get_user_data_dir":
      case "OS.get_cache_dir":
      case "OS.get_config_dir":
        requireCount(0);
        return { type: "string", container: NO_CONTAINER };
      case "OS.is_debug_build":
        requireCount(0);
        return { type: "bool", container: NO_CONTAINER };
      case "OS.get_processor_count":
        requireCount(0);
        return { type: "int", container: NO_CONTAINER };
      case "OS.get_system_dir":
        if (args.length < 1 || args.length > 2 || args[0]?.type !== "int") {
          throw new UnsupportedError("OS.get_system_dir expects an int dir and an optional bool", span);
        }
        optionalBool(1);
        return { type: "string", container: NO_CONTAINER };
      case "OS.has_feature":
        requireCount(1);
        requireString();
        return { type: "bool", container: NO_CONTAINER };
      case "Time.get_ticks_msec":
      case "Time.get_ticks_usec":
        requireCount(0);
        return { type: "int", container: NO_CONTAINER };
      case "Time.get_unix_time_from_system":
        requireCount(0);
        return { type: "float", container: NO_CONTAINER };
      case "Time.get_unix_time_from_datetime_dict":
        requireCount(1);
        if (
          args[0]?.type !== "dict" ||
          args[0].container.keyType !== "string" ||
          args[0].container.valueType !== "int"
        ) {
          throw new UnsupportedError("Time.get_unix_time_from_datetime_dict expects a Dictionary[String, int]", span);
        }
        return { type: "int", container: NO_CONTAINER };
      case "Time.get_datetime_dict_from_unix_time":
      case "Time.get_date_dict_from_unix_time":
      case "Time.get_time_dict_from_unix_time":
        requireCount(1);
        if (args[0]?.type !== "int") {
          throw new UnsupportedError(`${namespace}.${method} expects one int argument`, span);
        }
        return intDict;
      case "Time.get_date_string_from_unix_time":
      case "Time.get_time_string_from_unix_time":
        requireCount(1);
        if (args[0]?.type !== "int") {
          throw new UnsupportedError(`${namespace}.${method} expects one int argument`, span);
        }
        return { type: "string", container: NO_CONTAINER };
      case "Time.get_datetime_string_from_unix_time":
        if (args.length < 1 || args.length > 2 || args[0]?.type !== "int") {
          throw new UnsupportedError("Time.get_datetime_string_from_unix_time expects an int and an optional bool", span);
        }
        optionalBool(1);
        return { type: "string", container: NO_CONTAINER };
      case "Time.get_datetime_dict_from_system":
        if (args.length > 1) {
          throw new UnsupportedError("Time.get_datetime_dict_from_system takes an optional bool", span);
        }
        optionalBool(0);
        return intDict;
      case "Time.get_date_dict_from_system":
      case "Time.get_time_dict_from_system":
        if (args.length > 1) {
          throw new UnsupportedError(`${namespace}.${method} takes an optional bool`, span);
        }
        optionalBool(0);
        return intDict;
      case "Time.get_date_string_from_system":
      case "Time.get_time_string_from_system":
        if (args.length > 1) {
          throw new UnsupportedError(`${namespace}.${method} takes an optional bool`, span);
        }
        optionalBool(0);
        return { type: "string", container: NO_CONTAINER };
      case "Time.get_datetime_string_from_system":
        if (args.length > 2) {
          throw new UnsupportedError("Time.get_datetime_string_from_system takes up to two bool arguments", span);
        }
        optionalBool(0);
        optionalBool(1);
        return { type: "string", container: NO_CONTAINER };
      case "Time.get_time_zone_from_system":
        requireCount(0);
        return {
          type: "dict",
          container: { elementType: undefined, keyType: "string", valueType: "variant" },
        };
      case "JSON.stringify": {
        if (args.length < 1 || args.length > 4) {
          throw new UnsupportedError("JSON.stringify expects one to four arguments", span);
        }
        if (args[0]?.type === "void") {
          throw new UnsupportedError("JSON.stringify cannot serialize void", span);
        }
        if (args[1] !== undefined && args[1].type !== "string") {
          throw new UnsupportedError("JSON.stringify expects a String indent", span);
        }
        if (args.slice(2).some((argument) => argument.type !== "bool")) {
          throw new UnsupportedError("JSON.stringify expects bool sort_keys and full_precision", span);
        }
        return { type: "string", container: NO_CONTAINER };
      }
      case "JSON.parse_string":
        requireCount(1);
        requireString();
        return { type: "variant", container: NO_CONTAINER };
      default:
        throw new UnsupportedError(`static API '${namespace}.${method}' is outside P14`, span);
    }
  }

  private mathStaticResult(name: string, args: readonly IrExpression[], span: SourceSpan): ResolvedType {
    const color: ResolvedType = { type: "math", container: mathContainer("color") };
    switch (name) {
      case "hex":
      case "hex64":
        if (args.length !== 1 || args[0]?.type !== "int") {
          throw new UnsupportedError(`Color.${name} expects one int argument`, span);
        }
        return color;
      case "html":
        if (args.length !== 1 || args[0]?.type !== "string") {
          throw new UnsupportedError("Color.html expects one String argument", span);
        }
        return color;
      case "from_string":
        if (
          args.length !== 2 ||
          args[0]?.type !== "string" ||
          args[1]?.type !== "math" ||
          args[1]?.container.mathKind !== "color"
        ) {
          throw new UnsupportedError("Color.from_string expects a String and a Color", span);
        }
        return color;
      case "from_rgba8":
        if ((args.length !== 3 && args.length !== 4) || args.some((argument) => argument.type !== "int")) {
          throw new UnsupportedError("Color.from_rgba8 expects three or four int arguments", span);
        }
        return color;
      case "html_is_valid":
        if (args.length !== 1 || args[0]?.type !== "string") {
          throw new UnsupportedError("Color.html_is_valid expects one String argument", span);
        }
        return { type: "bool", container: NO_CONTAINER };
      case "from_hsv":
        if (
          args.length < 3 ||
          args.length > 4 ||
          args.some((argument) => argument.type !== "int" && argument.type !== "float")
        ) {
          throw new UnsupportedError("Color.from_hsv expects three or four numeric arguments", span);
        }
        return color;
      case "from_rgbe9995":
        if (args.length !== 1 || args[0]?.type !== "int") {
          throw new UnsupportedError("Color.from_rgbe9995 expects one int argument", span);
        }
        return color;
      case "from_ok_hsl":
        if (
          args.length < 3 ||
          args.length > 4 ||
          args.some((argument) => argument.type !== "int" && argument.type !== "float")
        ) {
          throw new UnsupportedError("Color.from_ok_hsl expects three or four numeric arguments", span);
        }
        return color;
      default:
        throw new UnsupportedError(`static method 'Color.${name}' is outside P13g`, span);
    }
  }

  private memberCallResult(object: IrExpression, method: string, args: readonly IrExpression[], span: SourceSpan): ResolvedType {
    if (object.type === "nodePath") {
      switch (method) {
        case "get_name_count":
        case "get_subname_count":
          if (args.length !== 0) throw new UnsupportedError(`NodePath.${method} takes no arguments`, span);
          return { type: "int", container: NO_CONTAINER };
        case "get_name":
          if (args.length !== 1 || args[0]?.type !== "int") {
            throw new UnsupportedError("NodePath.get_name expects one int index", span);
          }
          return { type: "stringName", container: NO_CONTAINER };
        case "get_subname":
          if (args.length !== 1 || args[0]?.type !== "int") {
            throw new UnsupportedError("NodePath.get_subname expects one int index", span);
          }
          return { type: "string", container: NO_CONTAINER };
        case "get_concatenated_names":
          if (args.length !== 0) throw new UnsupportedError("NodePath.get_concatenated_names takes no arguments", span);
          return { type: "stringName", container: NO_CONTAINER };
        case "get_concatenated_subnames":
          if (args.length !== 0) throw new UnsupportedError("NodePath.get_concatenated_subnames takes no arguments", span);
          return { type: "string", container: NO_CONTAINER };
        case "is_absolute":
        case "is_empty":
          if (args.length !== 0) throw new UnsupportedError(`NodePath.${method} takes no arguments`, span);
          return { type: "bool", container: NO_CONTAINER };
        case "slice":
          if (args.length < 1 || args.length > 2 || !args.every((argument) => argument.type === "int")) {
            throw new UnsupportedError("NodePath.slice expects one or two int arguments", span);
          }
          return { type: "nodePath", container: NO_CONTAINER };
        case "get_as_property_path":
          if (args.length !== 0) throw new UnsupportedError("NodePath.get_as_property_path takes no arguments", span);
          return { type: "nodePath", container: NO_CONTAINER };
        default:
          throw new UnsupportedError(`NodePath method '${method}' is not supported`, span);
      }
    }
    if (object.type === "string" || object.type === "stringName") {
      switch (method) {
        case "length":
          if (args.length !== 0) throw new UnsupportedError("String.length takes no arguments", span);
          return { type: "int", container: NO_CONTAINER };
        case "to_upper":
        case "to_lower":
          if (args.length !== 0) throw new UnsupportedError(`String.${method} takes no arguments`, span);
          return { type: "string", container: NO_CONTAINER };
        case "substr":
          if (args.length < 1 || args.length > 2 || !args.every((argument) => argument.type === "int")) {
            throw new UnsupportedError("String.substr expects one or two int arguments", span);
          }
          return { type: "string", container: NO_CONTAINER };
        case "replace":
          if (args.length !== 2 || !args.every((argument) => argument.type === "string")) {
            throw new UnsupportedError("String.replace expects two String arguments", span);
          }
          return { type: "string", container: NO_CONTAINER };
        case "find":
          if (args.length !== 1 || args[0]?.type !== "string") {
            throw new UnsupportedError("String.find expects one String argument", span);
          }
          return { type: "int", container: NO_CONTAINER };
        case "contains":
          if (args.length !== 1 || args[0]?.type !== "string") {
            throw new UnsupportedError("String.contains expects one String argument", span);
          }
          return { type: "bool", container: NO_CONTAINER };
        case "split":
          if (args.length !== 1 || args[0]?.type !== "string") {
            throw new UnsupportedError("String.split expects one String delimiter", span);
          }
          return { type: "array", container: { elementType: "string", keyType: undefined, valueType: undefined } };
        case "begins_with":
        case "ends_with":
          if (args.length !== 1 || args[0]?.type !== "string") {
            throw new UnsupportedError(`String.${method} expects one String argument`, span);
          }
          return { type: "bool", container: NO_CONTAINER };
        case "count":
        case "countn":
          if (
            args.length < 1 ||
            args.length > 3 ||
            args[0]?.type !== "string" ||
            args.slice(1).some((argument) => argument.type !== "int")
          ) {
            throw new UnsupportedError(`String.${method} expects one String and up to two int arguments`, span);
          }
          return { type: "int", container: NO_CONTAINER };
        case "rfind":
        case "rfindn":
          if (
            args.length < 1 ||
            args.length > 2 ||
            args[0]?.type !== "string" ||
            args.slice(1).some((argument) => argument.type !== "int")
          ) {
            throw new UnsupportedError(`String.${method} expects one String and an optional int`, span);
          }
          return { type: "int", container: NO_CONTAINER };
        case "get_slice_count":
          if (args.length !== 1 || args[0]?.type !== "string") {
            throw new UnsupportedError("String.get_slice_count expects one String delimiter", span);
          }
          return { type: "int", container: NO_CONTAINER };
        case "get_slice":
          if (args.length !== 2 || args[0]?.type !== "string" || args[1]?.type !== "int") {
            throw new UnsupportedError("String.get_slice expects a String delimiter and an int index", span);
          }
          return { type: "string", container: NO_CONTAINER };
        case "trim_prefix":
        case "trim_suffix":
        case "lstrip":
        case "rstrip":
          if (args.length !== 1 || args[0]?.type !== "string") {
            throw new UnsupportedError(`String.${method} expects one String argument`, span);
          }
          return { type: "string", container: NO_CONTAINER };
        case "left":
        case "right":
        case "pad_decimals":
        case "pad_zeros":
        case "repeat":
          if (args.length !== 1 || args[0]?.type !== "int") {
            throw new UnsupportedError(`String.${method} expects one int argument`, span);
          }
          return { type: "string", container: NO_CONTAINER };
        case "lpad":
        case "rpad":
          if (
            args.length < 1 ||
            args.length > 2 ||
            args[0]?.type !== "int" ||
            args.slice(1).some((argument) => argument.type !== "string")
          ) {
            throw new UnsupportedError(`String.${method} expects an int length and an optional String character`, span);
          }
          return { type: "string", container: NO_CONTAINER };
        case "strip_edges":
          if (args.length > 2 || args.some((argument) => argument.type !== "bool")) {
            throw new UnsupportedError("String.strip_edges expects up to two bool arguments", span);
          }
          return { type: "string", container: NO_CONTAINER };
        case "reverse":
          if (args.length !== 0) throw new UnsupportedError("String.reverse takes no arguments", span);
          return { type: "string", container: NO_CONTAINER };
        case "is_empty":
          if (args.length !== 0) throw new UnsupportedError("String.is_empty takes no arguments", span);
          return { type: "bool", container: NO_CONTAINER };
        case "to_int":
          if (args.length !== 0) throw new UnsupportedError("String.to_int takes no arguments", span);
          return { type: "int", container: NO_CONTAINER };
        case "to_float":
          if (args.length !== 0) throw new UnsupportedError("String.to_float takes no arguments", span);
          return { type: "float", container: NO_CONTAINER };
        case "join":
          if (args.length !== 1 || args[0]?.type !== "packed" || args[0].container.packedKind !== "string") {
            throw new UnsupportedError("String.join expects one PackedStringArray argument", span);
          }
          return { type: "string", container: NO_CONTAINER };
        case "split_floats":
          if (
            args.length < 1 ||
            args.length > 2 ||
            args[0]?.type !== "string" ||
            (args[1] !== undefined && args[1].type !== "bool")
          ) {
            throw new UnsupportedError("String.split_floats expects a String delimiter and an optional bool", span);
          }
          return { type: "packed", container: packedContainer("float64") };
        case "hex_decode":
        case "to_utf8_buffer":
        case "to_ascii_buffer":
        case "to_utf16_buffer":
        case "to_utf32_buffer":
        case "md5_buffer":
        case "sha1_buffer":
        case "sha256_buffer":
          if (args.length !== 0) throw new UnsupportedError(`String.${method} takes no arguments`, span);
          return { type: "packed", container: packedContainer("byte") };
        case "hash":
        case "hex_to_int":
        case "bin_to_int":
          if (args.length !== 0) throw new UnsupportedError(`String.${method} takes no arguments`, span);
          return { type: "int", container: NO_CONTAINER };
        case "is_valid_hex_number":
          if (args.length > 1 || (args[0] !== undefined && args[0].type !== "bool")) {
            throw new UnsupportedError("String.is_valid_hex_number takes an optional bool", span);
          }
          return { type: "bool", container: NO_CONTAINER };
        case "is_valid_int":
        case "is_valid_float":
          if (args.length !== 0) throw new UnsupportedError(`String.${method} takes no arguments`, span);
          return { type: "bool", container: NO_CONTAINER };
        case "to_camel_case":
        case "to_pascal_case":
        case "to_snake_case":
        case "to_kebab_case":
        case "capitalize":
          if (args.length !== 0) throw new UnsupportedError(`String.${method} takes no arguments`, span);
          return { type: "string", container: NO_CONTAINER };
        case "to_wchar_buffer":
          if (args.length !== 0) throw new UnsupportedError("String.to_wchar_buffer takes no arguments", span);
          return { type: "packed", container: packedContainer("byte") };
        case "md5_text":
        case "sha1_text":
        case "sha256_text":
          if (args.length !== 0) throw new UnsupportedError(`String.${method} takes no arguments`, span);
          return { type: "string", container: NO_CONTAINER };
        case "uri_encode":
        case "uri_decode":
          if (args.length !== 0) throw new UnsupportedError(`String.${method} takes no arguments`, span);
          return { type: "string", container: NO_CONTAINER };
        case "format": {
          if (args.length < 1 || args.length > 2) {
            throw new UnsupportedError("String.format expects an Array or Dictionary and an optional String placeholder", span);
          }
          const target = args[0];
          if (target === undefined || (target.type !== "array" && target.type !== "dict")) {
            throw new UnsupportedError("String.format expects an Array or Dictionary argument", span);
          }
          if (args[1] !== undefined && args[1].type !== "string") {
            throw new UnsupportedError("String.format placeholder must be a String", span);
          }
          return { type: "string", container: NO_CONTAINER };
        }
        case "c_escape":
        case "c_unescape":
        case "json_escape":
        case "xml_unescape":
        case "strip_escapes":
          if (args.length !== 0) throw new UnsupportedError(`String.${method} takes no arguments`, span);
          return { type: "string", container: NO_CONTAINER };
        case "xml_escape":
          if (args.length > 1 || (args[0] !== undefined && args[0].type !== "bool")) {
            throw new UnsupportedError("String.xml_escape takes an optional bool", span);
          }
          return { type: "string", container: NO_CONTAINER };
        case "containsn":
          if (args.length !== 1 || args[0]?.type !== "string") {
            throw new UnsupportedError("String.containsn expects one String argument", span);
          }
          return { type: "bool", container: NO_CONTAINER };
        case "findn":
          if (
            args.length < 1 ||
            args.length > 2 ||
            args[0]?.type !== "string" ||
            (args[1] !== undefined && args[1].type !== "int")
          ) {
            throw new UnsupportedError("String.findn expects a String and an optional int from", span);
          }
          return { type: "int", container: NO_CONTAINER };
        case "replacen":
          if (args.length !== 2 || args[0]?.type !== "string" || args[1]?.type !== "string") {
            throw new UnsupportedError("String.replacen expects two String arguments", span);
          }
          return { type: "string", container: NO_CONTAINER };
        case "rsplit":
          if (args.length > 3) {
            throw new UnsupportedError("String.rsplit takes at most three arguments", span);
          }
          if (args[0] !== undefined && args[0].type !== "string") {
            throw new UnsupportedError("String.rsplit delimiter must be a String", span);
          }
          if (args[1] !== undefined && args[1].type !== "bool") {
            throw new UnsupportedError("String.rsplit allow_empty must be a bool", span);
          }
          if (args[2] !== undefined && args[2].type !== "int") {
            throw new UnsupportedError("String.rsplit maxsplit must be an int", span);
          }
          return { type: "packed", container: packedContainer("string") };
        case "get_slicec":
          if (args.length !== 2 || args[0]?.type !== "int" || args[1]?.type !== "int") {
            throw new UnsupportedError("String.get_slicec expects a delimiter int and a slice int", span);
          }
          return { type: "string", container: NO_CONTAINER };
        case "erase":
          if (
            args.length < 1 ||
            args.length > 2 ||
            args[0]?.type !== "int" ||
            (args[1] !== undefined && args[1].type !== "int")
          ) {
            throw new UnsupportedError("String.erase expects a position int and an optional chars int", span);
          }
          return { type: "string", container: NO_CONTAINER };
        case "insert":
          if (args.length !== 2 || args[0]?.type !== "int" || args[1]?.type !== "string") {
            throw new UnsupportedError("String.insert expects an int position and a String", span);
          }
          return { type: "string", container: NO_CONTAINER };
        case "remove_char":
          if (args.length !== 1 || args[0]?.type !== "int") {
            throw new UnsupportedError("String.remove_char expects one int character", span);
          }
          return { type: "string", container: NO_CONTAINER };
        case "remove_chars":
          if (args.length !== 1 || args[0]?.type !== "string") {
            throw new UnsupportedError("String.remove_chars expects one String", span);
          }
          return { type: "string", container: NO_CONTAINER };
        case "replace_char":
          if (args.length !== 2 || args[0]?.type !== "int" || args[1]?.type !== "int") {
            throw new UnsupportedError("String.replace_char expects two int characters", span);
          }
          return { type: "string", container: NO_CONTAINER };
        case "replace_chars":
          if (args.length !== 2 || args[0]?.type !== "string" || args[1]?.type !== "int") {
            throw new UnsupportedError("String.replace_chars expects a String and an int", span);
          }
          return { type: "string", container: NO_CONTAINER };
        case "unicode_at":
          if (args.length !== 1 || args[0]?.type !== "int") {
            throw new UnsupportedError("String.unicode_at expects one int index", span);
          }
          return { type: "int", container: NO_CONTAINER };
        case "match":
        case "matchn":
          if (args.length !== 1 || args[0]?.type !== "string") {
            throw new UnsupportedError(`String.${method} expects one String pattern`, span);
          }
          return { type: "bool", container: NO_CONTAINER };
        case "bigrams":
          if (args.length !== 0) throw new UnsupportedError("String.bigrams takes no arguments", span);
          return { type: "packed", container: packedContainer("string") };
        case "dedent":
          if (args.length !== 0) throw new UnsupportedError("String.dedent takes no arguments", span);
          return { type: "string", container: NO_CONTAINER };
        case "indent":
          if (args.length !== 1 || args[0]?.type !== "string") {
            throw new UnsupportedError("String.indent expects one String prefix", span);
          }
          return { type: "string", container: NO_CONTAINER };
        case "is_subsequence_of":
        case "is_subsequence_ofn":
          if (args.length !== 1 || args[0]?.type !== "string") {
            throw new UnsupportedError(`String.${method} expects one String argument`, span);
          }
          return { type: "bool", container: NO_CONTAINER };
        case "similarity":
          if (args.length !== 1 || args[0]?.type !== "string") {
            throw new UnsupportedError("String.similarity expects one String argument", span);
          }
          return { type: "float", container: NO_CONTAINER };
        case "get_base_dir":
        case "get_basename":
        case "get_extension":
        case "get_file":
        case "simplify_path":
        case "uri_file_decode":
        case "validate_node_name":
        case "validate_filename":
          if (args.length !== 0) throw new UnsupportedError(`String.${method} takes no arguments`, span);
          return { type: "string", container: NO_CONTAINER };
        case "path_join":
          if (args.length !== 1 || args[0]?.type !== "string") {
            throw new UnsupportedError("String.path_join expects one String argument", span);
          }
          return { type: "string", container: NO_CONTAINER };
        case "is_absolute_path":
        case "is_relative_path":
        case "is_valid_ascii_identifier":
        case "is_valid_identifier":
        case "is_valid_filename":
        case "is_valid_html_color":
        case "is_valid_unicode_identifier":
        case "is_valid_ip_address":
          if (args.length !== 0) throw new UnsupportedError(`String.${method} takes no arguments`, span);
          return { type: "bool", container: NO_CONTAINER };
        case "casecmp_to":
        case "nocasecmp_to":
        case "naturalcasecmp_to":
        case "naturalnocasecmp_to":
        case "filecasecmp_to":
        case "filenocasecmp_to":
          if (args.length !== 1 || args[0]?.type !== "string") {
            throw new UnsupportedError(`String.${method} expects one String argument`, span);
          }
          return { type: "int", container: NO_CONTAINER };
        default:
          throw new UnsupportedError(`String method '${method}' is outside P3/P11/P15`, span);
      }
    }
    if (object.type === "array") {
      const elementType = object.container.elementType ?? "null";
      const untypedElement = object.container.elementType === "variant";
      const matchesElement = (): boolean => {
        const argument = args[0];
        return argument !== undefined && argument.type !== "void" && (untypedElement || sameType(argument, elementType, NO_CONTAINER));
      };
      const matchesElementAt = (index: number): boolean => {
        const argument = args[index];
        return argument !== undefined && argument.type !== "void" && (untypedElement || sameType(argument, elementType, NO_CONTAINER));
      };
      const arrayOfElement = (argument: IrExpression | undefined): boolean =>
        argument !== undefined &&
        argument.type === "array" &&
        (untypedElement || argument.container.elementType === elementType);
      const callableInfo = (argument: IrExpression | undefined) =>
        argument?.type === "callable" ? argument.container : undefined;

      const predicateReturningBool = (argument: IrExpression | undefined): boolean => {
        const info = callableInfo(argument);
        return (
          info !== undefined &&
          info.callableParams?.length === 1 &&
          info.callableParams[0] === elementType &&
          (info.callableReturn === "bool" || (untypedElement && info.callableReturn === "variant"))
        );
      };
      switch (method) {
        case "append":
          if (args.length !== 1 || !matchesElement()) {
            throw new UnsupportedError("Array.append expects one element of the array type", span);
          }
          return { type: "void", container: NO_CONTAINER };
        case "size":
        case "clear":
        case "sort":
          if (args.length !== 0) throw new UnsupportedError(`Array.${method} takes no arguments`, span);
          return { type: method === "size" ? "int" : "void", container: NO_CONTAINER };
        case "has":
        case "erase":
          if (args.length !== 1 || !matchesElement()) {
            throw new UnsupportedError(`Array.${method} expects one element of the array type`, span);
          }
          return { type: method === "has" ? "bool" : "void", container: NO_CONTAINER };
        case "front":
        case "back":
        case "pop_back":
          if (args.length !== 0) throw new UnsupportedError(`Array.${method} takes no arguments`, span);
          return { type: elementType, container: NO_CONTAINER };
        case "push_front":
        case "fill":
          if (args.length !== 1 || !matchesElement()) {
            throw new UnsupportedError(`Array.${method} expects one element of the array type`, span);
          }
          return { type: "void", container: NO_CONTAINER };
        case "pop_front":
        case "min":
        case "max":
          if (args.length !== 0) throw new UnsupportedError(`Array.${method} takes no arguments`, span);
          return { type: elementType, container: NO_CONTAINER };
        case "insert":
          if (args.length !== 2 || args[0]?.type !== "int" || !matchesElementAt(1)) {
            throw new UnsupportedError("Array.insert expects an int position and one element", span);
          }
          return { type: "int", container: NO_CONTAINER };
        case "remove_at":
          if (args.length !== 1 || args[0]?.type !== "int") {
            throw new UnsupportedError("Array.remove_at expects one int argument", span);
          }
          return { type: "void", container: NO_CONTAINER };
        case "resize":
          if (args.length !== 1 || args[0]?.type !== "int") {
            throw new UnsupportedError("Array.resize expects one int argument", span);
          }
          return { type: "int", container: NO_CONTAINER };
        case "count":
          if (args.length !== 1 || !matchesElement()) {
            throw new UnsupportedError("Array.count expects one element of the array type", span);
          }
          return { type: "int", container: NO_CONTAINER };
        case "rfind":
          if (
            args.length < 1 ||
            args.length > 2 ||
            !matchesElementAt(0) ||
            args.slice(1).some((argument) => argument.type !== "int")
          ) {
            throw new UnsupportedError("Array.rfind expects one element and an optional int", span);
          }
          return { type: "int", container: NO_CONTAINER };
        case "slice":
          if (
            args.length < 1 ||
            args.length > 4 ||
            args[0]?.type !== "int" ||
            args.slice(1, 3).some((argument) => argument.type !== "int" && argument.type !== undefined) ||
            (args[3] !== undefined && args[3].type !== "bool")
          ) {
            throw new UnsupportedError("Array.slice expects int indices and an optional bool", span);
          }
          return { type: "array", container: { elementType, keyType: undefined, valueType: undefined } };
        case "duplicate":
          if (args.length > 1 || args.some((argument) => argument.type !== "bool")) {
            throw new UnsupportedError("Array.duplicate expects an optional bool", span);
          }
          return { type: "array", container: { elementType, keyType: undefined, valueType: undefined } };
        case "append_array":
          if (args.length !== 1 || !arrayOfElement(args[0])) {
            throw new UnsupportedError("Array.append_array expects an Array of the same element type", span);
          }
          return { type: "void", container: NO_CONTAINER };
        case "is_empty":
          if (args.length !== 0) throw new UnsupportedError("Array.is_empty takes no arguments", span);
          return { type: "bool", container: NO_CONTAINER };
        case "all":
        case "any":
        case "filter":
          if (args.length !== 1 || !predicateReturningBool(args[0])) {
            throw new UnsupportedError(`Array.${method} expects a Callable(element: T) -> bool`, span);
          }
          return {
            type: method === "filter" ? "array" : "bool",
            container: method === "filter" ? { elementType, keyType: undefined, valueType: undefined } : NO_CONTAINER,
          };
        case "map": {
          const info = callableInfo(args[0]);
          const returnType = info?.callableReturn;
          if (
            args.length !== 1 ||
            info === undefined ||
            info.callableParams?.length !== 1 ||
            info.callableParams[0] !== elementType ||
            returnType === undefined ||
            returnType === "void"
          ) {
            throw new UnsupportedError("Array.map expects a Callable(element: T) -> V", span);
          }
          return { type: "array", container: { elementType: returnType, keyType: undefined, valueType: undefined } };
        }
        case "reduce": {
          const info = callableInfo(args[0]);
          const accumulatorType = info?.callableParams?.[0];
          if (
            args.length !== 2 ||
            info === undefined ||
            info.callableParams?.length !== 2 ||
            accumulatorType === undefined ||
            info.callableParams[1] !== elementType ||
            info.callableReturn !== accumulatorType ||
            args[1]?.type !== accumulatorType
          ) {
            throw new UnsupportedError("Array.reduce expects a Callable(accumulator, element) and an initial value", span);
          }
          return { type: accumulatorType, container: NO_CONTAINER };
        }
        case "bsearch":
          if (
            args.length < 1 ||
            args.length > 2 ||
            !matchesElement() ||
            (args[1] !== undefined && args[1].type !== "bool")
          ) {
            throw new UnsupportedError("Array.bsearch expects one element and an optional bool", span);
          }
          return { type: "int", container: NO_CONTAINER };
        case "bsearch_custom": {
          const info = callableInfo(args[1]);
          if (
            args.length < 2 ||
            args.length > 3 ||
            !matchesElement() ||
            info === undefined ||
            info.callableParams?.length !== 2 ||
            info.callableParams[0] !== elementType ||
            info.callableParams[1] !== elementType ||
            (info.callableReturn !== "bool" && !(untypedElement && info.callableReturn === "variant")) ||
            (args[2] !== undefined && args[2].type !== "bool")
          ) {
            throw new UnsupportedError(
              "Array.bsearch_custom expects one element, a Callable(element, element) -> bool and an optional bool",
              span,
            );
          }
          return { type: "int", container: NO_CONTAINER };
        }
        case "sort_custom": {
          const info = callableInfo(args[0]);
          if (
            args.length !== 1 ||
            info === undefined ||
            info.callableParams?.length !== 2 ||
            info.callableParams[0] !== elementType ||
            info.callableParams[1] !== elementType ||
            (info.callableReturn !== "bool" && !(untypedElement && info.callableReturn === "variant"))
          ) {
            throw new UnsupportedError("Array.sort_custom expects a Callable(element, element) -> bool", span);
          }
          return { type: "void", container: NO_CONTAINER };
        }
        case "pick_random":
          if (args.length !== 0) throw new UnsupportedError("Array.pick_random takes no arguments", span);
          return { type: elementType, container: NO_CONTAINER };
        case "shuffle":
          if (args.length !== 0) throw new UnsupportedError("Array.shuffle takes no arguments", span);
          return { type: "void", container: NO_CONTAINER };
        default:
          throw new UnsupportedError(`Array method '${method}' is outside P3/P12/P15`, span);
      }
    }
    if (object.type === "dict") {
      const keyType = object.container.keyType ?? "null";
      const valueType = object.container.valueType ?? "null";
      const untypedKey = keyType === "variant";
      const untypedValue = valueType === "variant";
      if (
        (untypedKey || untypedValue) &&
        ["merge", "has_all", "find_key", "get_or_add", "merged", "recursive_equal", "duplicate_deep"].includes(method)
      ) {
        throw new UnsupportedError(`Dictionary.${method} on an untyped Dictionary is not supported yet`, span);
      }
      const matchesKey = (): boolean => {
        const argument = args[0];
        if (argument === undefined) {
          return false;
        }
        if (untypedKey) {
          return ["int", "string", "stringName", "nodePath"].includes(argument.type);
        }
        return sameType(argument, keyType, NO_CONTAINER);
      };
      const matchesValue = (argument: IrExpression | undefined): boolean => {
        if (argument === undefined) {
          return false;
        }
        if (untypedValue) {
          return ["int", "float", "string", "bool", "null", "variant"].includes(argument.type);
        }
        return sameType(argument, valueType, NO_CONTAINER);
      };
      const arrayOfKeys = (argument: IrExpression | undefined): boolean =>
        argument !== undefined && argument.type === "array" && argument.container.elementType === keyType;
      const sameDictionary = (argument: IrExpression | undefined): boolean =>
        argument !== undefined &&
        argument.type === "dict" &&
        argument.container.keyType === keyType &&
        argument.container.valueType === valueType;
      switch (method) {
        case "keys":
          if (args.length !== 0) throw new UnsupportedError("Dictionary.keys takes no arguments", span);
          return { type: "array", container: { elementType: keyType, keyType: undefined, valueType: undefined } };
        case "values":
          if (args.length !== 0) throw new UnsupportedError("Dictionary.values takes no arguments", span);
          return { type: "array", container: { elementType: valueType, keyType: undefined, valueType: undefined } };
        case "has":
          if (args.length !== 1 || !matchesKey()) {
            throw new UnsupportedError("Dictionary.has expects one key", span);
          }
          return { type: "bool", container: NO_CONTAINER };
        case "get":
          if (
            args.length < 1 ||
            args.length > 2 ||
            !matchesKey() ||
            (args[1] !== undefined && !matchesValue(args[1]))
          ) {
            throw new UnsupportedError("Dictionary.get expects one key and an optional default value", span);
          }
          return { type: valueType, container: NO_CONTAINER };
        case "erase":
          if (args.length !== 1 || !matchesKey()) {
            throw new UnsupportedError("Dictionary.erase expects one key", span);
          }
          return { type: "void", container: NO_CONTAINER };
        case "size":
          if (args.length !== 0) throw new UnsupportedError("Dictionary.size takes no arguments", span);
          return { type: "int", container: NO_CONTAINER };
        case "is_empty":
          if (args.length !== 0) throw new UnsupportedError("Dictionary.is_empty takes no arguments", span);
          return { type: "bool", container: NO_CONTAINER };
        case "merge":
          if (
            args.length < 1 ||
            args.length > 2 ||
            !sameDictionary(args[0]) ||
            (args[1] !== undefined && args[1].type !== "bool")
          ) {
            throw new UnsupportedError("Dictionary.merge expects a Dictionary and an optional bool", span);
          }
          return { type: "void", container: NO_CONTAINER };
        case "has_all":
          if (args.length !== 1 || !arrayOfKeys(args[0])) {
            throw new UnsupportedError("Dictionary.has_all expects an Array of keys", span);
          }
          return { type: "bool", container: NO_CONTAINER };
        case "find_key":
          if (args.length !== 1 || !matchesValue(args[0])) {
            throw new UnsupportedError("Dictionary.find_key expects one value of the dictionary value type", span);
          }
          return { type: keyType, container: NO_CONTAINER };
        case "duplicate":
          if (args.length > 1 || args.some((argument) => argument.type !== "bool")) {
            throw new UnsupportedError("Dictionary.duplicate expects an optional bool", span);
          }
          return { type: "dict", container: { elementType: undefined, keyType, valueType } };
        case "clear":
          if (args.length !== 0) throw new UnsupportedError("Dictionary.clear takes no arguments", span);
          return { type: "void", container: NO_CONTAINER };
        case "get_or_add":
          if (
            args.length < 1 ||
            args.length > 2 ||
            !matchesKey() ||
            (args[1] !== undefined && !matchesValue(args[1])) ||
            (args.length === 1 && valueType !== "null" && valueType !== "variant")
          ) {
            throw new UnsupportedError("Dictionary.get_or_add expects a key and a default value of the dictionary value type", span);
          }
          return { type: valueType, container: NO_CONTAINER };
        case "merged":
          if (
            args.length < 1 ||
            args.length > 2 ||
            !sameDictionary(args[0]) ||
            (args[1] !== undefined && args[1].type !== "bool")
          ) {
            throw new UnsupportedError("Dictionary.merged expects a Dictionary and an optional bool", span);
          }
          return { type: "dict", container: { elementType: undefined, keyType, valueType } };
        case "recursive_equal":
          if (args.length !== 2 || !sameDictionary(args[0]) || args[1]?.type !== "int") {
            throw new UnsupportedError("Dictionary.recursive_equal expects a Dictionary and an int recursion count", span);
          }
          return { type: "bool", container: NO_CONTAINER };
        case "duplicate_deep":
          if (args.length > 1 || (args[0] !== undefined && args[0].type !== "int")) {
            throw new UnsupportedError("Dictionary.duplicate_deep expects an optional int argument", span);
          }
          return { type: "dict", container: { elementType: undefined, keyType, valueType } };
        default:
          throw new UnsupportedError(`Dictionary method '${method}' is outside P3/P12/P15`, span);
      }
    }
    if (object.type === "math") {
      const kind = object.container.mathKind;
      if (kind === undefined) {
        throw new UnsupportedError("math type is missing its kind", span);
      }
      const returnsSelf: ResolvedType = { type: "math", container: mathContainer(kind) };
      const expectCount = (count: number): void => {
        if (args.length !== count) {
          throw new UnsupportedError(`math value ${method} expects ${String(count)} arguments`, span);
        }
      };
      const expectSameKind = (index: number): void => {
        const argument = args[index];
        if (argument === undefined || argument.type !== "math" || argument.container.mathKind !== kind) {
          throw new UnsupportedError(`math value ${method} expects a ${kind} argument`, span);
        }
      };
      const expectInt = (index: number): void => {
        if (args[index]?.type !== "int") {
          throw new UnsupportedError(`math value ${method} expects an int argument`, span);
        }
      };
      if (kind === "color") {
        const expectColor = (index: number): void => {
          const argument = args[index];
          if (argument === undefined || argument.type !== "math" || argument.container.mathKind !== "color") {
            throw new UnsupportedError(`Color method ${method} expects a Color argument`, span);
          }
        };
        const expectNumeric = (index: number): void => {
          const argument = args[index];
          if (argument === undefined || !isNumeric(argument.type)) {
            throw new UnsupportedError(`Color method ${method} expects a numeric argument`, span);
          }
        };
        switch (method) {
          case "inverted":
          case "srgb_to_linear":
          case "linear_to_srgb":
            expectCount(0);
            return returnsSelf;
          case "is_equal_approx":
            expectCount(1);
            expectColor(0);
            return { type: "bool", container: NO_CONTAINER };
          case "to_rgba32":
          case "to_argb32":
          case "to_abgr32":
          case "to_rgba64":
          case "to_argb64":
          case "to_abgr64":
            expectCount(0);
            return { type: "int", container: NO_CONTAINER };
          case "get_luminance":
            expectCount(0);
            return { type: "float", container: NO_CONTAINER };
          case "blend":
            expectCount(1);
            expectColor(0);
            return returnsSelf;
          case "lerp":
            expectCount(2);
            expectColor(0);
            expectNumeric(1);
            return returnsSelf;
          case "lightened":
          case "darkened":
            expectCount(1);
            expectNumeric(0);
            return returnsSelf;
          case "clamp":
            if (args.length > 2) {
              throw new UnsupportedError("Color.clamp takes zero, one or two Color arguments", span);
            }
            if (args[0] !== undefined) expectColor(0);
            if (args[1] !== undefined) expectColor(1);
            return returnsSelf;
          case "to_html":
            if (args.length > 1 || (args[0] !== undefined && args[0].type !== "bool")) {
              throw new UnsupportedError("Color.to_html takes an optional bool", span);
            }
            return { type: "string", container: NO_CONTAINER };
          default:
            throw new UnsupportedError(`Color method '${method}' is outside P13g`, span);
        }
      }
      if (kind === "plane") {
        const expectPoint = (index: number): void => {
          const argument = args[index];
          if (argument === undefined || argument.type !== "math" || argument.container.mathKind !== "vector3") {
            throw new UnsupportedError(`Plane method ${method} expects a Vector3 argument`, span);
          }
        };
        switch (method) {
          case "distance_to":
            expectCount(1);
            expectPoint(0);
            return { type: "float", container: NO_CONTAINER };
          case "get_center":
            expectCount(0);
            return { type: "math", container: mathContainer("vector3") };
          case "has_point":
            if (args.length < 1 || args.length > 2) {
              throw new UnsupportedError("Plane.has_point expects a Vector3 and an optional float tolerance", span);
            }
            expectPoint(0);
            if (args[1] !== undefined && !isNumeric(args[1].type)) {
              throw new UnsupportedError("Plane.has_point tolerance must be numeric", span);
            }
            return { type: "bool", container: NO_CONTAINER };
          case "is_equal_approx":
            expectCount(1);
            expectSameKind(0);
            return { type: "bool", container: NO_CONTAINER };
          case "is_finite":
            expectCount(0);
            return { type: "bool", container: NO_CONTAINER };
          case "is_point_over":
            expectCount(1);
            expectPoint(0);
            return { type: "bool", container: NO_CONTAINER };
          case "normalized":
            expectCount(0);
            return returnsSelf;
          case "project":
            expectCount(1);
            expectPoint(0);
            return { type: "math", container: mathContainer("vector3") };
          case "intersect_3":
            expectCount(2);
            expectSameKind(0);
            expectSameKind(1);
            return { type: "variant", container: NO_CONTAINER };
          case "intersects_ray":
          case "intersects_segment":
            expectCount(2);
            expectPoint(0);
            expectPoint(1);
            return { type: "variant", container: NO_CONTAINER };
          default:
            throw new UnsupportedError(`Plane method '${method}' is outside P17/P27`, span);
        }
      }
      if (kind === "quaternion") {
        const expectQuat = (index: number): void => {
          const argument = args[index];
          if (argument === undefined || argument.type !== "math" || argument.container.mathKind !== "quaternion") {
            throw new UnsupportedError(`Quaternion method ${method} expects a Quaternion argument`, span);
          }
        };
        switch (method) {
          case "angle_to":
            expectCount(1);
            expectQuat(0);
            return { type: "float", container: NO_CONTAINER };
          case "dot":
            expectCount(1);
            expectQuat(0);
            return { type: "float", container: NO_CONTAINER };
          case "inverse":
          case "normalized":
            expectCount(0);
            return returnsSelf;
          case "length":
          case "length_squared":
          case "get_angle":
            expectCount(0);
            return { type: "float", container: NO_CONTAINER };
          case "is_normalized":
          case "is_finite":
            expectCount(0);
            return { type: "bool", container: NO_CONTAINER };
          case "is_equal_approx":
            expectCount(1);
            expectQuat(0);
            return { type: "bool", container: NO_CONTAINER };
          case "get_axis":
            expectCount(0);
            return { type: "math", container: mathContainer("vector3") };
          case "get_euler":
            if (args.length > 1 || (args[0] !== undefined && args[0].type !== "int")) {
              throw new UnsupportedError("Quaternion.get_euler expects an optional int Euler order", span);
            }
            return { type: "math", container: mathContainer("vector3") };
          case "slerp":
            if (args.length !== 2) {
              throw new UnsupportedError("Quaternion.slerp expects a Quaternion and a float weight", span);
            }
            expectQuat(0);
            if (args[1] === undefined || !isNumeric(args[1].type)) {
              throw new UnsupportedError("Quaternion.slerp expects a numeric weight", span);
            }
            return returnsSelf;
          case "log":
          case "exp":
            expectCount(0);
            return returnsSelf;
          case "slerpni":
            if (args.length !== 2) {
              throw new UnsupportedError("Quaternion.slerpni expects a Quaternion and a float weight", span);
            }
            expectQuat(0);
            if (args[1] === undefined || !isNumeric(args[1].type)) {
              throw new UnsupportedError("Quaternion.slerpni expects a numeric weight", span);
            }
            return returnsSelf;
          case "spherical_cubic_interpolate":
            if (args.length !== 4) {
              throw new UnsupportedError("Quaternion.spherical_cubic_interpolate expects three Quaternions and a float weight", span);
            }
            expectQuat(0);
            expectQuat(1);
            expectQuat(2);
            if (args[3] === undefined || !isNumeric(args[3].type)) {
              throw new UnsupportedError("Quaternion.spherical_cubic_interpolate expects a numeric weight", span);
            }
            return returnsSelf;
          case "spherical_cubic_interpolate_in_time":
            if (args.length !== 7) {
              throw new UnsupportedError(
                "Quaternion.spherical_cubic_interpolate_in_time expects three Quaternions and four numeric arguments",
                span,
              );
            }
            expectQuat(0);
            expectQuat(1);
            expectQuat(2);
            for (let index = 3; index < 7; index += 1) {
              const argument = args[index];
              if (argument === undefined || !isNumeric(argument.type)) {
                throw new UnsupportedError(
                  "Quaternion.spherical_cubic_interpolate_in_time expects numeric weights and times",
                  span,
                );
              }
            }
            return returnsSelf;
          default:
            throw new UnsupportedError(`Quaternion method '${method}' is outside P17/P25`, span);
        }
      }
      if (isRectMathKind(kind)) {
        const pointKind: IrMathKind = kind === "rect2" ? "vector2" : "vector2i";
        const pointLabel = kind === "rect2" ? "Vector2" : "Vector2i";
        const expectPoint = (index: number): void => {
          const argument = args[index];
          if (argument === undefined || argument.type !== "math" || argument.container.mathKind !== pointKind) {
            throw new UnsupportedError(`Rect method ${method} expects a ${pointLabel} argument`, span);
          }
        };
        const expectNumeric = (index: number): void => {
          const argument = args[index];
          if (argument === undefined || !isNumeric(argument.type)) {
            throw new UnsupportedError(`Rect method ${method} expects a numeric argument`, span);
          }
        };
        switch (method) {
          case "abs":
            expectCount(0);
            return returnsSelf;
          case "get_area":
            expectCount(0);
            return { type: kind === "rect2" ? "float" : "int", container: NO_CONTAINER };
          case "get_center":
            expectCount(0);
            return { type: "math", container: mathContainer(pointKind) };
          case "has_area":
            expectCount(0);
            return { type: "bool", container: NO_CONTAINER };
          case "encloses":
            expectCount(1);
            expectSameKind(0);
            return { type: "bool", container: NO_CONTAINER };
          case "intersection":
          case "merge":
            expectCount(1);
            expectSameKind(0);
            return returnsSelf;
          case "expand":
            expectCount(1);
            expectPoint(0);
            return returnsSelf;
          case "has_point":
            expectCount(1);
            expectPoint(0);
            return { type: "bool", container: NO_CONTAINER };
          case "grow":
            expectCount(1);
            expectNumeric(0);
            return returnsSelf;
          case "grow_individual":
            expectCount(4);
            expectNumeric(0);
            expectNumeric(1);
            expectNumeric(2);
            expectNumeric(3);
            return returnsSelf;
          case "grow_side":
            expectCount(2);
            expectInt(0);
            expectNumeric(1);
            return returnsSelf;
          case "intersects":
            if (kind === "rect2i") {
              expectCount(1);
              expectSameKind(0);
            } else {
              if (args.length < 1 || args.length > 2) {
                throw new UnsupportedError("Rect2.intersects expects a Rect2 and an optional bool", span);
              }
              expectSameKind(0);
              if (args[1] !== undefined && args[1].type !== "bool") {
                throw new UnsupportedError("Rect2.intersects optional include_borders must be bool", span);
              }
            }
            return { type: "bool", container: NO_CONTAINER };
          default:
            throw new UnsupportedError(`rect method '${method}' is outside P13f`, span);
        }
      }
      switch (method) {
        case "abs":
        case "sign":
          expectCount(0);
          return returnsSelf;
        case "length":
          expectCount(0);
          return { type: "float", container: NO_CONTAINER };
        case "length_squared":
          expectCount(0);
          return { type: isIntegerMathKind(kind) ? "int" : "float", container: NO_CONTAINER };
        case "max_axis_index":
        case "min_axis_index":
          expectCount(0);
          return { type: "int", container: NO_CONTAINER };
        case "distance_to":
          expectCount(1);
          expectSameKind(0);
          return { type: "float", container: NO_CONTAINER };
        case "distance_squared_to":
          expectCount(1);
          expectSameKind(0);
          return { type: isIntegerMathKind(kind) ? "int" : "float", container: NO_CONTAINER };
        case "max":
        case "min":
        case "snapped":
          expectCount(1);
          expectSameKind(0);
          return returnsSelf;
        case "clamp":
          expectCount(2);
          expectSameKind(0);
          expectSameKind(1);
          return returnsSelf;
        case "clampi":
          if (!isIntegerMathKind(kind)) {
            throw new UnsupportedError("math value clampi is only on integer vectors", span);
          }
          expectCount(2);
          expectInt(0);
          expectInt(1);
          return returnsSelf;
        case "mini":
        case "maxi":
          if (!isIntegerMathKind(kind)) {
            throw new UnsupportedError(`math value ${method} is only on integer vectors`, span);
          }
          expectCount(1);
          expectInt(0);
          return returnsSelf;
        case "snappedi":
          if (!isIntegerMathKind(kind)) {
            throw new UnsupportedError("math value snappedi is only on integer vectors", span);
          }
          expectCount(1);
          expectInt(0);
          return returnsSelf;
        case "dot":
          if (isIntegerMathKind(kind)) {
            throw new UnsupportedError("math value dot is only on float vectors", span);
          }
          expectCount(1);
          expectSameKind(0);
          return { type: "float", container: NO_CONTAINER };
        case "cross":
          if (kind === "vector2") {
            expectCount(1);
            expectSameKind(0);
            return { type: "float", container: NO_CONTAINER };
          }
          if (kind === "vector3") {
            expectCount(1);
            expectSameKind(0);
            return returnsSelf;
          }
          throw new UnsupportedError("cross is only supported on Vector2 and Vector3", span);
        case "normalized":
          if (isIntegerMathKind(kind)) {
            throw new UnsupportedError("math value normalized is only on float vectors", span);
          }
          expectCount(0);
          return returnsSelf;
        case "is_normalized":
          if (isIntegerMathKind(kind)) {
            throw new UnsupportedError("math value is_normalized is only on float vectors", span);
          }
          expectCount(0);
          return { type: "bool", container: NO_CONTAINER };
        case "is_equal_approx":
          if (isIntegerMathKind(kind)) {
            throw new UnsupportedError("math value is_equal_approx is only on float vectors", span);
          }
          expectCount(1);
          expectSameKind(0);
          return { type: "bool", container: NO_CONTAINER };
        case "is_finite":
        case "is_zero_approx":
          if (isIntegerMathKind(kind)) {
            throw new UnsupportedError(`math value ${method} is only on float vectors`, span);
          }
          expectCount(0);
          return { type: "bool", container: NO_CONTAINER };
        case "lerp":
          if (isIntegerMathKind(kind)) {
            throw new UnsupportedError("math value lerp is only on float vectors", span);
          }
          expectCount(2);
          expectSameKind(0);
          if (args[1] === undefined || !isNumeric(args[1].type)) {
            throw new UnsupportedError("math value lerp expects a numeric weight", span);
          }
          return returnsSelf;
        case "clampf":
          if (isIntegerMathKind(kind)) {
            throw new UnsupportedError("math value clampf is only on float vectors", span);
          }
          expectCount(2);
          if (args[0] === undefined || !isNumeric(args[0].type) || args[1] === undefined || !isNumeric(args[1].type)) {
            throw new UnsupportedError("math value clampf expects two numeric bounds", span);
          }
          return returnsSelf;
        case "maxf":
        case "minf":
        case "snappedf":
          if (isIntegerMathKind(kind)) {
            throw new UnsupportedError(`math value ${method} is only on float vectors`, span);
          }
          expectCount(1);
          if (args[0] === undefined || !isNumeric(args[0].type)) {
            throw new UnsupportedError(`math value ${method} expects a numeric argument`, span);
          }
          return returnsSelf;
        case "floor":
        case "ceil":
        case "round":
          if (isIntegerMathKind(kind)) {
            throw new UnsupportedError(`math value ${method} is only on float vectors`, span);
          }
          expectCount(0);
          return returnsSelf;
        case "direction_to":
          if (isIntegerMathKind(kind)) {
            throw new UnsupportedError("math value direction_to is only on float vectors", span);
          }
          expectCount(1);
          expectSameKind(0);
          return returnsSelf;
        case "angle":
          if (kind !== "vector2") {
            throw new UnsupportedError("angle is only supported on Vector2", span);
          }
          expectCount(0);
          return { type: "float", container: NO_CONTAINER };
        case "angle_to":
          if (kind !== "vector2" && kind !== "vector3") {
            throw new UnsupportedError("angle_to is only supported on Vector2 and Vector3", span);
          }
          expectCount(1);
          expectSameKind(0);
          return { type: "float", container: NO_CONTAINER };
        case "angle_to_point":
          if (kind !== "vector2") {
            throw new UnsupportedError("angle_to_point is only supported on Vector2", span);
          }
          expectCount(1);
          expectSameKind(0);
          return { type: "float", container: NO_CONTAINER };
        case "aspect":
          if (kind !== "vector2") {
            throw new UnsupportedError("aspect is only supported on Vector2", span);
          }
          expectCount(0);
          return { type: "float", container: NO_CONTAINER };
        case "orthogonal":
          if (kind !== "vector2") {
            throw new UnsupportedError("orthogonal is only supported on Vector2", span);
          }
          expectCount(0);
          return returnsSelf;
        case "rotated":
          if (kind === "vector2") {
            expectCount(1);
            if (args[0] === undefined || !isNumeric(args[0].type)) {
              throw new UnsupportedError("Vector2.rotated expects a numeric angle", span);
            }
            return returnsSelf;
          }
          if (kind === "vector3") {
            expectCount(2);
            expectSameKind(0);
            if (args[1] === undefined || !isNumeric(args[1].type)) {
              throw new UnsupportedError("Vector3.rotated expects a Vector3 axis and a numeric angle", span);
            }
            return returnsSelf;
          }
          throw new UnsupportedError("rotated is only supported on Vector2 and Vector3", span);
        case "slerp":
          if (kind !== "vector2" && kind !== "vector3") {
            throw new UnsupportedError("slerp is only supported on Vector2 and Vector3", span);
          }
          expectCount(2);
          expectSameKind(0);
          if (args[1] === undefined || !isNumeric(args[1].type)) {
            throw new UnsupportedError("math value slerp expects a numeric weight", span);
          }
          return returnsSelf;
        case "cubic_interpolate":
          if (isIntegerMathKind(kind)) {
            throw new UnsupportedError("math value cubic_interpolate is only on float vectors", span);
          }
          expectCount(4);
          expectSameKind(0);
          expectSameKind(1);
          expectSameKind(2);
          if (args[3] === undefined || !isNumeric(args[3].type)) {
            throw new UnsupportedError("math value cubic_interpolate expects a numeric weight", span);
          }
          return returnsSelf;
        case "cubic_interpolate_in_time":
          if (isIntegerMathKind(kind)) {
            throw new UnsupportedError("math value cubic_interpolate_in_time is only on float vectors", span);
          }
          expectCount(7);
          expectSameKind(0);
          expectSameKind(1);
          expectSameKind(2);
          for (let index = 3; index < 7; index += 1) {
            const argument = args[index];
            if (argument === undefined || !isNumeric(argument.type)) {
              throw new UnsupportedError("math value cubic_interpolate_in_time expects numeric weights and times", span);
            }
          }
          return returnsSelf;
        case "bezier_interpolate":
        case "bezier_derivative":
          if (kind !== "vector2" && kind !== "vector3") {
            throw new UnsupportedError(`${method} is only supported on Vector2 and Vector3`, span);
          }
          expectCount(4);
          expectSameKind(0);
          expectSameKind(1);
          expectSameKind(2);
          if (args[3] === undefined || !isNumeric(args[3].type)) {
            throw new UnsupportedError(`math value ${method} expects a numeric t`, span);
          }
          return returnsSelf;
        case "octahedron_encode":
          if (kind !== "vector3") {
            throw new UnsupportedError("octahedron_encode is only supported on Vector3", span);
          }
          expectCount(0);
          return { type: "math", container: mathContainer("vector2") };
        case "reflect":
        case "slide":
        case "bounce":
          if (kind !== "vector2" && kind !== "vector3") {
            throw new UnsupportedError(`${method} is only supported on Vector2 and Vector3`, span);
          }
          expectCount(1);
          expectSameKind(0);
          return returnsSelf;
        case "project":
          if (kind !== "vector2" && kind !== "vector3") {
            throw new UnsupportedError("project is only supported on Vector2 and Vector3", span);
          }
          expectCount(1);
          expectSameKind(0);
          return returnsSelf;
        case "limit_length":
          if (kind !== "vector2" && kind !== "vector3") {
            throw new UnsupportedError("limit_length is only supported on Vector2 and Vector3", span);
          }
          if (args.length > 1 || (args[0] !== undefined && !isNumeric(args[0].type))) {
            throw new UnsupportedError("math value limit_length expects an optional numeric length", span);
          }
          return returnsSelf;
        case "move_toward":
          if (kind !== "vector2" && kind !== "vector3") {
            throw new UnsupportedError("move_toward is only supported on Vector2 and Vector3", span);
          }
          expectCount(2);
          expectSameKind(0);
          if (args[1] === undefined || !isNumeric(args[1].type)) {
            throw new UnsupportedError("math value move_toward expects a numeric delta", span);
          }
          return returnsSelf;
        case "posmod":
          if (isIntegerMathKind(kind)) {
            throw new UnsupportedError("math value posmod is only on float vectors", span);
          }
          expectCount(1);
          if (args[0] === undefined || !isNumeric(args[0].type)) {
            throw new UnsupportedError("math value posmod expects a numeric modulus", span);
          }
          return returnsSelf;
        case "posmodv":
          if (isIntegerMathKind(kind)) {
            throw new UnsupportedError("math value posmodv is only on float vectors", span);
          }
          expectCount(1);
          expectSameKind(0);
          return returnsSelf;
        case "inverse":
          if (kind !== "vector3" && kind !== "vector4") {
            throw new UnsupportedError("inverse is only supported on Vector3 and Vector4", span);
          }
          expectCount(0);
          return returnsSelf;
        case "signed_angle_to":
          if (kind !== "vector3") {
            throw new UnsupportedError("signed_angle_to is only supported on Vector3", span);
          }
          expectCount(2);
          expectSameKind(0);
          expectSameKind(1);
          return { type: "float", container: NO_CONTAINER };
        default:
          throw new UnsupportedError(`math value method '${method}' is outside P13/P22/P24`, span);
      }
    }
    if (object.type === "packed") {
      const kind = object.container.packedKind;
      if (kind === undefined) {
        throw new UnsupportedError("packed type is missing its kind", span);
      }
      const elementType = packedElementType(kind);
      const elementResolved = packedElementResolved(kind);
      const returnsPacked: ResolvedType = { type: "packed", container: packedContainer(kind) };
      const matchesElement = (argument: IrExpression | undefined): boolean => packedAcceptsArgument(kind, argument);
      const samePackedSource = (argument: IrExpression | undefined): boolean =>
        argument !== undefined && argument.type === "packed" && argument.container.packedKind === kind;
      const expectCount = (count: number): void => {
        if (args.length !== count) {
          throw new UnsupportedError(`packed array ${method} expects ${String(count)} arguments`, span);
        }
      };
      const expectElement = (): void => {
        if (!matchesElement(args[0])) {
          throw new UnsupportedError(`packed array ${method} expects one ${elementType} value`, span);
        }
      };
      switch (method) {
        case "append":
        case "push_back":
          expectCount(1);
          expectElement();
          return { type: "bool", container: NO_CONTAINER };
        case "append_array":
          expectCount(1);
          if (!samePackedSource(args[0])) {
            throw new UnsupportedError("packed array append_array expects the same packed array type", span);
          }
          return { type: "void", container: NO_CONTAINER };
        case "bsearch":
          if (args.length < 1 || args.length > 2 || !matchesElement(args[0]) || (args[1] !== undefined && args[1].type !== "bool")) {
            throw new UnsupportedError("packed array bsearch expects a value and an optional bool", span);
          }
          return { type: "int", container: NO_CONTAINER };
        case "clear":
        case "reverse":
        case "sort":
          expectCount(0);
          return { type: "void", container: NO_CONTAINER };
        case "count":
        case "has":
          expectCount(1);
          expectElement();
          return { type: method === "count" ? "int" : "bool", container: NO_CONTAINER };
        case "duplicate":
          expectCount(0);
          return returnsPacked;
        case "erase":
          expectCount(1);
          expectElement();
          return { type: "bool", container: NO_CONTAINER };
        case "fill":
          expectCount(1);
          expectElement();
          return { type: "void", container: NO_CONTAINER };
        case "find":
        case "rfind":
          if (args.length < 1 || args.length > 2 || !matchesElement(args[0]) || (args[1] !== undefined && args[1].type !== "int")) {
            throw new UnsupportedError(`packed array ${method} expects a value and an optional int`, span);
          }
          return { type: "int", container: NO_CONTAINER };
        case "get":
          expectCount(1);
          if (args[0]?.type !== "int") {
            throw new UnsupportedError("packed array get expects one int index", span);
          }
          return elementResolved;
        case "insert":
          expectCount(2);
          if (args[0]?.type !== "int" || !matchesElement(args[1])) {
            throw new UnsupportedError("packed array insert expects an int index and a value", span);
          }
          return { type: "int", container: NO_CONTAINER };
        case "is_empty":
          expectCount(0);
          return { type: "bool", container: NO_CONTAINER };
        case "remove_at":
          expectCount(1);
          if (args[0]?.type !== "int") {
            throw new UnsupportedError("packed array remove_at expects one int index", span);
          }
          return { type: "void", container: NO_CONTAINER };
        case "resize":
          expectCount(1);
          if (args[0]?.type !== "int") {
            throw new UnsupportedError("packed array resize expects one int argument", span);
          }
          return { type: "int", container: NO_CONTAINER };
        case "set":
          expectCount(2);
          if (args[0]?.type !== "int" || !matchesElement(args[1])) {
            throw new UnsupportedError("packed array set expects an int index and a value", span);
          }
          return { type: "void", container: NO_CONTAINER };
        case "size":
          expectCount(0);
          return { type: "int", container: NO_CONTAINER };
        case "slice":
          if (args.length < 1 || args.length > 2 || args.some((argument) => argument.type !== "int")) {
            throw new UnsupportedError("packed array slice expects one or two int arguments", span);
          }
          return returnsPacked;
        case "to_byte_array":
          if (kind === "byte") {
            throw new UnsupportedError("PackedByteArray has no to_byte_array method", span);
          }
          expectCount(0);
          return { type: "packed", container: packedContainer("byte") };
        case "hex_encode":
        case "get_string_from_utf8":
          if (kind !== "byte") {
            throw new UnsupportedError(`packed array method '${method}' is only on PackedByteArray`, span);
          }
          expectCount(0);
          return { type: "string", container: NO_CONTAINER };
        case "encode_u8":
        case "encode_u16":
        case "encode_u32":
        case "encode_s8":
        case "encode_s16":
        case "encode_s32":
        case "encode_s64":
        case "encode_u64":
          if (kind !== "byte") {
            throw new UnsupportedError(`packed array method '${method}' is only on PackedByteArray`, span);
          }
          expectCount(2);
          if (args[0]?.type !== "int" || args[1]?.type !== "int") {
            throw new UnsupportedError(`PackedByteArray ${method} expects two int arguments`, span);
          }
          return { type: "void", container: NO_CONTAINER };
        case "encode_float":
        case "encode_double":
        case "encode_half":
          if (kind !== "byte") {
            throw new UnsupportedError(`packed array method '${method}' is only on PackedByteArray`, span);
          }
          expectCount(2);
          if (args[0]?.type !== "int" || (args[1]?.type !== "int" && args[1]?.type !== "float")) {
            throw new UnsupportedError(`PackedByteArray ${method} expects an int offset and a numeric value`, span);
          }
          return { type: "void", container: NO_CONTAINER };
        case "decode_u8":
        case "decode_u16":
        case "decode_u32":
        case "decode_s8":
        case "decode_s16":
        case "decode_s32":
        case "decode_s64":
        case "decode_u64":
          if (kind !== "byte") {
            throw new UnsupportedError(`packed array method '${method}' is only on PackedByteArray`, span);
          }
          expectCount(1);
          if (args[0]?.type !== "int") {
            throw new UnsupportedError(`PackedByteArray ${method} expects one int argument`, span);
          }
          return { type: "int", container: NO_CONTAINER };
        case "decode_float":
        case "decode_double":
        case "decode_half":
          if (kind !== "byte") {
            throw new UnsupportedError(`packed array method '${method}' is only on PackedByteArray`, span);
          }
          expectCount(1);
          if (args[0]?.type !== "int") {
            throw new UnsupportedError(`PackedByteArray ${method} expects one int argument`, span);
          }
          return { type: "float", container: NO_CONTAINER };
        case "bswap16":
        case "bswap32":
        case "bswap64":
          if (kind !== "byte") {
            throw new UnsupportedError(`packed array method '${method}' is only on PackedByteArray`, span);
          }
          if (args.length > 2 || args.some((argument) => argument.type !== "int")) {
            throw new UnsupportedError(`PackedByteArray ${method} expects an optional int offset and count`, span);
          }
          return { type: "void", container: NO_CONTAINER };
        case "get_string_from_ascii":
        case "get_string_from_utf16":
        case "get_string_from_utf32":
        case "get_string_from_wchar":
          if (kind !== "byte") {
            throw new UnsupportedError(`packed array method '${method}' is only on PackedByteArray`, span);
          }
          expectCount(0);
          return { type: "string", container: NO_CONTAINER };
        case "to_int32_array":
          if (kind !== "byte") {
            throw new UnsupportedError("to_int32_array is only on PackedByteArray", span);
          }
          expectCount(0);
          return { type: "packed", container: packedContainer("int32") };
        case "to_float32_array":
          if (kind !== "byte") {
            throw new UnsupportedError("to_float32_array is only on PackedByteArray", span);
          }
          expectCount(0);
          return { type: "packed", container: packedContainer("float32") };
        case "to_int64_array":
          if (kind !== "byte") {
            throw new UnsupportedError("to_int64_array is only on PackedByteArray", span);
          }
          expectCount(0);
          return { type: "packed", container: packedContainer("int64") };
        case "to_float64_array":
          if (kind !== "byte") {
            throw new UnsupportedError("to_float64_array is only on PackedByteArray", span);
          }
          expectCount(0);
          return { type: "packed", container: packedContainer("float64") };
        case "to_vector2_array":
          if (kind !== "byte") {
            throw new UnsupportedError("to_vector2_array is only on PackedByteArray", span);
          }
          expectCount(0);
          return { type: "packed", container: packedContainer("vector2") };
        case "to_vector3_array":
          if (kind !== "byte") {
            throw new UnsupportedError("to_vector3_array is only on PackedByteArray", span);
          }
          expectCount(0);
          return { type: "packed", container: packedContainer("vector3") };
        case "to_vector4_array":
          if (kind !== "byte") {
            throw new UnsupportedError("to_vector4_array is only on PackedByteArray", span);
          }
          expectCount(0);
          return { type: "packed", container: packedContainer("vector4") };
        case "to_color_array":
          if (kind !== "byte") {
            throw new UnsupportedError("to_color_array is only on PackedByteArray", span);
          }
          expectCount(0);
          return { type: "packed", container: packedContainer("color") };
        case "encode_var": {
          if (kind !== "byte") {
            throw new UnsupportedError("encode_var is only on PackedByteArray", span);
          }
          if (args.length < 2 || args.length > 3 || args[0]?.type !== "int") {
            throw new UnsupportedError("PackedByteArray.encode_var expects an int offset, a value and an optional bool", span);
          }
          const value = args[1];
          const serializable =
            value !== undefined &&
            (value.type === "int" ||
              value.type === "float" ||
              value.type === "string" ||
              value.type === "bool" ||
              value.type === "null" ||
              value.type === "math" ||
              value.type === "packed" ||
              value.type === "array" ||
              value.type === "dict" ||
              value.type === "variant");
          if (!serializable) {
            throw new UnsupportedError("PackedByteArray.encode_var got an unsupported value type", span);
          }
          if (args[2] !== undefined && args[2].type !== "bool") {
            throw new UnsupportedError("PackedByteArray.encode_var allow_objects must be a bool", span);
          }
          return { type: "int", container: NO_CONTAINER };
        }
        case "decode_var":
        case "decode_var_size":
        case "has_encoded_var": {
          if (kind !== "byte") {
            throw new UnsupportedError(`${method} is only on PackedByteArray`, span);
          }
          if (args.length < 1 || args.length > 2 || args[0]?.type !== "int") {
            throw new UnsupportedError(`PackedByteArray.${method} expects an int offset and an optional bool`, span);
          }
          if (args[1] !== undefined && args[1].type !== "bool") {
            throw new UnsupportedError(`PackedByteArray.${method} allow_objects must be a bool`, span);
          }
          if (method === "decode_var") return { type: "variant", container: NO_CONTAINER };
          if (method === "decode_var_size") return { type: "int", container: NO_CONTAINER };
          return { type: "bool", container: NO_CONTAINER };
        }
        default:
          throw new UnsupportedError(`packed array method '${method}' is outside P13`, span);
      }
    }
    if (object.type === "file") {
      const packedString: ResolvedType = { type: "packed", container: packedContainer("string") };
      switch (method) {
        case "get_as_text":
        case "get_line":
          if (args.length !== 0) throw new UnsupportedError(`FileAccess.${method} takes no arguments`, span);
          return { type: "string", container: NO_CONTAINER };
        case "store_string":
          if (args.length !== 1 || args[0]?.type !== "string") {
            throw new UnsupportedError("FileAccess.store_string expects one String argument", span);
          }
          return { type: "void", container: NO_CONTAINER };
        case "close":
          if (args.length !== 0) throw new UnsupportedError("FileAccess.close takes no arguments", span);
          return { type: "void", container: NO_CONTAINER };
        case "get_length":
        case "get_position":
        case "get_error":
          if (args.length !== 0) throw new UnsupportedError(`FileAccess.${method} takes no arguments`, span);
          return { type: "int", container: NO_CONTAINER };
        case "is_open":
        case "eof_reached":
          if (args.length !== 0) throw new UnsupportedError(`FileAccess.${method} takes no arguments`, span);
          return { type: "bool", container: NO_CONTAINER };
        case "flush":
          if (args.length !== 0) throw new UnsupportedError("FileAccess.flush takes no arguments", span);
          return { type: "void", container: NO_CONTAINER };
        case "get_path":
        case "get_path_absolute":
          if (args.length !== 0) throw new UnsupportedError(`FileAccess.${method} takes no arguments`, span);
          return { type: "string", container: NO_CONTAINER };
        case "seek":
          if (args.length !== 1 || args[0]?.type !== "int") {
            throw new UnsupportedError("FileAccess.seek expects one int position", span);
          }
          return { type: "void", container: NO_CONTAINER };
        case "seek_end":
          if (args.length > 1 || (args[0] !== undefined && args[0].type !== "int")) {
            throw new UnsupportedError("FileAccess.seek_end expects an optional int position", span);
          }
          return { type: "void", container: NO_CONTAINER };
        case "store_line":
          if (args.length !== 1 || args[0]?.type !== "string") {
            throw new UnsupportedError("FileAccess.store_line expects one String argument", span);
          }
          return { type: "bool", container: NO_CONTAINER };
        case "get_csv_line":
          if (args.length > 1 || (args[0] !== undefined && args[0].type !== "string")) {
            throw new UnsupportedError("FileAccess.get_csv_line expects an optional String delimiter", span);
          }
          return packedString;
        case "store_csv_line": {
          const first = args[0];
          const isPackedString =
            first !== undefined && first.type === "packed" && first.container.packedKind === "string";
          if (
            first === undefined ||
            !isPackedString ||
            args.length > 2 ||
            (args[1] !== undefined && args[1].type !== "string")
          ) {
            throw new UnsupportedError("FileAccess.store_csv_line expects a PackedStringArray and an optional String delimiter", span);
          }
          return { type: "bool", container: NO_CONTAINER };
        }
        default:
          throw new UnsupportedError(`FileAccess method '${method}' is outside P4/P14`, span);
      }
    }
    if (object.type === "dir") {
      const packedString: ResolvedType = { type: "packed", container: packedContainer("string") };
      const requireOneString = (): void => {
        if (args.length !== 1 || args[0]?.type !== "string") {
          throw new UnsupportedError(`DirAccess.${method} expects one String argument`, span);
        }
      };
      switch (method) {
        case "dir_exists":
        case "file_exists":
          requireOneString();
          return { type: "bool", container: NO_CONTAINER };
        case "make_dir":
        case "make_dir_recursive":
        case "remove":
          requireOneString();
          return { type: "int", container: NO_CONTAINER };
        case "rename":
          if (args.length !== 2 || args[0]?.type !== "string" || args[1]?.type !== "string") {
            throw new UnsupportedError("DirAccess.rename expects two String arguments", span);
          }
          return { type: "int", container: NO_CONTAINER };
        case "get_files":
        case "get_directories":
          if (args.length !== 0) throw new UnsupportedError(`DirAccess.${method} takes no arguments`, span);
          return packedString;
        case "get_current_dir":
          if (args.length > 1 || (args[0] !== undefined && args[0].type !== "bool")) {
            throw new UnsupportedError("DirAccess.get_current_dir expects an optional bool", span);
          }
          return { type: "string", container: NO_CONTAINER };
        case "current_is_dir":
          if (args.length !== 0) throw new UnsupportedError("DirAccess.current_is_dir takes no arguments", span);
          return { type: "bool", container: NO_CONTAINER };
        default:
          throw new UnsupportedError(`DirAccess method '${method}' is outside P14`, span);
      }
    }
    if (object.type === "signal") {
      const params = object.container.callableParams;
      switch (method) {
        case "emit": {
          if (params !== undefined) {
            if (args.length !== params.length) {
              throw new UnsupportedError(`signal emit expects ${String(params.length)} arguments`, span);
            }
            for (let index = 0; index < args.length; index += 1) {
              const expected = params[index];
              const actual = args[index];
              if (
                expected === undefined ||
                actual === undefined ||
                actual.type === "void" ||
                (expected !== "variant" && !sameType(actual, expected, NO_CONTAINER))
              ) {
                throw new UnsupportedError(`signal emit argument ${String(index + 1)} has the wrong type`, span);
              }
            }
          } else if (args.some((argument) => argument.type === "void")) {
            throw new UnsupportedError("signal emit argument cannot be void", span);
          }
          return { type: "void", container: NO_CONTAINER };
        }
        case "connect":
        case "disconnect":
          if (args.length !== 1 || args[0]?.type !== "callable") {
            throw new UnsupportedError(`signal ${method} expects one Callable`, span);
          }
          return { type: "void", container: NO_CONTAINER };
        case "is_connected":
          if (args.length !== 1 || args[0]?.type !== "callable") {
            throw new UnsupportedError("signal is_connected expects one Callable", span);
          }
          return { type: "bool", container: NO_CONTAINER };
        default:
          throw new UnsupportedError(`signal method '${method}' is not supported`, span);
      }
    }
    if (object.type === "class") {
      const className = object.container.className;
      if (className === undefined) {
        throw new UnsupportedError("class type is missing its name", span);
      }
      const resolved = this.lookupMethod(className, method);
      if (resolved === undefined) {
        throw new UnsupportedError(`class '${className}' has no method '${method}'`, span);
      }
      const methodFixed = this.fixedParams(resolved.params);
      const methodHasRest = this.hasRestParam(resolved.params);
      const requiredArgs = methodFixed.filter((param) => param.defaultValue === undefined).length;
      if (args.length < requiredArgs || (!methodHasRest && args.length > methodFixed.length)) {
        throw new UnsupportedError(
          `method '${method}' expects ${String(requiredArgs)}-${methodHasRest ? "*" : String(methodFixed.length)} arguments`,
          span,
        );
      }
      for (let index = 0; index < args.length; index += 1) {
        const expected = methodFixed[index];
        const actual = args[index];
        if (expected === undefined) {
          if (methodHasRest) continue;
          throw new UnsupportedError(`argument ${String(index + 1)} has the wrong type for '${method}'`, span);
        }
        if (actual === undefined || !sameType(actual, expected.type, expected.container)) {
          throw new UnsupportedError(`argument ${String(index + 1)} has the wrong type for '${method}'`, span);
        }
      }
      return { type: resolved.returnType, container: resolved.returnContainer };
    }
    if (object.type === "callable") {
      const expected = object.container.callableParams ?? [];
      const callableRest = object.container.callableRest === true;
      if (method === "call") {
        const required = object.container.callableRequired ?? expected.length;
        if (args.length < required || (!callableRest && args.length > expected.length)) {
          throw new UnsupportedError(
            `Callable.call expects ${String(required)}-${callableRest ? "*" : String(expected.length)} arguments`,
            span,
          );
        }
        for (let index = 0; index < args.length; index += 1) {
          const expectedType = expected[index];
          if (expectedType === undefined) {
            if (callableRest) continue;
            throw new UnsupportedError(`argument ${String(index + 1)} has the wrong type for Callable.call`, span);
          }
          if (expectedType !== "variant" && args[index]?.type !== expectedType) {
            throw new UnsupportedError(`argument ${String(index + 1)} has the wrong type for Callable.call`, span);
          }
        }
        return { type: object.container.callableReturn ?? "void", container: NO_CONTAINER };
      }
      if (method === "bind") {
        if (callableRest) {
          throw new UnsupportedError("Callable.bind is not supported for variadic callables", span);
        }
        if (args.length > expected.length) {
          throw new UnsupportedError(`Callable.bind can bind at most ${String(expected.length)} arguments`, span);
        }
        const bindStart = expected.length - args.length;
        for (let index = 0; index < args.length; index += 1) {
          if (expected[bindStart + index] !== "variant" && args[index]?.type !== expected[bindStart + index]) {
            throw new UnsupportedError(`argument ${String(index + 1)} has the wrong type for Callable.bind`, span);
          }
        }
        const remaining = expected.slice(0, bindStart);
        const names = (object.container.callableParamNames ?? expected.map((_, index) => `arg${String(index)}`)).slice(0, bindStart);
        const remainingRequired = Math.min(object.container.callableRequired ?? bindStart, bindStart);
        return {
          type: "callable",
          container: {
            elementType: undefined,
            keyType: undefined,
            valueType: undefined,
            callableParams: remaining,
            callableParamNames: names,
            ...(remainingRequired < remaining.length ? { callableRequired: remainingRequired } : {}),
            ...(object.container.callableReturn === undefined ? {} : { callableReturn: object.container.callableReturn }),
          },
        };
      }
      if (method === "callv") {
        if (args.length !== 1 || args[0]?.type !== "array") {
          throw new UnsupportedError("Callable.callv expects one Array argument", span);
        }
        return { type: object.container.callableReturn ?? "void", container: NO_CONTAINER };
      }
      throw new UnsupportedError(`Callable method '${method}' is outside P5`, span);
    }
    throw new UnsupportedError(`member calls on '${object.type}' are outside P5`, span);
  }

  private variantNull(span: SourceSpan): IrExpression {
    return {
      kind: "box",
      value: { kind: "nullLiteral", type: "null", container: NO_CONTAINER, span },
      sourceType: "null",
      type: "variant",
      container: NO_CONTAINER,
      span,
    };
  }

  private lowerExpressionFor(expression: CstExpression, expected: ResolvedType | undefined): IrExpression {
    if (expected !== undefined && expression.kind === "arrayLiteral" && expected.type === "array") {
      if (expression.items.length === 0) {
        return { kind: "arrayLiteral", items: [], type: "array", container: expected.container, span: expression.span };
      }
      if (expected.container.elementType === "variant") {
        const items = expression.items.map((item) => {
          const lowered = this.lowerExpression(item);
          if (!["int", "float", "string", "bool", "null", "variant", "array", "dict", "math", "packed"].includes(lowered.type)) {
            throw new UnsupportedError(`untyped Array literal elements of type '${lowered.type}' cannot be boxed into Variant`, item.span);
          }
          return lowered;
        });
        return { kind: "arrayLiteral", items, type: "array", container: expected.container, span: expression.span };
      }
    }
    if (expected !== undefined && expression.kind === "dictLiteral" && expected.type === "dict") {
      if (expression.entries.length === 0) {
        return { kind: "dictLiteral", entries: [], type: "dict", container: expected.container, span: expression.span };
      }
      const keyType = expected.container.keyType;
      const valueType = expected.container.valueType;
      if (keyType === "variant" || valueType === "variant") {
        const entries = expression.entries.map((entry) => {
          let key = this.lowerExpression(entry.key);
          if (keyType === "variant") {
            if (!["int", "string", "stringName", "nodePath"].includes(key.type)) {
              throw new UnsupportedError("untyped Dictionary keys must be int or String", entry.key.span);
            }
          } else if (keyType !== undefined) {
            key = this.coerce(key, { type: keyType, container: NO_CONTAINER }, entry.key.span);
          }
          let value = this.lowerExpression(entry.value);
          if (valueType === "variant") {
            if (!["int", "float", "string", "bool", "null", "variant", "array", "dict", "math", "packed"].includes(value.type)) {
              throw new UnsupportedError(
                `untyped Dictionary values of type '${value.type}' cannot be boxed into Variant`,
                entry.value.span,
              );
            }
          } else if (valueType !== undefined) {
            value = this.coerce(value, { type: valueType, container: NO_CONTAINER }, entry.value.span);
          }
          return { key, value };
        });
        return { kind: "dictLiteral", entries, type: "dict", container: expected.container, span: expression.span };
      }
    }
    return this.lowerExpression(expression);
  }

  lowerExpression(expression: CstExpression): IrExpression {
    switch (expression.kind) {
      case "intLiteral": {
        const value = Number(expression.value);
        if (!Number.isSafeInteger(value)) {
          throw new UnsupportedError("integer literal is outside the safe range", expression.span);
        }
        return { kind: "intLiteral", value, type: "int", container: NO_CONTAINER, span: expression.span };
      }
      case "floatLiteral":
        return { kind: "floatLiteral", value: Number(expression.value), type: "float", container: NO_CONTAINER, span: expression.span };
      case "stringLiteral":
        return {
          kind: "stringLiteral",
          value: expression.value,
          type: expression.stringKind === "stringName" ? "stringName" : expression.stringKind === "nodePath" ? "nodePath" : "string",
          container: NO_CONTAINER,
          span: expression.span,
        };
      case "boolLiteral":
        return { kind: "boolLiteral", value: expression.value, type: "bool", container: NO_CONTAINER, span: expression.span };
      case "nullLiteral":
        return { kind: "nullLiteral", type: "null", container: NO_CONTAINER, span: expression.span };
      case "identifier": {
        if (expression.name === "self") {
          const className = this.currentClass;
          if (className === undefined) {
            throw new UnsupportedError("'self' is only valid inside a class method", expression.span);
          }
          if (this.currentStatic) {
            throw new UnsupportedError("'self' is not available in static contexts", expression.span);
          }
          return this.instanceReference(className, expression.span);
        }
        for (let index = this.expressionOverrides.length - 1; index >= 0; index -= 1) {
          const override = this.expressionOverrides[index]?.get(expression.name);
          if (override !== undefined) {
            return override;
          }
        }
        const intConstant = GLOBAL_INT_CONSTANTS[expression.name] ?? this.anonymousEnumValues.get(expression.name);
        if (intConstant !== undefined) {
          return { kind: "intLiteral", value: intConstant, type: "int", container: NO_CONTAINER, span: expression.span };
        }
        if (GLOBAL_CONSTANTS.includes(expression.name)) {
          return {
            kind: "call",
            callee: expression.name,
            args: [],
            builtin: true,
            type: "float",
            container: NO_CONTAINER,
            span: expression.span,
          };
        }
        const binding = this.findBinding(expression.name);
        if (binding !== undefined) {
          if (binding.propertyGlobal === true) {
            if (binding.propertyGetter !== undefined) {
              return {
                kind: "call",
                callee: binding.propertyGetter,
                args: [],
                builtin: false,
                type: binding.type,
                container: binding.container,
                span: expression.span,
              };
            }
            return {
              kind: "variableRef",
              name: `$prop_${expression.name}`,
              slot: -1,
              type: binding.type,
              container: binding.container,
              span: expression.span,
            };
          }
          if (binding.propertyGetter !== undefined && binding.propertyOwner !== undefined) {
            return {
              kind: "memberCall",
              object:
                binding.staticOwner !== undefined
                  ? this.classReference(binding.staticOwner, expression.span)
                  : this.instanceReference(binding.propertyOwner, expression.span),
              method: binding.propertyGetter,
              args: [],
              type: binding.type,
              container: binding.container,
              span: expression.span,
            };
          }
          return {
            kind: "variableRef",
            name: binding.emitName ?? expression.name,
            slot: binding.slot,
            type: binding.type,
            container: binding.container,
            ...(binding.staticOwner === undefined ? {} : { staticOwner: binding.staticOwner }),
            span: expression.span,
          };
        }
        if (this.currentClass !== undefined) {
          const method = this.lookupMethod(this.currentClass, expression.name);
          if (method !== undefined) {
            if (method.static === true) {
              return this.callableRef(expression.name, method, expression.span, { className: this.currentClass });
            }
            if (this.currentStatic) {
              throw new UnsupportedError(`instance method '${expression.name}' cannot be referenced from a static context`, expression.span);
            }
            return this.callableRef(expression.name, method, expression.span, {
              receiver: this.instanceReference(this.currentClass, expression.span),
            });
          }
        }
        const signature = this.signatures.get(expression.name);
        if (signature !== undefined) {
          return this.callableRef(expression.name, signature, expression.span);
        }
        throw new UnsupportedError(`unknown identifier '${expression.name}'`, expression.span);
      }
      case "call": {
        if (expression.callee.kind !== "identifier") {
          throw new UnsupportedError("only direct calls are supported", expression.span);
        }
        const name = expression.callee.name;
        const builtin = GLOBAL_BUILTINS.includes(name);
        const packedKindForCtor = builtin ? PACKED_TYPE_NAMES[name] : undefined;
        const packedMathForCtor = packedKindForCtor === undefined ? undefined : packedMathKind(packedKindForCtor);
        const singleCstArg = expression.args.length === 1 ? expression.args[0] : undefined;
        let expectedArgs: readonly IrParam[] | undefined;
        if (!builtin) {
          if (name === "super" && this.currentClass !== undefined && this.currentMethod !== undefined) {
            expectedArgs = this.lookupBaseMethod(this.currentClass, this.currentMethod)?.params;
          } else {
            expectedArgs =
              this.signatures.get(name)?.params ??
              (this.currentClass === undefined ? undefined : this.lookupMethod(this.currentClass, name)?.params);
          }
        }
        let loweredArgs: IrExpression[];
        if (
          packedKindForCtor !== undefined &&
          packedMathForCtor !== undefined &&
          singleCstArg !== undefined &&
          singleCstArg.kind === "arrayLiteral"
        ) {
          const items = singleCstArg.items.map((item) => this.lowerExpression(item));
          const firstItem = items[0];
          if (firstItem === undefined) {
            loweredArgs = [
              {
                kind: "mathList",
                items,
                type: "array",
                container: { elementType: undefined, keyType: undefined, valueType: undefined, mathKind: packedMathForCtor },
                span: singleCstArg.span,
              },
            ];
          } else {
            const itemMathKind = firstItem.type === "math" ? firstItem.container.mathKind : undefined;
            if (
              itemMathKind === undefined ||
              !items.every((item) => item.type === "math" && item.container.mathKind === itemMathKind)
            ) {
              throw new UnsupportedError(`${name} expects an array of ${packedMathForCtor} values`, singleCstArg.span);
            }
            loweredArgs = [
              {
                kind: "mathList",
                items,
                type: "array",
                container: { elementType: undefined, keyType: undefined, valueType: undefined, mathKind: itemMathKind },
                span: singleCstArg.span,
              },
            ];
          }
        } else {
          loweredArgs = expression.args.map((arg, index) => {
            return this.lowerExpressionFor(arg, this.callArgumentType(expectedArgs, index));
          });
        }
        if (!builtin && name === "super") {
          const className = this.currentClass;
          const methodName = this.currentMethod;
          if (className === undefined || methodName === undefined) {
            throw new UnsupportedError("'super' is only valid inside a class method", expression.span);
          }
          const baseClass = this.classInfos.get(className)?.extendsName;
          if (baseClass === undefined) {
            throw new UnsupportedError(`class '${className}' has no base class for 'super'`, expression.span);
          }
          const baseMethod = this.lookupBaseMethod(className, methodName);
          if (baseMethod === undefined) {
            throw new UnsupportedError(`base class has no method '${methodName}' for 'super'`, expression.span);
          }
          const object = this.superReference(baseClass, expression.span);
          const result = this.memberCallResult(object, methodName, loweredArgs, expression.span);
          return {
            kind: "memberCall",
            object,
            method: methodName,
            args: loweredArgs,
            type: result.type,
            container: result.container,
            span: expression.span,
          };
        }
        const signature = this.signatures.get(name);
        if (!builtin && signature === undefined) {
          const className = this.currentClass;
          if (className !== undefined) {
            const method = this.lookupMethod(className, name);
            if (method !== undefined) {
              const object =
                method.static === true ? this.classReference(className, expression.span) : this.instanceReference(className, expression.span);
              const methodArgs = this.coerceCallArguments(loweredArgs, method.params);
              const result = this.memberCallResult(object, name, methodArgs, expression.span);
              return {
                kind: "memberCall",
                object,
                method: name,
                args: methodArgs,
                type: result.type,
                container: result.container,
                span: expression.span,
              };
            }
          }
          throw new UnsupportedError(`unknown function '${name}'`, expression.span);
        }
        const args = builtin
          ? this.normalizeBuiltinArgs(name, loweredArgs, expression.span)
          : loweredArgs.map((argument, index) => {
              const target = this.callArgumentType(signature?.params, index);
              if (target === undefined) {
                return argument;
              }
              const coerced = this.coerce(argument, target, argument.span);
              return valueCopy(coerced, argument.span);
            });
        const result = builtin ? this.builtinResult(name, args, expression.span) : { type: signature?.returnType ?? "void", container: NO_CONTAINER };
        return {
          kind: "call",
          callee: name,
          args,
          builtin,
          type: result.type,
          container: result.container,
          span: expression.span,
        };
      }
      case "arrayLiteral": {
        const items = expression.items.map((item) => this.lowerExpression(item));
        const first = items[0];
        if (first === undefined) {
          return {
            kind: "arrayLiteral",
            items: [],
            type: "array",
            container: { elementType: "variant", keyType: undefined, valueType: undefined },
            span: expression.span,
          };
        }
        if (!items.every((item) => item.type === first.type)) {
          for (const item of items) {
            if (!["int", "float", "string", "bool", "null", "variant", "array", "dict", "math", "packed"].includes(item.type)) {
              throw new UnsupportedError(`array elements of type '${item.type}' cannot be boxed into Variant`, item.span);
            }
          }
          return {
            kind: "arrayLiteral",
            items,
            type: "array",
            container: { elementType: "variant", keyType: undefined, valueType: undefined },
            span: expression.span,
          };
        }
        if (first.type === "packed" || first.type === "math") {
          throw new UnsupportedError("arrays of value types are outside P13", expression.span);
        }
        return {
          kind: "arrayLiteral",
          items,
          type: "array",
          container: { elementType: first.type, keyType: undefined, valueType: undefined },
          span: expression.span,
        };
      }
      case "dictLiteral": {
        const entries = expression.entries.map((entry) => ({
          key: this.lowerExpression(entry.key),
          value: this.lowerExpression(entry.value),
        }));
        const first = entries[0];
        if (first === undefined) {
          return {
            kind: "dictLiteral",
            entries: [],
            type: "dict",
            container: { elementType: undefined, keyType: "variant", valueType: "variant" },
            span: expression.span,
          };
        }
        if (!entries.every((entry) => entry.key.type === first.key.type && entry.value.type === first.value.type)) {
          for (const entry of entries) {
            if (!["int", "string", "stringName", "nodePath"].includes(entry.key.type)) {
              throw new UnsupportedError("untyped Dictionary keys must be int or String", entry.key.span);
            }
            if (!["int", "float", "string", "bool", "null", "variant", "array", "dict", "math", "packed"].includes(entry.value.type)) {
              throw new UnsupportedError(
                `untyped Dictionary values of type '${entry.value.type}' cannot be boxed into Variant`,
                entry.value.span,
              );
            }
          }
          return {
            kind: "dictLiteral",
            entries,
            type: "dict",
            container: { elementType: undefined, keyType: "variant", valueType: "variant" },
            span: expression.span,
          };
        }
        if (
          first.key.type === "packed" ||
          first.value.type === "packed" ||
          first.key.type === "math" ||
          first.value.type === "math"
        ) {
          throw new UnsupportedError("dictionary entries cannot hold value types", expression.span);
        }
        return {
          kind: "dictLiteral",
          entries,
          type: "dict",
          container: { elementType: undefined, keyType: first.key.type, valueType: first.value.type },
          span: expression.span,
        };
      }
      case "index": {
        const object = this.lowerExpression(expression.object);
        const index = this.lowerExpression(expression.index);
        const resolved = this.indexResult(object, index, expression.span);
        return { kind: "index", object, index, type: resolved.type, container: resolved.container, span: expression.span };
      }
      case "memberCall": {
        let loweredArgs: readonly IrExpression[] | undefined;
        const getArgs = (params?: readonly IrParam[]): readonly IrExpression[] => {
          if (loweredArgs !== undefined) return loweredArgs;
          loweredArgs = expression.args.map((arg, index) => {
            return this.lowerExpressionFor(arg, this.callArgumentType(params, index));
          });
          return loweredArgs;
        };
        if (expression.object.kind === "identifier" && expression.object.name === "super") {
          const className = this.currentClass;
          if (className === undefined) {
            throw new UnsupportedError("'super' is only valid inside a class method", expression.span);
          }
          const baseClass = this.classInfos.get(className)?.extendsName;
          if (baseClass === undefined) {
            throw new UnsupportedError(`class '${className}' has no base class for 'super'`, expression.span);
          }
          const object = this.superReference(baseClass, expression.span);
          const methodParams = this.lookupMethod(baseClass, expression.method)?.params;
          const args = this.coerceCallArguments(getArgs(methodParams), methodParams);
          const result = this.memberCallResult(object, expression.method, args, expression.span);
          return {
            kind: "memberCall",
            object,
            method: expression.method,
            args,
            type: result.type,
            container: result.container,
            span: expression.span,
          };
        }
        const classPath = this.cstClassPath(expression.object);
        const classRefName = classPath === undefined ? undefined : this.resolveClassPath(classPath);
        if (classRefName !== undefined) {
          if (expression.method === "new") {
            const classInfo = this.classInfos.get(classRefName);
            if (classInfo?.abstract === true) {
              throw new UnsupportedError(`cannot instantiate abstract class '${classInfo.path}'`, expression.span);
            }
            const constructor = this.lookupMethod(classRefName, "_init");
            if (constructor?.static === true) {
              throw new UnsupportedError(`${classRefName}._init cannot be static`, expression.span);
            }
            const expectedArgs = constructor?.params;
            const rawArgs = expression.args.map((arg, index) => {
              return this.lowerExpressionFor(arg, this.callArgumentType(expectedArgs, index));
            });
            if (constructor === undefined) {
              if (rawArgs.length !== 0) {
                throw new UnsupportedError(`${classRefName}.new takes no arguments`, expression.span);
              }
            } else {
              const params = constructor.params;
              const hasRest = this.hasRestParam(params);
              const fixed = this.fixedParams(params);
              if (!hasRest && rawArgs.length > params.length) {
                throw new UnsupportedError(`${classRefName}._init expects ${String(params.length)} arguments`, expression.span);
              }
              for (let index = 0; index < rawArgs.length; index += 1) {
                const param = fixed[index];
                if (param === undefined) {
                  if (hasRest) {
                    const arg = rawArgs[index];
                    if (arg !== undefined) {
                      rawArgs[index] = valueCopy(
                        this.coerce(arg, { type: "variant", container: NO_CONTAINER }, arg.span),
                        arg.span,
                      );
                    }
                  }
                  continue;
                }
                const arg = rawArgs[index];
                if (arg === undefined) continue;
                rawArgs[index] = valueCopy(
                  this.coerce(arg, { type: param.type, container: param.container }, arg.span),
                  arg.span,
                );
              }
              if (rawArgs.length < fixed.length) {
                for (let index = rawArgs.length; index < fixed.length; index += 1) {
                  const param = fixed[index];
                  if (param !== undefined && param.defaultValue === undefined) {
                    throw new UnsupportedError(`${classRefName}._init expects ${String(params.length)} arguments`, expression.span);
                  }
                }
              }
            }
            const args = rawArgs;
            return {
              kind: "call",
              callee: `${classRefName}.${constructor === undefined ? "new" : "new_init"}`,
              args,
              builtin: true,
              type: "class",
              container: { elementType: undefined, keyType: undefined, valueType: undefined, className: classRefName },
              span: expression.span,
            };
          }
          const resolved = this.lookupMethod(classRefName, expression.method);
          if (resolved !== undefined) {
            if (resolved.static !== true) {
              throw new UnsupportedError(`cannot call instance method '${expression.method}' on class '${classRefName}'`, expression.span);
            }
            const object = this.classReference(classRefName, expression.span);
            const args = this.coerceCallArguments(getArgs(resolved.params), resolved.params);
            const result = this.memberCallResult(object, expression.method, args, expression.span);
            return {
              kind: "memberCall",
              object,
              method: expression.method,
              args,
              type: result.type,
              container: result.container,
              span: expression.span,
            };
          }
        }
        if (expression.object.kind === "identifier" && expression.object.name === "Color") {
          const args = getArgs();
          const result = this.mathStaticResult(expression.method, args, expression.span);
          return {
            kind: "call",
            callee: `Color.${expression.method}`,
            args,
            builtin: true,
            type: result.type,
            container: result.container,
            span: expression.span,
          };
        }
        if (expression.object.kind === "identifier" && expression.object.name === "String") {
          const args = getArgs();
          const staticMethod = expression.method;
          if (staticMethod === "chr") {
            if (args.length !== 1 || args[0]?.type !== "int") {
              throw new UnsupportedError("String.chr expects one int code point", expression.span);
            }
          } else if (staticMethod === "num") {
            if (
              args.length < 1 ||
              args.length > 2 ||
              args[0] === undefined ||
              !isNumeric(args[0].type) ||
              (args[1] !== undefined && args[1].type !== "int")
            ) {
              throw new UnsupportedError("String.num expects a number and an optional int decimals", expression.span);
            }
          } else if (staticMethod === "num_int64" || staticMethod === "num_uint64") {
            if (
              args.length < 1 ||
              args.length > 3 ||
              args[0]?.type !== "int" ||
              (args[1] !== undefined && args[1].type !== "int") ||
              (args[2] !== undefined && args[2].type !== "bool")
            ) {
              throw new UnsupportedError(
                `String.${staticMethod} expects an int, an optional int base and an optional bool`,
                expression.span,
              );
            }
          } else if (staticMethod === "num_scientific") {
            if (args.length !== 1 || args[0] === undefined || !isNumeric(args[0].type)) {
              throw new UnsupportedError("String.num_scientific expects one number", expression.span);
            }
          } else if (staticMethod === "humanize_size") {
            if (args.length !== 1 || args[0]?.type !== "int") {
              throw new UnsupportedError("String.humanize_size expects one int", expression.span);
            }
          } else {
            throw new UnsupportedError(`String.${staticMethod} is outside P33/P34`, expression.span);
          }
          return {
            kind: "call",
            callee: `String.${staticMethod}`,
            args,
            builtin: true,
            type: "string",
            container: NO_CONTAINER,
            span: expression.span,
          };
        }
        if (expression.object.kind === "identifier" && expression.object.name === "Vector3") {
          const args = getArgs();
          if (expression.method !== "octahedron_decode") {
            throw new UnsupportedError(`Vector3.${expression.method} is outside P27`, expression.span);
          }
          if (
            args.length !== 1 ||
            args[0] === undefined ||
            args[0].type !== "math" ||
            args[0].container.mathKind !== "vector2"
          ) {
            throw new UnsupportedError("Vector3.octahedron_decode expects one Vector2", expression.span);
          }
          return {
            kind: "call",
            callee: "Vector3.octahedron_decode",
            args,
            builtin: true,
            type: "math",
            container: mathContainer("vector3"),
            span: expression.span,
          };
        }
        if (expression.object.kind === "identifier" && expression.object.name === "Vector2") {
          const args = getArgs();
          if (expression.method !== "from_angle") {
            throw new UnsupportedError(`Vector2.${expression.method} is outside P26`, expression.span);
          }
          if (args.length !== 1 || args[0] === undefined || !isNumeric(args[0].type)) {
            throw new UnsupportedError("Vector2.from_angle expects one numeric angle", expression.span);
          }
          return {
            kind: "call",
            callee: "Vector2.from_angle",
            args,
            builtin: true,
            type: "math",
            container: mathContainer("vector2"),
            span: expression.span,
          };
        }
        if (expression.object.kind === "identifier" && expression.object.name === "Quaternion") {
          const args = getArgs();
          if (expression.method !== "from_euler") {
            throw new UnsupportedError(`Quaternion.${expression.method} is outside P25`, expression.span);
          }
          if (
            args.length !== 1 ||
            args[0] === undefined ||
            args[0].type !== "math" ||
            args[0].container.mathKind !== "vector3"
          ) {
            throw new UnsupportedError("Quaternion.from_euler expects one Vector3", expression.span);
          }
          return {
            kind: "call",
            callee: "Quaternion.from_euler",
            args,
            builtin: true,
            type: "math",
            container: mathContainer("quaternion"),
            span: expression.span,
          };
        }
        if (expression.object.kind === "identifier" && HOST_NAMESPACES.includes(expression.object.name)) {
          const args = getArgs();
          const namespace = expression.object.name;
          const result = this.staticHostCallResult(namespace, expression.method, args, expression.span);
          return {
            kind: "call",
            callee: `${namespace}.${expression.method}`,
            args,
            builtin: true,
            type: result.type,
            container: result.container,
            span: expression.span,
          };
        }
        let object = this.lowerExpression(expression.object);
        let genericParams: readonly IrParam[] | undefined;
        if (object.type === "class" && object.container.className !== undefined) {
          const staticMethod = this.lookupMethod(object.container.className, expression.method);
          genericParams = staticMethod?.params;
          if (staticMethod?.static === true) {
            object = this.classReference(object.container.className, expression.span);
          }
        }
        const args = this.coerceCallArguments(getArgs(genericParams), genericParams);
        const result = this.memberCallResult(object, expression.method, args, expression.span);
        if (object.type === "callable") {
          const expected = object.container.callableParams ?? [];
          const callableRest = object.container.callableRest === true;
          if (expression.method === "callv") {
            return {
              kind: "call",
              callee: "Callable.callv",
              args: [object, ...args],
              builtin: true,
              type: result.type,
              container: result.container,
              span: expression.span,
            };
          }
          const bindStart = expression.method === "bind" ? expected.length - args.length : 0;
          const callArgs = args.map((argument, index) => {
            const expectedType =
              bindStart + index >= expected.length && callableRest ? "variant" : expected[bindStart + index];
            if (expectedType === "variant") {
              return valueCopy(this.coerce(argument, { type: "variant", container: NO_CONTAINER }, argument.span), argument.span);
            }
            return expectedType === "math" ? valueCopy(argument, argument.span) : argument;
          });
          return {
            kind: "call",
            callee: expression.method === "bind" ? "Callable.bind" : "Callable.call",
            args: [object, ...callArgs],
            builtin: true,
            type: result.type,
            container: result.container,
            span: expression.span,
          };
        }
        let callArgs: readonly IrExpression[] = args;
        if (object.type === "class") {
          const className = object.container.className;
          const methodSignature = className === undefined ? undefined : this.lookupMethod(className, expression.method);
          if (methodSignature !== undefined) {
            callArgs = args.map((argument, index) => {
              const param = methodSignature.params[index];
              return param !== undefined && param.type === "math" ? valueCopy(argument, argument.span) : argument;
            });
          }
        }
        return {
          kind: "memberCall",
          object,
          method: expression.method,
          args: callArgs,
          type: result.type,
          container: result.container,
          span: expression.span,
        };
      }
      case "memberRef": {
        const objectClassPath = this.cstClassPath(expression.object);
        const objectClassName = objectClassPath === undefined ? undefined : this.resolveClassPath(objectClassPath);
        if (objectClassName !== undefined) {
          const classMethod = this.lookupMethod(objectClassName, expression.member);
          if (classMethod !== undefined) {
            if (classMethod.static !== true) {
              throw new UnsupportedError(
                `cannot reference instance method '${expression.member}' on class '${objectClassName}'`,
                expression.span,
              );
            }
            return this.callableRef(expression.member, classMethod, expression.span, { className: objectClassName });
          }
          const resolved = this.lookupFieldType(objectClassName, expression.member);
          if (resolved !== undefined) {
            const owner = this.staticFieldOwner(objectClassName, expression.member);
            if (owner === undefined) {
              throw new UnsupportedError(`cannot access instance field '${expression.member}' on class '${objectClassName}'`, expression.span);
            }
            const object = this.classReference(owner, expression.span);
            const accessor = this.lookupPropertyAccessor(objectClassName, expression.member);
            if (accessor?.getter !== undefined) {
              return {
                kind: "memberCall",
                object,
                method: accessor.getter,
                args: [],
                type: resolved.type,
                container: resolved.container,
                span: expression.span,
              };
            }
            return {
              kind: "memberRef",
              object,
              member: expression.member,
              type: resolved.type,
              container: resolved.container,
              span: expression.span,
            };
          }
        }
        if (expression.object.kind === "memberRef" && expression.object.object.kind === "identifier") {
          const classPath = this.resolveClassPath(expression.object.object.name);
          const classEnum = classPath === undefined ? undefined : this.classEnums.get(classPath)?.get(expression.object.member);
          if (classEnum !== undefined) {
            const entry = classEnum.values.find((item) => item.name === expression.member);
            if (entry === undefined) {
              throw new UnsupportedError(`enum '${classEnum.name}' has no member '${expression.member}'`, expression.span);
            }
            return { kind: "intLiteral", value: entry.value, type: "int", container: NO_CONTAINER, span: expression.span };
          }
        }
        if (expression.object.kind === "identifier") {
          const enumDecl = this.enumValues.get(expression.object.name);
          if (enumDecl !== undefined) {
            const entry = enumDecl.values.find((item) => item.name === expression.member);
            if (entry === undefined) {
              throw new UnsupportedError(`enum '${enumDecl.name}' has no member '${expression.member}'`, expression.span);
            }
            const object: IrExpression = {
              kind: "variableRef",
              name: enumDecl.name,
              slot: -2,
              type: "enum",
              container: { elementType: undefined, keyType: undefined, valueType: undefined, enumName: enumDecl.name },
              span: expression.object.span,
            };
            return {
              kind: "memberRef",
              object,
              member: entry.name,
              type: "int",
              container: NO_CONTAINER,
              span: expression.span,
            };
          }
          if (this.currentClass !== undefined) {
            const classEnum = this.lookupClassEnum(this.currentClass, expression.object.name);
            if (classEnum !== undefined) {
              const entry = classEnum.values.find((item) => item.name === expression.member);
              if (entry === undefined) {
                throw new UnsupportedError(`enum '${classEnum.name}' has no member '${expression.member}'`, expression.span);
              }
              return { kind: "intLiteral", value: entry.value, type: "int", container: NO_CONTAINER, span: expression.span };
            }
          }
          const vectorKind = MATH_TYPE_NAMES[expression.object.name];
          if (
            vectorKind === "vector2" ||
            vectorKind === "vector2i" ||
            vectorKind === "vector3" ||
            vectorKind === "vector3i" ||
            vectorKind === "vector4" ||
            vectorKind === "vector4i"
          ) {
            const axis = VECTOR_AXIS_VALUES[expression.object.name]?.[expression.member];
            if (axis !== undefined) {
              return { kind: "intLiteral", value: axis, type: "int", container: NO_CONTAINER, span: expression.span };
            }
            const constant = VECTOR_CONSTANT_VALUES[expression.object.name]?.[expression.member];
            if (constant === undefined) {
              throw new UnsupportedError(`${expression.object.name}.${expression.member} is outside P22`, expression.span);
            }
            const integer = vectorKind === "vector2i" || vectorKind === "vector3i" || vectorKind === "vector4i";
            const literals: IrExpression[] = constant.map((component) =>
              integer
                ? { kind: "intLiteral", value: component, type: "int", container: NO_CONTAINER, span: expression.span }
                : { kind: "floatLiteral", value: component, type: "float", container: NO_CONTAINER, span: expression.span },
            );
            return {
              kind: "call",
              callee: expression.object.name,
              args: literals,
              builtin: true,
              type: "math",
              container: mathContainer(vectorKind),
              span: expression.span,
            };
          }
          if (expression.object.name === "Plane") {
            const planeConstants: Readonly<Record<string, readonly number[]>> = {
              PLANE_YZ: [1, 0, 0, 0],
              PLANE_XZ: [0, 1, 0, 0],
              PLANE_XY: [0, 0, 1, 0],
            };
            const constant = planeConstants[expression.member];
            if (constant === undefined) {
              throw new UnsupportedError(`Plane.${expression.member} is outside P25`, expression.span);
            }
            return {
              kind: "call",
              callee: "Plane",
              args: constant.map((component) => ({
                kind: "floatLiteral" as const,
                value: component,
                type: "float" as const,
                container: NO_CONTAINER,
                span: expression.span,
              })),
              builtin: true,
              type: "math",
              container: mathContainer("plane"),
              span: expression.span,
            };
          }
          if (expression.object.name === "Quaternion") {
            if (expression.member !== "IDENTITY") {
              throw new UnsupportedError(`Quaternion.${expression.member} is outside P25`, expression.span);
            }
            return {
              kind: "call",
              callee: "Quaternion",
              args: [0, 0, 0, 1].map((component) => ({
                kind: "floatLiteral" as const,
                value: component,
                type: "float" as const,
                container: NO_CONTAINER,
                span: expression.span,
              })),
              builtin: true,
              type: "math",
              container: mathContainer("quaternion"),
              span: expression.span,
            };
          }
          if (expression.object.name === "FileAccess") {
            const value = FILE_MODE_VALUES[expression.member];
            if (value === undefined) {
              throw new UnsupportedError(`FileAccess.${expression.member} is outside P4`, expression.span);
            }
            return { kind: "intLiteral", value, type: "int", container: NO_CONTAINER, span: expression.span };
          }
          if (expression.object.name === "OS") {
            const value = OS_SYSTEM_DIR_VALUES[expression.member];
            if (value === undefined) {
              throw new UnsupportedError(`OS.${expression.member} is outside P14`, expression.span);
            }
            return { kind: "intLiteral", value, type: "int", container: NO_CONTAINER, span: expression.span };
          }
        }
        const object = this.lowerExpression(expression.object);
        if (object.type === "math") {
          const kind = object.container.mathKind;
          const field = kind === undefined ? undefined : mathFields(kind)[expression.member];
          if (field === undefined) {
            throw new UnsupportedError(`math value has no member '${expression.member}'`, expression.span);
          }
          return {
            kind: "memberRef",
            object,
            member: expression.member,
            type: field.type,
            container: field.container,
            span: expression.span,
          };
        }
        if (object.type === "class") {
          const className = object.container.className;
          if (className === undefined) {
            throw new UnsupportedError("class type is missing its name", expression.span);
          }
          const method = this.lookupMethod(className, expression.member);
          if (method !== undefined) {
            if (method.static === true) {
              return this.callableRef(expression.member, method, expression.span, { className });
            }
            return this.callableRef(expression.member, method, expression.span, { receiver: object });
          }
          const resolved = this.lookupFieldType(className, expression.member);
          if (resolved === undefined) {
            throw new UnsupportedError(`class '${className}' has no field '${expression.member}'`, expression.span);
          }
          const owner = this.staticFieldOwner(className, expression.member);
          const accessor = this.lookupPropertyAccessor(className, expression.member);
          if (owner !== undefined) {
            if (accessor?.getter !== undefined) {
              return {
                kind: "memberCall",
                object: this.classReference(owner, expression.span),
                method: accessor.getter,
                args: [],
                type: resolved.type,
                container: resolved.container,
                span: expression.span,
              };
            }
            return {
              kind: "memberRef",
              object: this.classReference(owner, expression.span),
              member: expression.member,
              type: resolved.type,
              container: resolved.container,
              span: expression.span,
            };
          }
          if (accessor?.getter !== undefined) {
            return {
              kind: "memberCall",
              object,
              method: accessor.getter,
              args: [],
              type: resolved.type,
              container: resolved.container,
              span: expression.span,
            };
          }
          return {
            kind: "memberRef",
            object,
            member: expression.member,
            type: resolved.type,
            container: resolved.container,
            span: expression.span,
          };
        }
        throw new UnsupportedError("member references are outside P5", expression.span);
      }
      case "lambda": {
        const params: IrParam[] = expression.params.map((param) => this.resolveIrParam(param));
        const lambdaFixed = this.fixedParams(params);
        const lambdaRest = this.hasRestParam(params);
        const returnResolved: ResolvedType =
          expression.returnType !== undefined
            ? this.resolveType(expression.returnType, expression.span)
            : hasValueReturn(expression.body)
              ? { type: "variant", container: NO_CONTAINER }
              : { type: "void", container: NO_CONTAINER };
        this.pushScope();
        for (const param of params) {
          this.bind(param.name, param.type, param.container, false, param.span);
        }
        const body = this.lowerStatements(expression.body, returnResolved, 0);
        this.popScope();
        return {
          kind: "lambda",
          params,
          returnType: returnResolved.type,
          body,
          type: "callable",
          container: {
            elementType: undefined,
            keyType: undefined,
            valueType: undefined,
            callableParams: lambdaFixed.map((param) => param.type),
            callableParamNames: lambdaFixed.map((param) => param.name),
            ...(() => {
              const required = lambdaFixed.filter((param) => param.defaultValue === undefined).length;
              return required < lambdaFixed.length ? { callableRequired: required } : {};
            })(),
            ...(lambdaRest ? { callableRest: true } : {}),
            callableReturn: returnResolved.type,
          },
          span: expression.span,
        };
      }
      case "unary": {
        const operand = this.lowerExpression(expression.operand);
        const resolved = this.inferUnary(expression.op, operand, expression.span);
        return { kind: "unary", op: expression.op, operand, type: resolved.type, container: resolved.container, span: expression.span };
      }
      case "binary": {
        if (expression.op === "is" || expression.op === "as") {
          const left = this.lowerExpression(expression.left);
          let target: ResolvedType | undefined;
          if (expression.right.kind === "typeExpression") {
            target = this.resolveType(expression.right.annotation, expression.right.span);
          } else if (expression.right.kind === "identifier") {
            const className = this.resolveClassPath(expression.right.name);
            if (className !== undefined) {
              target = { type: "class", container: { elementType: undefined, keyType: undefined, valueType: undefined, className } };
            }
          }
          if (target === undefined) {
            throw new UnsupportedError(`'${expression.op}' expects a type`, expression.span);
          }
          if (target.type === "class") {
            const className = target.container.className;
            if (className === undefined) {
              throw new UnsupportedError("type operator is missing its class", expression.span);
            }
            const right: IrExpression = {
              kind: "memberRef",
              object: { kind: "variableRef", name: className, slot: -1, type: "class", container: { elementType: undefined, keyType: undefined, valueType: undefined, className }, span: expression.right.span },
              member: "type",
              type: "class",
              container: { elementType: undefined, keyType: undefined, valueType: undefined, className },
              span: expression.right.span,
            };
            return {
              kind: "binary",
              op: expression.op,
              left,
              right,
              type: expression.op === "is" ? "bool" : "class",
              container: expression.op === "is" ? NO_CONTAINER : { elementType: undefined, keyType: undefined, valueType: undefined, className },
              span: expression.span,
            };
          }
          if (left.type !== "variant") {
            if (!sameType(left, target.type, target.container)) {
              throw new UnsupportedError(`'${expression.op}' compares incompatible types '${left.type}' and '${target.type}'`, expression.span);
            }
            if (expression.op === "is") {
              return { kind: "boolLiteral", value: true, type: "bool", container: NO_CONTAINER, span: expression.span };
            }
            return left;
          }
          if (expression.op === "as") {
            if (!["int", "float", "string", "bool", "array", "dict"].includes(target.type)) {
              throw new UnsupportedError(`'as ${target.type}' on Variant is not supported yet`, expression.span);
            }
          }
          const right: IrExpression = {
            kind: "variableRef",
            name: "",
            slot: -2,
            type: target.type,
            container: target.container,
            span: expression.right.span,
          };
          return {
            kind: "binary",
            op: expression.op,
            left,
            right,
            type: expression.op === "is" ? "bool" : target.type,
            container: expression.op === "is" ? NO_CONTAINER : target.container,
            span: expression.span,
          };
        }
        const left = this.lowerExpression(expression.left);
        let right: IrExpression;
        if (
          expression.op === "%" &&
          (left.type === "string" || left.type === "stringName") &&
          expression.right.kind === "arrayLiteral" &&
          expression.right.items.length === 0
        ) {
          right = {
            kind: "arrayLiteral",
            items: [],
            type: "array",
            container: { elementType: "variant", keyType: undefined, valueType: undefined },
            span: expression.right.span,
          };
        } else {
          right = this.lowerExpression(expression.right);
        }
        const resolved = this.inferBinary(expression.op, left, right, expression.span);
        return { kind: "binary", op: expression.op, left, right, type: resolved.type, container: resolved.container, span: expression.span };
      }
      case "typeExpression":
        throw new UnsupportedError("a type expression is only valid on the right side of 'is' or 'as'", expression.span);
      case "ternary": {
        const condition = this.lowerExpression(expression.condition);
        if (condition.type !== "bool" && condition.type !== "variant") {
          throw new UnsupportedError("ternary condition must be bool or Variant", condition.span);
        }
        const whenTrue = this.lowerExpression(expression.whenTrue);
        const whenFalse = this.lowerExpression(expression.whenFalse);
        if (!sameType(whenTrue, whenFalse.type, whenFalse.container)) {
          throw new UnsupportedError("ternary branches must have the same type", expression.span);
        }
        return {
          kind: "ternary",
          condition,
          whenTrue,
          whenFalse,
          type: whenTrue.type,
          container: whenTrue.container,
          span: expression.span,
        };
      }
    }
  }

  private andConditions(conditions: readonly IrExpression[], span: SourceSpan): IrExpression {
    if (conditions.length === 0) {
      return { kind: "boolLiteral", value: true, type: "bool", container: NO_CONTAINER, span };
    }
    let result = conditions[0]!;
    for (let index = 1; index < conditions.length; index += 1) {
      result = { kind: "binary", op: "and", left: result, right: conditions[index]!, type: "bool", container: NO_CONTAINER, span };
    }
    return result;
  }

  private orConditions(conditions: readonly IrExpression[], span: SourceSpan): IrExpression {
    if (conditions.length === 0) {
      return { kind: "boolLiteral", value: false, type: "bool", container: NO_CONTAINER, span };
    }
    let result = conditions[0]!;
    for (let index = 1; index < conditions.length; index += 1) {
      result = { kind: "binary", op: "or", left: result, right: conditions[index]!, type: "bool", container: NO_CONTAINER, span };
    }
    return result;
  }

  private lowerMatchPattern(pattern: CstPattern, subject: IrExpression): { conditions: IrExpression[]; bindings: PatternBinding[] } {
    switch (pattern.kind) {
      case "wildcard":
        return { conditions: [], bindings: [] };
      case "variable":
        return { conditions: [], bindings: [{ name: pattern.name, initializer: subject, span: pattern.span }] };
      case "expression": {
        const value = this.lowerExpression(pattern.expression);
        const resolved = this.inferBinary("==", subject, value, pattern.span);
        const condition: IrExpression = {
          kind: "binary",
          op: "==",
          left: subject,
          right: value,
          type: resolved.type,
          container: resolved.container,
          span: pattern.span,
        };
        return { conditions: [condition], bindings: [] };
      }
      case "array": {
        if (subject.type !== "array" && subject.type !== "variant") {
          throw new UnsupportedError("array match pattern requires an Array subject", pattern.span);
        }
        const variantSubject = subject.type === "variant";
        const conditions: IrExpression[] = [];
        const bindings: PatternBinding[] = [];
        if (variantSubject) {
          conditions.push({
            kind: "binary",
            op: "is",
            left: subject,
            right: {
              kind: "variableRef",
              name: "",
              slot: -2,
              type: "array",
              container: { elementType: "variant", keyType: undefined, valueType: undefined },
              span: pattern.span,
            },
            type: "bool",
            container: NO_CONTAINER,
            span: pattern.span,
          });
        }
        const sizeCall: IrExpression = variantSubject
          ? {
              kind: "call",
              callee: "Variant.arraySize",
              args: [subject],
              builtin: true,
              type: "int",
              container: NO_CONTAINER,
              span: pattern.span,
            }
          : {
              kind: "memberCall",
              object: subject,
              method: "size",
              args: [],
              type: "int",
              container: NO_CONTAINER,
              span: pattern.span,
            };
        const count: IrExpression = { kind: "intLiteral", value: pattern.items.length, type: "int", container: NO_CONTAINER, span: pattern.span };
        const sizeOp = pattern.rest ? ">=" : "==";
        const sizeResolved = this.inferBinary(sizeOp, sizeCall, count, pattern.span);
        conditions.push({
          kind: "binary",
          op: sizeOp,
          left: sizeCall,
          right: count,
          type: sizeResolved.type,
          container: sizeResolved.container,
          span: pattern.span,
        });
        pattern.items.forEach((item, index) => {
          const indexExpression: IrExpression = { kind: "intLiteral", value: index, type: "int", container: NO_CONTAINER, span: item.span };
          let element: IrExpression;
          if (variantSubject) {
            element = {
              kind: "call",
              callee: "Variant.arrayElement",
              args: [subject, indexExpression],
              builtin: true,
              type: "variant",
              container: NO_CONTAINER,
              span: item.span,
            };
          } else {
            const resolved = this.indexResult(subject, indexExpression, item.span);
            element = {
              kind: "index",
              object: subject,
              index: indexExpression,
              type: resolved.type,
              container: resolved.container,
              span: item.span,
            };
          }
          const nested = this.lowerMatchPattern(item, element);
          conditions.push(...nested.conditions);
          bindings.push(...nested.bindings);
        });
        return { conditions, bindings };
      }
      case "dict": {
        if (subject.type !== "dict" && subject.type !== "variant") {
          throw new UnsupportedError("dictionary match pattern requires a Dictionary subject", pattern.span);
        }
        const variantSubject = subject.type === "variant";
        const conditions: IrExpression[] = [];
        const bindings: PatternBinding[] = [];
        if (variantSubject) {
          conditions.push({
            kind: "binary",
            op: "is",
            left: subject,
            right: {
              kind: "variableRef",
              name: "",
              slot: -2,
              type: "dict",
              container: { elementType: undefined, keyType: "variant", valueType: "variant" },
              span: pattern.span,
            },
            type: "bool",
            container: NO_CONTAINER,
            span: pattern.span,
          });
        }
        const sizeCall: IrExpression = variantSubject
          ? {
              kind: "call",
              callee: "Variant.dictSize",
              args: [subject],
              builtin: true,
              type: "int",
              container: NO_CONTAINER,
              span: pattern.span,
            }
          : {
              kind: "memberCall",
              object: subject,
              method: "size",
              args: [],
              type: "int",
              container: NO_CONTAINER,
              span: pattern.span,
            };
        const count: IrExpression = { kind: "intLiteral", value: pattern.entries.length, type: "int", container: NO_CONTAINER, span: pattern.span };
        const sizeOp = pattern.rest ? ">=" : "==";
        const sizeResolved = this.inferBinary(sizeOp, sizeCall, count, pattern.span);
        conditions.push({
          kind: "binary",
          op: sizeOp,
          left: sizeCall,
          right: count,
          type: sizeResolved.type,
          container: sizeResolved.container,
          span: pattern.span,
        });
        for (const entry of pattern.entries) {
          const key = this.lowerExpression(entry.key);
          let hasCall: IrExpression;
          let valueExpression: IrExpression;
          if (variantSubject) {
            const boxedKey = this.coerce(key, { type: "variant", container: NO_CONTAINER }, key.span);
            hasCall = {
              kind: "call",
              callee: "Variant.dictHas",
              args: [subject, boxedKey],
              builtin: true,
              type: "bool",
              container: NO_CONTAINER,
              span: entry.span,
            };
            valueExpression = {
              kind: "call",
              callee: "Variant.dictGet",
              args: [subject, boxedKey],
              builtin: true,
              type: "variant",
              container: NO_CONTAINER,
              span: entry.span,
            };
          } else {
            hasCall = {
              kind: "memberCall",
              object: subject,
              method: "has",
              args: [key],
              type: "bool",
              container: NO_CONTAINER,
              span: entry.span,
            };
            const resolved = this.indexResult(subject, key, entry.span);
            valueExpression = {
              kind: "index",
              object: subject,
              index: key,
              type: resolved.type,
              container: resolved.container,
              span: entry.span,
            };
          }
          conditions.push(hasCall);
          if (entry.value !== undefined) {
            const nested = this.lowerMatchPattern(entry.value, valueExpression);
            conditions.push(...nested.conditions);
            bindings.push(...nested.bindings);
          }
        }
        return { conditions, bindings };
      }
    }
  }

  private propertyAssignmentStatement(
    object: IrExpression,
    fieldName: string,
    getter: string | undefined,
    setter: string,
    propertyType: ResolvedType,
    op: string,
    valueExpression: CstExpression,
    span: SourceSpan,
  ): IrStatement {
    const rawValue = this.lowerExpressionFor(valueExpression, propertyType);
    let assigned: IrExpression;
    if (op === "=") {
      assigned = rawValue;
    } else {
      const compoundOps: Readonly<Record<string, string>> = {
        "+=": "+",
        "-=": "-",
        "*=": "*",
        "/=": "/",
        "%=": "%",
        "**=": "**",
        "&=": "&",
        "|=": "|",
        "^=": "^",
        "<<=": "<<",
        ">>=": ">>",
      };
      const binaryOp = compoundOps[op];
      if (binaryOp === undefined) {
        throw new UnsupportedError(`unsupported compound assignment '${op}'`, span);
      }
      const read: IrExpression =
        getter === undefined
          ? {
              kind: "memberRef",
              object,
              member: fieldName,
              type: propertyType.type,
              container: propertyType.container,
              span,
            }
          : {
              kind: "memberCall",
              object,
              method: getter,
              args: [],
              type: propertyType.type,
              container: propertyType.container,
              span,
            };
      const combined = this.inferBinary(binaryOp, read, rawValue, span);
      assigned = { kind: "binary", op: binaryOp, left: read, right: rawValue, type: combined.type, container: combined.container, span };
    }
    const value = valueCopy(this.coerce(assigned, propertyType, span), span);
    const call: IrExpression = {
      kind: "memberCall",
      object,
      method: setter,
      args: [value],
      type: "void",
      container: NO_CONTAINER,
      span,
    };
    return { kind: "expressionStatement", expression: call, span };
  }

  private defaultValueFor(resolved: ResolvedType, span: SourceSpan): IrExpression | undefined {
    switch (resolved.type) {
      case "int":
      case "enum":
        return { kind: "intLiteral", value: 0, type: "int", container: NO_CONTAINER, span };
      case "float":
        return { kind: "floatLiteral", value: 0, type: "float", container: NO_CONTAINER, span };
      case "bool":
        return { kind: "boolLiteral", value: false, type: "bool", container: NO_CONTAINER, span };
      case "string":
        return { kind: "stringLiteral", value: "", type: "string", container: NO_CONTAINER, span };
      case "stringName":
        return { kind: "stringLiteral", value: "", type: "stringName", container: NO_CONTAINER, span };
      case "nodePath":
        return { kind: "stringLiteral", value: "", type: "nodePath", container: NO_CONTAINER, span };
      case "variant":
        return this.variantNull(span);
      case "array":
        return { kind: "arrayLiteral", items: [], type: "array", container: resolved.container, span };
      case "dict":
        return { kind: "dictLiteral", entries: [], type: "dict", container: resolved.container, span };
      case "file":
      case "dir":
        return { kind: "nullLiteral", type: "null", container: NO_CONTAINER, span };
      default:
        return undefined;
    }
  }

  private globalPropertyAssignmentStatement(
    fieldName: string,
    getter: string | undefined,
    setter: string,
    propertyType: ResolvedType,
    op: string,
    valueExpression: CstExpression,
    span: SourceSpan,
  ): IrStatement {
    const rawValue = this.lowerExpressionFor(valueExpression, propertyType);
    let assigned: IrExpression;
    if (op === "=") {
      assigned = rawValue;
    } else {
      const compoundOps: Readonly<Record<string, string>> = {
        "+=": "+",
        "-=": "-",
        "*=": "*",
        "/=": "/",
        "%=": "%",
        "**=": "**",
        "&=": "&",
        "|=": "|",
        "^=": "^",
        "<<=": "<<",
        ">>=": ">>",
      };
      const binaryOp = compoundOps[op];
      if (binaryOp === undefined) {
        throw new UnsupportedError(`unsupported compound assignment '${op}'`, span);
      }
      const read: IrExpression =
        getter !== undefined
          ? { kind: "call", callee: getter, args: [], builtin: false, type: propertyType.type, container: propertyType.container, span }
          : { kind: "variableRef", name: `$prop_${fieldName}`, slot: -1, type: propertyType.type, container: propertyType.container, span };
      const combined = this.inferBinary(binaryOp, read, rawValue, span);
      assigned = { kind: "binary", op: binaryOp, left: read, right: rawValue, type: combined.type, container: combined.container, span };
    }
    const value = valueCopy(this.coerce(assigned, propertyType, span), span);
    const call: IrExpression = { kind: "call", callee: setter, args: [value], builtin: false, type: "void", container: NO_CONTAINER, span };
    return { kind: "expressionStatement", expression: call, span };
  }

  private registerGlobalVariables(statements: readonly CstStatement[]): void {
    for (const statement of statements) {
      if (statement.kind !== "varDecl" || this.hasPropertyAccessors(statement)) {
        continue;
      }
      let resolved: ResolvedType;
      if (statement.type !== undefined) {
        resolved = this.resolveType(statement.type, statement.span);
      } else if (statement.initializer !== undefined) {
        const inferred = this.lowerExpression(statement.initializer);
        resolved = { type: inferred.type, container: inferred.container };
      } else {
        resolved = { type: "variant", container: NO_CONTAINER };
      }
      if (this.scopes[0]?.has(statement.name) === true) {
        throw new UnsupportedError(`duplicate declaration of '${statement.name}'`, statement.span);
      }
      const binding = this.bind(
        statement.name,
        resolved.type,
        resolved.container,
        false,
        statement.span,
        undefined,
        undefined,
        undefined,
        `$top_${statement.name}`,
      );
      this.topVarCandidates.push({ name: statement.name, binding, resolved, span: statement.span });
    }
  }

  private collectSlots(value: unknown, slots: Set<number>): void {
    if (Array.isArray(value)) {
      for (const item of value) this.collectSlots(item, slots);
      return;
    }
    if (typeof value !== "object" || value === null) return;
    const record = value as Record<string, unknown>;
    if (typeof record.slot === "number") {
      slots.add(record.slot);
    }
    for (const [key, child] of Object.entries(record)) {
      if (key === "span" || key === "slots") continue;
      this.collectSlots(child, slots);
    }
  }

  private finalizeGlobalVariables(functions: readonly IrFunction[], extra: readonly unknown[] = []): readonly IrScriptVar[] {
    const usedSlots = new Set<number>();
    this.collectSlots(functions, usedSlots);
    this.collectSlots(extra, usedSlots);
    const scriptVars: IrScriptVar[] = [];
    const topScope = this.scopes[0];
    for (const candidate of this.topVarCandidates) {
      if (usedSlots.has(candidate.binding.slot)) {
        this.globalVarNames.add(candidate.name);
        scriptVars.push({
          name: candidate.binding.emitName ?? candidate.name,
          type: candidate.resolved.type,
          container: candidate.resolved.container,
          initializer: this.defaultValueFor(candidate.resolved, candidate.span),
          span: candidate.span,
        });
      } else {
        topScope?.delete(candidate.name);
      }
    }
    return scriptVars;
  }

  private hasPropertyAccessors(field: CstVarDecl): boolean {
    return (
      field.getter !== undefined ||
      field.setter !== undefined ||
      field.getterRef !== undefined ||
      field.setterRef !== undefined
    );
  }

  private addGlobalPropertyAccessor(name: string, field: string, resolved: ResolvedType): void {
    const entries = this.globalPropertyAccessors.get(name) ?? [];
    entries.push({ field, resolved });
    this.globalPropertyAccessors.set(name, entries);
  }

  private accessorName(field: CstVarDecl, kind: "get" | "set"): string | undefined {
    if (kind === "get") {
      return field.getterRef ?? (field.getter === undefined ? undefined : `$get_${field.name}`);
    }
    return field.setterRef ?? (field.setter === undefined ? undefined : `$set_${field.name}`);
  }

  private signatureAccessorType(
    signature: IrFunctionSignature | undefined,
    kind: "get" | "set",
    refName: string,
    span: SourceSpan,
  ): ResolvedType {
    if (signature === undefined) {
      throw new UnsupportedError(`unknown property accessor function '${refName}'`, span);
    }
    if (kind === "get") {
      return { type: signature.returnType, container: signature.returnContainer };
    }
    const param = signature.params[0];
    if (param === undefined) {
      throw new UnsupportedError(`property setter '${refName}' must take one parameter`, span);
    }
    return { type: param.type, container: param.container };
  }

  private resolvePropertyType(
    field: CstVarDecl,
    getGetter: (name: string) => ResolvedType,
    getSetter: (name: string) => ResolvedType,
  ): ResolvedType | undefined {
    const explicit = field.type === undefined ? undefined : this.resolveType(field.type, field.span);
    const getterResolved = field.getterRef === undefined ? undefined : getGetter(field.getterRef);
    const setterResolved = field.setterRef === undefined ? undefined : getSetter(field.setterRef);
    if (explicit !== undefined) {
      if (getterResolved !== undefined) this.checkAccessorType(explicit, getterResolved, field, "getter");
      if (setterResolved !== undefined) this.checkAccessorType(explicit, setterResolved, field, "setter");
      return explicit;
    }
    return getterResolved ?? setterResolved;
  }

  private checkAccessorType(
    propertyType: ResolvedType,
    accessorType: ResolvedType,
    field: CstVarDecl,
    kind: "getter" | "setter",
  ): void {
    if (propertyType.type === "variant" || accessorType.type === "variant") return;
    if (propertyType.type !== accessorType.type) {
      throw new UnsupportedError(
        `property '${field.name}' ${kind} type '${accessorType.type}' does not match '${propertyType.type}'`,
        field.span,
      );
    }
  }

  private registerGlobalProperties(statements: readonly CstStatement[]): {
    readonly statements: readonly CstStatement[];
    readonly functions: readonly IrFunction[];
    readonly scriptVars: readonly IrScriptVar[];
  } {
    const properties = statements.filter(
      (statement): statement is CstVarDecl => statement.kind === "varDecl" && this.hasPropertyAccessors(statement),
    );
    if (properties.length === 0) {
      return { statements, functions: [], scriptVars: [] };
    }
    const resolvedTypes = new Map<string, ResolvedType>();
    for (const field of properties) {
      const resolved = this.resolvePropertyType(
        field,
        (name) => this.signatureAccessorType(this.signatures.get(name), "get", name, field.span),
        (name) => this.signatureAccessorType(this.signatures.get(name), "set", name, field.span),
      );
      if (resolved === undefined) {
        throw new UnsupportedError("top-level property accessors require an explicit type annotation", field.span);
      }
      if (this.scopes[0]?.has(field.name) === true) {
        throw new UnsupportedError(`duplicate declaration of '${field.name}'`, field.span);
      }
      const getter = this.accessorName(field, "get");
      const setter = this.accessorName(field, "set");
      this.bind(
        field.name,
        resolved.type,
        resolved.container,
        false,
        field.span,
        undefined,
        undefined,
        {
          ...(getter === undefined ? {} : { getter }),
          ...(setter === undefined ? {} : { setter }),
          global: true,
        },
      );
      if (field.getterRef !== undefined) {
        this.addGlobalPropertyAccessor(field.getterRef, field.name, resolved);
      }
      if (field.setterRef !== undefined) {
        this.addGlobalPropertyAccessor(field.setterRef, field.name, resolved);
      }
      resolvedTypes.set(field.name, resolved);
    }
    const scriptVars: IrScriptVar[] = [];
    const functions: IrFunction[] = [];
    const previousClass = this.currentClass;
    const previousMethod = this.currentMethod;
    const previousStatic = this.currentStatic;
    try {
      for (const field of properties) {
        const resolved = resolvedTypes.get(field.name);
        if (resolved === undefined) {
          throw new UnsupportedError(`missing type for top-level property '${field.name}'`, field.span);
        }
        const fallback =
          field.initializer === undefined ? this.defaultValueFor(resolved, field.span) : undefined;
        if (field.initializer === undefined && fallback === undefined) {
          throw new UnsupportedError(`top-level property of type '${resolved.type}' needs an initializer`, field.span);
        }
        const initializer = valueCopy(
          field.initializer === undefined
            ? fallback!
            : this.coerce(this.lowerExpressionFor(field.initializer, resolved), resolved, field.span),
          field.span,
        );
        const backingName = `$prop_${field.name}`;
        scriptVars.push({
          name: backingName,
          type: resolved.type,
          container: resolved.container,
          initializer,
          span: field.span,
        });
        this.currentClass = undefined;
        this.currentMethod = undefined;
        this.currentStatic = false;
        if (field.getter !== undefined) {
          this.pushScope();
          this.bind(field.name, resolved.type, resolved.container, false, field.span, undefined, undefined, undefined, backingName);
          let body: readonly IrStatement[];
          try {
            body = this.lowerStatements(field.getter, resolved, 0);
          } finally {
            this.popScope();
            this.currentClass = undefined;
            this.currentMethod = undefined;
            this.currentStatic = false;
          }
          functions.push({
            kind: "function",
            name: `$get_${field.name}`,
            params: [],
            returnType: resolved.type,
            returnContainer: resolved.container,
            body,
            span: field.span,
          });
        }
        if (field.setter !== undefined) {
          const paramName = field.setter.param ?? "value";
          this.pushScope();
          const paramBinding = this.bind(paramName, resolved.type, resolved.container, false, field.span);
          const params: IrParam[] = [
            {
              name: paramName,
              slot: paramBinding.slot,
              type: resolved.type,
              container: resolved.container,
              defaultValue: undefined,
              span: field.span,
            },
          ];
          if (paramName !== field.name) {
            this.bind(field.name, resolved.type, resolved.container, false, field.span, undefined, undefined, undefined, backingName);
          }
          let body: readonly IrStatement[];
          try {
            body = this.lowerStatements(field.setter.body, { type: "void", container: NO_CONTAINER }, 0);
          } finally {
            this.popScope();
            this.currentClass = undefined;
            this.currentMethod = undefined;
            this.currentStatic = false;
          }
          functions.push({
            kind: "function",
            name: `$set_${field.name}`,
            params,
            returnType: "void",
            returnContainer: NO_CONTAINER,
            body,
            span: field.span,
          });
        }
      }
    } finally {
      this.currentClass = previousClass;
      this.currentMethod = previousMethod;
      this.currentStatic = previousStatic;
    }
    return {
      statements: statements.filter(
        (statement) => !(statement.kind === "varDecl" && this.hasPropertyAccessors(statement)),
      ),
      functions,
      scriptVars,
    };
  }

  private lowerStatements(statements: readonly CstStatement[], returnType: ResolvedType | undefined, loopDepth: number): readonly IrStatement[] {
    const result: IrStatement[] = [];
    for (const statement of statements) {
      switch (statement.kind) {
        case "varDecl": {
          if (this.hasPropertyAccessors(statement)) {
            throw new UnsupportedError("property accessors are only supported on class fields", statement.span);
          }
          if (this.globalVarNames.has(statement.name) && this.scopes.length === 1) {
            const binding = this.lookup(statement.name, statement.span);
            const resolvedType: ResolvedType = { type: binding.type, container: binding.container };
            const raw = statement.initializer === undefined ? undefined : this.lowerExpressionFor(statement.initializer, resolvedType);
            const coerced =
              raw === undefined
                ? this.defaultValueFor(resolvedType, statement.span)
                : valueCopy(this.coerce(raw, resolvedType, statement.span), statement.span);
            result.push({
              kind: "varDecl",
              name: binding.emitName ?? statement.name,
              slot: binding.slot,
              type: resolvedType.type,
              container: resolvedType.container,
              initializer: coerced,
              global: true,
              span: statement.span,
            });
            break;
          }
          let resolved: ResolvedType | undefined =
            statement.type === undefined ? undefined : this.resolveType(statement.type, statement.span);
          if (resolved === undefined && statement.initializer === undefined) {
            resolved = { type: "variant", container: NO_CONTAINER };
          }
          let initializer = statement.initializer === undefined ? undefined : this.lowerExpressionFor(statement.initializer, resolved);
          if (resolved === undefined) {
            if (initializer !== undefined) {
              resolved = { type: initializer.type, container: initializer.container };
            } else {
              throw new UnsupportedError("variable needs a type or initializer", statement.span);
            }
          }
          if (initializer === undefined && resolved.type === "variant") {
            initializer = this.variantNull(statement.span);
          }
          const coerced = initializer === undefined ? undefined : valueCopy(this.coerce(initializer, resolved, statement.span), statement.span);
          const binding = this.bind(statement.name, resolved.type, resolved.container, false, statement.span);
          result.push({
            kind: "varDecl",
            name: statement.name,
            slot: binding.slot,
            type: resolved.type,
            container: resolved.container,
            initializer: coerced,
            span: statement.span,
          });
          break;
        }
        case "constDecl": {
          const declared = statement.type === undefined ? undefined : this.resolveType(statement.type, statement.span);
          const raw = this.lowerExpressionFor(statement.initializer, declared);
          const resolved = declared ?? { type: raw.type, container: raw.container };
          const initializer = valueCopy(this.coerce(raw, resolved, statement.span), statement.span);
          const binding = this.bind(statement.name, resolved.type, resolved.container, true, statement.span);
          result.push({
            kind: "constDecl",
            name: statement.name,
            slot: binding.slot,
            type: resolved.type,
            container: resolved.container,
            initializer,
            span: statement.span,
          });
          break;
        }
        case "assignment": {
          const targetClassPath = statement.target.kind === "memberRef" ? this.cstClassPath(statement.target.object) : undefined;
          const targetClass = targetClassPath === undefined ? undefined : this.resolveClassPath(targetClassPath);
          if (statement.target.kind === "identifier") {
            const binding = this.lookup(statement.target.name, statement.span);
            if (binding.propertyGlobal === true) {
              if (binding.propertySetter === undefined) {
                throw new UnsupportedError(`property '${statement.target.name}' has no setter`, statement.span);
              }
              result.push(
                this.globalPropertyAssignmentStatement(
                  statement.target.name,
                  binding.propertyGetter,
                  binding.propertySetter,
                  { type: binding.type, container: binding.container },
                  statement.op,
                  statement.value,
                  statement.span,
                ),
              );
              break;
            }
            if (binding.propertySetter !== undefined && binding.propertyOwner !== undefined) {
              result.push(
                this.propertyAssignmentStatement(
                  binding.staticOwner !== undefined
                    ? this.classReference(binding.staticOwner, statement.span)
                    : this.instanceReference(binding.propertyOwner, statement.span),
                  statement.target.name,
                  binding.propertyGetter,
                  binding.propertySetter,
                  { type: binding.type, container: binding.container },
                  statement.op,
                  statement.value,
                  statement.span,
                ),
              );
              break;
            }
          } else if (statement.target.kind === "memberRef") {
            if (targetClass !== undefined) {
              const className = targetClass;
              if (!this.isClassConst(className, statement.target.member)) {
                const accessor = this.lookupPropertyAccessor(className, statement.target.member);
                if (accessor?.setter !== undefined) {
                  const resolved = this.lookupFieldType(className, statement.target.member);
                  if (resolved === undefined) {
                    throw new UnsupportedError(`class '${className}' has no field '${statement.target.member}'`, statement.span);
                  }
                  const owner = this.staticFieldOwner(className, statement.target.member) ?? className;
                  result.push(
                    this.propertyAssignmentStatement(
                      this.classReference(owner, statement.span),
                      statement.target.member,
                      accessor.getter,
                      accessor.setter,
                      resolved,
                      statement.op,
                      statement.value,
                      statement.span,
                    ),
                  );
                  break;
                }
              }
            } else {
              const object = this.lowerExpression(statement.target.object);
              if (object.type === "class" && object.container.className !== undefined) {
                const className = object.container.className;
                const accessor = this.lookupPropertyAccessor(className, statement.target.member);
                if (accessor?.setter !== undefined) {
                  const resolved = this.lookupFieldType(className, statement.target.member);
                  if (resolved === undefined) {
                    throw new UnsupportedError(`class '${className}' has no field '${statement.target.member}'`, statement.span);
                  }
                  const owner = this.staticFieldOwner(className, statement.target.member);
                  const receiver = owner !== undefined ? this.classReference(owner, statement.span) : object;
                  result.push(
                    this.propertyAssignmentStatement(
                      receiver,
                      statement.target.member,
                      accessor.getter,
                      accessor.setter,
                      resolved,
                      statement.op,
                      statement.value,
                      statement.span,
                    ),
                  );
                  break;
                }
              }
            }
          }
          let target: IrAssignmentTarget;
          let targetType: ResolvedType;
          if (statement.target.kind === "memberRef" && targetClass !== undefined) {
            const className = targetClass;
            if (this.isClassConst(className, statement.target.member)) {
              throw new UnsupportedError(`cannot assign to const '${statement.target.member}'`, statement.span);
            }
            const owner = this.staticFieldOwner(className, statement.target.member);
            if (owner === undefined) {
              throw new UnsupportedError(`cannot assign instance field '${statement.target.member}' on class '${className}'`, statement.span);
            }
            const resolved = this.lookupFieldType(className, statement.target.member);
            if (resolved === undefined) {
              throw new UnsupportedError(`class '${className}' has no field '${statement.target.member}'`, statement.span);
            }
            target = { kind: "variable", name: statement.target.member, slot: -1, staticOwner: owner };
            targetType = resolved;
          } else if (statement.target.kind === "identifier") {
            const binding = this.lookup(statement.target.name, statement.span);
            if (binding.constant) {
              throw new UnsupportedError(`cannot assign to const '${statement.target.name}'`, statement.span);
            }
            target = {
              kind: "variable",
              name: binding.emitName ?? statement.target.name,
              slot: binding.slot,
              ...(binding.staticOwner === undefined ? {} : { staticOwner: binding.staticOwner }),
            };
            targetType = { type: binding.type, container: binding.container };
          } else if (statement.target.kind === "memberRef") {
            const object = this.lowerExpression(statement.target.object);
            if (object.type === "class" && object.container.className !== undefined) {
              const className = object.container.className;
              if (this.isClassConst(className, statement.target.member)) {
                throw new UnsupportedError(`cannot assign to const '${statement.target.member}'`, statement.span);
              }
              const resolved = this.lookupFieldType(className, statement.target.member);
              if (resolved === undefined) {
                throw new UnsupportedError(`class '${className}' has no field '${statement.target.member}'`, statement.span);
              }
              const owner = this.staticFieldOwner(className, statement.target.member);
              if (owner !== undefined) {
                target = { kind: "variable", name: statement.target.member, slot: -1, staticOwner: owner };
              } else {
                target = {
                  kind: "member",
                  object,
                  member: statement.target.member,
                  type: resolved.type,
                  container: resolved.container,
                };
              }
              targetType = resolved;
            } else {
              if (object.type !== "math") {
                throw new UnsupportedError("member assignment is only supported on math value types", statement.span);
              }
              if (
                object.kind === "memberRef" &&
                object.object.type === "math" &&
                object.object.container.mathKind !== undefined &&
                isRectMathKind(object.object.container.mathKind)
              ) {
                const rectField = mathFields(object.object.container.mathKind)[object.member];
                if (rectField === undefined) {
                  throw new UnsupportedError(`math value has no member '${object.member}'`, statement.span);
                }
                const componentKind = object.container.mathKind;
                const componentField = componentKind === undefined ? undefined : mathFields(componentKind)[statement.target.member];
                if (componentField === undefined) {
                  throw new UnsupportedError(`math value has no member '${statement.target.member}'`, statement.span);
                }
                target = {
                  kind: "member",
                  object: object.object,
                  member: `${object.member}.${statement.target.member}`,
                  type: componentField.type,
                  container: componentField.container,
                };
                targetType = { type: componentField.type, container: componentField.container };
              } else {
                const kind = object.container.mathKind;
                const field = kind === undefined ? undefined : mathFields(kind)[statement.target.member];
                if (field === undefined) {
                  throw new UnsupportedError(`math value has no member '${statement.target.member}'`, statement.span);
                }
                target = {
                  kind: "member",
                  object,
                  member: statement.target.member,
                  type: field.type,
                  container: field.container,
                };
                targetType = { type: field.type, container: field.container };
              }
            }
          } else {
            const object = this.lowerExpression(statement.target.object);
            const index = this.lowerExpression(statement.target.index);
            target = { kind: "index", object, index };
            targetType = this.indexResult(object, index, statement.span);
          }
          const rawValue = this.lowerExpressionFor(statement.value, targetType);
          let assigned: IrExpression;
          if (statement.op === "=") {
            assigned = rawValue;
          } else {
            const compoundOps: Readonly<Record<string, string>> = {
              "+=": "+",
              "-=": "-",
              "*=": "*",
              "/=": "/",
              "%=": "%",
              "**=": "**",
              "&=": "&",
              "|=": "|",
              "^=": "^",
              "<<=": "<<",
              ">>=": ">>",
            };
            const binaryOp = compoundOps[statement.op];
            if (binaryOp === undefined) {
              throw new UnsupportedError(`unsupported compound assignment '${statement.op}'`, statement.span);
            }
            const read = this.lowerExpression(statement.target);
            const combined = this.inferBinary(binaryOp, read, rawValue, statement.span);
            assigned = { kind: "binary", op: binaryOp, left: read, right: rawValue, type: combined.type, container: combined.container, span: statement.span };
          }
          const value = valueCopy(this.coerce(assigned, targetType, statement.span), statement.span);
          result.push({ kind: "assignment", target, value, span: statement.span });
          break;
        }
        case "expressionStatement":
          result.push({ kind: "expressionStatement", expression: this.lowerExpression(statement.expression), span: statement.span });
          break;
        case "if": {
          const branches = statement.branches.map((branch) => {
            const condition = this.lowerExpression(branch.condition);
            if (condition.type !== "bool" && condition.type !== "variant") {
              throw new UnsupportedError("if condition must be bool or Variant", condition.span);
            }
            this.pushScope();
            const body = this.lowerStatements(branch.body, returnType, loopDepth);
            this.popScope();
            return { condition, body, span: branch.span };
          });
          let elseBody: readonly IrStatement[] | undefined;
          if (statement.elseBody !== undefined) {
            this.pushScope();
            elseBody = this.lowerStatements(statement.elseBody, returnType, loopDepth);
            this.popScope();
          }
          result.push({ kind: "if", branches, elseBody, span: statement.span });
          break;
        }
        case "while": {
          const condition = this.lowerExpression(statement.condition);
          if (condition.type !== "bool" && condition.type !== "variant") {
            throw new UnsupportedError("while condition must be bool or Variant", condition.span);
          }
          this.pushScope();
          const body = this.lowerStatements(statement.body, returnType, loopDepth + 1);
          this.popScope();
          result.push({ kind: "while", condition, body, span: statement.span });
          break;
        }
        case "for": {
          const iterable = this.lowerExpression(statement.iterable);
          let variableType: IrType;
          let container = NO_CONTAINER;
          if (iterable.type === "int") {
            variableType = "int";
          } else if (iterable.type === "array") {
            variableType = iterable.container.elementType ?? "null";
          } else if (iterable.type === "dict") {
            variableType = iterable.container.keyType ?? "null";
          } else if (iterable.type === "string") {
            variableType = "string";
          } else if (iterable.type === "packed") {
            const kind = iterable.container.packedKind;
            if (kind === undefined) {
              throw new UnsupportedError("packed type is missing its kind", iterable.span);
            }
            const element = packedElementResolved(kind);
            variableType = element.type;
            container = element.container;
          } else if (iterable.type === "variant") {
            variableType = "variant";
          } else {
            throw new UnsupportedError("for requires an int, String, Array, Dictionary, packed array or Variant", iterable.span);
          }
          if (statement.variableType !== undefined) {
            const annotated = this.resolveType(statement.variableType, statement.span);
            if (annotated.type !== variableType) {
              throw new UnsupportedError("for loop variable type does not match the iterable", statement.span);
            }
            variableType = annotated.type;
            container = annotated.container;
          }
          this.pushScope();
          const binding = this.bind(statement.variable, variableType, container, false, statement.span);
          const body = this.lowerStatements(statement.body, returnType, loopDepth + 1);
          this.popScope();
          result.push({
            kind: "for",
            variable: statement.variable,
            slot: binding.slot,
            variableType,
            container,
            iterable,
            body,
            span: statement.span,
          });
          break;
        }
        case "match": {
          const subject = this.lowerExpression(statement.subject);
          const tempName = `$match${this.matchCounter}`;
          this.matchCounter += 1;
          const slot = this.nextSlot();
          const subjectRef: IrExpression = {
            kind: "variableRef",
            name: tempName,
            slot,
            type: subject.type,
            container: subject.container,
            span: statement.subject.span,
          };
          result.push({
            kind: "varDecl",
            name: tempName,
            slot,
            type: subject.type,
            container: subject.container,
            initializer: valueCopy(subject, statement.span),
            span: statement.span,
          });
          const branches: IrIfBranch[] = [];
          for (const branch of statement.branches) {
            const loweredPatterns = branch.patterns.map((pattern) => this.lowerMatchPattern(pattern, subjectRef));
            const hasBindings = loweredPatterns.some((pattern) => pattern.bindings.length > 0);
            if (loweredPatterns.length > 1 && hasBindings) {
              throw new UnsupportedError("match patterns with bindings cannot be combined in one branch", branch.span);
            }
            let condition: IrExpression;
            if (loweredPatterns.length === 1) {
              condition = this.andConditions(loweredPatterns[0]!.conditions, branch.span);
            } else {
              const alternatives = loweredPatterns.map((pattern) => this.andConditions(pattern.conditions, branch.span));
              condition = this.orConditions(alternatives, branch.span);
            }
            const bindings = loweredPatterns.flatMap((pattern) => pattern.bindings);
            if (branch.guard !== undefined) {
              const overrides = new Map<string, IrExpression>();
              for (const binding of bindings) {
                overrides.set(binding.name, binding.initializer);
              }
              this.expressionOverrides.push(overrides);
              let guard: IrExpression;
              try {
                guard = this.lowerExpression(branch.guard);
              } finally {
                this.expressionOverrides.pop();
              }
              if (guard.type !== "bool" && guard.type !== "variant") {
                throw new UnsupportedError("match guard must be bool or Variant", guard.span);
              }
              condition = this.andConditions([condition, guard], branch.span);
            }
            this.pushScope();
            const body: IrStatement[] = [];
            for (const binding of bindings) {
              const bound = this.bind(binding.name, binding.initializer.type, binding.initializer.container, false, binding.span);
              body.push({
                kind: "varDecl",
                name: binding.name,
                slot: bound.slot,
                type: binding.initializer.type,
                container: binding.initializer.container,
                initializer: valueCopy(binding.initializer, binding.span),
                span: binding.span,
              });
            }
            body.push(...this.lowerStatements(branch.body, returnType, loopDepth));
            this.popScope();
            branches.push({ condition, body, span: branch.span });
          }
          if (branches.length > 0) {
            result.push({ kind: "if", branches, elseBody: undefined, span: statement.span });
          }
          break;
        }
        case "break":
          if (loopDepth === 0) {
            throw new UnsupportedError("break outside a loop", statement.span);
          }
          result.push({ kind: "break", span: statement.span });
          break;
        case "continue":
          if (loopDepth === 0) {
            throw new UnsupportedError("continue outside a loop", statement.span);
          }
          result.push({ kind: "continue", span: statement.span });
          break;
        case "pass":
          result.push({ kind: "pass", span: statement.span });
          break;
        case "return": {
          if (returnType === undefined) {
            throw new UnsupportedError("return outside a function", statement.span);
          }
          const raw = statement.value === undefined ? undefined : this.lowerExpressionFor(statement.value, returnType);
          if (returnType.type === "void" && raw !== undefined) {
            throw new UnsupportedError("void function cannot return a value", statement.span);
          }
          if (returnType.type !== "void" && raw === undefined) {
            throw new UnsupportedError("non-void function must return a value", statement.span);
          }
          const value = raw === undefined ? undefined : valueCopy(this.coerce(raw, returnType, statement.span), statement.span);
          result.push({ kind: "return", value, span: statement.span });
          break;
        }
        case "funcDecl":
          throw new UnsupportedError("nested function definitions are outside P1", statement.span);
        case "signalDecl":
          throw new UnsupportedError("signal declarations are only supported inside classes or class_name scripts", statement.span);
      }
    }
    return result;
  }

  private evalEnumExpression(expression: CstExpression, values: ReadonlyMap<string, number>): number {
    const ensureSafe = (value: number, span: SourceSpan): number => {
      if (!Number.isSafeInteger(value)) {
        throw new UnsupportedError("enum value is outside the safe integer range", span);
      }
      return value;
    };
    switch (expression.kind) {
      case "intLiteral": {
        const value = Number(expression.value);
        return ensureSafe(value, expression.span);
      }
      case "unary": {
        const operand = this.evalEnumExpression(expression.operand, values);
        if (expression.op === "-") return ensureSafe(-operand, expression.span);
        if (expression.op === "+") return operand;
        throw new UnsupportedError(`unsupported unary operator '${expression.op}' in enum value`, expression.span);
      }
      case "binary": {
        const left = this.evalEnumExpression(expression.left, values);
        const right = this.evalEnumExpression(expression.right, values);
        let result: number;
        switch (expression.op) {
          case "+":
            result = left + right;
            break;
          case "-":
            result = left - right;
            break;
          case "*":
            result = left * right;
            break;
          case "/":
            if (right === 0) throw new UnsupportedError("division by zero in enum value", expression.span);
            result = Math.trunc(left / right);
            break;
          case "%":
            if (right === 0) throw new UnsupportedError("division by zero in enum value", expression.span);
            result = left % right;
            break;
          case "<<":
            result = left << right;
            break;
          case ">>":
            result = left >> right;
            break;
          case "&":
            result = left & right;
            break;
          case "|":
            result = left | right;
            break;
          case "^":
            result = left ^ right;
            break;
          case "**":
            result = left ** right;
            break;
          default:
            throw new UnsupportedError(`unsupported operator '${expression.op}' in enum value`, expression.span);
        }
        return ensureSafe(result, expression.span);
      }
      case "identifier": {
        const value = values.get(expression.name);
        if (value === undefined) {
          throw new UnsupportedError(`enum value references unknown member '${expression.name}'`, expression.span);
        }
        return value;
      }
      default:
        throw new UnsupportedError("enum value must be an integer constant expression", expression.span);
    }
  }

  private lowerEnum(declaration: CstEnumDecl): IrEnumDecl {
    const values = new Map<string, number>();
    let nextValue = 0;
    const entries = declaration.values.map((member) => {
      const value = member.value === undefined ? nextValue : this.evalEnumExpression(member.value, values);
      values.set(member.name, value);
      nextValue = value + 1;
      return { name: member.name, value };
    });
    return {
      name: declaration.name ?? "",
      values: entries,
      span: declaration.span,
    };
  }

  private registerClasses(sources: readonly CstSourceFile[]): void {
    const register = (
      name: string,
      extendsName: string | undefined,
      members: readonly CstStatement[],
      span: SourceSpan,
      isAbstract: boolean,
      parentPath?: string,
    ): void => {
      const path = parentPath === undefined ? name : `${parentPath}.${name}`;
      if (this.classPaths.has(path)) {
        throw new UnsupportedError(`duplicate class '${path}'`, span);
      }
      let jsName = path.replace(/\./g, "__");
      while (this.classInfos.has(jsName)) {
        jsName += "_";
      }
      for (const member of members) {
        if (
          member.kind !== "varDecl" &&
          member.kind !== "funcDecl" &&
          member.kind !== "enumDecl" &&
          member.kind !== "constDecl" &&
          member.kind !== "classDecl" &&
          member.kind !== "signalDecl"
        ) {
          throw new UnsupportedError(`class member '${member.kind}' is outside P5`, member.span);
        }
      }
      const cstFields = members.filter((member): member is CstVarDecl => member.kind === "varDecl");
      this.classPaths.set(path, jsName);
      this.classInfos.set(jsName, {
        name: jsName,
        path,
        abstract: isAbstract,
        extendsName,
        fieldTypes: new Map(),
        staticFields: new Set(cstFields.filter((field) => field.isStatic).map((field) => field.name)),
        constFields: new Set(),
        constValues: new Map(),
        propertyAccessors: new Map(),
        methods: new Map(),
        cstFields,
        cstConsts: members.filter((member): member is CstConstDecl => member.kind === "constDecl"),
        cstMethods: members.filter((member) => member.kind === "funcDecl") as CstFuncDecl[],
        cstEnums: members.filter((member): member is CstEnumDecl => member.kind === "enumDecl"),
        cstSignals: members.filter((member): member is CstSignalDecl => member.kind === "signalDecl"),
        span,
      });
      for (const member of members) {
        if (member.kind === "classDecl") {
          register(member.name, member.extendsName, member.members, member.span, member.isAbstract, path);
        }
      }
    };
    for (const source of sources) {
      if (source.className !== undefined) {
        register(
          source.className,
          source.extendsName,
          [...source.statements, ...source.functions],
          source.span,
          source.isAbstract,
        );
      }
      for (const declaration of source.classes) {
        register(declaration.name, declaration.extendsName, declaration.members, declaration.span, declaration.isAbstract);
      }
      for (const declaration of source.enums) {
        const lowered = this.lowerEnum(declaration);
        if (declaration.name === undefined) {
          for (const entry of lowered.values) {
            this.anonymousEnumValues.set(entry.name, entry.value);
          }
        } else {
          this.enumValues.set(declaration.name, lowered);
        }
      }
    }
    for (const info of this.classInfos.values()) {
      if (info.extendsName !== undefined) {
        const resolved = this.resolveClassPathInContext(info.extendsName, info.path);
        if (resolved === undefined) {
          throw new UnsupportedError(`base class '${info.extendsName}' is not a user class`, info.span);
        }
        info.extendsName = resolved;
      }
    }
    for (const info of this.classInfos.values()) {
      const previousClass = this.currentClass;
      this.currentClass = info.name;
      try {
      for (const declaration of info.cstEnums) {
        const lowered = this.lowerEnum(declaration);
        if (declaration.name === undefined) {
          for (const entry of lowered.values) {
            info.constFields.add(entry.name);
            info.constValues.set(entry.name, {
              kind: "intLiteral",
              value: entry.value,
              type: "int",
              container: NO_CONTAINER,
              span: declaration.span,
            });
            info.fieldTypes.set(entry.name, { type: "int", container: NO_CONTAINER });
          }
        } else {
          const enums = this.classEnums.get(info.name) ?? new Map<string, IrEnumDecl>();
          enums.set(declaration.name, lowered);
          this.classEnums.set(info.name, enums);
        }
      }
      for (const declaration of info.cstConsts) {
        const declared = declaration.type === undefined ? undefined : this.resolveType(declaration.type, declaration.span);
        const overrides = new Map<string, IrExpression>(info.constValues);
        this.expressionOverrides.push(overrides);
        let raw: IrExpression;
        try {
          raw = this.lowerExpressionFor(declaration.initializer, declared);
        } finally {
          this.expressionOverrides.pop();
        }
        const resolved = declared ?? { type: raw.type, container: raw.container };
        const value = valueCopy(this.coerce(raw, resolved, declaration.span), declaration.span);
        info.constFields.add(declaration.name);
        info.constValues.set(declaration.name, value);
        info.fieldTypes.set(declaration.name, resolved);
      }
      for (const field of info.cstFields) {
        let resolved = this.resolvePropertyType(
          field,
          (name) => this.classAccessorType(info.name, name, "get", field.span),
          (name) => this.classAccessorType(info.name, name, "set", field.span),
        );
        if (resolved === undefined && field.initializer !== undefined) {
          const overrides = new Map<string, IrExpression>(info.constValues);
          this.expressionOverrides.push(overrides);
          let initializer: IrExpression;
          try {
            initializer = this.lowerExpression(field.initializer);
          } finally {
            this.expressionOverrides.pop();
          }
          resolved = { type: initializer.type, container: initializer.container };
        }
        if (resolved === undefined) {
          throw new UnsupportedError(`class field '${field.name}' needs a type or initializer`, field.span);
        }
        info.fieldTypes.set(field.name, resolved);
      }
      for (const signal of info.cstSignals) {
        const paramTypes = signal.params.map((param) => {
          if (param.rest === true) {
            throw new UnsupportedError("signal parameters cannot be a rest parameter", param.span);
          }
          if (param.defaultValue !== undefined) {
            throw new UnsupportedError("signal parameters cannot have default values", param.span);
          }
          if (param.type === undefined) {
            return "variant" as IrType;
          }
          return this.resolveType(param.type, param.span).type;
        });
        if (info.fieldTypes.has(signal.name)) {
          throw new UnsupportedError(`duplicate class member '${signal.name}'`, signal.span);
        }
        info.fieldTypes.set(signal.name, {
          type: "signal",
          container: {
            elementType: undefined,
            keyType: undefined,
            valueType: undefined,
            callableParams: paramTypes,
            callableParamNames: signal.params.map((param) => param.name),
          },
        });
      }
      for (const field of info.cstFields) {
        if (!this.hasPropertyAccessors(field)) continue;
        const getter = this.accessorName(field, "get");
        const setter = this.accessorName(field, "set");
        info.propertyAccessors.set(field.name, {
          ...(getter === undefined ? {} : { getter }),
          ...(setter === undefined ? {} : { setter }),
        });
      }
      for (const field of info.cstFields) {
        const accessor = info.propertyAccessors.get(field.name);
        if (accessor === undefined) continue;
        if (field.getter !== undefined) {
          const method = this.lowerPropertyAccessor(info.name, field, "get", field.getter, undefined);
          info.methods.set(method.name, method);
        }
        if (field.setter !== undefined) {
          const method = this.lowerPropertyAccessor(info.name, field, "set", field.setter.body, field.setter.param);
          info.methods.set(method.name, method);
        }
      }
      for (const method of info.cstMethods) {
        const signature = this.buildSignature(method);
        info.methods.set(method.name, this.lowerFunction(method, info.name, signature));
      }
      } finally {
        this.currentClass = previousClass;
      }
    }
  }

  private isClassConst(className: string, field: string): boolean {
    const seen = new Set<string>();
    let current: string | undefined = className;
    while (current !== undefined && !seen.has(current)) {
      seen.add(current);
      const info = this.classInfos.get(current);
      if (info === undefined) return false;
      if (info.fieldTypes.has(field)) return info.constFields.has(field);
      current = info.extendsName;
    }
    return false;
  }

  private lookupClassEnum(className: string, name: string): IrEnumDecl | undefined {
    const seen = new Set<string>();
    let current: string | undefined = className;
    while (current !== undefined && !seen.has(current)) {
      seen.add(current);
      const found = this.classEnums.get(current)?.get(name);
      if (found !== undefined) return found;
      current = this.classInfos.get(current)?.extendsName;
    }
    return undefined;
  }

  private resolveEnumAnnotation(name: string): IrEnumDecl | undefined {
    if (this.currentClass !== undefined) {
      const found = this.lookupClassEnum(this.currentClass, name);
      if (found !== undefined) return found;
    }
    const dot = name.lastIndexOf(".");
    if (dot > 0) {
      const resolved = this.resolveClassPath(name.slice(0, dot));
      if (resolved !== undefined) {
        return this.classEnums.get(resolved)?.get(name.slice(dot + 1));
      }
    }
    return undefined;
  }

  private resolveClassPath(name: string): string | undefined {
    const exact = this.classPaths.get(name);
    if (exact !== undefined) return exact;
    if (this.currentClass !== undefined) {
      const currentPath = this.classInfos.get(this.currentClass)?.path;
      if (currentPath !== undefined) {
        let prefix = currentPath;
        for (;;) {
          const candidate = this.classPaths.get(`${prefix}.${name}`);
          if (candidate !== undefined) return candidate;
          const dot = prefix.lastIndexOf(".");
          if (dot < 0) break;
          prefix = prefix.slice(0, dot);
        }
      }
    }
    return undefined;
  }

  private resolveClassPathInContext(name: string, contextPath: string): string | undefined {
    const exact = this.classPaths.get(name);
    if (exact !== undefined) return exact;
    let prefix = contextPath;
    for (;;) {
      const candidate = this.classPaths.get(`${prefix}.${name}`);
      if (candidate !== undefined) return candidate;
      const dot = prefix.lastIndexOf(".");
      if (dot < 0) break;
      prefix = prefix.slice(0, dot);
    }
    return undefined;
  }

  private cstClassPath(expression: CstExpression): string | undefined {
    if (expression.kind === "identifier") {
      return expression.name;
    }
    if (expression.kind === "memberRef") {
      const base = this.cstClassPath(expression.object);
      return base === undefined ? undefined : `${base}.${expression.member}`;
    }
    return undefined;
  }

  private classReference(className: string, span: SourceSpan): IrExpression {
    return {
      kind: "variableRef",
      name: className,
      slot: -2,
      type: "class",
      container: { elementType: undefined, keyType: undefined, valueType: undefined, className },
      span,
    };
  }

  private instanceReference(className: string, span: SourceSpan): IrExpression {
    return {
      kind: "variableRef",
      name: "this",
      slot: -2,
      type: "class",
      container: { elementType: undefined, keyType: undefined, valueType: undefined, className },
      span,
    };
  }

  private superReference(className: string, span: SourceSpan): IrExpression {
    return {
      kind: "variableRef",
      name: "super",
      slot: -2,
      type: "class",
      container: { elementType: undefined, keyType: undefined, valueType: undefined, className },
      span,
    };
  }

  private staticFieldOwner(className: string, field: string): string | undefined {
    const seen = new Set<string>();
    let current: string | undefined = className;
    while (current !== undefined && !seen.has(current)) {
      seen.add(current);
      const info = this.classInfos.get(current);
      if (info === undefined) return undefined;
      if (info.fieldTypes.has(field)) {
        return info.staticFields.has(field) || info.constFields.has(field) ? info.name : undefined;
      }
      current = info.extendsName;
    }
    return undefined;
  }

  private lookupPropertyAccessor(className: string, field: string): PropertyAccessorInfo | undefined {
    const seen = new Set<string>();
    let current: string | undefined = className;
    while (current !== undefined && !seen.has(current)) {
      seen.add(current);
      const info = this.classInfos.get(current);
      if (info === undefined) return undefined;
      const accessor = info.propertyAccessors.get(field);
      if (accessor !== undefined) return accessor;
      current = info.extendsName;
    }
    return undefined;
  }

  private classAccessorType(
    className: string,
    refName: string,
    kind: "get" | "set",
    span: SourceSpan,
  ): ResolvedType {
    const seen = new Set<string>();
    let current: string | undefined = className;
    while (current !== undefined && !seen.has(current)) {
      seen.add(current);
      const info = this.classInfos.get(current);
      if (info === undefined) break;
      const declaration = info.cstMethods.find((method) => method.name === refName);
      if (declaration !== undefined) {
        if (kind === "get") {
          return declaration.returnType === undefined
            ? { type: "variant", container: NO_CONTAINER }
            : this.resolveType(declaration.returnType, declaration.span);
        }
        const param = declaration.params[0];
        if (param === undefined) {
          throw new UnsupportedError(`property setter '${refName}' must take one parameter`, span);
        }
        return param.type === undefined
          ? { type: "variant", container: NO_CONTAINER }
          : this.resolveType(param.type, param.span);
      }
      current = info.extendsName;
    }
    throw new UnsupportedError(`unknown property accessor function '${refName}'`, span);
  }

  private lowerPropertyAccessor(
    className: string,
    field: CstVarDecl,
    kind: "get" | "set",
    body: readonly CstStatement[],
    setterParam: string | undefined,
  ): IrFunction {
    const info = this.classInfos.get(className);
    const resolved = info?.fieldTypes.get(field.name);
    if (resolved === undefined) {
      throw new UnsupportedError(`missing field type for property '${field.name}'`, field.span);
    }
    const methodName = kind === "get" ? `$get_${field.name}` : `$set_${field.name}`;
    this.pushScope();
    this.bindClassFields(className, field.span, field.isStatic, field.name);
    let params: readonly IrParam[] = [];
    if (kind === "set") {
      const paramName = setterParam ?? "value";
      const scope = this.scopes[this.scopes.length - 1];
      if (scope?.has(paramName) === true) {
        scope.delete(paramName);
      }
      const binding = this.bind(paramName, resolved.type, resolved.container, false, field.span);
      params = [
        {
          name: paramName,
          slot: binding.slot,
          type: resolved.type,
          container: resolved.container,
          defaultValue: undefined,
          span: field.span,
        },
      ];
    }
    const previousClass = this.currentClass;
    const previousMethod = this.currentMethod;
    const previousStatic = this.currentStatic;
    this.currentClass = className;
    this.currentMethod = undefined;
    this.currentStatic = field.isStatic;
    let lowered: readonly IrStatement[];
    try {
      lowered = this.lowerStatements(
        body,
        kind === "get" ? resolved : { type: "void", container: NO_CONTAINER },
        0,
      );
    } finally {
      this.currentClass = previousClass;
      this.currentMethod = previousMethod;
      this.currentStatic = previousStatic;
    }
    this.popScope();
    return {
      kind: "function",
      name: methodName,
      params,
      returnType: kind === "get" ? resolved.type : "void",
      returnContainer: kind === "get" ? resolved.container : NO_CONTAINER,
      body: lowered,
      ...(field.isStatic ? { static: true } : {}),
      span: field.span,
    };
  }

  private lookupFieldType(className: string, field: string): ResolvedType | undefined {
    const seen = new Set<string>();
    let current: string | undefined = className;
    while (current !== undefined && !seen.has(current)) {
      seen.add(current);
      const info = this.classInfos.get(current);
      if (info === undefined) {
        return undefined;
      }
      const found = info.fieldTypes.get(field);
      if (found !== undefined) {
        return found;
      }
      current = info.extendsName;
    }
    return undefined;
  }

  private lookupMethod(className: string, method: string): IrFunction | undefined {
    const seen = new Set<string>();
    let current: string | undefined = className;
    while (current !== undefined && !seen.has(current)) {
      seen.add(current);
      const info = this.classInfos.get(current);
      if (info === undefined) {
        return undefined;
      }
      const found = info.methods.get(method);
      if (found !== undefined) {
        return found;
      }
      current = info.extendsName;
    }
    return undefined;
  }

  private lookupBaseMethod(className: string, method: string): IrFunction | undefined {
    const info = this.classInfos.get(className);
    if (info?.extendsName === undefined) {
      return undefined;
    }
    return this.lookupMethod(info.extendsName, method);
  }

  private bindClassFields(
    className: string,
    span: SourceSpan,
    staticOnly = false,
    directProperty?: string,
    directAccessorName?: string,
  ): void {
    const seen = new Set<string>();
    const chain: ClassInfo[] = [];
    let current: string | undefined = className;
    while (current !== undefined && !seen.has(current)) {
      seen.add(current);
      const info = this.classInfos.get(current);
      if (info === undefined) {
        throw new UnsupportedError(`unknown class '${current}'`, span);
      }
      chain.unshift(info);
      current = info.extendsName;
    }
    for (const info of chain) {
      for (const [name, resolved] of info.fieldTypes) {
        const isConst = info.constFields.has(name);
        const isStatic = isConst || info.staticFields.has(name);
        if (staticOnly && !isStatic) {
          continue;
        }
        if (this.scopes[this.scopes.length - 1]?.has(name) === true) {
          continue;
        }
        const accessor = info.propertyAccessors.get(name);
        const bypassAccessor =
          name === directProperty ||
          (directAccessorName !== undefined &&
            (accessor?.getter === directAccessorName || accessor?.setter === directAccessorName));
        if (isStatic) {
          if (accessor !== undefined && !bypassAccessor) {
            this.bind(name, resolved.type, resolved.container, isConst, span, -1, info.name, { ...accessor, owner: info.name });
          } else {
            this.bind(name, resolved.type, resolved.container, isConst, span, -1, info.name);
          }
          continue;
        }
        if (accessor !== undefined && !bypassAccessor) {
          this.bind(name, resolved.type, resolved.container, false, span, -1, undefined, { ...accessor, owner: info.name });
        } else {
          this.bind(name, resolved.type, resolved.container, false, span, -1);
        }
      }
    }
  }

  private buildClassDeclarations(): readonly IrClassDecl[] {
    return [...this.classInfos.values()].map((info) => {
      const previousClass = this.currentClass;
      this.currentClass = info.name;
      try {
        const fields = [
          ...info.cstConsts.map((declaration) => {
            const resolved = info.fieldTypes.get(declaration.name);
            const value = info.constValues.get(declaration.name);
            if (resolved === undefined || value === undefined) {
              throw new UnsupportedError(`missing constant value for '${declaration.name}'`, declaration.span);
            }
            return {
              name: declaration.name,
              type: resolved.type,
              container: resolved.container,
              initializer: valueCopy(value, declaration.span),
              static: true,
              constant: true,
              span: declaration.span,
            };
          }),
          ...info.cstFields.map((field) => {
            const resolved = info.fieldTypes.get(field.name);
            if (resolved === undefined) {
              throw new UnsupportedError(`missing field type for '${field.name}'`, field.span);
            }
            let initializer: IrExpression | undefined;
            if (field.initializer !== undefined) {
              const overrides = new Map<string, IrExpression>(info.constValues);
              this.expressionOverrides.push(overrides);
              try {
                initializer = valueCopy(this.lowerExpressionFor(field.initializer, resolved), field.span);
              } finally {
                this.expressionOverrides.pop();
              }
            }
            return {
              name: field.name,
              type: resolved.type,
              container: resolved.container,
              initializer,
              ...(field.isStatic ? { static: true } : {}),
              span: field.span,
            };
          }),
          ...info.cstEnums
            .filter((declaration) => declaration.name === undefined)
            .flatMap((declaration) =>
              this.lowerEnum(declaration).values.map((entry) => ({
                name: entry.name,
                type: "int" as const,
                container: NO_CONTAINER,
                initializer: {
                  kind: "intLiteral" as const,
                  value: entry.value,
                  type: "int" as const,
                  container: NO_CONTAINER,
                  span: declaration.span,
                },
                static: true,
                constant: true,
                span: declaration.span,
              })),
            ),
        ];
        return {
          name: info.name,
          extendsName: info.extendsName,
          ...(info.abstract ? { abstract: true } : {}),
          fields,
          methods: [...info.methods.values()],
          enums: info.cstEnums
            .filter((declaration) => declaration.name !== undefined)
            .map((declaration) => this.lowerEnum(declaration)),
          signals: info.cstSignals.map((declaration) => ({ name: declaration.name, span: declaration.span })),
          classes: [],
          span: info.span,
        };
      } finally {
        this.currentClass = previousClass;
      }
    });
  }

  lowerFunction(
    declaration: CstFuncDecl,
    className?: string,
    signatureOverride?: IrFunctionSignature,
  ): IrFunction {
    const signature = signatureOverride ?? this.signatures.get(declaration.name);
    if (signature === undefined) {
      throw new UnsupportedError(`missing signature for '${declaration.name}'`, declaration.span);
    }
    if (declaration.name === "_static_init") {
      if (!declaration.isStatic) {
        throw new UnsupportedError("static constructor _static_init must be static", declaration.span);
      }
      if (signature.params.length !== 0) {
        throw new UnsupportedError("static constructor _static_init cannot take parameters", declaration.span);
      }
      if (signature.returnType !== "void") {
        throw new UnsupportedError("static constructor _static_init cannot return a value", declaration.span);
      }
    }
    if (declaration.isAbstract) {
      if (declaration.isStatic) {
        throw new UnsupportedError("@abstract cannot be applied to static functions", declaration.span);
      }
      if (className === undefined) {
        throw new UnsupportedError("abstract functions are only supported inside abstract classes", declaration.span);
      }
      const info = this.classInfos.get(className);
      if (info?.abstract !== true) {
        throw new UnsupportedError(`class '${info?.path ?? className}' is not abstract but contains abstract methods`, declaration.span);
      }
      return {
        kind: "function",
        name: declaration.name,
        params: signature.params,
        returnType: signature.returnType,
        returnContainer: signature.returnContainer,
        body: [],
        abstract: true,
        span: declaration.span,
      };
    }
    this.pushScope();
    if (className !== undefined) {
      this.bindClassFields(className, declaration.span, declaration.isStatic, undefined, declaration.name);
    } else {
      for (const entry of this.globalPropertyAccessors.get(declaration.name) ?? []) {
        this.bind(
          entry.field,
          entry.resolved.type,
          entry.resolved.container,
          false,
          declaration.span,
          undefined,
          undefined,
          undefined,
          `$prop_${entry.field}`,
        );
      }
    }
    for (const param of signature.params) {
      const scope = this.scopes[this.scopes.length - 1];
      if (scope?.has(param.name) === true) {
        scope.delete(param.name);
      }
      this.bind(param.name, param.type, param.container, false, param.span);
    }
    const previousClass = this.currentClass;
    const previousMethod = this.currentMethod;
    const previousStatic = this.currentStatic;
    if (className !== undefined) {
      this.currentClass = className;
      this.currentMethod = declaration.name;
      this.currentStatic = declaration.isStatic;
    }
    let body: readonly IrStatement[];
    try {
      body = this.lowerStatements(declaration.body, { type: signature.returnType, container: signature.returnContainer }, 0);
    } finally {
      this.currentClass = previousClass;
      this.currentMethod = previousMethod;
      this.currentStatic = previousStatic;
    }
    this.popScope();
    const isOverride = className !== undefined && this.lookupBaseMethod(className, declaration.name) !== undefined;
    return {
      kind: "function",
      name: declaration.name,
      params: signature.params,
      returnType: signature.returnType,
      returnContainer: signature.returnContainer,
      body,
      override: isOverride,
      ...(declaration.isStatic ? { static: true } : {}),
      span: declaration.span,
    };
  }

  lowerProgram(sources: readonly CstSourceFile[]): IrProgram {
    this.registerClasses(sources);
    const globalSources = sources.filter((source) => source.className === undefined);
    const globalFunctions = globalSources.flatMap((source) => source.functions);
    const globalStatements = globalSources.flatMap((source) => source.statements);
    this.registerFunctions(globalFunctions);
    const programSignals: IrSignalDecl[] = [];
    for (const statement of globalStatements) {
      if (statement.kind !== "signalDecl") continue;
      const paramTypes = statement.params.map((param) => {
        if (param.rest === true) {
          throw new UnsupportedError("signal parameters cannot be a rest parameter", param.span);
        }
        if (param.defaultValue !== undefined) {
          throw new UnsupportedError("signal parameters cannot have default values", param.span);
        }
        if (param.type === undefined) {
          return "variant" as IrType;
        }
        return this.resolveType(param.type, param.span).type;
      });
      if (this.scopes[0]?.has(statement.name) === true) {
        throw new UnsupportedError(`duplicate declaration of '${statement.name}'`, statement.span);
      }
      this.bind(statement.name, "signal", {
        elementType: undefined,
        keyType: undefined,
        valueType: undefined,
        callableParams: paramTypes,
        callableParamNames: statement.params.map((param) => param.name),
      }, false, statement.span);
      programSignals.push({ name: statement.name, span: statement.span });
    }
    this.registerGlobalVariables(globalStatements);
    const globalProperties = this.registerGlobalProperties(globalStatements);
    const functions = [
      ...globalProperties.functions,
      ...globalFunctions.map((declaration) => this.lowerFunction(declaration)),
    ];
    const globalVariableScriptVars = this.finalizeGlobalVariables(functions, globalProperties.scriptVars);
    const statements = this.lowerStatements(
      globalProperties.statements.filter((statement) => statement.kind !== "signalDecl"),
      undefined,
      0,
    );
    const classes = this.buildClassDeclarations();
    const enums = [...this.enumValues.values()];
    const all = [...classes, ...enums, ...functions, ...statements];
    const fallback: SourceSpan = {
      start: { line: 1, column: 1 },
      end: { line: 1, column: 1 },
    };
    const span = all.length === 0 ? fallback : { start: all[0]?.span.start ?? fallback.start, end: all[all.length - 1]?.span.end ?? fallback.end };
    return {
      kind: "program",
      classes,
      enums,
      functions,
      signals: programSignals,
      scriptVars: [...globalVariableScriptVars, ...globalProperties.scriptVars],
      statements,
      span,
    };
  }
}

export function lower(sources: readonly CstSourceFile[]): IrProgram {
  return new LowerContext().lowerProgram(sources);
}

export function functionSignature(program: IrProgram, name: string): IrFunctionSignature | undefined {
  const found = program.functions.find((declaration) => declaration.name === name);
  return found === undefined
    ? undefined
    : { name: found.name, params: found.params, returnType: found.returnType, returnContainer: found.returnContainer, span: found.span };
}
