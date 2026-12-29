import { valueCopy } from "../helpers/values.ts";
import { NO_CONTAINER } from "../types.ts";
import { ExpressionLowering } from "./expressions.ts";
import { UnsupportedError } from "@gd2js/common";
import type { IrClassDecl, IrEnumDecl, IrExpression, IrFunction, IrFunctionSignature, IrParam, IrScriptVar, IrStatement, IrType } from "../types.ts";
import type { ResolvedType } from "./state.ts";
import type { SourceSpan } from "@gd2js/common";
import type { CstConstDecl, CstEnumDecl, CstExpression, CstFuncDecl, CstSignalDecl, CstSourceFile, CstStatement, CstVarDecl } from "@gd2js/parser";
export abstract class DeclarationLowering extends ExpressionLowering {
  protected collectSlots(value: unknown, slots: Set<number>): void {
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

  protected finalizeGlobalVariables(functions: readonly IrFunction[], extra: readonly unknown[] = []): readonly IrScriptVar[] {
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

  protected signatureAccessorType(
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

  protected resolvePropertyType(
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

  protected checkAccessorType(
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

  protected registerGlobalVariables(statements: readonly CstStatement[]): void {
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

  protected registerGlobalProperties(statements: readonly CstStatement[]): {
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

  protected evalEnumExpression(expression: CstExpression, values: ReadonlyMap<string, number>): number {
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

  protected lowerEnum(declaration: CstEnumDecl): IrEnumDecl {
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

  protected registerClasses(sources: readonly CstSourceFile[]): void {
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

  protected lowerPropertyAccessor(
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

  protected buildClassDeclarations(): readonly IrClassDecl[] {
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

  protected abstract lowerFunction(
    declaration: CstFuncDecl,
    className?: string,
    signatureOverride?: IrFunctionSignature,
  ): IrFunction;
}
