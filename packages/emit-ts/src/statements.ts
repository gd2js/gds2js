import { emitDictionaryKey, emitExpression } from "./expressions.ts";
import { emitVariantOperand } from "./values.ts";
import { rectSetterName } from "./math.ts";
import { storageElementKind, callStackTrackingEnabled, emitType, markDictReadOnlyExpression, setCurrentFunctionContext, tagArrayExpression, tagDictExpression } from "./type-mapping.ts";
import { UnsupportedError } from "@gd2js/common";
import type { IrClassDecl, IrEnumDecl, IrExpression, IrFunction, IrStatement } from "@gd2js/ir";
export function emitCondition(expression: IrExpression): string {
  const value = emitExpression(expression);
  return expression.type === "variant" ? `variantToBool(${value})` : value;
}

export function emitStatements(statements: readonly IrStatement[], indent: string): string[] {
  const inner = `${indent}  `;
  const lines: string[] = [];
  const tracking = callStackTrackingEnabled();
  for (const statement of statements) {
    if (tracking) {
      lines.push(`${indent}gdSetLine(${String(statement.span.start.line)});`);
    }
    switch (statement.kind) {
      case "expressionStatement":
        lines.push(`${indent}${emitExpression(statement.expression)};`);
        break;
      case "varDecl":
        if (statement.global === true) {
          if (statement.initializer !== undefined) {
            const initializer = emitExpression(statement.initializer);
            const value =
              statement.constant === true && (statement.type === "dict" || statement.type === "array")
                ? markDictReadOnlyExpression(initializer)
                : initializer;
            lines.push(`${indent}${statement.name} = ${value};`);
          }
        } else {
          lines.push(
            statement.initializer === undefined
              ? statement.type === "callable" || statement.type === "signal"
                ? `${indent}let ${statement.name}: ${emitType(statement.type, statement.container)} = null as never;`
                : `${indent}let ${statement.name}: ${emitType(statement.type, statement.container)};`
              : `${indent}let ${statement.name}: ${emitType(statement.type, statement.container)} = ${emitExpression(statement.initializer)};`,
          );
        }
        break;
      case "constDecl": {
        const initializer = emitExpression(statement.initializer);
        const value =
          statement.type === "dict" || statement.type === "array"
            ? markDictReadOnlyExpression(initializer)
            : initializer;
        lines.push(`${indent}const ${statement.name}: ${emitType(statement.type, statement.container)} = ${value};`);
        break;
      }
      case "assignment": {
        const value = emitExpression(statement.value);
        if (statement.target.kind === "variable") {
          if (statement.target.staticOwner !== undefined) {
            lines.push(`${indent}${statement.target.staticOwner}.${statement.target.name} = ${value};`);
          } else if (statement.target.slot === -1) {
            lines.push(`${indent}this.${statement.target.name} = ${value};`);
          } else {
            lines.push(`${indent}${statement.target.name} = ${value};`);
          }
        } else if (statement.target.kind === "member") {
          const object = emitExpression(statement.target.object);
          const objectKind = statement.target.object.type === "math" ? statement.target.object.container.mathKind : undefined;
          if (statement.target.object.type === "variant") {
            lines.push(`${indent}variantMemberWrite(${object}, ${JSON.stringify(statement.target.member)}, ${value});`);
          } else if (objectKind === "rect2" || objectKind === "rect2i") {
            const setter = rectSetterName(statement.target.member);
            if (setter === undefined) {
              throw new UnsupportedError(`cannot emit rect member assignment '${statement.target.member}'`, statement.span);
            }
            lines.push(`${indent}${object}.${setter}(${value});`);
          } else {
            let stored = value;
            if (statement.target.object.type === "math") {
              if (statement.target.type === "float") {
                stored = `gdFloat32(${value})`;
              } else if (statement.target.type === "int") {
                stored = `gdInt32(${value})`;
              }
            }
            lines.push(`${indent}${object}.${statement.target.member} = ${stored};`);
          }
        } else {
          const targetObject = statement.target.object;
          if (targetObject.type === "variant") {
            lines.push(
              `${indent}variantIndexSet(${emitExpression(targetObject)}, ${emitExpression(statement.target.index)}, ${value});`,
            );
            break;
          }
          const targetType = targetObject.container;
          const targetIsClass =
            targetObject.type === "array"
              ? targetType.elementType === "class" ||
                targetType.elementType === "callable" ||
                targetType.elementType === "signal"
              : targetType.valueType === "class" ||
                targetType.valueType === "callable" ||
                targetType.valueType === "signal";
          const boxedValue =
            ((targetObject.type === "array" &&
              (targetType.elementType === "math" ||
                targetType.elementType === "packed" ||
                targetType.elementType === "array" ||
                targetType.elementType === "dict")) ||
              (targetObject.type === "dict" &&
                (targetType.valueType === "math" ||
                  targetType.valueType === "packed" ||
                  targetType.valueType === "array" ||
                  targetType.valueType === "dict"))) &&
            statement.value.type !== "variant"
              ? emitVariantOperand(statement.value)
              : targetIsClass
                ? `(${value} as never)`
                : value;
          const targetKey =
            targetObject.type === "dict"
              ? emitDictionaryKey(statement.target.index, targetType.keyType, targetType.keyContainer)
              : emitExpression(statement.target.index);
          lines.push(
            `${indent}(() => { const $target = ${emitExpression(targetObject)}; if ((($target) as never as { $readOnly?: boolean }).$readOnly === true) return; $target.set(${targetKey}, ${boxedValue}); })();`,
          );
        }
        break;
      }
      case "if": {
        statement.branches.forEach((branch, index) => {
          const keyword = index === 0 ? "if" : "else if";
          lines.push(`${indent}${keyword} (${emitCondition(branch.condition)}) {`);
          lines.push(...emitStatements(branch.body, inner));
          lines.push(`${indent}}`);
        });
        if (statement.elseBody !== undefined) {
          lines.push(`${indent}else {`);
          lines.push(...emitStatements(statement.elseBody, inner));
          lines.push(`${indent}}`);
        }
        break;
      }
      case "while":
        lines.push(`${indent}while (${emitCondition(statement.condition)}) {`);
        lines.push(...emitStatements(statement.body, inner));
        lines.push(`${indent}}`);
        break;
      case "for": {
        const iterable = emitExpression(statement.iterable);
        if (statement.iterable.type === "int") {
          lines.push(`${indent}for (let ${statement.variable} = 0; ${statement.variable} < (${iterable}); ${statement.variable}++) {`);
        } else if (statement.iterable.type === "string") {
          lines.push(`${indent}for (const ${statement.variable} of (${iterable})) {`);
        } else {
          const raw =
            statement.iterable.type === "dict"
              ? statement.iterable.container.keyType === "variant"
                ? `gdDictKeys(${iterable}).map((key) => boxUntypedDictKey(key))`
                : statement.iterable.container.keyType === "packed"
                  ? `gdDictKeys(${iterable}).map((key) => packedDictKeyValue(key as never))`
                  : statement.iterable.container.keyType === "math"
                    ? `gdDictKeys(${iterable}).map((key) => gdDictKeyDecode(${JSON.stringify(statement.container.mathKind ?? "")}, String(key)))`
                    : statement.iterable.container.keyType === "bool"
                      ? `(gdDictKeys(${iterable}) as never as readonly boolean[])`
                      : `gdDictKeys(${iterable})`
              : statement.iterable.type === "packed"
                ? `(${iterable}).values()`
                : statement.iterable.type === "variant"
                  ? `variantIterable(${iterable})`
                  : `gdArrayValues(${iterable})`;
          const arrayElementType = statement.iterable.type === "array" ? statement.iterable.container.elementType : undefined;
          if (
            arrayElementType === "math" ||
            arrayElementType === "packed" ||
            arrayElementType === "array" ||
            arrayElementType === "dict"
          ) {
            const call =
              arrayElementType === "array"
                ? "variantAsArray(item as Variant)"
                : arrayElementType === "dict"
                  ? "variantAsDictionary(item as Variant)"
                  : arrayElementType === "math"
                    ? `variantAsMath_${statement.container.mathKind ?? ""}(item as Variant)`
                    : `variantAsPacked_${statement.container.packedKind ?? ""}(item as Variant)`;
            lines.push(
              `${indent}for (const ${statement.variable} of (${raw}).map((item) => ${call})) {`,
            );
          } else {
            const cast =
              statement.variableType === "class" ||
              statement.variableType === "callable" ||
              statement.variableType === "signal"
                ? `(${raw} as never as readonly ${emitType(statement.variableType, statement.container)}[])`
                : `(${raw} as readonly ${emitType(statement.variableType, statement.container)}[])`;
            lines.push(`${indent}for (const ${statement.variable} of ${cast}) {`);
          }
        }
        lines.push(...emitStatements(statement.body, inner));
        lines.push(`${indent}}`);
        break;
      }
      case "break":
        lines.push(`${indent}break;`);
        break;
      case "continue":
        lines.push(`${indent}continue;`);
        break;
      case "pass":
        lines.push(`${indent}// pass`);
        break;
      case "return":
        lines.push(statement.value === undefined ? `${indent}return;` : `${indent}return ${emitExpression(statement.value)};`);
        break;
    }
  }
  return lines;
}

