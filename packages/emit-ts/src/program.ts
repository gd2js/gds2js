import { addTypeHelpers, collectExpressionHelpers } from "./collect/helpers.ts";
import { importClause } from "./collect/index.ts";
import { collectStatementHelpers } from "./collect/statements.ts";
import { emitExpression } from "./expressions.ts";
import { emitClass, emitEnum, emitFunction, emitStatements } from "./statements.ts";
import { customMathVariantInfo, emitType, setCallStackTracking, setCurrentFunctionContext, setInt64LiteralMode } from "./type-mapping.ts";
import type { ImportSets } from "./collect/types.ts";
import type { IrProgram } from "@gd2js/ir";
export function emitTypeScript(program: IrProgram, sourcePath = "res://main.gd"): string {
  setCurrentFunctionContext("_initialize");
  const enums = program.enums.flatMap((declaration) => emitEnum(declaration));
  let classes: string[] = [];
  let functions: string[] = [];
  const sets: ImportSets = {
    runtimeValues: new Set<string>(),
    runtimeTypes: new Set<string>(["Host"]),
    containerValues: new Set<string>(),
    containerTypes: new Set<string>(),
    nodePathHelpers: false,
    nodePathHashHelper: false,
    invalidCastHelper: false,
    variantAsIntHelper: false,
    variantAsFloatHelper: false,
    variantAsStringHelper: false,
    variantAsBoolHelper: false,
    variantAsMathKinds: new Set<string>(),
    variantAsPackedKinds: new Set<string>(),
    dictMathKeyEncodeKinds: new Set<string>(),
    dictMathKeyDecodeKinds: new Set<string>(),
    mathKeyDictPrintSpecs: new Set<string>(),
    objectKeyDictPrintSpecs: new Set<string>(),
    typedValueDictPrintSpecs: new Set<string>(),
    typedArrayPrintSpecs: new Set<string>(),
    callableFormatHelper: false,
    signalFormatHelper: false,
    callableResultHelper: false,
    variantFormatHelpers: false,
    variantArrayHelperKinds: new Set<string>(),
    boxDictKeyHelper: false,
    untypedDictKeyHelpers: false,
    untypedDictBoxKeyHelper: false,
    variantMemberReadHelper: false,
    variantMemberWriteHelper: false,
    variantMemberCallHelper: false,
    variantIndexReadHelper: false,
    variantIndexWriteHelper: false,
    callableHashHelper: false,
    callableBindHelper: false,
    callableMetaHelper: false,
    signalMethodHelper: false,
    variantLenHelper: false,
    floatKeyDictPrintSpecs: new Set<string>(),
    packedDictKeyHelper: false,
    dictGetVariantHelper: false,
    padDecimalsHelper: false,
    printRichHelper: false,
    pushDiagnosticHelper: false,
    errorStringHelper: false,
    randFromSeedHelper: false,
    int64Literal: false,
    stringToIntHelper: false,
    stringToFloatHelper: false,
    variantIsTypedArrayHelper: false,
    variantIsTypedDictHelper: false,
    variantAsArrayHelper: false,
    variantAsDictionaryHelper: false,
    variantAsCallableHelper: false,
    variantAsSignalHelper: false,
    variantAsRidHelper: false,
    variantClassHelper: false,
    variantTypeCodeHelper: false,
    typedScriptHelper: false,
    godotObjectFormatHelper: false,
    godotObjectIdHelper: false,
    scriptSelfHelper: false,
    variantDeepEqualsHelper: false,
    dictDeepCopyHelper: false,
    variantAsStringNameHelper: false,
    variantAsNodePathHelper: false,
    variantEqualsValueHelper: false,
    variantOrderHelper: false,
    variantTruthHelpers: false,
    variantInHelpers: false,
    compressionHelpers: false,
    variantArithOps: new Set<string>(),
    variantMatchArrayHelpers: false,
    variantMatchDictHelpers: false,
    variantMatchEqualsHelper: false,
    variantIterHelpers: false,
    typeStringHelper: false,
    typeConvertHelper: false,
    weakRefHelper: false,
    isInstanceValidHelper: false,
    instanceFromIdHelper: false,
    isInstanceIdValidHelper: false,
    ridAllocateHelper: false,
    ridFromInt64Helper: false,
    deferredCallHelper: false,
    timeStringHelpers: false,
    base64EncodeHelper: false,
    base64DecodeHelper: false,
    jsonClassHelper: false,
    configFileHelper: false,
    expressionHelper: false,
    cryptoContextHelper: false,
    regexHelper: false,
    regexCreateHelper: false,
    resourceSaverHelper: false,
    packedDataContainerHelper: false,
    rngHelper: false,
    streamPeerBufferHelper: false,
    streamPeerBufferVarHelper: false,
    jsonNativeHelper: false,
    jsonStringifyHelper: false,
    dirAccessHelper: false,
    dirTempHelper: false,
    dirIterationHelper: false,
    dirHandleHelper: false,
    dirChangeHelper: false,
    fileOpenHelper: false,
    fileGetOpenErrorHelper: false,
    fileExtendedAttrListHelper: false,
    fileExtendedAttrHelper: false,
    fileCreateTempHelper: false,
    fileAttrHelper: false,
    fileBinaryHelper: false,
    fileStaticBytesHelper: false,
    fileVarHelper: false,
    filePascalHelper: false,
    osStateHelper: false,
    engineStateHelper: false,
    audioServerHelper: false,
    audioStreamHelper: false,
    engineMetadataHelper: false,
    osMemoryHelper: false,
    osKeycodeHelper: false,
    projectSettingsHelper: false,
    projectSettingsSaveHelper: false,
    classDbHelper: false,
    classDbStaticHelper: false,
    projectSettingsGlobalizeHelper: false,
    projectSettingsLocalizeHelper: false,
    sceneNodeHelper: false,
    timerHelper: false,
    node2DHelper: false,
    auxClassHelper: false,
  astarHelper: false,
  geometryHelper: false,
  curveHelper: false,
  textureHelper: false,
    sceneMethodListHelper: false,
    resourceLoaderHelper: false,
    resourceLoaderDependenciesHelper: false,
    resourceLoaderLoadHelper: false,
    resourceLoaderThreadHelper: false,
    resourceLoaderUidHelper: false,
    resourceUidHelper: false,
    resourceUidPathHelper: false,
    plainObjectHelper: false,
    genericObjectHelper: false,
    themeHelper: false,
    animationHelper: false,
    animationPlayerHelper: false,
    inputEventHelper: false,
    styleBoxHelper: false,
    tweenHelper: false,
    spriteFramesHelper: false,
    bitmapHelper: false,
    navigationResourceHelper: false,
    navigationPathQueryHelper: false,
    physicsQueryHelper: false,
    physicsTestMotionHelper: false,
    materialHelper: false,
    particleProcessMaterialHelper: false,
    cpuParticlesHelper: false,
    cpuParticles3DHelper: false,
    gpuParticles2DHelper: false,
    gpuParticles3DHelper: false,
    translationHelper: false,
    osEnvHelper: false,
    isSameHelper: false,
    signalType: false,
    customMathKinds: new Set<string>(),
  };
  for (const declaration of program.functions) {
    addTypeHelpers(declaration.returnType, declaration.returnContainer, sets);
    for (const param of declaration.params) {
      addTypeHelpers(param.type, param.container, sets);
    }
    if (declaration.params.some((param) => param.rest === true)) sets.containerValues.add("GdArray");
    collectStatementHelpers(declaration.body, sets);
  }
  for (const variable of program.scriptVars ?? []) {
    addTypeHelpers(variable.type, variable.container, sets);
    if (variable.initializer !== undefined) {
      collectExpressionHelpers(variable.initializer, sets);
    }
  }
  collectStatementHelpers(program.statements, sets);
  for (const declaration of program.classes) {
    for (const field of declaration.fields) {
      addTypeHelpers(field.type, field.container, sets);
      if (field.initializer !== undefined) {
        collectExpressionHelpers(field.initializer, sets);
      } else if (field.type === "array") {
        sets.containerValues.add("GdArray");
      } else if (field.type === "dict") {
        sets.containerValues.add("GdDict");
      }
    }
    for (const method of declaration.methods) {
      addTypeHelpers(method.returnType, method.returnContainer, sets);
      for (const param of method.params) {
        addTypeHelpers(param.type, param.container, sets);
      }
      if (method.params.some((param) => param.rest === true)) sets.containerValues.add("GdArray");
      collectStatementHelpers(method.body, sets);
    }
  }


  if (sets.compressionHelpers) {
    for (const $name of ["gdCompressBytes", "gdDecompressBytes", "gdDecompressDynamicBytes"]) sets.runtimeValues.add($name);
  }
  if (sets.padDecimalsHelper) sets.runtimeValues.add("gdStringPadDecimalsCompat");
  if (sets.stringToIntHelper) sets.runtimeValues.add("gdStringToIntCompat");
  if (sets.stringToFloatHelper) sets.runtimeValues.add("gdStringToFloatCompat");
  if (sets.printRichHelper) sets.runtimeValues.add("gdPrintRich");
  if (sets.geometryHelper) sets.runtimeValues.add("gdGeometry");
  if (sets.osKeycodeHelper || sets.inputEventHelper) {
    for (const $name of ["gdOsKeycodeName", "gdOsGetKeycodeString", "gdOsIsKeycodeUnicode", "gdOsFindKeycodeFromString"]) sets.runtimeValues.add($name);
  }
  if (sets.timeStringHelpers) {
    for (const $name of ["gdTimeUnixFromString", "gdTimeDatetimeDictFromString", "gdTimeDatetimeStringFromDict", "gdTimeOffsetString"]) sets.runtimeValues.add($name);
  }
  if (sets.nodePathHelpers) {
    for (const $name of ["gdNodePathParse", "gdNodePathNameCount", "gdNodePathSubnameCount", "gdNodePathName", "gdNodePathSubname", "gdNodePathConcatenatedNames", "gdNodePathConcatenatedSubnames", "gdNodePathIsAbsolute", "gdNodePathIsEmpty", "gdNodePathSlice", "gdNodePathPropertyPath"]) sets.runtimeValues.add($name);
  }
  if (sets.variantFormatHelpers) {
    for (const $name of ["gdToVariantArray", "gdFormatPercent"]) sets.runtimeValues.add($name);
  }
  if (sets.base64EncodeHelper) sets.runtimeValues.add("gdBase64EncodeBytes");
  if (sets.base64DecodeHelper) sets.runtimeValues.add("gdBase64DecodeBytes");
  if (sets.nodePathHashHelper) sets.runtimeValues.add("gdNodePathHash");
  if (sets.errorStringHelper) sets.runtimeValues.add("gdErrorString");
  if (sets.randFromSeedHelper) sets.runtimeValues.add("gdRandFromSeed");
  if (sets.variantMemberCallHelper) sets.deferredCallHelper = true;
  for (const kind of [
    ...sets.variantAsMathKinds,
    ...sets.dictMathKeyEncodeKinds,
    ...sets.dictMathKeyDecodeKinds,
    ...[...sets.mathKeyDictPrintSpecs].map((spec) => spec.split("|")[0] ?? ""),
  ]) {
    if (customMathVariantInfo(kind) !== undefined) sets.customMathKinds.add(kind);
  }
  if (sets.curveHelper) {
    sets.customMathKinds.add("transform2d");
    sets.customMathKinds.add("transform3d");
  }
  if (sets.customMathKinds.has("transform3d")) {
    sets.customMathKinds.add("basis");
    sets.customMathKinds.add("aabb");
  }
  if (sets.customMathKinds.has("projection")) sets.customMathKinds.add("aabb");

  if (sets.resourceLoaderLoadHelper) {
    for (const $name of ["gdResourceLoaderGetCached", "gdResourceLoaderHasCached", "gdResourceLoaderLoad", "gdResourceLoaderTextResource", "gdResourceLoaderThreadGet", "gdResourceLoaderThreadRequest", "gdResourceLoaderThreadStatus", "gdScriptResourceNew"]) sets.runtimeValues.add($name);
  }



  if (sets.bitmapHelper) {
    sets.textureHelper = true;
  }

  if (sets.physicsQueryHelper) {
    sets.customMathKinds.add("transform2d");
    sets.customMathKinds.add("transform3d");
  }
  if (sets.physicsTestMotionHelper) {
    sets.customMathKinds.add("transform2d");
    sets.customMathKinds.add("transform3d");
  }

  if (sets.particleProcessMaterialHelper) {
    sets.materialHelper = true;
  }


  const hasLightRuntimeObjects = sets.configFileHelper || sets.jsonClassHelper || sets.regexHelper || sets.rngHelper || sets.packedDataContainerHelper || sets.plainObjectHelper || sets.streamPeerBufferHelper;
  if (hasLightRuntimeObjects) {
    sets.containerTypes.add("Variant");
    sets.deferredCallHelper = true;
  }
  if (sets.cpuParticles3DHelper) {
    sets.node2DHelper = true;
    sets.sceneNodeHelper = true;
    sets.customMathKinds.add("aabb");
  }
  if (sets.gpuParticles2DHelper) {
    sets.node2DHelper = true;
    sets.sceneNodeHelper = true;
  }
  if (sets.gpuParticles3DHelper) {
    sets.node2DHelper = true;
    sets.sceneNodeHelper = true;
    sets.customMathKinds.add("aabb");
  }
  if (sets.node2DHelper) {
    sets.sceneNodeHelper = true;
    sets.customMathKinds.add("transform2d");
  }
  if (sets.cpuParticlesHelper) {
    sets.node2DHelper = true;
    sets.sceneNodeHelper = true;
  }
  if (sets.auxClassHelper) sets.runtimeValues.add("gdAuxClassNew");
  if (sets.sceneNodeHelper) {
    sets.containerTypes.add("Variant");
    sets.runtimeValues.add("GdSceneNode");
    sets.runtimeValues.add("gdSceneNodeIsClass");
    sets.runtimeValues.add("gdSceneTreeGet");
  }
  if (sets.node2DHelper) {
    sets.runtimeValues.add("gdSceneNodeNew");
    sets.runtimeValues.add("GdNode2D");
    sets.runtimeValues.add("gdNode2DVector2");
    sets.runtimeValues.add("gdNode2DColor");
    sets.runtimeValues.add("gdNode2DNumber");
  }
  if (sets.geometryHelper) {
    sets.containerTypes.add("Variant");
    for (const $name of ["GdArray", "GdVector2", "GdVector2i", "GdVector3", "GdPlane", "GdPackedVector2Array", "GdPackedVector3Array", "GdPackedInt32Array", "variantNull"]) {
      sets.containerValues.add($name);
    }
  }
  if (sets.int64Literal) {
    for (const $name of ["gdIntAdd", "gdIntSub", "gdIntMul", "gdIntDiv", "gdIntFromFloat", "gdFloatFromInt"]) {
      sets.runtimeValues.delete($name);
    }
    sets.containerValues.delete("gdValueToPrint");
    for (const $name of ["gdExactValueToPrint", "gdInt64Add", "gdInt64Sub", "gdInt64Mul", "gdInt64Div", "gdInt64Mod", "gdInt64Pow", "gdInt64Bitwise", "gdInt64BitNot", "gdInt64Neg", "gdInt64Compare", "gdInt64Equals", "gdInt64ToFloat", "gdInt64FromFloat", "gdInt64Abs", "gdInt64Sign", "gdInt64Min", "gdInt64Max", "gdInt64Clamp"]) {
      sets.runtimeValues.add($name);
    }
  }
  const int64VariantAdd = sets.int64Literal && sets.containerValues.has("variantAdd");
  if (int64VariantAdd) {
    sets.containerValues.delete("variantAdd");
    sets.containerValues.add("variantInt");
    sets.containerValues.add("variantFloat");
    sets.containerValues.add("variantString");
    sets.containerTypes.add("Variant");
  }
  if (int64VariantAdd) sets.runtimeValues.add("gdVariantAddExact");
  if (sets.customMathKinds.has("transform2d")) sets.runtimeValues.add("GdTransform2D");
  if (sets.customMathKinds.has("basis")) sets.runtimeValues.add("GdBasis");
  if (sets.customMathKinds.has("aabb")) sets.runtimeValues.add("GdAABB");
  if (sets.customMathKinds.has("transform3d")) sets.runtimeValues.add("GdTransform3D");
  if (sets.customMathKinds.has("projection")) sets.runtimeValues.add("GdProjection");
  if (sets.expressionHelper) sets.runtimeValues.add("gdExpressionNew");
  if (sets.astarHelper) sets.runtimeValues.add("gdAStarClassNew");
  if (sets.curveHelper) sets.runtimeValues.add("gdCurveClassNew");
  if (sets.cryptoContextHelper) {
    for (const $name of ["gdHashingContextNew", "gdHmacContextNew", "gdAesContextNew", "gdCryptoNew", "gdCryptoKeyNew", "gdX509CertificateNew"]) sets.runtimeValues.add($name);
  }
  if (sets.textureHelper) {
    for (const $name of ["GdImage", "gdTextureClassNew"]) sets.runtimeValues.add($name);
  }
  if (sets.genericObjectHelper) sets.runtimeValues.add("gdGenericObjectNew");
  if (sets.godotObjectFormatHelper || sets.instanceFromIdHelper) sets.runtimeValues.add("gdFormatGodotObject");
  if (sets.inputEventHelper) {
    for (const $name of ["gdInputEventFrom", "gdInputEventVector", "gdInputMapEntry", "gdInputMapAddAction", "gdInputMapEraseAction", "gdInputMapHasAction", "gdInputMapActionsList", "gdInputMapActionAddEvent", "gdInputMapActionEraseEvent", "gdInputMapActionHasEvent", "gdInputMapActionEraseEvents", "gdInputMapEvents", "gdInputMapSetDeadzone", "gdInputMapDeadzone", "gdInputMapEventIsAction", "gdInputMapLoadFromProjectSettings"]) sets.runtimeValues.add($name);
  }
  if (sets.tweenHelper) sets.runtimeValues.add("gdTweenCreate");
  if (sets.translationHelper) sets.runtimeValues.add("gdTranslationApi");
  if (sets.streamPeerBufferHelper) sets.runtimeValues.add("gdStreamPeerBufferNew");
  if (sets.rngHelper) sets.runtimeValues.add("gdRandomNumberGeneratorNew");
  if (sets.packedDataContainerHelper) sets.runtimeValues.add("gdPackedDataContainerNew");
  if (sets.configFileHelper) sets.runtimeValues.add("gdConfigFileNew");
  if (sets.jsonClassHelper) sets.runtimeValues.add("gdJsonNew");
  if (sets.regexHelper) for (const $name of ["gdRegExNew", "gdRegExMatchNew"]) sets.runtimeValues.add($name);
  if (sets.regexCreateHelper) sets.runtimeValues.add("gdRegExCreateFromString");
  if (sets.plainObjectHelper) sets.runtimeValues.add("gdPlainObjectNew");
  if (sets.engineMetadataHelper) sets.runtimeValues.add("gdEngineMetaGet");
  if (sets.classDbStaticHelper) sets.runtimeValues.add("gdClassCallStatic");
  if (sets.classDbHelper) {
    for (const $name of ["gdClassDbClassList", "gdClassDbParent", "gdClassDbClassExists", "gdClassDbInheriters", "gdClassDbIsParent", "gdClassDbCanInstantiate", "gdClassDbEnabled", "gdClassDbApi", "gdClassDbMethodList", "gdClassDbPropertyList", "gdClassDbSignalList", "gdClassDbSignal", "gdClassDbHasSignal", "gdClassDbHasMethod", "gdClassDbMethodArgumentCount", "gdClassDbPropertyMeta", "gdClassDbPropertyDefault", "gdClassDbConstantList", "gdClassDbHasConstant", "gdClassDbConstant", "gdClassDbHasEnum", "gdClassDbEnumList", "gdClassDbEnumConstants", "gdClassDbConstantEnum", "gdClassDbEnumBitfield"]) sets.runtimeValues.add($name);
  }
  if (sets.jsonNativeHelper) {
    for (const $name of ["gdJsonFromNative", "gdJsonToNative"]) sets.runtimeValues.add($name);
  }
  if (sets.jsonStringifyHelper) sets.runtimeValues.add("gdJsonStringifyCompat");
  if (sets.untypedDictKeyHelpers) sets.runtimeValues.add("untypedDictKey");
  if (sets.variantLenHelper) sets.runtimeValues.add("variantLen");
  if (sets.callableHashHelper) sets.runtimeValues.add("callableHash");
  if (sets.callableBindHelper) {
    for (const $name of ["gdCallableBind", "gdCallableBindv", "gdCallableBindVariant", "gdCallableUnbind"]) sets.runtimeValues.add($name);
  }
  if (sets.callableMetaHelper) {
    for (const $name of ["gdCallableMethodName", "gdCallableArgumentCount", "gdCallableBoundArgumentCount", "gdCallableUnboundArgumentCount", "gdCallableObject", "gdCallableObjectId", "gdCallableBoundArguments", "gdCallableIsNull", "gdCallableIsValid", "gdCallableIsCustom", "gdCallableIsStandard", "gdCallableDeferred"]) sets.runtimeValues.add($name);
  }
  if (sets.signalMethodHelper) {
    for (const $name of ["gdSignalHasConnections", "gdSignalName", "gdSignalObject", "gdSignalObjectId", "gdSignalIsNull", "gdSignalConnections"]) sets.runtimeValues.add($name);
  }
  if (sets.typeStringHelper) sets.runtimeValues.add("typeString");
  if (sets.isSameHelper) sets.runtimeValues.add("isSameVariant");
  if (sets.variantIterHelpers) sets.runtimeValues.add("variantIterable");
  if (sets.variantInHelpers) sets.runtimeValues.add("variantIn");
  if (sets.variantTruthHelpers) sets.runtimeValues.add("variantToBool");
  if (sets.variantEqualsValueHelper) sets.runtimeValues.add("variantEqualsValue");
  if (sets.variantDeepEqualsHelper) {
    for (const $name of ["variantDeepEquals", "dictRecursiveEqual"]) sets.runtimeValues.add($name);
  }
  if (sets.dictDeepCopyHelper) {
    for (const $name of ["copyValueDeep", "copyDictDeep"]) sets.runtimeValues.add($name);
  }
  if (sets.variantOrderHelper) sets.runtimeValues.add("variantOrder");
  if (sets.variantIsTypedArrayHelper) sets.runtimeValues.add("variantIsTypedArray");
  if (sets.variantIsTypedDictHelper) sets.runtimeValues.add("variantIsTypedDict");
  if (sets.dirAccessHelper) {
    for (const $name of ["gdDirMakeDirAbsolute", "gdDirMakeDirRecursiveAbsolute", "gdDirRemoveAbsolute", "gdDirRenameAbsolute", "gdDirCopy"]) sets.runtimeValues.add($name);
  }
  if (sets.dirTempHelper) sets.runtimeValues.add("gdDirCreateTemp");
  if (sets.dirIterationHelper) {
    for (const $name of ["gdDirListBegin", "gdDirGetNext", "gdDirCurrentIsDir", "gdDirListEnd", "gdDirGetIncludeHidden", "gdDirSetIncludeHidden", "gdDirGetIncludeNavigational", "gdDirSetIncludeNavigational", "gdDirFiles", "gdDirDirectories"]) sets.runtimeValues.add($name);
  }
  if (sets.dirHandleHelper) sets.runtimeValues.add("gdDirResolve");
  if (sets.dirChangeHelper) sets.runtimeValues.add("gdDirChangeDir");
  if (sets.fileOpenHelper) sets.runtimeValues.add("gdFileOpen");
  if (sets.fileGetOpenErrorHelper) sets.runtimeValues.add("gdFileGetOpenError");
  if (sets.fileCreateTempHelper) sets.runtimeValues.add("gdFileCreateTemp");
  if (sets.fileExtendedAttrListHelper || sets.fileExtendedAttrHelper) sets.runtimeValues.add("gdFileExtAttributesList");
  if (sets.fileExtendedAttrHelper) {
    for (const $name of ["gdFileGetExtAttribute", "gdFileSetExtAttribute", "gdFileGetExtAttributeString", "gdFileSetExtAttributeString", "gdFileRemoveExtAttribute"]) sets.runtimeValues.add($name);
  }
  if (sets.fileAttrHelper) sets.runtimeValues.add("gdFileAttrState");
  if (sets.fileBinaryHelper) {
    for (const $name of ["gdFileBytesByPath", "gdFileResetHost", "gdFileIsBigEndian", "gdFileSetBigEndian", "gdFileProbeBytes", "gdFileEnsure", "gdFileReadBytes", "gdFileWriteBytes", "gdFileReadInt", "gdFileRead64", "gdFileReadFloat", "gdFileWriteInt", "gdFileWriteFloat", "gdFileReadBuffer"]) sets.runtimeValues.add($name);
  }
  if (sets.fileStaticBytesHelper) sets.runtimeValues.add("gdFileStaticBytes");
  if (sets.fileVarHelper) {
    for (const $name of ["gdFileStoreVar", "gdFileReadVar"]) sets.runtimeValues.add($name);
  }
  if (sets.filePascalHelper) {
    for (const $name of ["gdFileStorePascalString", "gdFileReadPascalString"]) sets.runtimeValues.add($name);
  }
  if (sets.resourceSaverHelper) {
    for (const $name of ["gdResourceSaverSave", "gdResourceSaverExtensions", "gdResourceSaverResourceId"]) sets.runtimeValues.add($name);
  }
  if (sets.audioStreamHelper) {
    for (const $name of ["gdClassCallAudioStreamObject", "gdAudioStreamNew", "gdAudioStreamLoadFromBytes", "gdAudioStreamLoadFromFile"]) sets.runtimeValues.add($name);
  }
  const $usesResourceLoaderHelpers = sets.resourceUidHelper || sets.resourceUidPathHelper || sets.resourceLoaderUidHelper || sets.resourceLoaderDependenciesHelper || sets.resourceLoaderHelper;
  if ($usesResourceLoaderHelpers) {
    for (const $name of ["gdResourceUidDecode", "gdResourceUidRegistryReset", "gdResourceUidResolve", "gdResourceUidMetadata", "gdResourceUidReset", "gdResourceUidToBig", "gdResourceUidKey", "gdResourceUidEncode", "gdResourceUidTextToId", "gdResourceUidIdToText", "gdResourceUidCreateId", "gdResourceUidCreateIdForPath", "gdResourceUidHasId", "gdResourceUidAddId", "gdResourceUidSetId", "gdResourceUidGetIdPath", "gdResourceUidRemoveId", "gdResourceUidUidToPath", "gdResourceUidPathToUid", "gdResourceUidEnsurePath", "gdResourceLoaderGetResourceUid", "gdResourceLoaderAllExtensions", "gdResourceLoaderTypeExtensions", "gdResourceLoaderExtensions", "gdResourceLoaderPathExtension", "gdResourceLoaderExists", "gdResourceLoaderExtensionsForType", "gdResourceLoaderListDirectory", "gdResourceLoaderHeaderAttribute", "gdResourceLoaderDependencies"]) sets.runtimeValues.add($name);
  }
  if (sets.typeConvertHelper) sets.runtimeValues.add("gdTypeConvert");
  if (sets.variantMemberReadHelper) sets.runtimeValues.add("variantMemberRead");
  if (sets.variantMemberWriteHelper) sets.runtimeValues.add("variantMemberWrite");
  if (sets.variantIndexReadHelper) sets.runtimeValues.add("variantIndexGet");
  if (sets.variantIndexWriteHelper) sets.runtimeValues.add("variantIndexSet");
  if (sets.dictGetVariantHelper) sets.runtimeValues.add("dictGetVariant");
  if (sets.variantTypeCodeHelper) sets.runtimeValues.add("gdVariantTypeCode");
  if (sets.osStateHelper) {
    for (const $name of ["gdOsIsLowProcessorUsageMode", "gdOsSetLowProcessorUsageMode", "gdOsGetLowProcessorSleepUsec", "gdOsSetLowProcessorSleepUsec", "gdOsIsDeltaSmoothing", "gdOsSetDeltaSmoothing", "gdOsIsRestartOnExit", "gdOsGetRestartArguments", "gdOsSetRestartOnExit"]) sets.runtimeValues.add($name);
  }
  if (sets.engineStateHelper) sets.runtimeValues.add("gdEngineStateGet");
  if (sets.osMemoryHelper) {
    for (const $name of ["gdOsMemoryRead", "gdOsMemoryInfo"]) sets.runtimeValues.add($name);
  }
  if (sets.projectSettingsHelper || sets.projectSettingsSaveHelper) {
    for (const $name of ["gdProjectSettingsChanged", "gdProjectSettingsReset", "gdProjectSettingsGet", "gdProjectSettingsSet", "gdProjectSettingsHas", "gdProjectSettingsClear", "gdProjectSettingsSetOrder", "gdProjectSettingsGetOrder", "gdProjectSettingsSaveCustom"]) sets.runtimeValues.add($name);
  }
  if (sets.projectSettingsGlobalizeHelper) sets.runtimeValues.add("gdProjectSettingsGlobalize");
  if (sets.projectSettingsLocalizeHelper) sets.runtimeValues.add("gdProjectSettingsLocalize");
  if (sets.osEnvHelper) {
    for (const $name of ["gdOsEnvGet", "gdOsEnvHas", "gdOsEnvSet", "gdOsEnvUnset"]) sets.runtimeValues.add($name);
  }
  if (sets.audioServerHelper) {
    for (const $name of ["gdAudioEffectNew", "gdAudioServerGet"]) sets.runtimeValues.add($name);
  }
  const includeInvalidCastHelper = sets.invalidCastHelper || sets.variantAsArrayHelper || sets.variantAsDictionaryHelper || sets.variantAsStringNameHelper || sets.variantAsNodePathHelper || sets.variantAsIntHelper || sets.variantAsFloatHelper || sets.variantAsStringHelper || sets.variantAsBoolHelper || sets.variantAsMathKinds.size > 0 || sets.variantAsPackedKinds.size > 0;
  const trackCallStack = includeInvalidCastHelper || sets.pushDiagnosticHelper;
  if (trackCallStack) {
    for (const $name of ["gdPushFrame", "gdPopFrame", "gdSetLine"]) sets.runtimeValues.add($name);
  }
  if (includeInvalidCastHelper) sets.runtimeValues.add("gdInvalidCast");
  if (sets.pushDiagnosticHelper) {
    for (const $name of ["gdSetSourcePath", "gdPushError", "gdPushWarning"]) sets.runtimeValues.add($name);
  }
  if (sets.variantAsArrayHelper) sets.runtimeValues.add("variantAsArray");
  if (sets.variantAsDictionaryHelper) sets.runtimeValues.add("variantAsDictionary");
  if (sets.variantAsCallableHelper) sets.runtimeValues.add("variantAsCallable");
  if (sets.variantAsSignalHelper) sets.runtimeValues.add("variantAsSignal");
  if (sets.variantAsRidHelper) sets.runtimeValues.add("variantAsRid");
  if (sets.variantClassHelper) {
    for (const $name of ["variantIsClass", "variantAsClass"]) sets.runtimeValues.add($name);
  }
  if (sets.variantAsStringNameHelper) sets.runtimeValues.add("variantAsStringName");
  if (sets.variantAsNodePathHelper) sets.runtimeValues.add("variantAsNodePath");
  if (sets.variantAsIntHelper) sets.runtimeValues.add("variantAsInt");
  if (sets.variantAsFloatHelper) sets.runtimeValues.add("variantAsFloat");
  if (sets.variantAsStringHelper) sets.runtimeValues.add("variantAsString");
  if (sets.variantAsBoolHelper) sets.runtimeValues.add("variantAsBool");
  for (const $kind of sets.variantAsMathKinds) sets.runtimeValues.add(`variantAsMath_${$kind}`);
  for (const $kind of sets.variantAsPackedKinds) sets.runtimeValues.add(`variantAsPacked_${$kind}`);
  if (sets.typedScriptHelper) sets.runtimeValues.add("typedScriptValue");
  if (sets.boxDictKeyHelper) sets.runtimeValues.add("boxDictKey");
  if (sets.packedDictKeyHelper) {
    for (const $name of ["packedDictKey", "packedDictKeyValue", "packedDictKeyVariant"]) sets.runtimeValues.add($name);
  }
  if (sets.untypedDictBoxKeyHelper) sets.runtimeValues.add("boxUntypedDictKey");
  if (sets.variantMatchArrayHelpers) {
    for (const $name of ["variantArraySize", "variantArrayElementAt"]) sets.runtimeValues.add($name);
  }
  if (sets.variantMatchDictHelpers) {
    for (const $name of ["variantDictSize", "variantDictHas", "variantDictGet"]) sets.runtimeValues.add($name);
  }
  if (sets.variantMatchEqualsHelper) sets.runtimeValues.add("variantMatchEquals");
  const variantArrayRuntimeByKind: Record<string, string> = { has: "variantArrayHas", erase: "variantArrayErase", count: "variantArrayCount", rfind: "variantArrayRfind", find: "variantArrayFind", sort: "variantArraySort", min: "variantArrayMin", max: "variantArrayMin", bsearch: "variantArrayBsearch" };
  const variantArrayRuntimeValues = new Set<string>();
  for (const $kind of sets.variantArrayHelperKinds) {
    const $name = variantArrayRuntimeByKind[$kind];
    if ($name !== undefined) { variantArrayRuntimeValues.add($name); sets.runtimeValues.add($name); }
  }
  if (sets.callableResultHelper) {
    for (const $name of ["boxCallableResult", "gdVariantCallableCall", "gdVariantCallableCallv", "gdVariantCallableCallvExtra"]) sets.runtimeValues.add($name);
  }
  const hasSignals =
    sets.signalType || sets.sceneNodeHelper || hasLightRuntimeObjects || sets.translationHelper || program.classes.some((declaration) => declaration.signals.length > 0) || program.signals.length > 0;
  if (hasSignals) sets.runtimeValues.add("GdSignal");
  if (sets.isInstanceValidHelper) sets.runtimeValues.add("gdIsInstanceValid");
  if (sets.ridFromInt64Helper) sets.runtimeValues.add("gdRidFromInt64");
  const variantArithRuntimeByOp: Record<string, string> = { sub: "variantSub", mul: "variantMul", div: "variantDiv", mod: "variantMod", neg: "variantNeg", pow: "variantPow", bitwise: "variantBitwise", bitnot: "variantBitNot" };
  const variantArithRuntimeValues = new Set<string>();
  for (const $op of sets.variantArithOps) {
    const $name = variantArithRuntimeByOp[$op];
    if ($name !== undefined) { variantArithRuntimeValues.add($name); sets.runtimeValues.add($name); }
  }
  const needsLightCallArg = hasLightRuntimeObjects || sets.sceneNodeHelper;
  if (sets.deferredCallHelper) {
    for (const $name of ["gdDeferredReset", "gdDeferCall", "gdFlushDeferred"]) sets.runtimeValues.add($name);
  }
  if (sets.godotObjectIdHelper) sets.runtimeValues.add("godotObjectId");
  if (sets.instanceFromIdHelper) sets.runtimeValues.add("gdInstanceFromId");
  if (sets.isInstanceIdValidHelper) sets.runtimeValues.add("gdIsInstanceIdValid");
  if (sets.weakRefHelper) sets.runtimeValues.add("gdWeakRef");
  if (needsLightCallArg) sets.runtimeValues.add("gdLightCallArg");
  if (sets.variantMemberCallHelper) sets.runtimeValues.add("variantMemberCall");
  if (sets.dictMathKeyEncodeKinds.size > 0) sets.runtimeValues.add("gdDictKeyEncode");
  if (sets.dictMathKeyDecodeKinds.size > 0) sets.runtimeValues.add("gdDictKeyDecode");
  if (sets.mathKeyDictPrintSpecs.size > 0) sets.runtimeValues.add("gdPrintMathKeyDict");
  if (sets.floatKeyDictPrintSpecs.size > 0) sets.runtimeValues.add("gdPrintFloatKeyDict");
  if (sets.objectKeyDictPrintSpecs.size > 0) sets.runtimeValues.add("gdPrintObjectKeyDict");
  if (sets.typedValueDictPrintSpecs.size > 0) sets.runtimeValues.add("gdPrintTypedValueDict");
  if (sets.typedArrayPrintSpecs.size > 0) sets.runtimeValues.add("gdPrintTypedArray");
  if (sets.callableFormatHelper) sets.runtimeValues.add("gdFormatDictKeyCallable");
  if (sets.signalFormatHelper) sets.runtimeValues.add("gdFormatDictKeySignal");
  if (sets.ridAllocateHelper) sets.runtimeValues.add("gdRidAllocateId");
  if (sets.streamPeerBufferVarHelper) sets.runtimeValues.add("gdStreamPeerBufferPutVar");
  const runtimeImport = `import { ${importClause(sets.runtimeValues, sets.runtimeTypes)} } from "@gd2js/runtime";`;
  const containerClause = importClause(sets.containerValues, sets.containerTypes);
  const containerImport = containerClause === "" ? [] : [`import { ${containerClause} } from "@gd2js/containers";`];
  setCallStackTracking(trackCallStack);
  setInt64LiteralMode(sets.int64Literal);
  classes = program.classes.flatMap(emitClass);
  functions = program.functions.flatMap((declaration) => emitFunction(declaration));
  const pushDiagnosticHelper = sets.pushDiagnosticHelper
    ? [
        "gdSetSourcePath(" + JSON.stringify(sourcePath) + ");",
        "",
      ]
    : [];
  const programSignalOwner = program.signals.length > 0 || sets.scriptSelfHelper
    ? ["const $scriptSelf: object = {};", ""]
    : [];
  const programSignals = program.signals.map(
    (signal) => `const ${signal.name}: GdSignal = new GdSignal(${JSON.stringify(signal.name)}, $scriptSelf);`,
  );
  const scriptVarDeclarations = (program.scriptVars ?? []).map(
    (variable) => `let ${variable.name}: ${emitType(variable.type, variable.container)};`,
  );
  setCurrentFunctionContext("_initialize");
  const scriptVarInitializers = (program.scriptVars ?? [])
    .filter((variable): variable is typeof variable & { initializer: NonNullable<typeof variable.initializer> } => variable.initializer !== undefined)
    .map((variable) => `  ${variable.name} = ${emitExpression(variable.initializer)};`);
  const classStaticInitCalls = program.classes
    .filter((declaration) => declaration.methods.some((method) => method.name === "_static_init" && method.static === true))
    .map((declaration) => `  ${declaration.name}._static_init(host);`);
  const scriptHasStaticInit = program.functions.some(
    (declaration) => declaration.name === "_static_init" && declaration.static === true,
  );
  let staticInitSplit = 0;
  while (staticInitSplit < program.statements.length) {
    const kind = program.statements[staticInitSplit]?.kind;
    if (kind !== "varDecl" && kind !== "constDecl") break;
    staticInitSplit += 1;
  }
  const statementsBeforeStaticInit = emitStatements(program.statements.slice(0, staticInitSplit), "  ");
  const statementsAfterStaticInit = emitStatements(program.statements.slice(staticInitSplit), "  ");

  const deferredResetLine = sets.deferredCallHelper ? ["gdDeferredReset();"] : [];
  return [
    "// generated by gds2js; do not edit",
    runtimeImport,
    ...containerImport,
    ...deferredResetLine,
    "",
    ...programSignalOwner,
    ...programSignals,
    ...(programSignals.length > 0 ? [""] : []),
    ...pushDiagnosticHelper,
    ...scriptVarDeclarations,
    ...(scriptVarDeclarations.length > 0 ? [""] : []),
    ...enums,
    ...classes,
    ...functions,
    "export function main(host: Host): void {",
    ...(trackCallStack ? ["  gdPushFrame(\"_initialize\", \"\");", "  try {"] : []),
    ...classStaticInitCalls,
    ...scriptVarInitializers,
    ...statementsBeforeStaticInit,
    ...(scriptHasStaticInit ? ["  _static_init(host);"] : []),
    ...statementsAfterStaticInit,
    ...(trackCallStack ? ["  } finally {", "    gdPopFrame();", "  }"] : []),
    ...(sets.deferredCallHelper ? ["  gdFlushDeferred();"] : []),
    ...(sets.classDbHelper ? ["  void gdClassDbClassList;", "  void gdClassDbParent;", "  void gdClassDbClassExists;", "  void gdClassDbInheriters;", "  void gdClassDbIsParent;", "  void gdClassDbCanInstantiate;", "  void gdClassDbEnabled;", "  void gdClassDbApi;", "  void gdClassDbMethodList;", "  void gdClassDbPropertyList;", "  void gdClassDbSignalList;", "  void gdClassDbSignal;", "  void gdClassDbHasSignal;", "  void gdClassDbHasMethod;", "  void gdClassDbMethodArgumentCount;", "  void gdClassDbPropertyMeta;", "  void gdClassDbPropertyDefault;", "  void gdClassDbConstantList;", "  void gdClassDbHasConstant;", "  void gdClassDbConstant;", "  void gdClassDbHasEnum;", "  void gdClassDbEnumList;", "  void gdClassDbEnumConstants;", "  void gdClassDbConstantEnum;", "  void gdClassDbEnumBitfield;"] : []),
    ...(sets.audioServerHelper ? ["  void gdAudioEffectNew;", "  void gdAudioServerGet;"] : []),
    ...(sets.jsonNativeHelper ? ["  void gdJsonFromNative;", "  void gdJsonToNative;"] : []),
    ...(sets.jsonStringifyHelper ? ["  void gdJsonStringifyCompat;"] : []),
    ...(sets.untypedDictKeyHelpers ? ["  void untypedDictKey;"] : []),
    ...(sets.variantLenHelper ? ["  void variantLen;"] : []),
    ...(sets.callableHashHelper ? ["  void callableHash;"] : []),
    ...(sets.callableBindHelper ? ["  void gdCallableBind;", "  void gdCallableBindv;", "  void gdCallableBindVariant;", "  void gdCallableUnbind;"] : []),
    ...(sets.callableMetaHelper ? ["  void gdCallableMethodName;", "  void gdCallableArgumentCount;", "  void gdCallableBoundArgumentCount;", "  void gdCallableUnboundArgumentCount;", "  void gdCallableObject;", "  void gdCallableObjectId;", "  void gdCallableBoundArguments;", "  void gdCallableIsNull;", "  void gdCallableIsValid;", "  void gdCallableIsCustom;", "  void gdCallableIsStandard;", "  void gdCallableDeferred;"] : []),
    ...(sets.signalMethodHelper ? ["  void gdSignalHasConnections;", "  void gdSignalName;", "  void gdSignalObject;", "  void gdSignalObjectId;", "  void gdSignalIsNull;", "  void gdSignalConnections;"] : []),
    ...(sets.typeStringHelper ? ["  void typeString;"] : []),
    ...(sets.isSameHelper ? ["  void isSameVariant;"] : []),
    ...(sets.variantIterHelpers ? ["  void variantIterable;"] : []),
    ...(sets.variantInHelpers ? ["  void variantIn;"] : []),
    ...(sets.variantTruthHelpers ? ["  void variantToBool;"] : []),
    ...(sets.variantEqualsValueHelper ? ["  void variantEqualsValue;"] : []),
    ...(sets.variantDeepEqualsHelper ? ["  void variantDeepEquals;", "  void dictRecursiveEqual;"] : []),
    ...(sets.dictDeepCopyHelper ? ["  void copyValueDeep;", "  void copyDictDeep;"] : []),
    ...(sets.variantOrderHelper ? ["  void variantOrder;"] : []),
    ...(sets.variantIsTypedArrayHelper ? ["  void variantIsTypedArray;"] : []),
    ...(sets.variantIsTypedDictHelper ? ["  void variantIsTypedDict;"] : []),
    ...(sets.dirAccessHelper ? ["  void gdDirMakeDirAbsolute;", "  void gdDirMakeDirRecursiveAbsolute;", "  void gdDirRemoveAbsolute;", "  void gdDirRenameAbsolute;", "  void gdDirCopy;"] : []),
    ...(sets.dirTempHelper ? ["  void gdDirCreateTemp;"] : []),
    ...(sets.dirIterationHelper ? ["  void gdDirListBegin;", "  void gdDirGetNext;", "  void gdDirCurrentIsDir;", "  void gdDirListEnd;", "  void gdDirGetIncludeHidden;", "  void gdDirSetIncludeHidden;", "  void gdDirGetIncludeNavigational;", "  void gdDirSetIncludeNavigational;", "  void gdDirFiles;", "  void gdDirDirectories;"] : []),
    ...(sets.dirHandleHelper ? ["  void gdDirResolve;"] : []),
    ...(sets.dirChangeHelper ? ["  void gdDirChangeDir;"] : []),
    ...(sets.audioStreamHelper ? ["  void gdClassCallAudioStreamObject;", "  void gdAudioStreamNew;", "  void gdAudioStreamLoadFromBytes;", "  void gdAudioStreamLoadFromFile;"] : []),
    ...(sets.osStateHelper ? ["  void gdOsIsLowProcessorUsageMode;", "  void gdOsSetLowProcessorUsageMode;", "  void gdOsGetLowProcessorSleepUsec;", "  void gdOsSetLowProcessorSleepUsec;", "  void gdOsIsDeltaSmoothing;", "  void gdOsSetDeltaSmoothing;", "  void gdOsIsRestartOnExit;", "  void gdOsGetRestartArguments;", "  void gdOsSetRestartOnExit;"] : []),
    ...(sets.engineStateHelper ? ["  void gdEngineStateGet;"] : []),
    ...(sets.osMemoryHelper ? ["  void gdOsMemoryRead;", "  void gdOsMemoryInfo;"] : []),
    ...(sets.projectSettingsHelper || sets.projectSettingsSaveHelper ? ["  void gdProjectSettingsChanged;", "  void gdProjectSettingsReset;", "  void gdProjectSettingsGet;", "  void gdProjectSettingsSet;", "  void gdProjectSettingsHas;", "  void gdProjectSettingsClear;", "  void gdProjectSettingsSetOrder;", "  void gdProjectSettingsGetOrder;", "  void gdProjectSettingsSaveCustom;"] : []),
    ...(sets.projectSettingsGlobalizeHelper ? ["  void gdProjectSettingsGlobalize;"] : []),
    ...(sets.projectSettingsLocalizeHelper ? ["  void gdProjectSettingsLocalize;"] : []),
    ...(sets.osEnvHelper ? ["  void gdOsEnvGet;", "  void gdOsEnvHas;", "  void gdOsEnvSet;", "  void gdOsEnvUnset;"] : []),
    ...(sets.compressionHelpers ? ["  void gdCompressBytes;", "  void gdDecompressBytes;", "  void gdDecompressDynamicBytes;"] : []),
    ...(sets.customMathKinds.has("transform2d") ? ["  void GdTransform2D;"] : []),
    ...(sets.customMathKinds.has("basis") ? ["  void GdBasis;"] : []),
    ...(sets.customMathKinds.has("aabb") ? ["  void GdAABB;"] : []),
    ...(sets.customMathKinds.has("transform3d") ? ["  void GdTransform3D;"] : []),
    ...(sets.customMathKinds.has("projection") ? ["  void GdProjection;"] : []),
    ...(sets.padDecimalsHelper ? ["  void gdStringPadDecimalsCompat;"] : []),
    ...(sets.stringToIntHelper ? ["  void gdStringToIntCompat;"] : []),
    ...(sets.stringToFloatHelper ? ["  void gdStringToFloatCompat;"] : []),
    ...(sets.printRichHelper ? ["  void gdPrintRich;"] : []),
    ...(sets.geometryHelper ? ["  void gdGeometry;"] : []),
    ...(sets.osKeycodeHelper ? ["  void gdOsKeycodeName;", "  void gdOsGetKeycodeString;", "  void gdOsIsKeycodeUnicode;", "  void gdOsFindKeycodeFromString;"] : []),
    ...(sets.timeStringHelpers ? ["  void gdTimeUnixFromString;", "  void gdTimeDatetimeDictFromString;", "  void gdTimeDatetimeStringFromDict;", "  void gdTimeOffsetString;"] : []),
    ...(sets.nodePathHelpers ? ["  void gdNodePathParse;", "  void gdNodePathNameCount;", "  void gdNodePathSubnameCount;", "  void gdNodePathName;", "  void gdNodePathSubname;", "  void gdNodePathConcatenatedNames;", "  void gdNodePathConcatenatedSubnames;", "  void gdNodePathIsAbsolute;", "  void gdNodePathIsEmpty;", "  void gdNodePathSlice;", "  void gdNodePathPropertyPath;"] : []),
    ...(sets.variantFormatHelpers ? ["  void gdToVariantArray;", "  void gdFormatPercent;"] : []),
    ...(sets.astarHelper ? ["  void gdAStarClassNew;"] : []),
    ...(sets.curveHelper ? ["  void gdCurveClassNew;"] : []),
    ...(sets.textureHelper ? ["  void GdImage;", "  void gdTextureClassNew;"] : []),
    ...(sets.tweenHelper ? ["  void gdTweenCreate;"] : []),
    ...(sets.godotObjectFormatHelper || sets.instanceFromIdHelper ? ["  void gdFormatGodotObject;"] : []),
    ...($usesResourceLoaderHelpers ? ["  void gdResourceUidDecode;", "  void gdResourceUidRegistryReset;", "  void gdResourceUidResolve;", "  void gdResourceUidMetadata;", "  void gdResourceUidReset;", "  void gdResourceUidToBig;", "  void gdResourceUidKey;", "  void gdResourceUidEncode;", "  void gdResourceUidTextToId;", "  void gdResourceUidIdToText;", "  void gdResourceUidCreateId;", "  void gdResourceUidCreateIdForPath;", "  void gdResourceUidHasId;", "  void gdResourceUidAddId;", "  void gdResourceUidSetId;", "  void gdResourceUidGetIdPath;", "  void gdResourceUidRemoveId;", "  void gdResourceUidUidToPath;", "  void gdResourceUidPathToUid;", "  void gdResourceUidEnsurePath;", "  void gdResourceLoaderGetResourceUid;", "  void gdResourceLoaderAllExtensions;", "  void gdResourceLoaderTypeExtensions;", "  void gdResourceLoaderExtensions;", "  void gdResourceLoaderPathExtension;", "  void gdResourceLoaderExists;", "  void gdResourceLoaderExtensionsForType;", "  void gdResourceLoaderListDirectory;", "  void gdResourceLoaderHeaderAttribute;", "  void gdResourceLoaderDependencies;"] : []),
    ...(sets.typeConvertHelper ? ["  void gdTypeConvert;"] : []),
    ...(sets.variantMemberReadHelper ? ["  void variantMemberRead;"] : []),
    ...(sets.variantMemberWriteHelper ? ["  void variantMemberWrite;"] : []),
    ...(sets.variantIndexReadHelper ? ["  void variantIndexGet;"] : []),
    ...(sets.variantIndexWriteHelper ? ["  void variantIndexSet;"] : []),
    ...(sets.dictGetVariantHelper ? ["  void dictGetVariant;"] : []),
    ...(sets.variantTypeCodeHelper ? ["  void gdVariantTypeCode;"] : []),
    ...(trackCallStack ? ["  void gdPushFrame;", "  void gdPopFrame;", "  void gdSetLine;"] : []),
    ...(includeInvalidCastHelper ? ["  void gdInvalidCast;"] : []),
    ...(sets.pushDiagnosticHelper ? ["  void gdSetSourcePath;", "  void gdPushError;", "  void gdPushWarning;"] : []),
    ...(sets.variantAsArrayHelper ? ["  void variantAsArray;"] : []),
    ...(sets.variantAsDictionaryHelper ? ["  void variantAsDictionary;"] : []),
    ...(sets.variantAsCallableHelper ? ["  void variantAsCallable;"] : []),
    ...(sets.variantAsSignalHelper ? ["  void variantAsSignal;"] : []),
    ...(sets.variantAsRidHelper ? ["  void variantAsRid;"] : []),
    ...(sets.variantClassHelper ? ["  void variantIsClass;", "  void variantAsClass;"] : []),
    ...(sets.variantAsStringNameHelper ? ["  void variantAsStringName;"] : []),
    ...(sets.variantAsNodePathHelper ? ["  void variantAsNodePath;"] : []),
    ...(sets.variantAsIntHelper ? ["  void variantAsInt;"] : []),
    ...(sets.variantAsFloatHelper ? ["  void variantAsFloat;"] : []),
    ...(sets.variantAsStringHelper ? ["  void variantAsString;"] : []),
    ...(sets.variantAsBoolHelper ? ["  void variantAsBool;"] : []),
    ...([...sets.variantAsMathKinds].map(($kind) => "  void variantAsMath_" + $kind + ";")),
    ...([...sets.variantAsPackedKinds].map(($kind) => "  void variantAsPacked_" + $kind + ";")),
    ...(sets.typedScriptHelper ? ["  void typedScriptValue;"] : []),
    ...(sets.boxDictKeyHelper ? ["  void boxDictKey;"] : []),
    ...(sets.packedDictKeyHelper ? ["  void packedDictKey;", "  void packedDictKeyValue;", "  void packedDictKeyVariant;"] : []),
    ...(sets.untypedDictBoxKeyHelper ? ["  void boxUntypedDictKey;"] : []),
    ...(hasSignals ? ["  void GdSignal;"] : []),
    ...(sets.isInstanceValidHelper ? ["  void gdIsInstanceValid;"] : []),
    ...(sets.ridFromInt64Helper ? ["  void gdRidFromInt64;"] : []),
    ...(sets.ridAllocateHelper ? ["  void gdRidAllocateId;"] : []),
    ...(sets.streamPeerBufferVarHelper ? ["  void gdStreamPeerBufferPutVar;"] : []),
    ...(sets.streamPeerBufferHelper ? ["  void gdStreamPeerBufferNew;"] : []),
    ...(sets.rngHelper ? ["  void gdRandomNumberGeneratorNew;"] : []),
    ...(sets.packedDataContainerHelper ? ["  void gdPackedDataContainerNew;"] : []),
    ...(sets.configFileHelper ? ["  void gdConfigFileNew;"] : []),
    ...(sets.jsonClassHelper ? ["  void gdJsonNew;"] : []),
    ...(sets.regexHelper ? ["  void gdRegExNew;", "  void gdRegExMatchNew;"] : []),
    ...(sets.regexCreateHelper ? ["  void gdRegExCreateFromString;"] : []),
    ...(sets.plainObjectHelper ? ["  void gdPlainObjectNew;"] : []),
    ...(sets.engineMetadataHelper ? ["  void gdEngineMetaGet;"] : []),
    ...(sets.classDbStaticHelper ? ["  void gdClassCallStatic;"] : []),
    ...(sets.deferredCallHelper ? ["  void gdDeferredReset;", "  void gdDeferCall;", "  void gdFlushDeferred;"] : []),
    ...(sets.godotObjectIdHelper ? ["  void godotObjectId;"] : []),
    ...(sets.instanceFromIdHelper ? ["  void gdInstanceFromId;"] : []),
    ...(sets.isInstanceIdValidHelper ? ["  void gdIsInstanceIdValid;"] : []),
    ...(sets.weakRefHelper ? ["  void gdWeakRef;"] : []),
    ...(needsLightCallArg ? ["  void gdLightCallArg;"] : []),
    ...(sets.translationHelper ? ["  void gdTranslationApi;"] : []),
    ...(sets.variantMemberCallHelper ? ["  void variantMemberCall;"] : []),
    ...(sets.dictMathKeyEncodeKinds.size > 0 ? ["  void gdDictKeyEncode;"] : []),
    ...(sets.dictMathKeyDecodeKinds.size > 0 ? ["  void gdDictKeyDecode;"] : []),
    ...(sets.mathKeyDictPrintSpecs.size > 0 ? ["  void gdPrintMathKeyDict;"] : []),
    ...(sets.floatKeyDictPrintSpecs.size > 0 ? ["  void gdPrintFloatKeyDict;"] : []),
    ...(sets.objectKeyDictPrintSpecs.size > 0 ? ["  void gdPrintObjectKeyDict;"] : []),
    ...(sets.typedValueDictPrintSpecs.size > 0 ? ["  void gdPrintTypedValueDict;"] : []),
    ...(sets.typedArrayPrintSpecs.size > 0 ? ["  void gdPrintTypedArray;"] : []),
    ...(sets.callableFormatHelper ? ["  void gdFormatDictKeyCallable;"] : []),
    ...(sets.signalFormatHelper ? ["  void gdFormatDictKeySignal;"] : []),
    ...(sets.variantMatchArrayHelpers ? ["  void variantArraySize;", "  void variantArrayElementAt;"] : []),
    ...(sets.variantMatchDictHelpers ? ["  void variantDictSize;", "  void variantDictHas;", "  void variantDictGet;"] : []),
    ...(sets.variantMatchEqualsHelper ? ["  void variantMatchEquals;"] : []),
    ...([...variantArrayRuntimeValues].map(($name) => "  void " + $name + ";")),
    ...(sets.callableResultHelper ? ["  void boxCallableResult;", "  void gdVariantCallableCall;", "  void gdVariantCallableCallv;", "  void gdVariantCallableCallvExtra;"] : []),
    ...([...variantArithRuntimeValues].map(($name) => "  void " + $name + ";")),
    ...(sets.resourceSaverHelper ? ["  void gdResourceSaverSave;", "  void gdResourceSaverExtensions;", "  void gdResourceSaverResourceId;"] : []),
    ...(sets.cryptoContextHelper ? ["  void gdHashingContextNew;", "  void gdHmacContextNew;", "  void gdAesContextNew;", "  void gdCryptoNew;", "  void gdCryptoKeyNew;", "  void gdX509CertificateNew;"] : []),
    ...(sets.expressionHelper ? ["  void gdExpressionNew;"] : []),
    ...(sets.genericObjectHelper ? ["  void gdGenericObjectNew;"] : []),
    ...(sets.resourceLoaderLoadHelper ? ["  void gdResourceLoaderGetCached;", "  void gdResourceLoaderHasCached;", "  void gdResourceLoaderLoad;", "  void gdResourceLoaderTextResource;", "  void gdResourceLoaderThreadGet;", "  void gdResourceLoaderThreadRequest;", "  void gdResourceLoaderThreadStatus;", "  void gdScriptResourceNew;"] : []),
    ...(sets.auxClassHelper ? ["  void gdAuxClassNew;"] : []),
    ...(sets.inputEventHelper ? ["  void gdInputEventFrom;", "  void gdInputEventVector;", "  void gdInputMapEntry;", "  void gdInputMapAddAction;", "  void gdInputMapEraseAction;", "  void gdInputMapHasAction;", "  void gdInputMapActionsList;", "  void gdInputMapActionAddEvent;", "  void gdInputMapActionEraseEvent;", "  void gdInputMapActionHasEvent;", "  void gdInputMapActionEraseEvents;", "  void gdInputMapEvents;", "  void gdInputMapSetDeadzone;", "  void gdInputMapDeadzone;", "  void gdInputMapEventIsAction;", "  void gdInputMapLoadFromProjectSettings;", "  void gdOsKeycodeName;", "  void gdOsGetKeycodeString;", "  void gdOsIsKeycodeUnicode;", "  void gdOsFindKeycodeFromString;"] : []),
    ...(sets.node2DHelper ? ["  void gdSceneNodeNew;", "  void GdNode2D;", "  void gdNode2DVector2;", "  void gdNode2DColor;", "  void gdNode2DNumber;"] : []),
    ...(sets.sceneNodeHelper ? ["  void GdSceneNode;", "  void gdSceneNodeIsClass;", "  void gdSceneTreeGet;"] : []),
    ...(sets.fileOpenHelper ? ["  void gdFileOpen;"] : []),
    ...(sets.fileGetOpenErrorHelper ? ["  void gdFileGetOpenError;"] : []),
    ...(sets.fileCreateTempHelper ? ["  void gdFileCreateTemp;"] : []),
    ...(sets.fileExtendedAttrListHelper || sets.fileExtendedAttrHelper ? ["  void gdFileExtAttributesList;"] : []),
    ...(sets.fileExtendedAttrHelper ? ["  void gdFileGetExtAttribute;", "  void gdFileSetExtAttribute;", "  void gdFileGetExtAttributeString;", "  void gdFileSetExtAttributeString;", "  void gdFileRemoveExtAttribute;"] : []),
    ...(sets.fileAttrHelper ? ["  void gdFileAttrState;"] : []),
    ...(sets.fileBinaryHelper ? ["  void gdFileBytesByPath;", "  void gdFileResetHost;", "  void gdFileIsBigEndian;", "  void gdFileSetBigEndian;", "  void gdFileProbeBytes;", "  void gdFileEnsure;", "  void gdFileReadBytes;", "  void gdFileWriteBytes;", "  void gdFileReadInt;", "  void gdFileRead64;", "  void gdFileReadFloat;", "  void gdFileWriteInt;", "  void gdFileWriteFloat;", "  void gdFileReadBuffer;"] : []),
    ...(sets.fileStaticBytesHelper ? ["  void gdFileStaticBytes;"] : []),
    ...(sets.fileVarHelper ? ["  void gdFileStoreVar;", "  void gdFileReadVar;"] : []),
    ...(sets.filePascalHelper ? ["  void gdFileStorePascalString;", "  void gdFileReadPascalString;"] : []),
    ...(sets.int64Literal
      ? [
          "  void gdExactValueToPrint;",
          "  void gdInt64Add;",
          "  void gdInt64Sub;",
          "  void gdInt64Mul;",
          "  void gdInt64Div;",
          "  void gdInt64Mod;",
          "  void gdInt64Pow;",
          "  void gdInt64Bitwise;",
          "  void gdInt64BitNot;",
          "  void gdInt64Neg;",
          "  void gdInt64Compare;",
          "  void gdInt64Equals;",
          "  void gdInt64ToFloat;",
          "  void gdInt64FromFloat;",
          "  void gdInt64Abs;",
          "  void gdInt64Sign;",
          "  void gdInt64Min;",
          "  void gdInt64Max;",
          "  void gdInt64Clamp;",
          ...(int64VariantAdd ? ["  void gdVariantAddExact;"] : []),
        ]
      : []),
    "}",
    "",
  ].join("\n");
}

