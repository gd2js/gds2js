import { formatArgumentExpressions, parseStringFormat } from "../format.ts";
import {
  EMPTY_CONTAINER,
  convertDictKeyArgument,
  convertDictKeyStorage,
  convertDictValueArgument,
  convertDictValueStorage,
  customMathVariantInfo,
  deepComparableContainer,
  dictKeyClassName,
  dictValueFormatKind,
  mathClass,
  packedClass,
  sameDictStorageType,
} from "../type-mapping.ts";
import type { DictConversionDeps } from "../type-mapping.ts";
import { collectStatementHelpers } from "./statements.ts";
import type { FormatSegment } from "../format.ts";
import type { ImportSets } from "./types.ts";
import { AUDIO_EFFECT_CLASS_NAMES, DIRECT_NODE_CLASS_NAMES, GENERIC_DIRECT_CLASS_NAMES } from "@gd2js/ir";
import type { ContainerTypeInfo, IrExpression, IrType } from "@gd2js/ir";
export function addMathClassImport(kind: string | undefined, sets: ImportSets, asValue = false): void {
  if (kind === undefined) return;
  if (customMathVariantInfo(kind) !== undefined) {
    sets.customMathKinds.add(kind);
    return;
  }
  if (asValue) {
    sets.containerValues.add(mathClass(kind));
  } else {
    sets.containerTypes.add(mathClass(kind));
  }
}

export function addTypeHelpers(type: IrType, container: ContainerTypeInfo, sets: ImportSets): void {
  switch (type) {
    case "variant":
      sets.containerTypes.add("Variant");
      return;
    case "array":
      if (!sets.containerValues.has("GdArray")) {
        sets.containerTypes.add("GdArray");
      }
      return;
    case "dict":
      if (!sets.containerValues.has("GdDict")) {
        sets.containerTypes.add("GdDict");
      }
      return;
    case "file":
      sets.runtimeTypes.add("GdFileHandle");
      return;
    case "dir":
      sets.runtimeTypes.add("GdDirHandle");
      return;
    case "packed":
      sets.containerTypes.add(packedClass(container.packedKind));
      return;
    case "math":
      addMathClassImport(container.mathKind, sets);
      return;
    case "signal":
      sets.signalType = true;
      return;
    default:
      return;
  }
}

function addVariantDeepEqualsDeps(sets: ImportSets): void {
  sets.variantDeepEqualsHelper = true;
  sets.variantEqualsValueHelper = true;
  sets.containerTypes.add("Variant");
  sets.containerTypes.add("GdElement");
  sets.containerValues.add("GdArray");
  sets.containerValues.add("GdDict");
  sets.containerValues.add("variantInt");
  sets.containerValues.add("variantFloat");
  sets.containerValues.add("variantString");
  sets.containerValues.add("variantBool");
  sets.containerValues.add("variantNull");
}

function addDictDeepCopyDeps(sets: ImportSets): void {
  sets.dictDeepCopyHelper = true;
  sets.containerTypes.add("Variant");
  sets.containerTypes.add("GdElement");
  sets.containerValues.add("GdArray");
  sets.containerValues.add("GdDict");
}

function dictConversionDeps(sets: ImportSets): DictConversionDeps {
  return {
    runtime: (name) => sets.runtimeValues.add(name),
    containerValue: (name) => sets.containerValues.add(name),
    containerType: (name) => sets.containerTypes.add(name),
    encodeDictMathKey: (kind) => {
      sets.dictMathKeyEncodeKinds.add(kind);
      addMathClassImport(kind, sets);
    },
    godotObjectFormat: () => {
      sets.godotObjectFormatHelper = true;
    },
    variantAsInt: () => {
      sets.variantAsIntHelper = true;
      sets.containerTypes.add("Variant");
    },
    variantAsFloat: () => {
      sets.variantAsFloatHelper = true;
      sets.containerTypes.add("Variant");
    },
    variantAsString: () => {
      sets.variantAsStringHelper = true;
      sets.containerTypes.add("Variant");
    },
    variantAsBool: () => {
      sets.variantAsBoolHelper = true;
      sets.containerTypes.add("Variant");
    },
  };
}

export function addBoxHelper(sourceType: IrType, sets: ImportSets): void {
  if (sourceType === "class") {
    sets.godotObjectFormatHelper = true;
    return;
  }
  const helpers: Record<string, string> = {
    int: "variantInt",
    float: "variantFloat",
    string: "variantString",
    bool: "variantBool",
    null: "variantNull",
  };
  const helper = helpers[sourceType];
  if (helper !== undefined) {
    sets.containerValues.add(helper);
  }
}

function addDictPrintValueImports(formatKind: string, sets: ImportSets): void {
  switch (formatKind) {
    case "int":
      sets.runtimeValues.add("gdFormatInt");
      break;
    case "float":
      sets.runtimeValues.add("gdFormatFloat");
      break;
    case "bool":
      sets.runtimeValues.add("gdFormatBool");
      break;
    case "boxed":
      sets.containerValues.add("variantToPrint");
      sets.containerTypes.add("Variant");
      break;
    case "class":
      sets.godotObjectFormatHelper = true;
      break;
    case "callable":
      sets.callableFormatHelper = true;
      break;
    case "signal":
      sets.signalType = true;
      sets.signalFormatHelper = true;
      break;
    default:
      break;
  }
}

export function addValueArgumentHelpers(argument: IrExpression, sets: ImportSets): void {
  if (argument.type === "dict" && argument.container.keyType === "float") {
    const formatKind = dictValueFormatKind(argument.container.valueType);
    sets.floatKeyDictPrintSpecs.add(formatKind);
    sets.runtimeValues.add("gdFormatFloat");
    sets.containerTypes.add("GdDict");
    addDictPrintValueImports(formatKind, sets);
    return;
  }
  if (argument.type === "dict" && argument.container.keyType === "math") {
    const keyContainer = argument.container.keyContainer;
    if (keyContainer?.mathKind !== undefined) {
      const keyKind = keyContainer.mathKind;
      const formatKind = dictValueFormatKind(argument.container.valueType);
      sets.mathKeyDictPrintSpecs.add(`${keyKind}|${formatKind}`);
      sets.dictMathKeyDecodeKinds.add(keyKind);
      addMathClassImport(keyKind, sets, true);
      sets.containerTypes.add("GdDict");
      addDictPrintValueImports(formatKind, sets);
    }
    return;
  }
  if (
    argument.type === "dict" &&
    (argument.container.keyType === "class" ||
      argument.container.keyType === "callable" ||
      argument.container.keyType === "signal")
  ) {
    const keyKind = argument.container.keyType;
    const className = keyKind === "class" ? dictKeyClassName(argument.container.keyContainer) : "";
    const formatKind = dictValueFormatKind(argument.container.valueType);
    sets.objectKeyDictPrintSpecs.add(`${keyKind}|${className}|${formatKind}`);
    sets.containerTypes.add("GdDict");
    if (keyKind === "signal") sets.signalType = true;
    if (keyKind === "class") sets.godotObjectFormatHelper = true;
    addDictPrintValueImports(formatKind, sets);
    return;
  }
  if (argument.type === "dict") {
    const valueType = argument.container.valueType;
    if (valueType === "class" || valueType === "callable" || valueType === "signal") {
      sets.typedValueDictPrintSpecs.add(valueType);
      sets.containerTypes.add("GdDict");
      addDictPrintValueImports(valueType, sets);
      return;
    }
  }
  switch (argument.type) {
    case "int":
      sets.runtimeValues.add("gdFormatInt");
      break;
    case "float":
      sets.runtimeValues.add("gdFormatFloat");
      break;
    case "bool":
      sets.runtimeValues.add("gdFormatBool");
      break;
    case "null":
      sets.runtimeValues.add("gdFormatNull");
      break;
    case "variant":
      sets.containerValues.add("variantToPrint");
      break;
    case "array": {
      const elementType = argument.container.elementType;
      if (elementType === "class" || elementType === "callable" || elementType === "signal") {
        const className = elementType === "class" ? argument.container.elementContainer?.className ?? "" : "";
        sets.typedArrayPrintSpecs.add(`${elementType}|${className}`);
        sets.containerTypes.add("GdArray");
        if (elementType === "class") sets.godotObjectFormatHelper = true;
        else if (elementType === "callable") sets.callableFormatHelper = true;
        else {
          sets.signalType = true;
          sets.signalFormatHelper = true;
        }
      } else if (elementType === "stringName") {
        sets.typedArrayPrintSpecs.add("stringName|");
        sets.containerTypes.add("GdArray");
      } else {
        sets.containerValues.add("gdValueToPrint");
      }
      break;
    }
    case "dict":
      sets.containerValues.add("gdValueToPrint");
      break;
    case "class":
      sets.godotObjectFormatHelper = true;
      break;
    case "callable":
      sets.callableFormatHelper = true;
      break;
    case "signal":
      sets.signalFormatHelper = true;
      sets.signalType = true;
      break;
    case "enum":
      sets.runtimeValues.add("gdFormatInt");
      break;
    case "string":
    case "void":
    case "packed":
    case "math":
      break;
  }
}