export function emitFunction(declaration: IrFunction, keyword = "function", indent = "", modifier = "", owner = ""): string[] {
  setCurrentFunctionContext(declaration.name, owner);
  const hasRest = declaration.params.length > 0 && declaration.params[declaration.params.length - 1]?.rest === true;
  const restParam = hasRest ? declaration.params[declaration.params.length - 1] : undefined;
  const fixed = hasRest ? declaration.params.slice(0, -1) : declaration.params;
  const params = [
    "host: Host",
    ...fixed.map((param) => {
      const base = `${param.name}: ${emitType(param.type, param.container)}`;
      return param.defaultValue === undefined ? base : `${base} = ${emitExpression(param.defaultValue)}`;
    }),
    ...(restParam === undefined ? [] : [`...$${restParam.name}: Variant[]`]),
  ];
  const prelude = [
    `${indent}  void host;`,
    ...(restParam === undefined
      ? []
      : [`${indent}  let ${restParam.name}: GdArray = new GdArray($${restParam.name}, "Variant");`]),
  ];
  const tracking = callStackTrackingEnabled();
  const body = emitStatements(declaration.body, tracking ? `${indent}    ` : `${indent}  `);
  return [
    `${indent}${modifier}${modifier === "" ? "" : " "}${keyword}${keyword === "" ? "" : " "}${declaration.name}(${params.join(", ")}): ${emitType(declaration.returnType, declaration.returnContainer)} {`,
    ...prelude,
    ...(tracking
      ? [
          `${indent}  gdPushFrame(${JSON.stringify(declaration.name)}, ${JSON.stringify(owner)});`,
          `${indent}  try {`,
          ...body,
          `${indent}  } finally {`,
          `${indent}    gdPopFrame();`,
          `${indent}  }`,
        ]
      : body),
    `${indent}}`,
    "",
  ];
}

