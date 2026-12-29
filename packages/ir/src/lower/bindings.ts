import { isRectMathKind, mathFields } from "../helpers/math.ts";
import { packedElementResolved } from "../helpers/packed.ts";
import { sameType } from "../helpers/type-utils.ts";
import { valueCopy } from "../helpers/values.ts";
import { NO_CONTAINER } from "../types.ts";
import { ExpressionLowering } from "./expressions.ts";
import { UnsupportedError } from "@gd2js/common";
import type { IrAssignmentTarget, IrExpression, IrIfBranch, IrStatement, IrType } from "../types.ts";
import type { ResolvedType } from "./state.ts";
import type { SourceSpan } from "@gd2js/common";
import type { CstExpression, CstStatement } from "@gd2js/parser";
export abstract class BindingLowering extends ExpressionLowering {
  protected propertyAssignmentStatement(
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

  protected defaultValueFor(resolved: ResolvedType, span: SourceSpan): IrExpression | undefined {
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

  protected globalPropertyAssignmentStatement(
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

  protected lowerStatements(statements: readonly CstStatement[], returnType: ResolvedType | undefined, loopDepth: number): readonly IrStatement[] {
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
          if (initializer === undefined) {
            if (resolved.type === "variant") {
              initializer = this.variantNull(statement.span);
            } else if (
              resolved.type === "int" ||
              resolved.type === "float" ||
              resolved.type === "bool" ||
              resolved.type === "string" ||
              resolved.type === "stringName" ||
              resolved.type === "nodePath" ||
              resolved.type === "array" ||
              resolved.type === "dict"
            ) {
              initializer = this.defaultValueFor(resolved, statement.span);
            }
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
          if (this.scopes.length === 1 && this.globalVarNames.has(statement.name)) {
            const binding = this.lookup(statement.name, statement.span);
            const resolved: ResolvedType = { type: binding.type, container: binding.container };
            const raw = this.lowerExpressionFor(statement.initializer, resolved);
            const initializer = valueCopy(this.coerce(raw, resolved, statement.span), statement.span);
            result.push({
              kind: "varDecl",
              name: binding.emitName ?? statement.name,
              slot: binding.slot,
              type: binding.type,
              container: binding.container,
              initializer,
              global: true,
              constant: true,
              span: statement.span,
            });
            break;
          }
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
            } else if (object.type === "variant") {
              target = {
                kind: "member",
                object,
                member: statement.target.member,
                type: "variant",
                container: NO_CONTAINER,
              };
              targetType = { type: "variant", container: NO_CONTAINER };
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
            container = iterable.container.elementContainer ?? NO_CONTAINER;
          } else if (iterable.type === "dict") {
            variableType = iterable.container.keyType ?? "null";
            container = iterable.container.keyContainer ?? NO_CONTAINER;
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
            const alternatives = loweredPatterns.map((pattern) => this.andConditions(pattern.conditions, branch.span));
            let condition =
              loweredPatterns.length === 1 ? alternatives[0]! : this.orConditions(alternatives, branch.span);
            const bindingEntries = new Map<
              string,
              {
                readonly type: ResolvedType["type"];
                readonly container: ResolvedType["container"];
                readonly span: SourceSpan;
                readonly alternatives: { readonly condition: IrExpression; readonly initializer: IrExpression }[];
              }
            >();
            loweredPatterns.forEach((pattern, patternIndex) => {
              for (const binding of pattern.bindings) {
                const existing = bindingEntries.get(binding.name);
                if (existing === undefined) {
                  bindingEntries.set(binding.name, {
                    type: binding.initializer.type,
                    container: binding.initializer.container,
                    span: binding.span,
                    alternatives: [
                      { condition: alternatives[patternIndex]!, initializer: binding.initializer },
                    ],
                  });
                } else {
                  if (!sameType(binding.initializer, existing.type, existing.container)) {
                    throw new UnsupportedError(
                      `match pattern alternatives bind '${binding.name}' with different types`,
                      binding.span,
                    );
                  }
                  existing.alternatives.push({
                    condition: alternatives[patternIndex]!,
                    initializer: binding.initializer,
                  });
                }
              }
            });
            const bindings = [...bindingEntries.entries()].map(([name, entry]) => {
              let initializer = entry.alternatives[0]!.initializer;
              for (let index = 1; index < entry.alternatives.length; index += 1) {
                const alternative = entry.alternatives[index]!;
                initializer = {
                  kind: "ternary",
                  condition: alternative.condition,
                  whenTrue: alternative.initializer,
                  whenFalse: initializer,
                  type: entry.type,
                  container: entry.container,
                  span: entry.span,
                };
              }
              return { name, initializer, span: entry.span };
            });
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

}