export function collectExpressionHelpers(expression: IrExpression, sets: ImportSets): void {
  switch (expression.kind) {
    case "call":
      if (!(expression.builtin && expression.callee === "typeof" && expression.args[0]?.type !== "variant")) {
        for (const argument of expression.args) {
          collectExpressionHelpers(argument, sets);
        }
      }
      if (expression.builtin) {
        if (expression.callee.startsWith("AudioServer.") || (expression.callee.endsWith(".new") && AUDIO_EFFECT_CLASS_NAMES.includes(expression.callee.slice(0, -4)))) {
          sets.audioServerHelper = true;
          sets.containerTypes.add("Variant");
          sets.containerValues.add("GdPackedStringArray");
          sets.containerValues.add("GdPackedVector2Array");
          sets.containerValues.add("variantNull");
        }
        if (expression.callee.endsWith(".new") && DIRECT_NODE_CLASS_NAMES.includes(expression.callee.slice(0, -4))) {
          sets.sceneNodeHelper = true;
          sets.node2DHelper = true;
          sets.containerTypes.add("Variant");
          sets.containerValues.add("GdArray");
          sets.containerValues.add("GdPackedStringArray");
          sets.containerValues.add("GdVector2");
          sets.containerValues.add("GdColor");
          sets.containerValues.add("variantFloat");
          if (expression.callee === "Timer.new") sets.timerHelper = true;
          if (expression.callee === "AnimationPlayer.new") {
            sets.animationPlayerHelper = true;
            sets.animationHelper = true;
            sets.genericObjectHelper = true;
          }
          if (expression.callee === "CPUParticles2D.new") {
            sets.cpuParticlesHelper = true;
            sets.containerValues.add("GdPackedVector2Array");
            sets.containerValues.add("GdPackedColorArray");
          }
          if (expression.callee === "CPUParticles3D.new") {
            sets.cpuParticles3DHelper = true;
            sets.customMathKinds.add("aabb");
            sets.containerValues.add("GdVector3");
            sets.containerValues.add("GdPackedVector3Array");
            sets.containerValues.add("GdPackedColorArray");
          }
          if (expression.callee === "GPUParticles2D.new") {
            sets.gpuParticles2DHelper = true;
            sets.containerValues.add("GdRect2");
            sets.containerValues.add("GdVector2");
            sets.containerValues.add("GdColor");
          }
          if (expression.callee === "GPUParticles3D.new") {
            sets.gpuParticles3DHelper = true;
            sets.customMathKinds.add("aabb");
            sets.containerValues.add("GdVector3");
          }
        }
        if (expression.callee.endsWith(".new") && GENERIC_DIRECT_CLASS_NAMES.includes(expression.callee.slice(0, -4))) {
          sets.genericObjectHelper = true;
          sets.containerTypes.add("Variant");
          sets.containerValues.add("GdArray");
          if (expression.callee === "Theme.new") sets.themeHelper = true;
          if (expression.callee === "Animation.new" || expression.callee === "AnimationLibrary.new") sets.animationHelper = true;
          if (expression.callee.startsWith("InputEvent") && expression.callee.endsWith(".new")) {
            sets.inputEventHelper = true;
            sets.osKeycodeHelper = true;
          }
          if (["StyleBox", "StyleBoxFlat", "StyleBoxLine", "StyleBoxEmpty", "StyleBoxTexture"].includes(expression.callee.slice(0, -4))) {
            sets.styleBoxHelper = true;
          }
          if (expression.callee === "SpriteFrames.new") {
            sets.spriteFramesHelper = true;
            sets.variantMemberCallHelper = true;
          }
          if (expression.callee === "BitMap.new") {
            sets.bitmapHelper = true;
            sets.textureHelper = true;
            sets.variantMemberCallHelper = true;
          }
          if (expression.callee === "NavigationPolygon.new" || expression.callee === "NavigationMesh.new") {
            sets.navigationResourceHelper = true;
            sets.customMathKinds.add("aabb");
          }
          if (["NavigationPathQueryParameters2D.new", "NavigationPathQueryParameters3D.new", "NavigationPathQueryResult2D.new", "NavigationPathQueryResult3D.new"].includes(expression.callee)) {
            sets.navigationPathQueryHelper = true;
          }
          if (["PhysicsPointQueryParameters2D.new", "PhysicsPointQueryParameters3D.new", "PhysicsShapeQueryParameters2D.new", "PhysicsShapeQueryParameters3D.new"].includes(expression.callee)) {
            sets.physicsQueryHelper = true;
            sets.customMathKinds.add("transform2d");
            sets.customMathKinds.add("transform3d");
          }
          if (["PhysicsTestMotionParameters2D.new", "PhysicsTestMotionParameters3D.new", "PhysicsTestMotionResult2D.new", "PhysicsTestMotionResult3D.new"].includes(expression.callee)) {
            sets.physicsTestMotionHelper = true;
            sets.customMathKinds.add("transform2d");
            sets.customMathKinds.add("transform3d");
          }
          if (["Material.new", "ShaderMaterial.new", "CanvasItemMaterial.new", "StandardMaterial3D.new", "ORMMaterial3D.new"].includes(expression.callee)) {
            sets.materialHelper = true;
            sets.variantMemberCallHelper = true;
          }
          if (expression.callee === "ParticleProcessMaterial.new") {
            sets.particleProcessMaterialHelper = true;
            sets.materialHelper = true;
            sets.variantMemberCallHelper = true;
          }
        }
        if (expression.callee.startsWith("Variant.")) {
          sets.containerTypes.add("Variant");
          if (expression.callee === "Variant.arraySize" || expression.callee === "Variant.arrayElement") {
            sets.variantMatchArrayHelpers = true;
            sets.containerValues.add("variantInt");
            sets.containerValues.add("variantFloat");
            sets.containerValues.add("variantString");
            sets.containerValues.add("variantBool");
            sets.containerValues.add("variantNull");
          } else if (
            expression.callee === "Variant.dictSize" ||
            expression.callee === "Variant.dictHas" ||
            expression.callee === "Variant.dictGet"
          ) {
            sets.variantMatchDictHelpers = true;
            sets.containerValues.add("variantInt");
            sets.containerValues.add("variantFloat");
            sets.containerValues.add("variantString");
            sets.containerValues.add("variantBool");
            sets.containerValues.add("variantNull");
          } else if (expression.callee === "Variant.matchEquals") {
            sets.variantMatchEqualsHelper = true;
            sets.variantEqualsValueHelper = true;
          }
        }
        switch (expression.callee) {
          case "print":
          case "printerr":
          case "printraw":
          case "prints":
          case "printt":
            sets.runtimeValues.add(
              expression.callee === "print"
                ? "gdPrint"
                : expression.callee === "printerr"
                  ? "gdPrinterr"
                  : expression.callee === "printraw"
                    ? "gdPrintraw"
                    : expression.callee === "prints"
                      ? "gdPrints"
                      : "gdPrintt",
            );
            for (const argument of expression.args) {
              addValueArgumentHelpers(argument, sets);
            }
            break;
          case "type_string":
            sets.typeStringHelper = true;
            break;
          case "is_same":
            sets.isSameHelper = true;
            sets.containerTypes.add("Variant");
            for (const argument of expression.args) {
              if (argument.type !== "variant") {
                addBoxHelper(argument.type, sets);
              }
            }
            break;
          case "Array":
            sets.containerValues.add("GdArray");
            break;
          case "Dictionary":
            sets.containerValues.add("GdDict");
            break;
          case "str":
            for (const argument of expression.args) {
              addValueArgumentHelpers(argument, sets);
            }
            break;
          case "assert":
            if (expression.args.length === 1) {
              sets.runtimeValues.add("gdAssert");
            }
            if (expression.args[0]?.type === "variant") {
              sets.variantTruthHelpers = true;
              sets.containerTypes.add("Variant");
            }
            break;
          case "range":
            sets.containerValues.add("gdRange");
            break;
          case "int": {
            const argument = expression.args[0];
            if (argument?.type === "float") sets.runtimeValues.add("gdIntFromFloat");
            if (argument?.type === "string") sets.stringToIntHelper = true;
            if (argument?.type === "bool") sets.runtimeValues.add("gdIntFromBool");
            break;
          }
          case "float": {
            const argument = expression.args[0];
            if (argument?.type === "int") sets.runtimeValues.add("gdFloatFromInt");
            if (argument?.type === "string") sets.stringToFloatHelper = true;
            if (argument?.type === "bool") sets.runtimeValues.add("gdFloatFromBool");
            break;
          }
          case "typeof":
            if (expression.args[0]?.type === "variant") {
              sets.variantTypeCodeHelper = true;
              sets.containerTypes.add("Variant");
              sets.containerValues.add("variantTypeCode");
            }
            break;
          case "type_convert": {
            sets.typeConvertHelper = true;
            sets.variantTypeCodeHelper = true;
            sets.stringToIntHelper = true;
            sets.stringToFloatHelper = true;
            sets.godotObjectFormatHelper = true;
            sets.containerTypes.add("Variant");
            for (const name of [
              "variantNull",
              "variantInt",
              "variantFloat",
              "variantString",
              "variantBool",
              "variantTypeCode",
              "variantToPrint",
              "GdArray",
              "GdDict",
              "GdVector2",
              "GdVector2i",
              "GdVector3",
              "GdVector3i",
              "GdVector4",
              "GdVector4i",
              "GdPlane",
              "GdQuaternion",
              "GdRect2",
              "GdRect2i",
              "GdColor",
              "GdPackedByteArray",
              "GdPackedInt32Array",
              "GdPackedInt64Array",
              "GdPackedFloat32Array",
              "GdPackedFloat64Array",
              "GdPackedStringArray",
              "GdPackedVector2Array",
              "GdPackedVector3Array",
              "GdPackedVector4Array",
              "GdPackedColorArray",
            ]) {
              sets.containerValues.add(name);
            }
            for (const kind of ["transform2d", "transform3d", "basis", "aabb", "projection"]) {
              sets.customMathKinds.add(kind);
            }
            const argument = expression.args[0];
            if (argument !== undefined && argument.type !== "variant") {
              addBoxHelper(argument.type, sets);
            }
            break;
          }
          case "weakref": {
            sets.weakRefHelper = true;
            sets.godotObjectIdHelper = true;
            sets.containerTypes.add("Variant");
            sets.containerValues.add("variantNull");
            const argument = expression.args[0];
            if (argument !== undefined && argument.type !== "variant") {
              addBoxHelper(argument.type, sets);
            }
            break;
          }
          case "is_instance_valid": {
            if (expression.args[0]?.type === "variant") {
              sets.isInstanceValidHelper = true;
              sets.containerTypes.add("Variant");
            }
            break;
          }
          case "instance_from_id":
            sets.instanceFromIdHelper = true;
            sets.godotObjectIdHelper = true;
            sets.godotObjectFormatHelper = true;
            sets.containerTypes.add("Variant");
            sets.containerValues.add("variantNull");
            break;
          case "is_instance_id_valid":
            sets.isInstanceIdValidHelper = true;
            sets.godotObjectIdHelper = true;
            break;
          case "rid_allocate_id":
            sets.ridAllocateHelper = true;
            break;
          case "rid_from_int64":
          case "RID":
            sets.ridFromInt64Helper = true;
            sets.containerTypes.add("Variant");
            break;
          case "var_to_str":
            sets.containerValues.add("gdVarToStr");
            break;
          case "str_to_var":
            sets.containerValues.add("gdStrToVar");
            break;
          case "var_to_bytes":
          case "var_to_bytes_with_objects":
            sets.containerValues.add("GdPackedByteArray");
            sets.containerValues.add("gdVarToBytes");
            break;
          case "bytes_to_var":
          case "bytes_to_var_with_objects":
            sets.containerValues.add("gdBytesToVar");
            break;
          case "print_rich":
            sets.printRichHelper = true;
            sets.runtimeValues.add("gdPrint");
            for (const argument of expression.args) {
              addValueArgumentHelpers(argument, sets);
            }
            break;
          case "push_error":
          case "push_warning":
            sets.pushDiagnosticHelper = true;
            for (const argument of expression.args) {
              addValueArgumentHelpers(argument, sets);
            }
            break;
          case "Color8":
            sets.containerValues.add("GdColor");
            break;
          case "error_string":
            sets.errorStringHelper = true;
            break;
          case "rand_from_seed":
            sets.randFromSeedHelper = true;
            sets.containerValues.add("GdPackedInt64Array");
            break;
          case "hash": {
            sets.containerValues.add("gdHashValue");
            const argument = expression.args[0];
            if (argument?.type === "dict" && argument.container.keyType === "math") {
              const keyContainer = argument.container.keyContainer;
              if (keyContainer?.mathKind !== undefined) {
                sets.dictMathKeyDecodeKinds.add(keyContainer.mathKind);
                addMathClassImport(keyContainer.mathKind, sets);
                sets.containerValues.add("GdDict");
              }
            }
            break;
          }
          case "Callable.call":
          case "Callable.callv": {
            const target = expression.args[0];
            if (target !== undefined && target.type === "callable" && target.container.callableParams === undefined) {
              sets.callableResultHelper = true;
              sets.containerTypes.add("Variant");
              sets.containerValues.add("variantInt");
              sets.containerValues.add("variantFloat");
              sets.containerValues.add("variantString");
              sets.containerValues.add("variantBool");
              sets.containerValues.add("variantNull");
            }
            break;
          }
          case "round":
          case "snapped":
            sets.runtimeValues.add("gdFloatRound");
            break;
          case "randomize":
          case "seed":
          case "randi":
          case "randf":
          case "randi_range":
          case "randf_range":
            sets.runtimeValues.add(
              expression.callee === "randomize"
                ? "gdRandomize"
                : expression.callee === "seed"
                  ? "gdSeed"
                  : expression.callee === "randi"
                    ? "gdRandi"
                    : expression.callee === "randf"
                      ? "gdRandf"
                      : expression.callee === "randi_range"
                        ? "gdRandiRange"
                        : "gdRandfRange",
            );
            break;
          case "PI":
          case "TAU":
          case "INF":
          case "NAN":
            sets.runtimeValues.add(`gd${expression.callee}`);
            break;
          case "roundf":
          case "roundi":
            sets.runtimeValues.add("gdFloatRound");
            break;
          case "snappedf":
          case "snappedi":
          case "posmod":
          case "fposmod":
          case "wrap":
          case "wrapf":
          case "wrapi":
          case "nearest_po2":
          case "step_decimals":
          case "is_zero_approx":
          case "is_equal_approx":
          case "inverse_lerp":
          case "smoothstep":
          case "move_toward":
          case "remap":
          case "pingpong":
          case "ease":
          case "bezier_interpolate":
          case "bezier_derivative":
          case "cubic_interpolate":
          case "cubic_interpolate_angle":
          case "cubic_interpolate_in_time":
          case "cubic_interpolate_angle_in_time":
          case "randfn":
            sets.runtimeValues.add(
              `gd${expression.callee
                .split("_")
                .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
                .join("")}`,
            );
            break;
          case "FileAccess.open":
            sets.runtimeValues.add("gdFileMode");
            sets.fileOpenHelper = true;
            break;
          case "FileAccess.get_open_error":
            sets.fileGetOpenErrorHelper = true;
            break;
          case "FileAccess.create_temp":
            sets.fileCreateTempHelper = true;
            break;
          case "FileAccess.get_extended_attributes_list":
            sets.fileExtendedAttrListHelper = true;
            sets.containerValues.add("GdPackedStringArray");
            break;
          case "FileAccess.get_extended_attribute":
          case "FileAccess.set_extended_attribute":
          case "FileAccess.get_extended_attribute_string":
          case "FileAccess.set_extended_attribute_string":
          case "FileAccess.remove_extended_attribute":
            sets.fileExtendedAttrHelper = true;
            sets.containerValues.add("GdPackedStringArray");
            sets.containerValues.add("GdPackedByteArray");
            break;
          case "OS.get_connected_midi_inputs":
          case "OS.get_granted_permissions":
          case "OS.get_cmdline_args":
          case "OS.get_cmdline_user_args":
            sets.containerValues.add("GdPackedStringArray");
            break;
          case "OS.get_entropy":
          case "OS.read_buffer_from_stdin":
            sets.containerValues.add("GdPackedByteArray");
            break;
          case "OS.get_video_adapter_driver_info":
          case "OS.get_system_fonts":
          case "OS.get_system_font_path_for_text":
            sets.containerValues.add("GdPackedStringArray");
            break;
          case "OS.get_memory_info":
            sets.osMemoryHelper = true;
            sets.containerValues.add("GdDict");
            sets.containerValues.add("variantInt");
            break;
          case "OS.get_environment":
          case "OS.has_environment":
          case "OS.set_environment":
          case "OS.unset_environment":
            sets.osEnvHelper = true;
            break;
          case "OS.is_in_low_processor_usage_mode":
          case "OS.set_low_processor_usage_mode":
          case "OS.get_low_processor_usage_mode_sleep_usec":
          case "OS.set_low_processor_usage_mode_sleep_usec":
          case "OS.is_delta_smoothing_enabled":
          case "OS.set_delta_smoothing":
          case "OS.is_restart_on_exit_set":
          case "OS.get_restart_on_exit_arguments":
          case "OS.set_restart_on_exit":
            sets.osStateHelper = true;
            sets.containerValues.add("GdPackedStringArray");
            break;
          case "OS.get_keycode_string":
          case "OS.is_keycode_unicode":
          case "OS.find_keycode_from_string":
            sets.osKeycodeHelper = true;
            break;
          case "Engine.get_version_info":
            sets.containerValues.add("GdDict");
            sets.containerValues.add("variantInt");
            sets.containerValues.add("variantString");
            break;
          case "Engine.get_author_info":
          case "Engine.get_copyright_info":
          case "Engine.get_donor_info":
          case "Engine.get_license_info":
          case "Engine.get_license_text":
            sets.engineMetadataHelper = true;
            sets.containerTypes.add("Variant");
            sets.containerValues.add("GdDict");
            sets.containerValues.add("GdArray");
            sets.containerValues.add("gdJsonParse");
            sets.containerValues.add("variantNull");
            sets.containerValues.add("variantInt");
            sets.containerValues.add("variantFloat");
            sets.containerValues.add("variantString");
            sets.containerValues.add("variantBool");
            break;
          case "Engine.get_physics_ticks_per_second":
          case "Engine.set_physics_ticks_per_second":
          case "Engine.get_max_physics_steps_per_frame":
          case "Engine.set_max_physics_steps_per_frame":
          case "Engine.get_physics_jitter_fix":
          case "Engine.set_physics_jitter_fix":
          case "Engine.get_max_fps":
          case "Engine.set_max_fps":
          case "Engine.get_time_scale":
          case "Engine.set_time_scale":
          case "Engine.set_print_to_stdout":
          case "Engine.is_printing_to_stdout":
          case "Engine.set_print_error_messages":
          case "Engine.is_printing_error_messages":
            sets.engineStateHelper = true;
            break;
          case "Engine.get_singleton":
            sets.engineStateHelper = true;
            sets.containerValues.add("variantNull");
            break;
          case "Engine.has_singleton":
          case "Engine.register_singleton":
          case "Engine.unregister_singleton":
            sets.engineStateHelper = true;
            break;
          case "Engine.get_singleton_list":
            sets.engineStateHelper = true;
            sets.containerValues.add("GdPackedStringArray");
            break;
          case "InputMap.add_action":
          case "InputMap.erase_action":
          case "InputMap.has_action":
          case "InputMap.get_actions":
          case "InputMap.action_add_event":
          case "InputMap.action_erase_event":
          case "InputMap.action_has_event":
          case "InputMap.action_erase_events":
          case "InputMap.action_get_events":
          case "InputMap.action_set_deadzone":
          case "InputMap.action_get_deadzone":
          case "InputMap.event_is_action":
          case "InputMap.load_from_project_settings":
            sets.inputEventHelper = true;
            sets.genericObjectHelper = true;
            sets.osKeycodeHelper = true;
            break;
          case "Engine.get_main_loop":
            sets.sceneNodeHelper = true;
            sets.containerTypes.add("Variant");
            sets.containerValues.add("GdArray");
            sets.containerValues.add("GdPackedStringArray");
            sets.containerValues.add("GdVector2");
            sets.containerValues.add("GdColor");
            sets.containerValues.add("variantInt");
            sets.containerValues.add("variantFloat");
            sets.containerValues.add("variantNull");
            sets.containerValues.add("variantString");
            sets.containerValues.add("variantBool");
            break;
          case "ProjectSettings.save":
          case "ProjectSettings.save_custom":
            sets.projectSettingsHelper = true;
            sets.projectSettingsSaveHelper = true;
            sets.containerTypes.add("Variant");
            break;
          case "ProjectSettings.get_setting":
          case "ProjectSettings.set_setting":
          case "ProjectSettings.has_setting":
          case "ProjectSettings.clear":
          case "ProjectSettings.set_order":
          case "ProjectSettings.get_order":
          case "ProjectSettings.get_setting_with_override":
          case "ProjectSettings.get_setting_with_override_and_custom_features":
          case "ProjectSettings.set_initial_value": {
            sets.projectSettingsHelper = true;
            sets.containerTypes.add("Variant");
            sets.containerValues.add("variantNull");
            if (expression.callee === "ProjectSettings.get_setting") {
              const fallback = expression.args[1];
              if (fallback !== undefined && fallback.type !== "variant") addBoxHelper(fallback.type, sets);
            }
            if (
              expression.callee === "ProjectSettings.set_setting" ||
              expression.callee === "ProjectSettings.set_initial_value"
            ) {
              const value = expression.args[1];
              if (value !== undefined && value.type !== "variant") addBoxHelper(value.type, sets);
            }
            break;
          }
          case "ProjectSettings.get_changed_settings":
            sets.projectSettingsHelper = true;
            sets.containerValues.add("GdPackedStringArray");
            break;
          case "ProjectSettings.check_changed_settings_in_group":
            sets.projectSettingsHelper = true;
            break;
          case "ProjectSettings.globalize_path":
            sets.projectSettingsGlobalizeHelper = true;
            sets.runtimeValues.add("gdStringSimplifyPath");
            break;
          case "ProjectSettings.localize_path":
            sets.projectSettingsLocalizeHelper = true;
            sets.runtimeValues.add("gdStringSimplifyPath");
            sets.runtimeValues.add("gdStringIsAbsolutePath");
            break;
          case "ProjectSettings.get_global_class_list":
            sets.containerValues.add("GdArray");
            break;
          case "ClassDB.get_class_list":
          case "ClassDB.get_inheriters_from_class":
          case "ClassDB.class_get_integer_constant_list":
          case "ClassDB.class_get_enum_list":
          case "ClassDB.class_get_enum_constants":
            sets.classDbHelper = true;
            sets.containerTypes.add("Variant");
            sets.containerValues.add("GdArray");
            sets.containerValues.add("GdDict");
            sets.containerValues.add("GdPackedStringArray");
            sets.containerValues.add("gdJsonParse");
            sets.containerValues.add("variantNull");
            sets.containerValues.add("variantInt");
            sets.containerValues.add("variantFloat");
            sets.containerValues.add("variantString");
            sets.containerValues.add("variantBool");
            break;
          case "ClassDB.instantiate":
            sets.sceneNodeHelper = true;
            sets.node2DHelper = true;
            sets.auxClassHelper = true;
            sets.astarHelper = true;
            sets.curveHelper = true;
            sets.textureHelper = true;
            sets.configFileHelper = true;
            sets.fileBinaryHelper = true;
            sets.runtimeTypes.add("GdFileHandle");
            sets.runtimeValues.add("gdStringToUtf8Buffer");
            sets.containerValues.add("GdPackedByteArray");
            sets.regexHelper = true;
            sets.rngHelper = true;
            sets.packedDataContainerHelper = true;
            sets.jsonClassHelper = true;
            sets.plainObjectHelper = true;
            sets.resourceLoaderLoadHelper = true;
            sets.fileBinaryHelper = true;
            sets.runtimeTypes.add("GdFileHandle");
            sets.runtimeValues.add("gdStringToUtf8Buffer");
            sets.streamPeerBufferHelper = true;
            sets.containerValues.add("gdBytesToVar");
            sets.containerTypes.add("Variant");
            for (const name of [
              "GdArray",
              "GdDict",
              "GdPackedStringArray",
              "GdPackedFloat32Array",
              "GdVector2",
              "GdVector2i",
              "GdVector3",
              "GdVector3i",
              "GdVector4",
              "GdVector4i",
              "GdRect2",
              "GdRect2i",
              "GdPlane",
              "GdQuaternion",
              "GdColor",
              "GdPackedByteArray",
              "GdPackedInt32Array",
              "GdPackedInt64Array",
              "GdPackedFloat64Array",
              "GdPackedVector2Array",
              "GdPackedVector3Array",
              "GdPackedVector4Array",
              "GdPackedColorArray",
              "gdJsonParse",
              "gdStrToVar",
              "gdVarToStr",
              "variantNull",
              "variantInt",
              "variantFloat",
              "variantString",
              "variantBool",
            ]) {
              sets.containerValues.add(name);
            }
            for (const kind of ["transform2d", "transform3d", "basis", "aabb", "projection"]) sets.customMathKinds.add(kind);
            break;
          case "ClassDB.class_get_property":
            sets.variantMemberReadHelper = true;
            if (expression.args[0] !== undefined && expression.args[0].type !== "variant") {
              addBoxHelper(expression.args[0].type, sets);
            }
            break;
          case "ClassDB.class_set_property":
            sets.variantMemberWriteHelper = true;
            if (expression.args[0] !== undefined && expression.args[0].type !== "variant") {
              addBoxHelper(expression.args[0].type, sets);
            }
            if (expression.args[2] !== undefined && expression.args[2].type !== "variant") {
              addBoxHelper(expression.args[2].type, sets);
            }
            break;
          case "ClassDB.class_call_static":
            sets.classDbStaticHelper = true;
            sets.compressionHelpers = true;
            sets.fileStaticBytesHelper = true;
            sets.fileBinaryHelper = true;
            sets.runtimeTypes.add("GdFileHandle");
            sets.textureHelper = true;
            sets.resourceUidPathHelper = true;
            sets.jsonStringifyHelper = true;
            sets.jsonNativeHelper = true;
            sets.regexHelper = true;
            sets.regexCreateHelper = true;
            sets.dirAccessHelper = true;
            sets.dirTempHelper = true;
            sets.dirIterationHelper = true;
            sets.dirHandleHelper = true;
            sets.dirChangeHelper = true;
            sets.runtimeTypes.add("GdDirHandle");
            sets.fileAttrHelper = true;
            sets.fileExtendedAttrHelper = true;
            sets.fileGetOpenErrorHelper = true;
            sets.fileOpenHelper = true;
            sets.fileCreateTempHelper = true;
            sets.runtimeValues.add("gdFileMode");
            sets.containerTypes.add("Variant");
            sets.containerTypes.add("GdElement");
            sets.stringToIntHelper = true;
            sets.stringToFloatHelper = true;
            sets.untypedDictKeyHelpers = true;
            sets.runtimeValues.add("gdFormatFloat");
            sets.runtimeValues.add("gdStringToUtf8Buffer");
            sets.runtimeValues.add("gdFileMd5Text");
            sets.runtimeValues.add("gdFileSha256Text");
            for (const name of [
              "variantNull",
              "variantInt",
              "variantFloat",
              "variantString",
              "variantBool",
              "GdArray",
              "GdDict",
              "GdPackedStringArray",
              "GdPackedByteArray",
              "gdJsonParse",
              "gdJsonStringify",
              "GdVector2",
              "GdVector2i",
              "GdVector3",
              "GdVector3i",
              "GdVector4",
              "GdVector4i",
              "GdRect2",
              "GdRect2i",
              "GdColor",
              "GdPlane",
              "GdQuaternion",
              "GdPackedInt32Array",
              "GdPackedInt64Array",
              "GdPackedFloat32Array",
              "GdPackedFloat64Array",
              "GdPackedVector2Array",
              "GdPackedVector3Array",
              "GdPackedVector4Array",
              "GdPackedColorArray",
            ]) {
              sets.containerValues.add(name);
            }
            for (const kind of ["transform2d", "basis", "aabb", "transform3d", "projection"]) {
              sets.customMathKinds.add(kind);
            }
            break;
          case "ClassDB.class_exists":
          case "ClassDB.class_get_signal":
          case "ClassDB.get_parent_class":
          case "ClassDB.is_parent_class":
          case "ClassDB.can_instantiate":
          case "ClassDB.is_class_enabled":
          case "ClassDB.class_get_api_type":
          case "ClassDB.class_has_signal":
          case "ClassDB.class_get_signal_list":
          case "ClassDB.class_get_property_list":
          case "ClassDB.class_get_property_getter":
          case "ClassDB.class_get_property_setter":
          case "ClassDB.class_get_property_default_value":
          case "ClassDB.class_has_method":
          case "ClassDB.class_get_method_argument_count":
          case "ClassDB.class_get_method_list":
          case "ClassDB.class_has_integer_constant":
          case "ClassDB.class_get_integer_constant":
          case "ClassDB.class_has_enum":
          case "ClassDB.class_get_integer_constant_enum":
          case "ClassDB.is_class_enum_bitfield":
            sets.classDbHelper = true;
            sets.containerTypes.add("Variant");
            sets.containerValues.add("GdArray");
            sets.containerValues.add("GdDict");
            sets.containerValues.add("GdPackedStringArray");
            sets.containerValues.add("gdJsonParse");
            sets.containerValues.add("variantNull");
            sets.containerValues.add("variantInt");
            sets.containerValues.add("variantFloat");
            sets.containerValues.add("variantString");
            sets.containerValues.add("variantBool");
            break;
          case "ResourceLoader.exists":
          case "ResourceLoader.get_recognized_extensions_for_type":
          case "ResourceLoader.list_directory":
            sets.resourceLoaderHelper = true;
            sets.containerValues.add("GdPackedStringArray");
            break;
          case "ResourceLoader.set_abort_on_missing_resources":
            break;
          case "ResourceLoader.get_dependencies":
            sets.resourceLoaderDependenciesHelper = true;
            sets.containerValues.add("GdPackedStringArray");
            break;
          case "ResourceLoader.get_resource_uid":
            sets.resourceLoaderUidHelper = true;
            break;
          case "ResourceLoader.has_cached":
          case "ResourceLoader.get_cached_ref":
          case "ResourceLoader.load":
            sets.sceneNodeHelper = true;
            sets.resourceLoaderHelper = true;
            sets.resourceLoaderLoadHelper = true;
            sets.fileBinaryHelper = true;
            sets.runtimeTypes.add("GdFileHandle");
            sets.runtimeValues.add("gdStringToUtf8Buffer");
            sets.jsonClassHelper = true;
            sets.containerTypes.add("Variant");
            sets.containerValues.add("gdJsonParse");
            sets.containerValues.add("variantNull");
            sets.containerValues.add("variantInt");
            sets.containerValues.add("variantFloat");
            sets.containerValues.add("variantString");
            sets.containerValues.add("variantBool");
            sets.containerValues.add("GdPackedStringArray");
            sets.containerValues.add("GdPackedByteArray");
            sets.containerValues.add("GdPackedInt32Array");
            sets.containerValues.add("GdPackedInt64Array");
            sets.containerValues.add("GdPackedFloat32Array");
            sets.containerValues.add("GdPackedFloat64Array");
            sets.containerValues.add("GdPackedVector2Array");
            sets.containerValues.add("GdPackedVector3Array");
            sets.containerValues.add("GdPackedVector4Array");
            sets.containerValues.add("GdPackedColorArray");
            sets.containerValues.add("GdArray");
            sets.containerValues.add("GdDict");
            sets.containerValues.add("GdVector2");
            sets.containerValues.add("GdVector2i");
            sets.containerValues.add("GdVector3");
            sets.containerValues.add("GdVector3i");
            sets.containerValues.add("GdVector4");
            sets.containerValues.add("GdVector4i");
            sets.containerValues.add("GdRect2");
            sets.containerValues.add("GdRect2i");
            sets.containerValues.add("GdPlane");
            sets.containerValues.add("GdQuaternion");
            sets.containerValues.add("GdColor");
            for (const kind of ["transform2d", "transform3d", "basis", "aabb", "projection"]) sets.customMathKinds.add(kind);
            break;
          case "ResourceLoader.load_threaded_request":
          case "ResourceLoader.load_threaded_get_status":
          case "ResourceLoader.load_threaded_get":
            sets.sceneNodeHelper = true;
            sets.resourceLoaderHelper = true;
            sets.resourceLoaderLoadHelper = true;
            sets.fileBinaryHelper = true;
            sets.runtimeTypes.add("GdFileHandle");
            sets.runtimeValues.add("gdStringToUtf8Buffer");
            sets.resourceLoaderThreadHelper = true;
            sets.jsonClassHelper = true;
            sets.containerTypes.add("Variant");
            sets.containerValues.add("gdJsonParse");
            sets.containerValues.add("variantNull");
            sets.containerValues.add("variantFloat");
            sets.containerValues.add("variantInt");
            sets.containerValues.add("variantString");
            sets.containerValues.add("variantBool");
            sets.containerValues.add("GdPackedStringArray");
            sets.containerValues.add("GdPackedByteArray");
            sets.containerValues.add("GdPackedInt32Array");
            sets.containerValues.add("GdPackedInt64Array");
            sets.containerValues.add("GdPackedFloat32Array");
            sets.containerValues.add("GdPackedFloat64Array");
            sets.containerValues.add("GdPackedVector2Array");
            sets.containerValues.add("GdPackedVector3Array");
            sets.containerValues.add("GdPackedVector4Array");
            sets.containerValues.add("GdPackedColorArray");
            sets.containerValues.add("GdArray");
            sets.containerValues.add("GdDict");
            sets.containerValues.add("GdVector2");
            sets.containerValues.add("GdVector2i");
            sets.containerValues.add("GdVector3");
            sets.containerValues.add("GdVector3i");
            sets.containerValues.add("GdVector4");
            sets.containerValues.add("GdVector4i");
            sets.containerValues.add("GdRect2");
            sets.containerValues.add("GdRect2i");
            sets.containerValues.add("GdPlane");
            sets.containerValues.add("GdQuaternion");
            sets.containerValues.add("GdColor");
            for (const kind of ["transform2d", "transform3d", "basis", "aabb", "projection"]) sets.customMathKinds.add(kind);
            break;
          case "Node.new":
            sets.sceneNodeHelper = true;
            sets.containerTypes.add("Variant");
            sets.containerValues.add("GdArray");
            sets.containerValues.add("GdPackedStringArray");
            break;
          case "WeakRef.new":
          case "XMLParser.new":
          case "ResourcePreloader.new":
          case "Mutex.new":
          case "Semaphore.new":
            sets.auxClassHelper = true;
            break;
          case "AStar2D.new":
          case "AStar3D.new":
          case "AStarGrid2D.new":
            sets.astarHelper = true;
            break;
          case "Curve.new":
          case "Curve2D.new":
          case "Curve3D.new":
          case "Gradient.new":
            sets.curveHelper = true;
            break;
          case "CurveTexture.new":
          case "CurveXYZTexture.new":
          case "GradientTexture1D.new":
          case "GradientTexture2D.new":
          case "Image.new":
          case "Image.create":
          case "Image.create_empty":
          case "Image.create_from_data":
            sets.textureHelper = true;
            break;
          case "Node2D.new":
            sets.sceneNodeHelper = true;
            sets.node2DHelper = true;
            sets.containerTypes.add("Variant");
            sets.containerValues.add("GdArray");
            sets.containerValues.add("GdPackedStringArray");
            sets.containerValues.add("GdVector2");
            sets.containerValues.add("GdColor");
            sets.containerValues.add("variantFloat");
            sets.customMathKinds.add("transform2d");
            break;
          case "PackedScene.new":
          case "Resource.new":
            sets.sceneNodeHelper = true;
            sets.resourceLoaderLoadHelper = true;
            sets.fileBinaryHelper = true;
            sets.runtimeTypes.add("GdFileHandle");
            sets.runtimeValues.add("gdStringToUtf8Buffer");
            sets.jsonClassHelper = true;
            sets.containerTypes.add("Variant");
            sets.containerValues.add("gdJsonParse");
            sets.containerValues.add("variantNull");
            sets.containerValues.add("variantInt");
            sets.containerValues.add("variantFloat");
            sets.containerValues.add("variantString");
            sets.containerValues.add("variantBool");
            sets.containerValues.add("GdPackedStringArray");
            sets.containerValues.add("GdPackedByteArray");
            sets.containerValues.add("GdPackedInt32Array");
            sets.containerValues.add("GdPackedInt64Array");
            sets.containerValues.add("GdPackedFloat32Array");
            sets.containerValues.add("GdPackedFloat64Array");
            sets.containerValues.add("GdPackedVector2Array");
            sets.containerValues.add("GdPackedVector3Array");
            sets.containerValues.add("GdPackedVector4Array");
            sets.containerValues.add("GdPackedColorArray");
            sets.containerValues.add("GdArray");
            sets.containerValues.add("GdDict");
            sets.containerValues.add("GdVector2");
            sets.containerValues.add("GdVector2i");
            sets.containerValues.add("GdVector3");
            sets.containerValues.add("GdVector3i");
            sets.containerValues.add("GdVector4");
            sets.containerValues.add("GdVector4i");
            sets.containerValues.add("GdRect2");
            sets.containerValues.add("GdRect2i");
            sets.containerValues.add("GdPlane");
            sets.containerValues.add("GdQuaternion");
            sets.containerValues.add("GdColor");
            for (const kind of ["transform2d", "transform3d", "basis", "aabb", "projection"]) sets.customMathKinds.add(kind);
            break;
          case "ResourceUID.id_to_text":
          case "ResourceUID.text_to_id":
          case "ResourceUID.create_id":
          case "ResourceUID.create_id_for_path":
          case "ResourceUID.has_id":
          case "ResourceUID.add_id":
          case "ResourceUID.set_id":
          case "ResourceUID.get_id_path":
          case "ResourceUID.remove_id":
          case "ResourceUID.uid_to_path":
          case "ResourceUID.path_to_uid":
          case "ResourceUID.ensure_path":
            sets.resourceUidHelper = true;
            break;
          case "FileAccess.get_file_as_bytes":
            sets.runtimeValues.add("gdStringToUtf8Buffer");
            sets.containerValues.add("GdPackedByteArray");
            sets.fileStaticBytesHelper = true;
            break;
          case "FileAccess.get_hidden_attribute":
          case "FileAccess.set_hidden_attribute":
          case "FileAccess.get_read_only_attribute":
          case "FileAccess.set_read_only_attribute":
            sets.fileAttrHelper = true;
            break;
          case "FileAccess.get_md5":
            sets.runtimeValues.add("gdFileMd5Text");
            break;
          case "FileAccess.get_sha256":
            sets.runtimeValues.add("gdFileSha256Text");
            break;
          case "DirAccess.get_files_at":
          case "DirAccess.get_directories_at":
            sets.containerValues.add("GdPackedStringArray");
            break;
          case "DirAccess.make_dir_absolute":
          case "DirAccess.make_dir_recursive_absolute":
          case "DirAccess.remove_absolute":
          case "DirAccess.rename_absolute":
          case "DirAccess.copy_absolute":
            sets.dirAccessHelper = true;
            break;
          case "DirAccess.create_temp":
            sets.dirTempHelper = true;
            break;
          case "Time.get_unix_time_from_datetime_dict":
          case "Time.get_datetime_dict_from_unix_time":
          case "Time.get_date_dict_from_unix_time":
          case "Time.get_time_dict_from_unix_time":
          case "Time.get_date_string_from_unix_time":
          case "Time.get_time_string_from_unix_time":
          case "Time.get_datetime_string_from_unix_time":
          case "Time.get_datetime_dict_from_system":
          case "Time.get_date_dict_from_system":
          case "Time.get_time_dict_from_system":
          case "Time.get_date_string_from_system":
          case "Time.get_time_string_from_system":
          case "Time.get_datetime_string_from_system":
          case "Time.get_time_zone_from_system": {
            const timeHelpers: Readonly<Record<string, string>> = {
              "Time.get_unix_time_from_datetime_dict": "gdTimeUnixFromDatetimeDict",
              "Time.get_datetime_dict_from_unix_time": "gdTimeDatetimeDictFromUnix",
              "Time.get_date_dict_from_unix_time": "gdTimeDateDictFromUnix",
              "Time.get_time_dict_from_unix_time": "gdTimeTimeDictFromUnix",
              "Time.get_date_string_from_unix_time": "gdTimeDateStringFromUnix",
              "Time.get_time_string_from_unix_time": "gdTimeTimeStringFromUnix",
              "Time.get_datetime_string_from_unix_time": "gdTimeDatetimeStringFromUnix",
              "Time.get_datetime_dict_from_system": "gdTimeDatetimeDictFromSystem",
              "Time.get_date_dict_from_system": "gdTimeDateDictFromSystem",
              "Time.get_time_dict_from_system": "gdTimeTimeDictFromSystem",
              "Time.get_date_string_from_system": "gdTimeDateStringFromSystem",
              "Time.get_time_string_from_system": "gdTimeTimeStringFromSystem",
              "Time.get_datetime_string_from_system": "gdTimeDatetimeStringFromSystem",
              "Time.get_time_zone_from_system": "gdTimeZoneFromSystem",
            };
            const helper = timeHelpers[expression.callee];
            if (helper !== undefined) {
              sets.containerValues.add(helper);
            }
            break;
          }
          case "Time.get_datetime_dict_from_datetime_string":
          case "Time.get_datetime_string_from_datetime_dict":
          case "Time.get_unix_time_from_datetime_string":
          case "Time.get_offset_string_from_offset_minutes":
            sets.timeStringHelpers = true;
            sets.stringToIntHelper = true;
            sets.containerValues.add("GdDict");
            break;
          case "Geometry2D.is_point_in_circle":
          case "Geometry2D.segment_intersects_circle":
          case "Geometry2D.segment_intersects_segment":
          case "Geometry2D.line_intersects_line":
          case "Geometry2D.get_closest_points_between_segments":
          case "Geometry2D.get_closest_point_to_segment":
          case "Geometry2D.get_closest_point_to_segment_uncapped":
          case "Geometry2D.point_is_inside_triangle":
          case "Geometry2D.is_polygon_clockwise":
          case "Geometry2D.is_point_in_polygon":
          case "Geometry2D.triangulate_polygon":
          case "Geometry2D.convex_hull":
          case "Geometry2D.bresenham_line":
          case "Geometry3D.get_closest_points_between_segments":
          case "Geometry3D.get_closest_point_to_segment":
          case "Geometry3D.get_closest_point_to_segment_uncapped":
          case "Geometry3D.get_triangle_barycentric_coords":
          case "Geometry3D.ray_intersects_triangle":
          case "Geometry3D.segment_intersects_triangle":
          case "Geometry3D.segment_intersects_sphere":
          case "Geometry3D.build_box_planes":
            sets.geometryHelper = true;
            break;
          case "Marshalls.utf8_to_base64":
            sets.base64EncodeHelper = true;
            sets.runtimeValues.add("gdStringToUtf8Buffer");
            break;
          case "Marshalls.base64_to_utf8":
            sets.base64DecodeHelper = true;
            sets.containerValues.add("GdPackedByteArray");
            break;
          case "Marshalls.raw_to_base64":
            sets.base64EncodeHelper = true;
            break;
          case "Marshalls.base64_to_raw":
            sets.base64DecodeHelper = true;
            sets.containerValues.add("GdPackedByteArray");
            break;
          case "Marshalls.variant_to_base64":
            sets.base64EncodeHelper = true;
            sets.containerValues.add("gdVarToBytes");
            break;
          case "Marshalls.base64_to_variant":
            sets.base64DecodeHelper = true;
            sets.containerValues.add("GdPackedByteArray");
            sets.containerValues.add("gdBytesToVar");
            break;
          case "JSON.new":
            sets.jsonClassHelper = true;
            sets.containerTypes.add("Variant");
            sets.containerValues.add("gdJsonParse");
            sets.containerValues.add("variantNull");
            break;
          case "Translation.new":
          case "TranslationDomain.new":
          case "TranslationServer.set_locale":
          case "TranslationServer.get_locale":
          case "TranslationServer.get_tool_locale":
          case "TranslationServer.add_translation":
          case "TranslationServer.remove_translation":
          case "TranslationServer.has_translation":
          case "TranslationServer.get_translations":
          case "TranslationServer.find_translations":
          case "TranslationServer.has_translation_for_locale":
          case "TranslationServer.get_translation_object":
          case "TranslationServer.translate":
          case "TranslationServer.translate_plural":
          case "TranslationServer.get_loaded_locales":
          case "TranslationServer.has_domain":
          case "TranslationServer.get_or_add_domain":
          case "TranslationServer.remove_domain":
          case "TranslationServer.clear":
            sets.translationHelper = true;
            sets.containerTypes.add("Variant");
            sets.containerValues.add("GdArray");
            sets.containerValues.add("GdPackedStringArray");
            sets.containerValues.add("variantNull");
            break;
          case "RandomNumberGenerator.new":
            sets.rngHelper = true;
            sets.containerTypes.add("Variant");
            sets.containerValues.add("GdPackedFloat32Array");
            break;
          case "PackedDataContainer.new":
            sets.packedDataContainerHelper = true;
            sets.containerTypes.add("Variant");
            sets.containerValues.add("GdArray");
            sets.containerValues.add("GdDict");
            sets.containerValues.add("variantNull");
            sets.containerValues.add("variantInt");
            sets.containerValues.add("variantFloat");
            sets.containerValues.add("variantString");
            sets.containerValues.add("variantBool");
            break;
          case "ResourceSaver.save":
          case "ResourceSaver.get_recognized_extensions":
          case "ResourceSaver.get_resource_id_for_path":
            sets.resourceSaverHelper = true;
            sets.fileBinaryHelper = true;
            sets.runtimeTypes.add("GdFileHandle");
            sets.runtimeValues.add("gdStringToUtf8Buffer");
            sets.containerValues.add("GdPackedByteArray");
            sets.containerValues.add("GdVector2");
            sets.containerValues.add("GdVector2i");
            sets.containerValues.add("GdVector3");
            sets.containerValues.add("GdVector3i");
            sets.containerValues.add("GdVector4");
            sets.containerValues.add("GdVector4i");
            sets.containerValues.add("GdRect2");
            sets.containerValues.add("GdColor");
            sets.containerTypes.add("Variant");
            sets.containerValues.add("GdArray");
            sets.containerValues.add("GdDict");
            sets.containerValues.add("GdPackedStringArray");
            sets.containerValues.add("variantNull");
            sets.containerValues.add("variantInt");
            sets.containerValues.add("variantFloat");
            sets.containerValues.add("variantString");
            sets.containerValues.add("variantBool");
            sets.containerValues.add("gdVarToStr");
            break;
          case "RegEx.new":
          case "RegEx.create_from_string":
          case "RegExMatch.new":
            sets.regexHelper = true;
            if (expression.callee === "RegEx.create_from_string") sets.regexCreateHelper = true;
            sets.containerTypes.add("Variant");
            sets.containerValues.add("GdArray");
            sets.containerValues.add("GdDict");
            sets.containerValues.add("GdPackedStringArray");
            sets.containerValues.add("variantNull");
            sets.containerValues.add("variantInt");
            break;
          case "AudioStreamWAV.new":
          case "AudioStreamMP3.new":
          case "AudioStreamOggVorbis.new":
          case "AudioStreamWAV.load_from_buffer":
          case "AudioStreamMP3.load_from_buffer":
          case "AudioStreamOggVorbis.load_from_buffer":
          case "AudioStreamWAV.load_from_file":
          case "AudioStreamMP3.load_from_file":
          case "AudioStreamOggVorbis.load_from_file":
            sets.audioStreamHelper = true;
            sets.fileBinaryHelper = true;
            sets.fileStaticBytesHelper = true;
            sets.fileOpenHelper = true;
            sets.runtimeTypes.add("GdFileHandle");
            sets.runtimeValues.add("gdStringToUtf8Buffer");
            sets.containerTypes.add("Variant");
            sets.containerValues.add("GdPackedByteArray");
            sets.containerValues.add("GdDict");
            sets.containerValues.add("variantNull");
            break;
          case "Expression.new":
            sets.expressionHelper = true;
            sets.containerTypes.add("Variant");
            for (const $name of [
              "GdArray",
              "GdDict",
              "GdVector2",
              "GdVector2i",
              "GdVector3",
              "GdVector3i",
              "GdVector4",
              "GdVector4i",
              "GdRect2",
              "GdColor",
              "GdPackedByteArray",
              "variantNull",
              "variantInt",
              "variantFloat",
              "variantString",
              "variantBool",
            ]) {
              sets.containerValues.add($name);
            }
            break;
          case "HashingContext.new":
          case "HMACContext.new":
          case "AESContext.new":
          case "Crypto.new":
          case "CryptoKey.new":
          case "X509Certificate.new":
            sets.cryptoContextHelper = true;
            sets.containerTypes.add("Variant");
            sets.containerValues.add("GdPackedByteArray");
            break;
          case "ConfigFile.new":
            sets.configFileHelper = true;
            sets.fileBinaryHelper = true;
            sets.runtimeTypes.add("GdFileHandle");
            sets.runtimeValues.add("gdStringToUtf8Buffer");
            sets.containerValues.add("GdPackedByteArray");
            sets.containerTypes.add("Variant");
            sets.containerValues.add("GdArray");
            sets.containerValues.add("GdDict");
            sets.containerValues.add("GdPackedStringArray");
            sets.containerValues.add("GdVector2");
            sets.containerValues.add("GdVector2i");
            sets.containerValues.add("GdVector3");
            sets.containerValues.add("GdVector3i");
            sets.containerValues.add("GdVector4");
            sets.containerValues.add("GdVector4i");
            sets.containerValues.add("GdRect2");
            sets.containerValues.add("GdRect2i");
            sets.containerValues.add("GdPlane");
            sets.containerValues.add("GdQuaternion");
            sets.containerValues.add("GdColor");
            sets.containerValues.add("GdPackedByteArray");
            sets.containerValues.add("GdPackedInt32Array");
            sets.containerValues.add("GdPackedInt64Array");
            sets.containerValues.add("GdPackedFloat32Array");
            sets.containerValues.add("GdPackedFloat64Array");
            sets.containerValues.add("GdPackedStringArray");
            sets.containerValues.add("GdPackedVector2Array");
            sets.containerValues.add("GdPackedVector3Array");
            sets.containerValues.add("GdPackedVector4Array");
            sets.containerValues.add("GdPackedColorArray");
            sets.containerValues.add("variantNull");
            sets.containerValues.add("variantInt");
            sets.containerValues.add("variantFloat");
            sets.containerValues.add("variantString");
            sets.containerValues.add("variantBool");
            sets.containerValues.add("gdVarToStr");
            sets.containerValues.add("gdStrToVar");
            break;
          case "StreamPeerBuffer.new":
            sets.streamPeerBufferHelper = true;
            sets.containerTypes.add("Variant");
            sets.containerValues.add("GdPackedByteArray");
            sets.containerValues.add("GdArray");
            sets.containerValues.add("variantInt");
            sets.containerValues.add("variantFloat");
            sets.containerValues.add("gdBytesToVar");
            break;
          case "JSON.stringify":
            sets.jsonStringifyHelper = true;
            sets.containerTypes.add("GdElement");
            sets.containerValues.add("gdJsonStringify");
            sets.containerValues.add("GdArray");
            sets.containerValues.add("GdDict");
            sets.runtimeValues.add("gdFormatFloat");
            break;
          case "JSON.parse_string":
            sets.containerValues.add("gdJsonParse");
            break;
          case "JSON.from_native":
          case "JSON.to_native":
            sets.jsonNativeHelper = true;
            sets.containerTypes.add("Variant");
            sets.containerTypes.add("GdElement");
            sets.runtimeValues.add("gdFormatFloat");
            sets.stringToIntHelper = true;
            sets.stringToFloatHelper = true;
            sets.untypedDictKeyHelpers = true;
            for (const name of [
              "variantNull",
              "variantInt",
              "variantFloat",
              "variantString",
              "variantBool",
              "GdArray",
              "GdDict",
              "GdVector2",
              "GdVector2i",
              "GdVector3",
              "GdVector3i",
              "GdVector4",
              "GdVector4i",
              "GdRect2",
              "GdRect2i",
              "GdColor",
              "GdPlane",
              "GdQuaternion",
              "GdPackedByteArray",
              "GdPackedInt32Array",
              "GdPackedInt64Array",
              "GdPackedFloat32Array",
              "GdPackedFloat64Array",
              "GdPackedStringArray",
              "GdPackedVector2Array",
              "GdPackedVector3Array",
              "GdPackedVector4Array",
              "GdPackedColorArray",
            ]) {
              sets.containerValues.add(name);
            }
            for (const kind of ["transform2d", "basis", "aabb", "transform3d", "projection"]) {
              sets.customMathKinds.add(kind);
            }
            break;
          case "Vector2":
          case "Vector2i":
          case "Vector3":
          case "Vector3i":
          case "Vector4":
          case "Vector4i":
          case "Plane":
          case "Quaternion":
          case "Rect2":
          case "Rect2i":
          case "Transform2D":
          case "Transform3D":
          case "Basis":
          case "AABB":
          case "Projection":
          case "Color":
            addMathClassImport(expression.container.mathKind, sets, true);
            break;
          case "Vector3.octahedron_decode":
            sets.containerValues.add("gdVector3OctahedronDecode");
            break;
          case "String.chr":
            sets.runtimeValues.add("gdStringChr");
            break;
          case "String.num":
            sets.runtimeValues.add("gdStringNum");
            break;
          case "String.num_int64":
            sets.runtimeValues.add("gdStringNumInt64");
            break;
          case "String.num_uint64":
            sets.runtimeValues.add("gdStringNumUint64");
            break;
          case "String.num_scientific":
            sets.runtimeValues.add("gdStringNumScientific");
            break;
          case "String.humanize_size":
            sets.runtimeValues.add("gdStringHumanizeSize");
            break;
          case "Vector2.from_angle":
            sets.containerValues.add("gdVector2FromAngle");
            break;
          case "len": {
            const argument = expression.args[0];
            if (argument?.type === "variant") {
              sets.variantLenHelper = true;
              sets.containerTypes.add("Variant");
            }
            break;
          }
          case "Quaternion.from_euler":
            sets.containerValues.add("gdQuaternionFromEuler");
            sets.containerValues.add("GdQuaternion");
            break;
          case "Basis.from_scale":
          case "Basis.from_euler":
          case "Basis.looking_at":
            sets.customMathKinds.add("basis");
            break;
          case "Projection.create_depth_correction":
          case "Projection.create_orthogonal":
          case "Projection.create_frustum":
          case "Projection.create_perspective":
          case "Projection.get_fovy":
          case "Projection.create_orthogonal_aspect":
          case "Projection.create_frustum_aspect":
          case "Projection.create_fit_aabb":
          case "Projection.create_perspective_hmd":
          case "Projection.create_for_hmd":
          case "Projection.create_light_atlas_rect":
            sets.customMathKinds.add("projection");
            sets.containerValues.add("GdVector2");
            sets.containerValues.add("GdVector4");
            break;
          case "Color.hex":
          case "Color.hex64":
          case "Color.html":
          case "Color.from_string":
          case "Color.from_rgba8":
          case "Color.html_is_valid":
          case "Color.from_hsv":
          case "Color.from_rgbe9995":
          case "Color.from_ok_hsl":
            sets.containerValues.add("GdColor");
            break;
          case "PackedStringArray":
          case "PackedInt32Array":
          case "PackedFloat32Array":
          case "PackedByteArray":
          case "PackedInt64Array":
          case "PackedFloat64Array":
          case "PackedVector2Array":
          case "PackedVector3Array":
          case "PackedVector4Array":
          case "PackedColorArray":
            sets.containerValues.add(packedClass(expression.container.packedKind));
            if (expression.args[0]?.type === "array" && expression.args[0]?.kind !== "mathList") {
              sets.containerValues.add("gdArrayValues");
            }
            break;
        }
      }
      break;
    case "arrayLiteral":
      sets.containerValues.add("GdArray");
      for (const item of expression.items) {
        if (expression.container.elementType === "variant" && item.type !== "variant") {
          addBoxHelper(item.type, sets);
        }
        collectExpressionHelpers(item, sets);
      }
      break;
    case "mathList":
      for (const item of expression.items) {
        collectExpressionHelpers(item, sets);
      }
      break;
    case "dictLiteral":
      sets.containerValues.add("GdDict");
      if (expression.container.keyType === "math" && expression.entries.length > 0) {
        const keyContainer = expression.container.keyContainer;
        if (keyContainer?.mathKind !== undefined) {
          sets.dictMathKeyEncodeKinds.add(keyContainer.mathKind);
          addTypeHelpers("math", keyContainer, sets);
        }
      }
      if (expression.container.keyType === "variant" && expression.entries.length > 0) {
        sets.untypedDictKeyHelpers = true;
      }
      if (expression.container.keyType === "packed") {
        sets.packedDictKeyHelper = true;
      }
      for (const entry of expression.entries) {
        if (expression.container.keyType === "variant" && entry.key.type !== "variant") {
          addBoxHelper(entry.key.type, sets);
        }
        collectExpressionHelpers(entry.key, sets);
        if (expression.container.valueType === "variant" && entry.value.type !== "variant") {
          addBoxHelper(entry.value.type, sets);
        }
        collectExpressionHelpers(entry.value, sets);
      }
      break;
    case "memberRef":
      if (expression.object.type === "variant") sets.variantMemberReadHelper = true;
      collectExpressionHelpers(expression.object, sets);
      break;
    case "index":
      addTypeHelpers(expression.type, expression.container, sets);
      if (expression.object.type === "variant") {
        sets.variantIndexReadHelper = true;
      }
      if (expression.object.type === "dict" && expression.object.container.keyType === "variant") {
        sets.untypedDictKeyHelpers = true;
        if (expression.index.type !== "variant") addBoxHelper(expression.index.type, sets);
      }
      if (expression.object.type === "dict" && expression.object.container.keyType === "packed") {
        sets.packedDictKeyHelper = true;
      }
      collectExpressionHelpers(expression.object, sets);
      collectExpressionHelpers(expression.index, sets);
      if (
        (expression.object.type === "array" || expression.object.type === "dict") &&
        (expression.type === "math" ||
          expression.type === "packed" ||
          expression.type === "array" ||
          expression.type === "dict")
      ) {
        sets.containerTypes.add("Variant");
        if (expression.type === "math" && expression.container.mathKind !== undefined) {
          sets.variantAsMathKinds.add(expression.container.mathKind);
        }
        if (expression.type === "packed" && expression.container.packedKind !== undefined) {
          sets.variantAsPackedKinds.add(expression.container.packedKind);
        }
        if (expression.type === "array") {
          sets.variantAsArrayHelper = true;
          sets.containerTypes.add("GdArray");
        }
        if (expression.type === "dict") {
          sets.variantAsDictionaryHelper = true;
          sets.containerTypes.add("GdDict");
        }
      }
      if (expression.object.type === "dict" && expression.object.container.valueType === "variant") {
        sets.dictGetVariantHelper = true;
        sets.containerTypes.add("GdDict");
        sets.containerTypes.add("Variant");
        sets.containerValues.add("variantNull");
      }
      if (expression.object.type === "dict" && expression.object.container.keyType === "math") {
        const keyContainer = expression.object.container.keyContainer;
        if (keyContainer?.mathKind !== undefined) {
          sets.dictMathKeyEncodeKinds.add(keyContainer.mathKind);
          addTypeHelpers("math", keyContainer, sets);
        }
      }
      break;
    case "memberCall":
      collectExpressionHelpers(expression.object, sets);
      for (const argument of expression.args) {
        collectExpressionHelpers(argument, sets);
      }
      if (expression.method === "create_tween") sets.tweenHelper = true;
      if (expression.object.type === "variant") {
        sets.containerTypes.add("Variant");
        if (expression.method !== "bind") {
          sets.variantMemberCallHelper = true;
        }
        if (expression.method === "put_var") {
          sets.streamPeerBufferVarHelper = true;
          sets.containerTypes.add("Variant");
          sets.containerValues.add("gdVarToBytes");
        }
        if (expression.method === "call_deferred") sets.deferredCallHelper = true;
        if (expression.method === "get_method_list") {
          sets.sceneMethodListHelper = true;
          sets.containerTypes.add("Variant");
          sets.containerValues.add("GdArray");
          sets.containerValues.add("GdDict");
          sets.containerValues.add("gdJsonParse");
          sets.containerValues.add("variantNull");
          sets.containerValues.add("variantInt");
          sets.containerValues.add("variantFloat");
          sets.containerValues.add("variantString");
          sets.containerValues.add("variantBool");
        }
        if (expression.method === "call" || (expression.method === "callv" && expression.args.length === 1)) {
          sets.callableResultHelper = true;
          sets.containerValues.add("variantInt");
          sets.containerValues.add("variantFloat");
          sets.containerValues.add("variantString");
          sets.containerValues.add("variantBool");
          sets.containerValues.add("variantNull");
        }
      }
      const elementUnboxMethod =
        expression.method === "front" ||
        expression.method === "back" ||
        expression.method === "pop_back" ||
        expression.method === "pop_front" ||
        expression.method === "pop_at" ||
        expression.method === "min" ||
        expression.method === "max" ||
        expression.method === "pick_random" ||
        expression.method === "map" ||
        expression.method === "all" ||
        expression.method === "any" ||
        expression.method === "filter" ||
        expression.method === "reduce" ||
        expression.method === "sort_custom" ||
        expression.method === "bsearch_custom";
      if (
        expression.object.type === "array" &&
        elementUnboxMethod &&
        (expression.object.container.elementType === "math" ||
          expression.object.container.elementType === "packed" ||
          expression.object.container.elementType === "array" ||
          expression.object.container.elementType === "dict")
      ) {
        const elementContainer = expression.object.container.elementContainer;
        addTypeHelpers(expression.object.container.elementType, elementContainer ?? EMPTY_CONTAINER, sets);
        sets.containerTypes.add("Variant");
        if (expression.object.container.elementType === "math" && elementContainer?.mathKind !== undefined) {
          sets.variantAsMathKinds.add(elementContainer.mathKind);
        }
        if (expression.object.container.elementType === "packed" && elementContainer?.packedKind !== undefined) {
          sets.variantAsPackedKinds.add(elementContainer.packedKind);
        }
        if (expression.object.container.elementType === "array") {
          sets.variantAsArrayHelper = true;
          sets.containerTypes.add("GdArray");
        }
        if (expression.object.container.elementType === "dict") {
          sets.variantAsDictionaryHelper = true;
          sets.containerTypes.add("GdDict");
        }
      }
      if (expression.object.type === "array") {
        const numericElementKind = expression.object.container.elementType;
        if (numericElementKind === "int" || numericElementKind === "float") {
          const numericPositions: Readonly<Record<string, readonly number[]>> = {
            append: [0],
            push_back: [0],
            push_front: [0],
            insert: [1],
            fill: [0],
            set: [1],
            has: [0],
            erase: [0],
            count: [0],
            rfind: [0],
            find: [0],
            bsearch: [0],
            bsearch_custom: [0],
          };
          const numericElementArgs = numericPositions[expression.method];
          if (numericElementArgs !== undefined) {
            for (const index of numericElementArgs) {
              const argument = expression.args[index];
              if (argument === undefined) continue;
              if (
                (numericElementKind === "float" && (argument.type === "int" || argument.type === "enum")) ||
                (numericElementKind === "int" && argument.type === "float")
              ) {
                sets.runtimeValues.add(numericElementKind === "float" ? "gdFloatFromInt" : "gdIntFromFloat");
              }
            }
          }
        }
        if (expression.method === "assign") {
          const sourceArg = expression.args[0];
          if (sourceArg?.type === "array") {
            const sourceType = sourceArg.container.elementType ?? "variant";
            const sourceContainer = sourceArg.container.elementContainer ?? EMPTY_CONTAINER;
            const targetType = expression.object.container.elementType ?? "variant";
            const targetContainer = expression.object.container.elementContainer ?? EMPTY_CONTAINER;
            if (!sameDictStorageType(sourceType, sourceContainer, targetType, targetContainer)) {
              const deps = dictConversionDeps(sets);
              convertDictValueArgument("$item", sourceType, sourceContainer, targetType, targetContainer, deps);
            }
            sets.containerValues.add("GdArray");
          }
        }
        if (expression.method === "duplicate_deep") {
          addDictDeepCopyDeps(sets);
        }
        if (expression.method === "hash") {
          sets.containerValues.add("gdHashValue");
        }
        if (expression.method === "map") {
          sets.containerValues.add("GdArray");
        }
        addTypeHelpers(expression.type, expression.container, sets);
        if (expression.type === "math" && expression.container.mathKind !== undefined) {
          sets.variantAsMathKinds.add(expression.container.mathKind);
          sets.containerTypes.add("Variant");
        }
        if (expression.type === "packed" && expression.container.packedKind !== undefined) {
          sets.variantAsPackedKinds.add(expression.container.packedKind);
          sets.containerTypes.add("Variant");
        }
        if (expression.type === "array" && expression.method === "reduce") {
          sets.variantAsArrayHelper = true;
          sets.containerTypes.add("GdArray");
          sets.containerTypes.add("Variant");
        }
        if (expression.type === "dict" && expression.method === "reduce") {
          sets.variantAsDictionaryHelper = true;
          sets.containerTypes.add("GdDict");
          sets.containerTypes.add("Variant");
        }
      }
      const arrayElementKind = expression.object.type === "array" ? expression.object.container.elementType : undefined;
      const boxedArrayElement =
        expression.object.type === "array" &&
        (arrayElementKind === "variant" ||
          arrayElementKind === "math" ||
          arrayElementKind === "packed" ||
          arrayElementKind === "array" ||
          arrayElementKind === "dict");
      if (expression.object.type === "array" && boxedArrayElement) {
        const positions: Readonly<Record<string, readonly number[]>> = {
          append: [0],
          push_back: [0],
          push_front: [0],
          insert: [1],
          fill: [0],
          has: [0],
          erase: [0],
          count: [0],
          rfind: [0],
          find: [0],
          bsearch: [0],
          bsearch_custom: [0],
        };
        const elementPositions = positions[expression.method];
        if (elementPositions !== undefined) {
          for (const index of elementPositions) {
            const argument = expression.args[index];
            if (argument !== undefined && argument.type !== "variant") {
              addBoxHelper(argument.type, sets);
            }
          }
        }
        if (
          expression.method === "has" ||
          expression.method === "erase" ||
          expression.method === "count" ||
          expression.method === "rfind" ||
          expression.method === "find" ||
          expression.method === "sort" ||
          expression.method === "min" ||
          expression.method === "max" ||
          expression.method === "bsearch"
        ) {
          if (arrayElementKind === "variant" || expression.method === "has" || expression.method === "erase" || expression.method === "count" || expression.method === "rfind" || expression.method === "find") {
            sets.variantArrayHelperKinds.add(expression.method);
            sets.containerTypes.add("Variant");
            sets.containerValues.add("GdArray");
            if (expression.method === "min" || expression.method === "max") {
              sets.containerValues.add("variantNull");
            }
          }
        }
        if (expression.method === "map") {
          const elementType = expression.container.elementType;
          if (elementType !== undefined && ["int", "float", "string", "bool", "null", "variant"].includes(elementType)) {
            sets.containerValues.add("GdArray");
          }
        }
        if (
          expression.method === "all" ||
          expression.method === "any" ||
          expression.method === "filter" ||
          expression.method === "sort_custom" ||
          expression.method === "bsearch_custom" ||
          expression.method === "find_custom" ||
          expression.method === "rfind_custom"
        ) {
          const callback = expression.method === "bsearch_custom" ? expression.args[1] : expression.args[0];
          if (callback?.type === "callable" && callback.container.callableReturn === "variant") {
            sets.variantTruthHelpers = true;
            sets.containerTypes.add("Variant");
          }
        }
      }
      if (expression.object.type === "array" && expression.method === "get_typed_script") {
        sets.containerTypes.add("Variant");
        sets.typedScriptHelper = true;
      }
      if (expression.object.type === "signal" && expression.method === "get_connections") {
        sets.containerValues.add("GdArray");
        sets.containerValues.add("GdDict");
        sets.containerValues.add("variantInt");
      }
      if (expression.object.type === "signal" && expression.method === "emit") {
        const params = expression.object.container.callableParams ?? [];
        for (let index = 0; index < expression.args.length; index += 1) {
          const argument = expression.args[index];
          if (argument !== undefined && params[index] === "variant" && argument.type !== "variant") {
            addBoxHelper(argument.type, sets);
          }
        }
      }
      if (expression.object.type === "dict") {
        const untypedKey = expression.object.container.keyType === "variant";
        const untypedValue = expression.object.container.valueType === "variant";
        const dictKeyType = expression.object.container.keyType;
        const dictKeyContainer = expression.object.container.keyContainer;
        const dictValueType = expression.object.container.valueType;
        if (
          dictKeyType === "packed" &&
          ["has", "erase", "get", "get_or_add", "set", "has_all", "keys", "find_key"].includes(expression.method)
        ) {
          sets.packedDictKeyHelper = true;
        }
        if (untypedKey && ["keys", "find_key"].includes(expression.method)) {
          sets.untypedDictBoxKeyHelper = true;
        }
        if (
          untypedKey &&
          ["has", "erase", "get", "get_or_add", "set", "has_all"].includes(expression.method)
        ) {
          sets.untypedDictKeyHelpers = true;
        }
        if (
          (dictKeyType === "int" || dictKeyType === "enum") &&
          expression.args[0]?.type === "float" &&
          ["has", "erase", "get", "get_or_add", "set"].includes(expression.method)
        ) {
          sets.runtimeValues.add("gdIntFromFloat");
        }
        if (dictKeyType === "packed" && expression.method === "has_all") {
          const kind = dictKeyContainer?.packedKind;
          if (kind !== undefined && dictKeyContainer !== undefined) {
            sets.variantAsPackedKinds.add(kind);
            sets.containerTypes.add("Variant");
            addTypeHelpers("packed", dictKeyContainer, sets);
          }
        }
        if (dictKeyType === "math" && dictKeyContainer?.mathKind !== undefined) {
          const kind = dictKeyContainer.mathKind;
          if (
            expression.method === "has" ||
            expression.method === "erase" ||
            expression.method === "get" ||
            expression.method === "get_or_add" ||
            expression.method === "has_all"
          ) {
            sets.dictMathKeyEncodeKinds.add(kind);
            addTypeHelpers("math", dictKeyContainer, sets);
            if (expression.method === "has_all") {
              sets.variantAsMathKinds.add(kind);
              sets.containerTypes.add("Variant");
            }
          }
          if (expression.method === "keys" || expression.method === "find_key") {
            sets.dictMathKeyDecodeKinds.add(kind);
            addMathClassImport(kind, sets, true);
          }
        }
        if (
          dictValueType === "math" ||
          dictValueType === "packed" ||
          dictValueType === "array" ||
          dictValueType === "dict"
        ) {
          const valueContainer = expression.object.container.valueContainer;
          addTypeHelpers(dictValueType, valueContainer ?? EMPTY_CONTAINER, sets);
          sets.containerTypes.add("Variant");
          if (dictValueType === "math" && valueContainer?.mathKind !== undefined) {
            sets.variantAsMathKinds.add(valueContainer.mathKind);
          }
          if (dictValueType === "packed" && valueContainer?.packedKind !== undefined) {
            sets.variantAsPackedKinds.add(valueContainer.packedKind);
          }
          if (dictValueType === "array") {
            sets.variantAsArrayHelper = true;
            sets.containerTypes.add("GdArray");
          }
          if (dictValueType === "dict") {
            sets.variantAsDictionaryHelper = true;
            sets.containerTypes.add("GdDict");
          }
          if (expression.method === "get") {
            sets.dictGetVariantHelper = true;
            sets.containerTypes.add("GdDict");
            sets.containerValues.add("variantNull");
          }
        }
        if (untypedKey && expression.method === "keys") {
          sets.untypedDictBoxKeyHelper = true;
        }
        if (untypedValue && expression.method === "get") {
          sets.dictGetVariantHelper = true;
          sets.containerTypes.add("Variant");
          sets.containerTypes.add("GdDict");
          sets.containerValues.add("variantNull");
          const fallback = expression.args[1];
          if (fallback !== undefined && fallback.type !== "variant") {
            addBoxHelper(fallback.type, sets);
          }
        }
        if (untypedValue) {
          const valueArgument =
            expression.method === "get" || expression.method === "get_or_add"
              ? expression.args[1]
              : expression.method === "find_key"
                ? expression.args[0]
                : undefined;
          if (valueArgument?.type === "class") {
            sets.godotObjectFormatHelper = true;
          }
        }
        if (expression.method === "hash") {
          sets.containerValues.add("gdHashValue");
          if (dictKeyType === "math" && dictKeyContainer?.mathKind !== undefined) {
            sets.dictMathKeyDecodeKinds.add(dictKeyContainer.mathKind);
            addMathClassImport(dictKeyContainer.mathKind, sets);
            sets.containerValues.add("GdDict");
          }
        }
        if (expression.method === "sort" && dictKeyType === "math" && dictKeyContainer?.mathKind !== undefined) {
          const kind = dictKeyContainer.mathKind;
          if (["vector2", "vector2i", "vector3", "vector3i", "vector4", "vector4i"].includes(kind)) {
            sets.dictMathKeyDecodeKinds.add(kind);
            addMathClassImport(kind, sets, true);
          }
        }
        if (expression.method === "get_typed_key_script" || expression.method === "get_typed_value_script") {
          sets.containerTypes.add("Variant");
          sets.typedScriptHelper = true;
        }
        if (expression.method === "set") {
          const keyArg = expression.args[0];
          const valueArg = expression.args[1];
          if (keyArg !== undefined && valueArg !== undefined) {
            const deps = dictConversionDeps(sets);
            convertDictKeyArgument(
              "$k",
              keyArg.type,
              keyArg.container,
              dictKeyType ?? "variant",
              dictKeyContainer,
              deps,
            );
            convertDictValueArgument(
              "$v",
              valueArg.type,
              valueArg.container,
              dictValueType ?? "variant",
              expression.object.container.valueContainer,
              deps,
            );
          }
        }
        if (expression.method === "assign" && expression.args[0]?.type === "dict") {
          const sourceArg = expression.args[0];
          const deps = dictConversionDeps(sets);
          convertDictKeyStorage(
            "key",
            sourceArg.container.keyType ?? "variant",
            sourceArg.container.keyContainer,
            dictKeyType ?? "variant",
            dictKeyContainer,
            deps,
          );
          convertDictValueStorage(
            "value",
            sourceArg.container.valueType ?? "variant",
            sourceArg.container.valueContainer,
            dictValueType ?? "variant",
            expression.object.container.valueContainer,
            deps,
          );
        }
        if (
          (expression.method === "merge" || expression.method === "merged") &&
          (untypedKey || untypedValue) &&
          expression.args[0]?.type === "dict"
        ) {
          const sourceArg = expression.args[0];
          const deps = dictConversionDeps(sets);
          convertDictKeyStorage(
            "$key",
            sourceArg.container.keyType ?? "variant",
            sourceArg.container.keyContainer,
            dictKeyType ?? "variant",
            dictKeyContainer,
            deps,
          );
          convertDictValueStorage(
            "$v",
            sourceArg.container.valueType ?? "variant",
            sourceArg.container.valueContainer,
            dictValueType ?? "variant",
            expression.object.container.valueContainer,
            deps,
          );
        }
        if (expression.method === "find_key" && (untypedValue || untypedKey)) {
          if (untypedValue) addVariantDeepEqualsDeps(sets);
          if (untypedKey) {
            sets.untypedDictBoxKeyHelper = true;
          }
          sets.containerValues.add("variantNull");
        }
        if (expression.method === "get_or_add" && untypedValue) {
          sets.containerTypes.add("Variant");
          const defaultArg = expression.args[1];
          if (defaultArg === undefined) {
            sets.containerValues.add("variantNull");
          } else if (defaultArg.type !== "variant") {
            addBoxHelper(defaultArg.type, sets);
          }
        }
        if (expression.method === "recursive_equal" && (untypedKey || untypedValue)) {
          addVariantDeepEqualsDeps(sets);
        }
        const boxedValueCollector =
          untypedValue ||
          dictValueType === "math" ||
          dictValueType === "packed" ||
          dictValueType === "array" ||
          dictValueType === "dict";
        if (expression.method === "duplicate_deep" && boxedValueCollector) {
          addDictDeepCopyDeps(sets);
        }
        if (expression.method === "duplicate" && boxedValueCollector) {
          const arg = expression.args[0];
          if (arg !== undefined && !(arg.kind === "boolLiteral" && arg.value === false)) {
            addDictDeepCopyDeps(sets);
          }
        }
      }
      if (expression.object.type === "callable" && expression.method === "get_bound_arguments") {
        sets.containerValues.add("GdArray");
      }
      if (expression.object.type === "callable" && expression.method === "hash") {
        sets.callableHashHelper = true;
      }
      if (
        (expression.object.type === "callable" || expression.object.type === "signal") &&
        expression.method === "get_object"
      ) {
        sets.godotObjectFormatHelper = true;
        sets.containerTypes.add("Variant");
        sets.containerValues.add("variantNull");
      }
      if (
        (expression.object.type === "callable" || expression.object.type === "signal") &&
        expression.method === "get_object_id"
      ) {
        sets.godotObjectIdHelper = true;
      }
      if (expression.object.type === "nodePath") {
        sets.nodePathHelpers = true;
        if (expression.method === "hash") sets.nodePathHashHelper = true;
      }
      if (expression.object.type === "string" || expression.object.type === "stringName") {
        const helpers: Record<string, string> = {
          to_upper: "gdStringUpper",
          to_lower: "gdStringLower",
          substr: "gdStringSubstr",
          replace: "gdStringReplace",
          find: "gdStringFind",
          contains: "gdStringContains",
          begins_with: "gdStringBeginsWith",
          ends_with: "gdStringEndsWith",
          count: "gdStringCount",
          countn: "gdStringCountN",
          rfind: "gdStringRfind",
          rfindn: "gdStringRfindN",
          get_slice: "gdStringGetSlice",
          get_slice_count: "gdStringGetSliceCount",
          trim_prefix: "gdStringTrimPrefix",
          trim_suffix: "gdStringTrimSuffix",
          left: "gdStringLeft",
          right: "gdStringRight",
          lpad: "gdStringLpad",
          rpad: "gdStringRpad",
          strip_edges: "gdStringStripEdges",
          lstrip: "gdStringLstrip",
          rstrip: "gdStringRstrip",
          pad_zeros: "gdStringPadZeros",
          repeat: "gdStringRepeat",
          reverse: "gdStringReverse",
          is_empty: "gdStringIsEmpty",
          join: "gdStringJoin",
          split_floats: "gdStringSplitFloats",
          hex_decode: "gdStringHexDecode",
          to_utf8_buffer: "gdStringToUtf8Buffer",
          to_multibyte_char_buffer: "gdStringToUtf8Buffer",
          uri_encode: "gdStringUriEncode",
          uri_decode: "gdStringUriDecode",
          md5_buffer: "gdStringMd5Bytes",
          md5_text: "gdStringMd5Text",
          sha1_buffer: "gdStringSha1Bytes",
          sha1_text: "gdStringSha1Text",
          sha256_buffer: "gdStringSha256Bytes",
          sha256_text: "gdStringSha256Text",
          hash: "gdStringHash",
          hex_to_int: "gdStringHexToInt",
          bin_to_int: "gdStringBinToInt",
          is_valid_hex_number: "gdStringIsValidHexNumber",
          to_ascii_buffer: "gdStringToAsciiBuffer",
          to_utf16_buffer: "gdStringToUtf16Buffer",
          to_utf32_buffer: "gdStringToUtf32Buffer",
          to_wchar_buffer: "gdStringToWcharBuffer",
          to_camel_case: "gdStringToCamelCase",
          to_pascal_case: "gdStringToPascalCase",
          to_snake_case: "gdStringToSnakeCase",
          to_kebab_case: "gdStringToKebabCase",
          capitalize: "gdStringCapitalize",
          is_valid_int: "gdStringIsValidInt",
          is_valid_float: "gdStringIsValidFloat",
          c_escape: "gdStringCEscape",
          c_unescape: "gdStringCUnescape",
          json_escape: "gdStringJsonEscape",
          xml_escape: "gdStringXmlEscape",
          xml_unescape: "gdStringXmlUnescape",
          strip_escapes: "gdStringStripEscapes",
          containsn: "gdStringContainsN",
          findn: "gdStringFindN",
          replacen: "gdStringReplaceN",
          rsplit: "gdStringRsplit",
          get_slicec: "gdStringGetSliceC",
          erase: "gdStringErase",
          insert: "gdStringInsert",
          remove_char: "gdStringRemoveChar",
          remove_chars: "gdStringRemoveChars",
          replace_char: "gdStringReplaceChar",
          replace_chars: "gdStringReplaceChars",
          unicode_at: "gdStringUnicodeAt",
          match: "gdStringMatch",
          matchn: "gdStringMatch",
          bigrams: "gdStringBigrams",
          dedent: "gdStringDedent",
          indent: "gdStringIndent",
          is_subsequence_of: "gdStringIsSubsequenceOf",
          is_subsequence_ofn: "gdStringIsSubsequenceOf",
          similarity: "gdStringSimilarity",
          get_base_dir: "gdStringGetBaseDir",
          get_basename: "gdStringGetBasename",
          get_extension: "gdStringGetExtension",
          get_file: "gdStringGetFile",
          path_join: "gdStringPathJoin",
          simplify_path: "gdStringSimplifyPath",
          is_absolute_path: "gdStringIsAbsolutePath",
          is_relative_path: "gdStringIsRelativePath",
          validate_node_name: "gdStringValidateNodeName",
          validate_filename: "gdStringValidateFilename",
          is_valid_filename: "gdStringIsValidFilename",
          is_valid_ascii_identifier: "gdStringIsValidAsciiIdentifier",
          is_valid_identifier: "gdStringIsValidAsciiIdentifier",
          is_valid_html_color: "gdStringIsValidHtmlColor",
          uri_file_decode: "gdStringUriFileDecode",
          is_valid_unicode_identifier: "gdStringIsValidUnicodeIdentifier",
          is_valid_ip_address: "gdStringIsValidIpAddress",
          casecmp_to: "gdStringCaseCompareTo",
          nocasecmp_to: "gdStringCaseCompareTo",
          naturalcasecmp_to: "gdStringNaturalCompare",
          naturalnocasecmp_to: "gdStringNaturalCompare",
          filecasecmp_to: "gdStringNaturalCompare",
          filenocasecmp_to: "gdStringNaturalCompare",
        };
        const helper = helpers[expression.method];
        if (helper !== undefined) sets.runtimeValues.add(helper);
        if (expression.method === "format") sets.containerValues.add("gdStringFormat");
        if (expression.method === "pad_decimals") sets.padDecimalsHelper = true;
        if (expression.method === "to_int") sets.stringToIntHelper = true;
        if (expression.method === "to_float") sets.stringToFloatHelper = true;
        if (expression.method === "rsplit" || expression.method === "bigrams") sets.containerValues.add("GdPackedStringArray");
        if (expression.method === "split") sets.containerValues.add("GdArray");
        if (expression.method === "split_floats") sets.containerValues.add("GdPackedFloat64Array");
        if (
          expression.method === "hex_decode" ||
          expression.method === "to_utf8_buffer" ||
          expression.method === "to_ascii_buffer" ||
          expression.method === "to_utf16_buffer" ||
          expression.method === "to_utf32_buffer" ||
          expression.method === "to_wchar_buffer" ||
          expression.method === "md5_buffer" ||
          expression.method === "sha1_buffer" ||
          expression.method === "sha256_buffer"
        ) {
          sets.containerValues.add("GdPackedByteArray");
        }
      }
      if (expression.object.type === "dict" && expression.method === "keys") {
        sets.containerValues.add("GdArray");
      }
      if (expression.object.type === "packed" && expression.type === "packed") {
        addTypeHelpers(expression.type, expression.container, sets);
      }
      if (
        expression.object.type === "packed" &&
        expression.object.container.packedKind === "byte" &&
        (expression.method === "compress" || expression.method === "decompress" || expression.method === "decompress_dynamic")
      ) {
        sets.compressionHelpers = true;
        sets.containerValues.add("GdPackedByteArray");
      }
      if (expression.object.type === "math") {
        addTypeHelpers(expression.type, expression.container, sets);
        if (expression.method === "get_support" && expression.object.container.mathKind === "rect2") {
          sets.containerValues.add("GdVector2");
        }
      }
      if (expression.object.type === "file" && expression.method === "get_csv_line") {
        sets.containerValues.add("GdPackedStringArray");
      }
      if (
        expression.object.type === "file" &&
        [
          "get_8",
          "get_16",
          "get_32",
          "get_64",
          "get_half",
          "get_float",
          "get_double",
          "get_real",
          "get_buffer",
          "store_8",
          "store_16",
          "store_32",
          "store_64",
          "store_half",
          "store_float",
          "store_double",
          "store_real",
          "store_buffer",
          "is_big_endian",
          "set_big_endian",
        ].includes(expression.method)
      ) {
        sets.fileBinaryHelper = true;
        sets.runtimeTypes.add("GdFileHandle");
        sets.containerValues.add("GdPackedByteArray");
        sets.runtimeValues.add("gdStringToUtf8Buffer");
      }
      if (expression.object.type === "file" && (expression.method === "get_var" || expression.method === "store_var")) {
        sets.fileVarHelper = true;
        sets.fileBinaryHelper = true;
        sets.runtimeTypes.add("GdFileHandle");
        sets.containerTypes.add("Variant");
        sets.containerValues.add("GdPackedByteArray");
        sets.containerValues.add("gdVarToBytes");
        sets.containerValues.add("gdBytesToVar");
        sets.runtimeValues.add("gdStringToUtf8Buffer");
      }
      if (
        expression.object.type === "file" &&
        (expression.method === "get_pascal_string" || expression.method === "store_pascal_string")
      ) {
        sets.filePascalHelper = true;
        sets.fileBinaryHelper = true;
        sets.runtimeTypes.add("GdFileHandle");
        sets.containerValues.add("GdPackedByteArray");
        sets.runtimeValues.add("gdStringToUtf8Buffer");
      }
      if (expression.object.type === "dir" && (expression.method === "get_files" || expression.method === "get_directories")) {
        sets.containerValues.add("GdPackedStringArray");
      }
      if (expression.object.type === "dir") {
        if (expression.method === "copy") {
          sets.dirAccessHelper = true;
        } else if (
          [
            "list_dir_begin",
            "get_next",
            "current_is_dir",
            "list_dir_end",
            "get_files",
            "get_directories",
            "get_include_hidden",
            "set_include_hidden",
            "get_include_navigational",
            "set_include_navigational",
          ].includes(expression.method)
        ) {
          sets.dirIterationHelper = true;
          sets.dirHandleHelper = true;
        } else {
          sets.dirHandleHelper = true;
        }
        if (expression.method === "change_dir") {
          sets.dirChangeHelper = true;
          sets.dirHandleHelper = true;
        }
        if (expression.method === "is_equivalent") sets.runtimeValues.add("gdStringSimplifyPath");
        if (sets.dirHandleHelper) sets.runtimeTypes.add("GdDirHandle");
      }
      const castMethods: readonly string[] = [
        "front",
        "back",
        "pop_back",
        "pop_front",
        "min",
        "max",
        "slice",
        "duplicate",
        "filter",
        "map",
        "find_key",
        "values",
        "get",
        "pick_random",
        "get_or_add",
        "merged",
        "duplicate_deep",
      ];
      if (castMethods.includes(expression.method)) {
        addTypeHelpers(expression.type, expression.container, sets);
      }
      break;
    case "lambda":
      addTypeHelpers(expression.returnType, expression.returnContainer, sets);
      for (const param of expression.params) {
        addTypeHelpers(param.type, param.container, sets);
        if (param.defaultValue !== undefined) collectExpressionHelpers(param.defaultValue, sets);
      }
      for (const capture of expression.captures ?? []) {
        addTypeHelpers(capture.type, capture.container, sets);
      }
      if (expression.params.some((param) => param.rest === true)) sets.containerValues.add("GdArray");
      collectStatementHelpers(expression.body, sets);
      break;
    case "callableRef":
      if (expression.receiver !== undefined) {
        collectExpressionHelpers(expression.receiver, sets);
      } else {
        sets.scriptSelfHelper = true;
      }
      for (const param of expression.params) {
        addTypeHelpers(param.type, param.container, sets);
        if (param.defaultValue !== undefined) collectExpressionHelpers(param.defaultValue, sets);
      }
      break;
    case "box":
      addBoxHelper(expression.sourceType, sets);
      collectExpressionHelpers(expression.value, sets);
      break;
    case "convert":
      sets.runtimeValues.add(expression.type === "float" ? "gdFloatFromInt" : "gdIntFromFloat");
      collectExpressionHelpers(expression.value, sets);
      break;
    case "copy":
      collectExpressionHelpers(expression.value, sets);
      break;
    case "unary":
      if (expression.op === "~") {
        sets.runtimeValues.add("gdIntFromFloat");
      }
      if (expression.operand.type === "variant") {
        if (expression.op === "not") {
          sets.variantTruthHelpers = true;
          sets.containerTypes.add("Variant");
        } else if (expression.op === "-" || expression.op === "~") {
          sets.variantArithOps.add(expression.op === "-" ? "neg" : "bitnot");
          sets.containerTypes.add("Variant");
          sets.containerValues.add("variantInt");
          sets.containerValues.add("variantFloat");
        }
      }
      collectExpressionHelpers(expression.operand, sets);
      break;
    case "binary":
      if (expression.op === "%" && (expression.left.type === "string" || expression.left.type === "stringName")) {
        if (expression.left.kind === "stringLiteral") {
          const segments = parseStringFormat(expression.left.value, expression.span);
          const specs = segments.filter(
            (segment): segment is Extract<FormatSegment, { kind: "spec" }> => segment.kind === "spec",
          );
          const args = formatArgumentExpressions(expression.right, specs.length, expression.span);
          let argIndex = 0;
          for (const spec of specs) {
            const arg = args[argIndex];
            argIndex += 1;
            if (arg === undefined) {
              continue;
            }
            if (spec.conversion === "s") {
              addValueArgumentHelpers(arg, sets);
            } else if (spec.conversion === "d") {
              sets.runtimeValues.add("gdFmtInt");
            } else if (spec.conversion === "f") {
              sets.runtimeValues.add("gdFmtFloat");
            } else if (spec.conversion === "x" || spec.conversion === "X" || spec.conversion === "o") {
              sets.runtimeValues.add("gdFmtRadix");
            } else if (spec.conversion === "c") {
              sets.runtimeValues.add("gdFmtChar");
            }
            if (spec.width !== undefined) sets.runtimeValues.add("gdFmtPad");
            collectExpressionHelpers(arg, sets);
          }
        } else {
          sets.variantFormatHelpers = true;
          const right = expression.right;
          if (right.type === "array" && right.kind === "arrayLiteral") {
            for (const item of right.items) {
              if (item.type !== "variant") {
                addBoxHelper(item.type, sets);
              }
              collectExpressionHelpers(item, sets);
            }
          } else if (right.type !== "array") {
            if (right.type !== "variant") {
              addBoxHelper(right.type, sets);
            }
            collectExpressionHelpers(right, sets);
          } else {
            collectExpressionHelpers(right, sets);
          }
        }
        break;
      }
      if (
        (expression.op === "==" || expression.op === "!=") &&
        expression.left.type === expression.right.type &&
        (expression.left.type === "array" || expression.left.type === "dict") &&
        deepComparableContainer(expression.left.type, expression.left.container) &&
        deepComparableContainer(expression.right.type, expression.right.container)
      ) {
        addVariantDeepEqualsDeps(sets);
      }
      if (
        ["==", "!=", "<", "<=", ">", ">="].includes(expression.op) &&
        (expression.left.type === "variant" || expression.right.type === "variant")
      ) {
        if (expression.op === "==" || expression.op === "!=") {
          sets.variantEqualsValueHelper = true;
        } else {
          sets.variantOrderHelper = true;
        }
        sets.containerTypes.add("Variant");
        if (expression.left.type !== "variant") {
          addBoxHelper(expression.left.type, sets);
        }
        if (expression.right.type !== "variant") {
          addBoxHelper(expression.right.type, sets);
        }
      }
      if (
        (expression.op === "and" || expression.op === "or") &&
        (expression.left.type === "variant" || expression.right.type === "variant")
      ) {
        if (expression.left.type === "variant" || expression.right.type === "variant") {
          sets.variantTruthHelpers = true;
          sets.containerTypes.add("Variant");
        }
      }
      if (
        (expression.op === "in" || expression.op === "not in") &&
        (expression.left.type === "variant" || expression.right.type === "variant")
      ) {
        sets.variantInHelpers = true;
        sets.containerTypes.add("Variant");
        sets.containerTypes.add("GdVector2");
        sets.containerTypes.add("GdVector3");
        sets.containerTypes.add("GdVector4");
        sets.containerTypes.add("GdColor");
        sets.containerValues.add("variantInt");
        sets.containerValues.add("variantFloat");
        sets.containerValues.add("variantString");
        if (expression.left.type !== "variant") {
          addBoxHelper(expression.left.type, sets);
        }
        if (expression.right.type !== "variant") {
          addBoxHelper(expression.right.type, sets);
        }
      }
      if (expression.op === "as" && expression.left.type === "int" && expression.right.type === "float") {
        sets.runtimeValues.add("gdFloatFromInt");
      }
      if (expression.op === "as" && expression.left.type === "float" && expression.right.type === "int") {
        sets.runtimeValues.add("gdIntFromFloat");
      }
      if ((expression.op === "is" || expression.op === "as") && expression.left.type === "variant" && expression.right.type !== "class") {
        sets.containerTypes.add("Variant");
        if (expression.op === "is") {
          const target = expression.right;
          let typedContainer = false;
          if (target.type === "array") {
            const elementType = target.container.elementType;
            typedContainer = elementType !== undefined && elementType !== "variant";
          } else if (target.type === "dict") {
            const valueType = target.container.valueType;
            typedContainer = valueType !== undefined && valueType !== "variant";
          }
          if (typedContainer) {
            if (target.type === "array") {
              sets.variantIsTypedArrayHelper = true;
            } else if (target.type === "dict") {
              sets.variantIsTypedDictHelper = true;
            }
          } else {
            sets.variantTypeCodeHelper = true;
            sets.containerValues.add("variantTypeCode");
          }
        } else {
          sets.invalidCastHelper = true;
          const target = expression.right;
          if (target.type === "array") {
            sets.variantAsArrayHelper = true;
            sets.containerTypes.add("GdArray");
          } else if (target.type === "dict") {
            sets.variantAsDictionaryHelper = true;
            sets.containerTypes.add("GdDict");
          } else if (target.type === "int") {
            sets.variantAsIntHelper = true;
          } else if (target.type === "float") {
            sets.variantAsFloatHelper = true;
          } else if (target.type === "string") {
            sets.variantAsStringHelper = true;
          } else if (target.type === "stringName") {
            sets.variantAsStringNameHelper = true;
          } else if (target.type === "nodePath") {
            sets.variantAsNodePathHelper = true;
          } else if (target.type === "bool") {
            sets.variantAsBoolHelper = true;
          } else if (target.type === "math" && target.container.mathKind !== undefined) {
            sets.variantAsMathKinds.add(target.container.mathKind);
            addTypeHelpers(target.type, target.container, sets);
          } else if (target.type === "packed" && target.container.packedKind !== undefined) {
            sets.variantAsPackedKinds.add(target.container.packedKind);
            addTypeHelpers(target.type, target.container, sets);
          } else if (target.type === "signal") {
            sets.signalType = true;
          } else if (target.container.rid === true) {
            sets.variantTypeCodeHelper = true;
            sets.containerValues.add("variantTypeCode");
          }
        }
      }
      if ((expression.op === "in" || expression.op === "not in") && expression.right.type === "string") {
        sets.runtimeValues.add("gdStringContains");
      }
      if (
        (expression.op === "**" && expression.left.type === "int" && expression.right.type === "int") ||
        ((expression.op === "&" ||
          expression.op === "|" ||
          expression.op === "^" ||
          expression.op === "<<" ||
          expression.op === ">>") &&
          expression.type !== "variant")
      ) {
        sets.runtimeValues.add("gdIntFromFloat");
      }
      if (expression.type === "variant") {
        if (expression.op === "+") {
          sets.containerValues.add("variantAdd");
        } else if (
          expression.op === "-" ||
          expression.op === "*" ||
          expression.op === "/" ||
          expression.op === "%" ||
          expression.op === "**" ||
          expression.op === "&" ||
          expression.op === "|" ||
          expression.op === "^" ||
          expression.op === "<<" ||
          expression.op === ">>"
        ) {
          const arithOp =
            expression.op === "-"
              ? "sub"
              : expression.op === "*"
                ? "mul"
                : expression.op === "/"
                  ? "div"
                  : expression.op === "%"
                    ? "mod"
                    : expression.op === "**"
                      ? "pow"
                      : "bitwise";
          sets.variantArithOps.add(arithOp);
          sets.containerTypes.add("Variant");
          sets.containerValues.add("variantInt");
          sets.containerValues.add("variantFloat");
        }
        for (const operand of [expression.left, expression.right]) {
          if (operand.type !== "variant") {
            addBoxHelper(operand.type, sets);
          }
          collectExpressionHelpers(operand, sets);
        }
      } else {
        if (expression.left.type === "int" && expression.right.type === "int") {
          const helpers: Record<string, string> = { "+": "gdIntAdd", "-": "gdIntSub", "*": "gdIntMul", "/": "gdIntDiv" };
          const helper = helpers[expression.op];
          if (helper !== undefined) {
            sets.runtimeValues.add(helper);
          }
        }
        collectExpressionHelpers(expression.left, sets);
        collectExpressionHelpers(expression.right, sets);
      }
      break;
    case "ternary":
      if (expression.condition.type === "variant") {
        sets.variantTruthHelpers = true;
        sets.containerTypes.add("Variant");
      }
      collectExpressionHelpers(expression.condition, sets);
      collectExpressionHelpers(expression.whenTrue, sets);
      collectExpressionHelpers(expression.whenFalse, sets);
      break;
    case "intLiteral":
      if (expression.bigValue !== undefined) sets.int64Literal = true;
      break;
    case "floatLiteral":
    case "stringLiteral":
    case "boolLiteral":
    case "nullLiteral":
    case "variableRef":
      break;
  }
}

