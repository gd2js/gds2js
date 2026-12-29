export interface ImportSets {
  readonly runtimeValues: Set<string>;
  readonly runtimeTypes: Set<string>;
  readonly containerValues: Set<string>;
  readonly containerTypes: Set<string>;
  nodePathHelpers: boolean;
  stringFormatHelpers: boolean;
  variantAsIntHelper: boolean;
  variantAsFloatHelper: boolean;
  variantAsStringHelper: boolean;
  variantAsBoolHelper: boolean;
  readonly variantAsMathKinds: Set<string>;
  readonly variantAsPackedKinds: Set<string>;
  callableResultHelper: boolean;
  variantFormatHelpers: boolean;
  variantArrayHelpers: boolean;
  boxDictKeyHelper: boolean;
  dictGetVariantHelper: boolean;
  variantIsTypedArrayHelper: boolean;
  variantIsTypedDictHelper: boolean;
  variantAsArrayHelper: boolean;
  variantAsDictionaryHelper: boolean;
  variantCompareHelpers: boolean;
  variantTruthHelpers: boolean;
  variantInHelpers: boolean;
  variantArithHelpers: boolean;
  variantMatchHelpers: boolean;
  variantIterHelpers: boolean;
  typeStringHelper: boolean;
  isSameHelper: boolean;
  signalType: boolean;
}

