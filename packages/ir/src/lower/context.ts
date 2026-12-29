import { DeclarationLowering } from "./declarations.ts";
import { UnsupportedError } from "@gd2js/common";
import type { IrFunction, IrFunctionSignature, IrProgram, IrSignalDecl, IrStatement, IrType } from "../types.ts";
import type { SourceSpan } from "@gd2js/common";
import type { CstFuncDecl, CstSourceFile } from "@gd2js/parser";
export class LowerContext extends DeclarationLowering {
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
    this.registerClassDeclarations(sources);
    const globalSources = sources.filter((source) => source.className === undefined);
    const globalFunctions = globalSources.flatMap((source) => source.functions);
    const globalStatements = globalSources.flatMap((source) => source.statements);
    this.registerGlobalConstants(globalStatements);
    this.lowerClassMembers();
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
    this.registerFunctions(globalFunctions);
    this.registerGlobalVariables(globalStatements);
    const globalProperties = this.registerGlobalProperties(globalStatements);
    const functions = [
      ...globalProperties.functions,
      ...globalFunctions.map((declaration) => this.lowerFunction(declaration)),
    ];
    const classes = this.buildClassDeclarations();
    const globalVariableScriptVars = this.finalizeGlobalVariables(functions, [
      ...globalProperties.scriptVars,
      ...classes,
    ]);
    const statements = this.lowerStatements(
      globalProperties.statements.filter((statement) => statement.kind !== "signalDecl"),
      undefined,
      0,
    );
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