export function emitEnum(declaration: IrEnumDecl, indent = "", modifiers = ""): string[] {
  const entries = declaration.values.map((value) => `${value.name}: ${String(value.value)}`).join(", ");
  return [`${indent}${modifiers === "" ? "const " : modifiers}${declaration.name} = { ${entries} } as const;`, ""];
}

export function emitClass(declaration: IrClassDecl): string[] {
  setCurrentFunctionContext("_init", declaration.name);
  const classKeyword = declaration.abstract === true ? "abstract class" : "class";
  const header =
    declaration.extendsName === undefined
      ? `${classKeyword} ${declaration.name} {`
      : `${classKeyword} ${declaration.name} extends ${declaration.extendsName} {`;
  const fields = declaration.fields.map((field) => {
    const type = emitType(field.type, field.container);
    const modifier = field.constant === true ? "static readonly " : field.static === true ? "static " : "";
    if (field.initializer !== undefined) {
      const initializer = emitExpression(field.initializer);
      const value =
        (field.type === "dict" || field.type === "array") && field.constant === true
          ? markDictReadOnlyExpression(initializer)
          : initializer;
      return `  ${modifier}${field.name}: ${type} = ${value};`;
    }
    const defaultValue =
      field.type === "int" || field.type === "float"
        ? "0"
        : field.type === "bool"
          ? "false"
          : field.type === "string" || field.type === "stringName" || field.type === "nodePath"
            ? '""'
            : field.type === "array"
              ? tagArrayExpression(`new GdArray([], "${storageElementKind(field.container.elementType)}")`, field.container)
              : field.type === "dict"
                ? tagDictExpression(`new GdDict([], "${storageElementKind(field.container.valueType)}")`, field.container)
                : undefined;
    if (defaultValue === undefined) {
      return `  ${modifier}${field.name}!: ${type};`;
    }
    const value =
      (field.type === "dict" || field.type === "array") && field.constant === true
        ? markDictReadOnlyExpression(defaultValue)
        : defaultValue;
    return `  ${modifier}${field.name}: ${type} = ${value};`;
  });
  const enums = declaration.enums.flatMap((item) => emitEnum(item, "  ", "static readonly "));
  const signals = declaration.signals.map(
    (signal) => `  ${signal.name}: GdSignal = new GdSignal(${JSON.stringify(signal.name)}, this);`,
  );
  const methods = declaration.methods.flatMap((method) => {
    if (method.abstract === true) {
      const modifiers = [
        "abstract",
        method.static === true ? "static" : "",
        method.override === true ? "override" : "",
      ].filter((item) => item !== "");
      const hasRest = method.params.length > 0 && method.params[method.params.length - 1]?.rest === true;
      const fixed = hasRest ? method.params.slice(0, -1) : method.params;
      const restParam = hasRest ? method.params[method.params.length - 1] : undefined;
      const params = [
        "host: Host",
        ...fixed.map((param) => {
          const base = `${param.name}${param.defaultValue === undefined ? "" : "?"}: ${emitType(param.type, param.container)}`;
          return base;
        }),
        ...(restParam === undefined ? [] : [`...${restParam.name}: Variant[]`]),
      ];
      return [`  ${modifiers.join(" ")} ${method.name}(${params.join(", ")}): ${emitType(method.returnType, method.returnContainer)};`];
    }
    const modifiers = [method.static === true ? "static" : "", method.override === true ? "override" : ""].filter(
      (item) => item !== "",
    );
    const lines = emitFunction(method, "", "  ", modifiers.join(" "), declaration.name);
    if (method.name === "_init" && declaration.extendsName !== undefined) {
      return ["  // @ts-ignore", ...lines];
    }
    return lines;
  });
  return [header, ...enums, ...signals, ...fields, ...methods, "}", ""];
}

