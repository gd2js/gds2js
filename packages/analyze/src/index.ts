import { UnsupportedError } from "@gds2js/common";
import { functionSignature, PACKED_TYPE_NAMES, type IrExpression, type IrProgram, type IrStatement } from "@gds2js/ir";

function packedElementAllows(kind: string, type: string | undefined): boolean {
  if (type === undefined) return false;
  if (kind === "string") return type === "string";
  return type === "int" || type === "float";
}

function packedSourceAllowed(kind: string, source: IrExpression): boolean {
  if (source.type === "array") return packedElementAllows(kind, source.container.elementType);
  if (source.type === "packed") return source.container.packedKind === kind;
  return false;
}

function checkExpression(expression: IrExpression, program: IrProgram): void {
  switch (expression.kind) {
    case "intLiteral":
    case "floatLiteral":
    case "stringLiteral":
    case "boolLiteral":
    case "nullLiteral":
    case "variableRef":
      return;
    case "arrayLiteral":
      for (const item of expression.items) {
        checkExpression(item, program);
      }
      return;
    case "dictLiteral":
      for (const entry of expression.entries) {
        checkExpression(entry.key, program);
        checkExpression(entry.value, program);
      }
      return;
    case "index":
      checkExpression(expression.object, program);
      checkExpression(expression.index, program);
      return;
    case "memberRef":
      checkExpression(expression.object, program);
      return;
    case "memberCall": {
      checkExpression(expression.object, program);
      for (const argument of expression.args) {
        checkExpression(argument, program);
      }
      if (expression.object.type === "class" || expression.object.type === "callable") {
        return;
      }
      const allowed: readonly string[] =
        expression.object.type === "string"
          ? [
              "length",
              "to_upper",
              "to_lower",
              "substr",
              "replace",
              "find",
              "contains",
              "split",
              "begins_with",
              "ends_with",
              "count",
              "countn",
              "rfind",
              "rfindn",
              "get_slice",
              "get_slice_count",
              "trim_prefix",
              "trim_suffix",
              "left",
              "right",
              "lpad",
              "rpad",
              "strip_edges",
              "lstrip",
              "rstrip",
              "pad_decimals",
              "pad_zeros",
              "repeat",
              "reverse",
              "to_int",
              "to_float",
              "is_empty",
            ]
          : expression.object.type === "array"
            ? [
                "append",
                "size",
                "clear",
                "has",
                "front",
                "back",
                "erase",
                "sort",
                "pop_back",
                "push_front",
                "pop_front",
                "insert",
                "remove_at",
                "fill",
                "resize",
                "count",
                "rfind",
                "slice",
                "duplicate",
                "append_array",
                "is_empty",
                "min",
                "max",
                "all",
                "any",
                "filter",
                "map",
                "reduce",
              ]
            : expression.object.type === "dict"
              ? ["keys", "has", "values", "size", "get", "erase", "is_empty", "merge", "has_all", "find_key", "duplicate", "clear"]
              : expression.object.type === "packed"
                ? expression.object.container.packedKind === "byte"
                  ? []
                  : [
                      "append",
                      "append_array",
                      "bsearch",
                      "clear",
                      "count",
                      "duplicate",
                      "erase",
                      "fill",
                      "find",
                      "get",
                      "has",
                      "insert",
                      "is_empty",
                      "push_back",
                      "remove_at",
                      "resize",
                      "reverse",
                      "rfind",
                      "set",
                      "size",
                      "slice",
                      "sort",
                      "to_byte_array",
                    ]
                : expression.object.type === "file"
                  ? ["get_as_text", "get_line", "store_string", "close"]
                  : [];
      if (!allowed.includes(expression.method)) {
        throw new UnsupportedError(`method '${expression.method}' is not on the P3 whitelist`, expression.span);
      }
      return;
    }
    case "lambda":
      checkStatements(expression.body, program);
      return;
    case "box":
      checkExpression(expression.value, program);
      return;
    case "unary":
      checkExpression(expression.operand, program);
      return;
    case "binary":
      checkExpression(expression.left, program);
      checkExpression(expression.right, program);
      return;
    case "ternary":
      checkExpression(expression.condition, program);
      checkExpression(expression.whenTrue, program);
      checkExpression(expression.whenFalse, program);
      return;
    case "call": {
      if (expression.builtin) {
        const classNew = /^([A-Za-z_][A-Za-z0-9_]*)\.new$/.exec(expression.callee);
        if (classNew !== null) {
          if (expression.args.length !== 0) {
            throw new UnsupportedError("class .new takes no arguments", expression.span);
          }
          for (const argument of expression.args) checkExpression(argument, program);
          return;
        }
        if (expression.callee === "Callable.call") {
          if (expression.args.length === 0) {
            throw new UnsupportedError("Callable.call expects a target", expression.span);
          }
          for (const argument of expression.args) checkExpression(argument, program);
          return;
        }
        switch (expression.callee) {
          case "assert": {
            const argument = expression.args[0];
            if (expression.args.length !== 1 || argument?.type !== "bool") {
              throw new UnsupportedError("assert expects exactly one bool argument", expression.span);
            }
            break;
          }
          case "print":
          case "printerr":
          case "printraw":
          case "prints":
          case "printt":
          case "str":
            if (expression.args.some((argument) => argument.type === "void")) {
              throw new UnsupportedError(`${expression.callee} cannot take a void value`, expression.span);
            }
            break;
          case "range":
            if (expression.args.length < 1 || expression.args.length > 3 || expression.args.some((argument) => argument.type !== "int")) {
              throw new UnsupportedError("range expects one to three int arguments", expression.span);
            }
            break;
          case "int":
          case "float": {
            const argument = expression.args[0];
            const convertible = argument !== undefined && ["int", "float", "string", "bool"].includes(argument.type);
            if (expression.args.length !== 1 || !convertible) {
              throw new UnsupportedError(`${expression.callee} expects one int, float, String or bool argument`, expression.span);
            }
            break;
          }
          case "typeof": {
            const argument = expression.args[0];
            if (expression.args.length !== 1 || argument === undefined || argument.type === "void") {
              throw new UnsupportedError("typeof expects one value argument", expression.span);
            }
            break;
          }
          case "abs":
          case "sign": {
            const argument = expression.args[0];
            if (expression.args.length !== 1 || (argument?.type !== "int" && argument?.type !== "float")) {
              throw new UnsupportedError(`${expression.callee} expects one int or float argument`, expression.span);
            }
            break;
          }
          case "clamp": {
            const first = expression.args[0];
            if (
              expression.args.length !== 3 ||
              (first?.type !== "int" && first?.type !== "float") ||
              expression.args.some((argument) => argument.type !== first.type)
            ) {
              throw new UnsupportedError("clamp expects three numeric arguments of the same type", expression.span);
            }
            break;
          }
          case "min":
          case "max": {
            const first = expression.args[0];
            if (
              expression.args.length !== 2 ||
              (first?.type !== "int" && first?.type !== "float") ||
              expression.args.some((argument) => argument.type !== first.type)
            ) {
              throw new UnsupportedError(`${expression.callee} expects two numeric arguments of the same type`, expression.span);
            }
            break;
          }
          case "floor":
          case "ceil":
          case "round":
          case "sqrt":
          case "deg_to_rad":
          case "rad_to_deg":
          case "is_nan":
          case "is_inf": {
            if (expression.args.length !== 1 || expression.args[0]?.type !== "float") {
              throw new UnsupportedError(`${expression.callee} expects one float argument`, expression.span);
            }
            break;
          }
          case "pow":
          case "snapped": {
            if (expression.args.length !== 2 || expression.args.some((argument) => argument.type !== "float")) {
              throw new UnsupportedError(`${expression.callee} expects two float arguments`, expression.span);
            }
            break;
          }
          case "lerp": {
            if (expression.args.length !== 3 || expression.args.some((argument) => argument.type !== "float")) {
              throw new UnsupportedError("lerp expects three float arguments", expression.span);
            }
            break;
          }
          case "randomize":
          case "randi":
          case "randf":
            if (expression.args.length !== 0) {
              throw new UnsupportedError(`${expression.callee} takes no arguments`, expression.span);
            }
            break;
          case "seed":
            if (expression.args.length !== 1 || expression.args[0]?.type !== "int") {
              throw new UnsupportedError("seed expects one int argument", expression.span);
            }
            break;
          case "randi_range":
            if (expression.args.length !== 2 || expression.args.some((argument) => argument.type !== "int")) {
              throw new UnsupportedError("randi_range expects two int arguments", expression.span);
            }
            break;
          case "randf_range":
            if (expression.args.length !== 2 || expression.args.some((argument) => argument.type !== "float")) {
              throw new UnsupportedError("randf_range expects two float arguments", expression.span);
            }
            break;
          case "PI":
          case "TAU":
          case "INF":
          case "NAN":
            if (expression.args.length !== 0) {
              throw new UnsupportedError(`${expression.callee} takes no arguments`, expression.span);
            }
            break;
          case "absi":
          case "signi":
          case "clampi":
          case "mini":
          case "maxi":
          case "posmod":
          case "wrap":
          case "wrapi":
          case "nearest_po2":
            if (expression.args.some((argument) => argument.type !== "int")) {
              throw new UnsupportedError(`${expression.callee} expects int arguments`, expression.span);
            }
            break;
          case "snappedi":
            if (expression.args[0]?.type !== "float" || expression.args[1]?.type !== "int") {
              throw new UnsupportedError("snappedi expects a float value and an int step", expression.span);
            }
            break;
          case "ceili":
          case "floori":
          case "roundi":
          case "step_decimals":
          case "absf":
          case "ceilf":
          case "floorf":
          case "roundf":
          case "signf":
          case "sin":
          case "cos":
          case "tan":
          case "asin":
          case "acos":
          case "atan":
          case "sinh":
          case "cosh":
          case "tanh":
          case "asinh":
          case "acosh":
          case "atanh":
          case "exp":
          case "log":
          case "is_finite":
          case "is_zero_approx":
            if (expression.args.length !== 1 || expression.args[0]?.type !== "float") {
              throw new UnsupportedError(`${expression.callee} expects one float argument`, expression.span);
            }
            break;
          case "fposmod":
          case "minf":
          case "maxf":
          case "atan2":
          case "snappedf":
          case "pingpong":
          case "ease":
          case "is_equal_approx":
            if (expression.args.length !== 2 || expression.args.some((argument) => argument.type !== "float")) {
              throw new UnsupportedError(`${expression.callee} expects two float arguments`, expression.span);
            }
            break;
          case "clampf":
          case "lerpf":
          case "inverse_lerp":
          case "smoothstep":
          case "move_toward":
          case "wrapf":
            if (expression.args.length !== 3 || expression.args.some((argument) => argument.type !== "float")) {
              throw new UnsupportedError(`${expression.callee} expects three float arguments`, expression.span);
            }
            break;
          case "remap":
          case "bezier_interpolate":
          case "bezier_derivative":
          case "cubic_interpolate":
          case "cubic_interpolate_angle":
            if (expression.args.length !== 5 || expression.args.some((argument) => argument.type !== "float")) {
              throw new UnsupportedError(`${expression.callee} expects five float arguments`, expression.span);
            }
            break;
          case "cubic_interpolate_in_time":
          case "cubic_interpolate_angle_in_time":
            if (expression.args.length !== 8 || expression.args.some((argument) => argument.type !== "float")) {
              throw new UnsupportedError(`${expression.callee} expects eight float arguments`, expression.span);
            }
            break;
          case "randfn":
            if (expression.args.length !== 2 || expression.args.some((argument) => argument.type !== "float")) {
              throw new UnsupportedError("randfn expects two float arguments", expression.span);
            }
            break;
          case "PackedStringArray":
          case "PackedInt32Array":
          case "PackedFloat32Array":
          case "PackedByteArray": {
            const kind = PACKED_TYPE_NAMES[expression.callee];
            if (kind === undefined) {
              throw new UnsupportedError(`unknown packed array type '${expression.callee}'`, expression.span);
            }
            const source = expression.args[0];
            if (expression.args.length > 1 || (source !== undefined && !packedSourceAllowed(kind, source))) {
              throw new UnsupportedError(`${expression.callee} expects at most one compatible array argument`, expression.span);
            }
            break;
          }
          case "FileAccess.open":
            if (expression.args.length !== 2 || expression.args[0]?.type !== "string" || expression.args[1]?.type !== "int") {
              throw new UnsupportedError("FileAccess.open expects a String path and an int mode", expression.span);
            }
            break;
          case "FileAccess.file_exists":
          case "DirAccess.get_files_at":
          case "OS.get_environment":
          case "OS.has_environment":
            if (expression.args.length !== 1 || expression.args[0]?.type !== "string") {
              throw new UnsupportedError(`${expression.callee} expects one String argument`, expression.span);
            }
            break;
          case "JSON.stringify":
            if (
              expression.args.length < 1 ||
              expression.args.length > 4 ||
              expression.args[0]?.type === "void" ||
              (expression.args[1] !== undefined && expression.args[1].type !== "string") ||
              expression.args.slice(2).some((argument) => argument.type !== "bool")
            ) {
              throw new UnsupportedError("JSON.stringify expects a value and optional String/bool options", expression.span);
            }
            break;
          case "JSON.parse_string":
            if (expression.args.length !== 1 || expression.args[0]?.type !== "string") {
              throw new UnsupportedError("JSON.parse_string expects one String argument", expression.span);
            }
            break;
          case "OS.get_name":
          case "Time.get_ticks_msec":
          case "Time.get_unix_time_from_system":
            if (expression.args.length !== 0) {
              throw new UnsupportedError(`${expression.callee} takes no arguments`, expression.span);
            }
            break;
          default:
            throw new UnsupportedError(`builtin '${expression.callee}' is not on the P4 whitelist`, expression.span);
        }
      } else {
        const signature = functionSignature(program, expression.callee);
        if (signature === undefined) {
          throw new UnsupportedError(`unknown function '${expression.callee}'`, expression.span);
        }
        const required = signature.params.filter((param) => param.defaultValue === undefined).length;
        if (expression.args.length < required || expression.args.length > signature.params.length) {
          throw new UnsupportedError(
            `function '${expression.callee}' expects ${String(required)}-${String(signature.params.length)} arguments, got ${String(expression.args.length)}`,
            expression.span,
          );
        }
      }
      for (const argument of expression.args) {
        checkExpression(argument, program);
      }
      return;
    }
  }
}

