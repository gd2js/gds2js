import { valueCopy } from "../helpers/values.ts";
import { NO_CONTAINER } from "../types.ts";
import { BindingLowering } from "./bindings.ts";
import { UnsupportedError } from "@gd2js/common";
import type { IrFunction, IrFunctionSignature, IrParam, IrScriptVar, IrStatement } from "../types.ts";
import type { ResolvedType } from "./state.ts";
import type { SourceSpan } from "@gd2js/common";
import type { CstStatement, CstVarDecl } from "@gd2js/parser";
export abstract class GlobalsLowering extends BindingLowering {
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
      if (usedSlots.has(candidate.binding.slot) || candidate.constant === true) {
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

  protected registerGlobalConstants(statements: readonly CstStatement[]): void {
    for (const statement of statements) {
      if (statement.kind !== "constDecl") continue;
      let resolved: ResolvedType;
      if (statement.type !== undefined) {
        resolved = this.resolveType(statement.type, statement.span);
      } else {
        const inferred = this.lowerExpression(statement.initializer);
        resolved = { type: inferred.type, container: inferred.container };
      }
      if (this.scopes[0]?.has(statement.name) === true) {
        throw new UnsupportedError(`duplicate declaration of '${statement.name}'`, statement.span);
      }
      const binding = this.bind(
        statement.name,
        resolved.type,
        resolved.container,
        true,
        statement.span,
        undefined,
        undefined,
        undefined,
        `$top_${statement.name}`,
      );
      this.topVarCandidates.push({
        name: statement.name,
        binding,
        resolved,
        constant: true,
        span: statement.span,
      });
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

}
