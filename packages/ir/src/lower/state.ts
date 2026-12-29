import type { ContainerTypeInfo, IrExpression, IrFunction, IrType } from "../types.ts";
import type { SourceSpan } from "@gd2js/common";
import type { CstConstDecl, CstEnumDecl, CstFuncDecl, CstSignalDecl, CstVarDecl } from "@gd2js/parser";
export interface Binding {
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

export interface PropertyAccessorInfo {
  readonly getter?: string;
  readonly setter?: string;
}

export interface PatternBinding {
  readonly name: string;
  readonly initializer: IrExpression;
  readonly span: SourceSpan;
}

export interface ClassInfo {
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

export interface ResolvedType {
  readonly type: IrType;
  readonly container: ContainerTypeInfo;
}