function checkStatements(statements: readonly IrStatement[], program: IrProgram): void {
  for (const statement of statements) {
    switch (statement.kind) {
      case "expressionStatement":
        checkExpression(statement.expression, program);
        break;
      case "assignment":
        if (statement.target.kind === "index") {
          checkExpression(statement.target.object, program);
          checkExpression(statement.target.index, program);
        }
        checkExpression(statement.value, program);
        break;
      case "varDecl":
      case "constDecl":
        if (statement.initializer !== undefined) {
          checkExpression(statement.initializer, program);
        }
        break;
      case "if":
        for (const branch of statement.branches) {
          checkExpression(branch.condition, program);
          checkStatements(branch.body, program);
        }
        if (statement.elseBody !== undefined) {
          checkStatements(statement.elseBody, program);
        }
        break;
      case "while":
        checkExpression(statement.condition, program);
        checkStatements(statement.body, program);
        break;
      case "for":
        checkExpression(statement.iterable, program);
        checkStatements(statement.body, program);
        break;
      case "return":
        if (statement.value !== undefined) {
          checkExpression(statement.value, program);
        }
        break;
      case "break":
      case "continue":
      case "pass":
        break;
    }
  }
}

export function analyze(program: IrProgram): IrProgram {
  for (const declaration of program.functions) {
    checkStatements(declaration.body, program);
  }
  for (const declaration of program.classes) {
    for (const field of declaration.fields) {
      if (field.initializer !== undefined) checkExpression(field.initializer, program);
    }
    for (const method of declaration.methods) {
      checkStatements(method.body, program);
    }
  }
  checkStatements(program.statements, program);
  return program;
}
