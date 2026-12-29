import { NO_CONTAINER } from "../types.ts";
import { UnsupportedError } from "@gd2js/common";
import type { ContainerTypeInfo, IrEnumDecl, IrExpression, IrFunction, IrFunctionSignature, IrType } from "../types.ts";
import type { Binding, ClassInfo, PropertyAccessorInfo, ResolvedType } from "./state.ts";
import type { SourceSpan } from "@gd2js/common";
import type { CstExpression, CstVarDecl, TypeAnnotation } from "@gd2js/parser";
export abstract class LowerCore {
  protected readonly scopes: Map<string, Binding>[] = [new Map()];

  protected readonly signatures = new Map<string, IrFunctionSignature>();

  protected readonly classInfos = new Map<string, ClassInfo>();

  protected readonly classPaths = new Map<string, string>();

  protected readonly enumValues = new Map<string, IrEnumDecl>();

  protected readonly classEnums = new Map<string, Map<string, IrEnumDecl>>();

  protected nextSlotId = 0;

  protected matchCounter = 0;

  protected currentClass: string | undefined;

  protected currentMethod: string | undefined;

  protected currentStatic = false;

  protected readonly expressionOverrides: Map<string, IrExpression>[] = [];

  protected readonly anonymousEnumValues = new Map<string, number>();

  protected readonly globalPropertyAccessors = new Map<string, { readonly field: string; readonly resolved: ResolvedType }[]>();

  protected readonly globalVarNames = new Set<string>();

  protected readonly topVarCandidates: {
    readonly name: string;
    readonly binding: Binding;
    readonly resolved: ResolvedType;
    readonly constant?: boolean;
    readonly span: SourceSpan;
  }[] = [];

  protected nextSlot(): number {
    const slot = this.nextSlotId;
    this.nextSlotId += 1;
    return slot;
  }

  protected pushScope(): void {
    this.scopes.push(new Map());
  }

  protected popScope(): void {
    this.scopes.pop();
  }

  protected bind(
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

  protected lookup(name: string, span: SourceSpan): Binding {
    const binding = this.findBinding(name);
    if (binding !== undefined) {
      return binding;
    }
    throw new UnsupportedError(`unknown identifier '${name}'`, span);
  }

  protected findBinding(name: string): Binding | undefined {
    for (let index = this.scopes.length - 1; index >= 0; index -= 1) {
      const scope = this.scopes[index];
      const binding = scope?.get(name);
      if (binding !== undefined) {
        return binding;
      }
    }
    return undefined;
  }

  protected isClassConst(className: string, field: string): boolean {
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

  protected lookupClassEnum(className: string, name: string): IrEnumDecl | undefined {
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

  protected resolveEnumAnnotation(name: string): IrEnumDecl | undefined {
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

  protected resolveClassPath(name: string): string | undefined {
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

  protected resolveClassPathInContext(name: string, contextPath: string): string | undefined {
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

  protected cstClassPath(expression: CstExpression): string | undefined {
    if (expression.kind === "identifier") {
      return expression.name;
    }
    if (expression.kind === "memberRef") {
      const base = this.cstClassPath(expression.object);
      return base === undefined ? undefined : `${base}.${expression.member}`;
    }
    return undefined;
  }

  protected classReference(className: string, span: SourceSpan): IrExpression {
    return {
      kind: "variableRef",
      name: className,
      slot: -2,
      type: "class",
      container: { elementType: undefined, keyType: undefined, valueType: undefined, className },
      span,
    };
  }

  protected instanceReference(className: string, span: SourceSpan): IrExpression {
    return {
      kind: "variableRef",
      name: "this",
      slot: -2,
      type: "class",
      container: { elementType: undefined, keyType: undefined, valueType: undefined, className },
      span,
    };
  }

  protected superReference(className: string, span: SourceSpan): IrExpression {
    return {
      kind: "variableRef",
      name: "super",
      slot: -2,
      type: "class",
      container: { elementType: undefined, keyType: undefined, valueType: undefined, className },
      span,
    };
  }

  protected staticFieldOwner(className: string, field: string): string | undefined {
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

  protected lookupPropertyAccessor(className: string, field: string): PropertyAccessorInfo | undefined {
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

  protected classAccessorType(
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

  protected lookupFieldType(className: string, field: string): ResolvedType | undefined {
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

  protected lookupMethod(className: string, method: string): IrFunction | undefined {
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

  protected lookupBaseMethod(className: string, method: string): IrFunction | undefined {
    const info = this.classInfos.get(className);
    if (info?.extendsName === undefined) {
      return undefined;
    }
    return this.lookupMethod(info.extendsName, method);
  }

  protected bindClassFields(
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

  protected hasPropertyAccessors(field: CstVarDecl): boolean {
    return (
      field.getter !== undefined ||
      field.setter !== undefined ||
      field.getterRef !== undefined ||
      field.setterRef !== undefined
    );
  }

  protected accessorName(field: CstVarDecl, kind: "get" | "set"): string | undefined {
    if (kind === "get") {
      return field.getterRef ?? (field.getter === undefined ? undefined : `$get_${field.name}`);
    }
    return field.setterRef ?? (field.setter === undefined ? undefined : `$set_${field.name}`);
  }

  protected addGlobalPropertyAccessor(name: string, field: string, resolved: ResolvedType): void {
    const entries = this.globalPropertyAccessors.get(name) ?? [];
    entries.push({ field, resolved });
    this.globalPropertyAccessors.set(name, entries);
  }

  protected abstract resolveType(annotation: TypeAnnotation | undefined, span: SourceSpan): ResolvedType;
}
