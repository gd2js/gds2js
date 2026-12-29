import { addMathClassImport, addTypeHelpers, collectExpressionHelpers } from "./helpers.ts";
import type { ImportSets } from "./types.ts";
import type { IrStatement } from "@gd2js/ir";
export function collectStatementHelpers(statements: readonly IrStatement[], sets: ImportSets): void {
  for (const statement of statements) {
    switch (statement.kind) {
      case "expressionStatement":
        collectExpressionHelpers(statement.expression, sets);
        break;
      case "assignment":
        if (statement.target.kind === "index") {
          if (statement.target.object.type === "variant") sets.variantIndexWriteHelper = true;
          collectExpressionHelpers(statement.target.object, sets);
          collectExpressionHelpers(statement.target.index, sets);
          if (statement.target.object.type === "dict" && statement.target.object.container.keyType === "math") {
            const keyContainer = statement.target.object.container.keyContainer;
            if (keyContainer?.mathKind !== undefined) {
              sets.dictMathKeyEncodeKinds.add(keyContainer.mathKind);
              addTypeHelpers("math", keyContainer, sets);
            }
          }
          if (statement.target.object.type === "dict" && statement.target.object.container.keyType === "variant") {
            sets.untypedDictKeyHelpers = true;
          }
          if (statement.target.object.type === "dict" && statement.target.object.container.keyType === "packed") {
            sets.packedDictKeyHelper = true;
          }
        } else if (statement.target.kind === "member") {
          if (statement.target.object.type === "variant") sets.variantMemberWriteHelper = true;
          collectExpressionHelpers(statement.target.object, sets);
          const objectKind = statement.target.object.type === "math" ? statement.target.object.container.mathKind : undefined;
          if (objectKind !== "rect2" && objectKind !== "rect2i") {
            if (statement.target.type === "float") {
              sets.runtimeValues.add("gdFloat32");
            } else if (statement.target.type === "int") {
              sets.runtimeValues.add("gdInt32");
            }
          }
        }
        collectExpressionHelpers(statement.value, sets);
        break;
      case "varDecl":
      case "constDecl":
        addTypeHelpers(statement.type, statement.container, sets);
        if (statement.initializer !== undefined) {
          collectExpressionHelpers(statement.initializer, sets);
        }
        break;
      case "if":
        for (const branch of statement.branches) {
          if (branch.condition.type === "variant") {
            sets.variantTruthHelpers = true;
            sets.containerTypes.add("Variant");
          }
          collectExpressionHelpers(branch.condition, sets);
          collectStatementHelpers(branch.body, sets);
        }
        if (statement.elseBody !== undefined) {
          collectStatementHelpers(statement.elseBody, sets);
        }
        break;
      case "while":
        if (statement.condition.type === "variant") {
          sets.variantTruthHelpers = true;
          sets.containerTypes.add("Variant");
        }
        collectExpressionHelpers(statement.condition, sets);
        collectStatementHelpers(statement.body, sets);
        break;
      case "for":
        addTypeHelpers(statement.variableType, statement.container, sets);
        collectExpressionHelpers(statement.iterable, sets);
        if (statement.iterable.type === "array") {
          sets.containerValues.add("gdArrayValues");
          if (statement.iterable.container.elementType === "math" && statement.container.mathKind !== undefined) {
            sets.variantAsMathKinds.add(statement.container.mathKind);
            sets.containerTypes.add("Variant");
          }
          if (statement.iterable.container.elementType === "packed" && statement.container.packedKind !== undefined) {
            sets.variantAsPackedKinds.add(statement.container.packedKind);
            sets.containerTypes.add("Variant");
          }
          if (statement.iterable.container.elementType === "array") {
            sets.variantAsArrayHelper = true;
            sets.containerTypes.add("Variant");
            sets.containerTypes.add("GdArray");
          }
          if (statement.iterable.container.elementType === "dict") {
            sets.variantAsDictionaryHelper = true;
            sets.containerTypes.add("Variant");
            sets.containerTypes.add("GdDict");
          }
        } else if (statement.iterable.type === "dict") {
          sets.containerValues.add("gdDictKeys");
          if (statement.iterable.container.keyType === "variant") {
            sets.untypedDictBoxKeyHelper = true;
            sets.containerTypes.add("Variant");
          }
          if (statement.iterable.container.keyType === "packed") {
            sets.packedDictKeyHelper = true;
          }
          if (statement.iterable.container.keyType === "math") {
            const keyContainer = statement.iterable.container.keyContainer;
            if (keyContainer?.mathKind !== undefined) {
              sets.dictMathKeyDecodeKinds.add(keyContainer.mathKind);
              addMathClassImport(keyContainer.mathKind, sets, true);
            }
          }
        } else if (statement.iterable.type === "variant") {
          sets.variantIterHelpers = true;
          sets.containerTypes.add("Variant");
          sets.containerTypes.add("GdVector2");
          sets.containerTypes.add("GdVector3");
          sets.containerTypes.add("GdVector4");
          sets.containerTypes.add("GdColor");
          sets.containerValues.add("variantInt");
          sets.containerValues.add("variantFloat");
          sets.containerValues.add("variantString");
          sets.containerValues.add("variantBool");
          sets.containerValues.add("variantNull");
        }
        collectStatementHelpers(statement.body, sets);
        break;
      case "return":
        if (statement.value !== undefined) {
          collectExpressionHelpers(statement.value, sets);
        }
        break;
      case "break":
      case "continue":
      case "pass":
        break;
    }
  }
}

