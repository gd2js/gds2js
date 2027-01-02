import { emitHashExpression, varToStrKind } from "./builtins.ts";
import { emitDictionaryKey, emitExpression } from "./expressions.ts";
import {
  EMPTY_CONTAINER,
  asType,
  convertDictKeyArgument,
  convertDictKeyStorage,
  convertDictValueArgument,
  convertDictValueStorage,
  customMathVariantInfo,
  elementKind,
  elementTypeSignature,
  emitType,
  godotTypeCode,
  int64LiteralEnabled,
  sameDictStorageType,
  storageElementKind,
  tagArrayExpression,
  tagDictExpression,
} from "./type-mapping.ts";
import { emitVariantOperand } from "./values.ts";
import { UnsupportedError } from "@gd2js/common";
import type { ContainerTypeInfo, IrExpression, IrType } from "@gd2js/ir";
const BOXED_STORAGE_TYPES: readonly IrType[] = ["math", "packed", "array", "dict"];
const COMPLEX_STORAGE_TYPES: readonly IrType[] = [
  "math",
  "packed",
  "array",
  "dict",
  "class",
  "callable",
  "signal",
];

function isBoxedStorageType(type: IrType | undefined): boolean {
  return type !== undefined && BOXED_STORAGE_TYPES.includes(type);
}

function isComplexStorageType(type: IrType | undefined): boolean {
  return type !== undefined && COMPLEX_STORAGE_TYPES.includes(type);
}

function dictBuiltinTypeCode(type: IrType | undefined, container: ContainerTypeInfo | undefined): number {
  if (type === undefined) return 0;
  if (type === "class" || type === "file" || type === "dir") return 24;
  if (type === "callable") return 25;
  if (type === "signal") return 26;
  if (type === "enum") return 2;
  return godotTypeCode(type, container ?? EMPTY_CONTAINER) ?? 0;
}

function dictClassNameForTyping(type: IrType | undefined): string {
  if (type === "class") return "RefCounted";
  if (type === "file" || type === "dir") return "RefCounted";
  return "";
}

function emitStorageUnbox(raw: string, type: IrType | undefined, container: ContainerTypeInfo | undefined): string {
  if (type === undefined || type === "variant") return raw;
  if (isBoxedStorageType(type)) {
    return unboxVariantValue(raw, type, container ?? EMPTY_CONTAINER);
  }
  return raw;
}

function emitStorageBox(raw: string, type: IrType | undefined, container: ContainerTypeInfo | undefined): string {
  switch (type) {
    case "math": {
      const kind = container?.mathKind ?? "";
      const custom = customMathVariantInfo(kind);
      if (custom !== undefined) {
        return `({ kind: "json", printValue: (${raw}).toPrintString(), jsonValue: "null", rawValue: null, $variantType: ${JSON.stringify(custom.variantType)}, $typeCode: ${String(custom.typeCode)}, ${custom.field}: ${raw} } as never)`;
      }
      return `({ kind: "${kind}" as const, value: ${raw} })`;
    }
    case "packed":
      return `({ kind: "packed" as const, packedKind: "${container?.packedKind ?? ""}", value: ${raw} })`;
    case "array":
      return `({ kind: "array" as const, value: ${raw} })`;
    case "dict":
      return `({ kind: "dict" as const, value: ${raw} })`;
    default:
      return raw;
  }
}

function unboxVariantValue(raw: string, type: IrType, container: ContainerTypeInfo): string {
  if (type === "math") {
    return `variantAsMath_${container.mathKind ?? ""}((${raw}) as never as Variant)`;
  }
  if (type === "packed") {
    return `variantAsPacked_${container.packedKind ?? ""}((${raw}) as never as Variant)`;
  }
  if (type === "class" || type === "callable" || type === "signal") {
    return `((${raw}) as never as ${emitType(type, container)})`;
  }
  if (type === "array") {
    return `variantAsArray((${raw}) as never as Variant)`;
  }
  if (type === "dict") {
    return `variantAsDictionary((${raw}) as never as Variant)`;
  }
  return asType(raw, type, container);
}
export function emitMemberCall(expression: Extract<IrExpression, { kind: "memberCall" }>): string {
  const object = emitExpression(expression.object);
  const method = expression.method;
  const tweenArgMethod =
    method.startsWith("tween_") ||
    [
      "custom_step",
      "bind_node",
      "set_process_mode",
      "set_pause_mode",
      "set_ignore_time_scale",
      "set_parallel",
      "set_loops",
      "set_speed_scale",
      "set_trans",
      "set_ease",
      "from",
      "set_delay",
      "set_custom_interpolator",
      "set_shader_parameter",
      "interpolate_value",
    ].includes(method);
  const args = expression.args.map((argument, index) => {
    if (method === "set_value" && index === 2 && (argument.type === "stringName" || argument.type === "nodePath")) {
      return `({ $cfStringKind: ${JSON.stringify(argument.type)}, value: ${emitExpression(argument)} } as never as object)`;
    }
    if (tweenArgMethod) return emitVariantOperand(argument);
    return emitExpression(argument);
  });
  const first = args[0] ?? "";
  const second = args[1] ?? "";
  if (expression.object.type === "variant") {
    const extract = `(() => { const $v = (${object}) as never as { $variantType?: string; $callable?: object }; if ($v.$variantType === "callable" && $v.$callable !== undefined) return $v.$callable; throw new Error("Invalid call on non-Callable Variant"); })()`;
    if (method === "call") {
      const callArgs = expression.args.map((argument) => `(${emitExpression(argument)} as never)`).join(", ");
      const memberArgs = args.length === 0 ? "" : `, ${args.join(", ")}`;
      return `(() => { const $receiver = ${object}; const $v = $receiver as never as { $variantType?: string; $callable?: object }; if ($v.$variantType === "callable" && $v.$callable !== undefined) return boxCallableResult((($v.$callable) as never as (...args: never[]) => object | number | string | boolean | null | undefined)(${callArgs})); return variantMemberCall(host, $receiver, "call"${memberArgs}); })()`;
    }
    if (method === "callv") {
      if (expression.args[0] === undefined) {
        throw new UnsupportedError("Callable.callv is missing its arguments Array", expression.span);
      }
      const memberArgs = args.length === 0 ? "" : `, ${args.join(", ")}`;
      if (expression.args.length === 1) {
        return `(() => { const $receiver = ${object}; const $v = $receiver as never as { $variantType?: string; $callable?: object }; if ($v.$variantType === "callable" && $v.$callable !== undefined) return boxCallableResult((($v.$callable) as never as (...args: never[]) => object | number | string | boolean | null | undefined)(...(${first}.values() as never[]))); return variantMemberCall(host, $receiver, "callv"${memberArgs}); })()`;
      }
      return `(() => { const $receiver = ${object}; const $v = $receiver as never as { $variantType?: string; $callable?: object }; if ($v.$variantType === "callable" && $v.$callable !== undefined) throw new Error("Callable.callv expects one Array argument"); return variantMemberCall(host, $receiver, "callv"${memberArgs}); })()`;
    }
    if (method === "put_var" && expression.args.length >= 1 && expression.args.length <= 2) {
      const valueExpression = expression.args[0];
      if (valueExpression === undefined) {
        throw new UnsupportedError("StreamPeerBuffer.put_var is missing its value", expression.span);
      }
      const kindSpec = varToStrKind(valueExpression, expression.span);
      return `$gdStreamPeerBufferPutVar(host, ${object}, ${JSON.stringify(kindSpec)}, ${args[1] ?? "false"}, ${args[0]})`;
    }
    if (method === "bind") {
      const bound = expression.args.map((argument, index) => ({
        declaration: `const $b${String(index)} = ${emitExpression(argument)};`,
        value: `$b${String(index)}`,
      }));
      const prelude = bound.map((item) => item.declaration).join(" ");
      const boundValues = bound.map((item) => `(${item.value} as never)`);
      const callValues = boundValues.length === 0 ? "...$rest" : `...$rest, ${boundValues.join(", ")}`;
      const boundSuffix = boundValues.length === 0 ? "" : `, ${boundValues.join(", ")}`;
      return `(() => { const $fn = (${extract}) as never as (...args: never[]) => object | number | string | boolean | null | undefined; ${prelude} const $bound = ((...$rest: never[]) => $fn(${callValues})) as never; const $t = $fn as never as { $gdName?: string; $gdStandard?: boolean; $gdArity?: number; $gdBoundArgs?: (object | number | string | boolean | null)[]; $gdUnbound?: number; $gdObject?: object | null }; const $meta = $bound as never as { $gdName?: string; $gdStandard?: boolean; $gdArity?: number; $gdBoundArgs?: (object | number | string | boolean | null)[]; $gdUnbound?: number; $gdObject?: object | null }; if ($t.$gdName !== undefined) $meta.$gdName = $t.$gdName; if ($t.$gdStandard === true) $meta.$gdStandard = true; $meta.$gdArity = Math.max(0, ($t.$gdArity ?? 0) - ${String(bound.length)}); $meta.$gdBoundArgs = [...($t.$gdBoundArgs ?? [])${boundSuffix}]; if ($t.$gdUnbound !== undefined) $meta.$gdUnbound = $t.$gdUnbound; if ($t.$gdObject !== undefined) $meta.$gdObject = $t.$gdObject; return ({ kind: "json", printValue: "<anonymous lambda>(lambda)", jsonValue: "null", rawValue: null, $variantType: "callable", $typeCode: 25, $callable: $bound } as never); })()`;
    }
    return `variantMemberCall(host, ${object}, ${JSON.stringify(method)}${args.length === 0 ? "" : `, ${args.join(", ")}`})`;
  }
  if (expression.object.type === "callable") {
    switch (method) {
      case "call_deferred": {
        const callArgs = expression.args.map((argument) => `(${emitExpression(argument)} as never)`).join(", ");
        return `(() => { const $fn = (${object}) as never as (...args: never[]) => void; const $args = [${callArgs}] as never[]; gdDeferCall(() => $fn(...$args)); })()`;
      }
      case "get_method":
        return `(() => { const $fn = (${object}) as never as { $gdName?: string } | null | undefined; if ($fn === null || $fn === undefined) return ""; return $fn.$gdName ?? "<anonymous lambda>"; })()`;
      case "get_argument_count":
        return `(() => { const $fn = (${object}) as never as { $gdArity?: number } | null | undefined; if ($fn === null || $fn === undefined) return 0; return $fn.$gdArity ?? 0; })()`;
      case "get_bound_arguments_count":
        return `(() => { const $fn = (${object}) as never as { $gdBoundArgs?: readonly (object | number | string | boolean | null)[] } | null | undefined; if ($fn === null || $fn === undefined) return 0; return ($fn.$gdBoundArgs ?? []).length; })()`;
      case "get_unbound_arguments_count":
        return `(() => { const $fn = (${object}) as never as { $gdUnbound?: number } | null | undefined; if ($fn === null || $fn === undefined) return 0; return $fn.$gdUnbound ?? 0; })()`;
      case "get_object":
        return `(() => { const $fn = (${object}) as never as { $gdObject?: object | null } | null | undefined; const $obj = $fn === null || $fn === undefined ? undefined : $fn.$gdObject; return $obj === null || $obj === undefined ? variantNull() : ({ kind: "json", printValue: gdFormatGodotObject($obj), jsonValue: "null", rawValue: null, $variantType: "object", $typeCode: 24, $object: $obj } as never as Variant); })()`;
      case "get_object_id":
        return `(() => { const $fn = (${object}) as never as { $gdObject?: object | null } | null | undefined; return godotObjectId($fn === null || $fn === undefined ? undefined : $fn.$gdObject); })()`;
      case "get_bound_arguments":
        return `(() => { const $fn = (${object}) as never as { $gdBoundArgs?: readonly (object | number | string | boolean | null)[] } | null | undefined; const $args = $fn === null || $fn === undefined ? [] : ($fn.$gdBoundArgs ?? []); return new GdArray($args as never, "Variant"); })()`;
      case "unbind": {
        const countArg = expression.args[0];
        if (countArg === undefined) {
          throw new UnsupportedError("Callable.unbind is missing its argument", expression.span);
        }
        const resultType = emitType("callable", expression.container);
        const metaShape =
          "{ $gdName?: string; $gdStandard?: boolean; $gdArity?: number; $gdBoundArgs?: (object | number | string | boolean | null)[]; $gdUnbound?: number; $gdObject?: object | null }";
        return `(() => { const $src = (${object}) as never as { $gdName?: string; $gdStandard?: boolean; $gdArity?: number; $gdBoundArgs?: (object | number | string | boolean | null)[]; $gdUnbound?: number; $gdObject?: object | null } | null | undefined; const $n = Math.max(0, ${emitExpression(countArg)}); const $call = $src as never as ((...args: never[]) => object | number | string | boolean | null | undefined) | null | undefined; const $fn = ((...$args: never[]) => { if ($call === null || $call === undefined) throw new Error("Invalid callable"); return $n > 0 ? $call(...$args.slice(0, Math.max(0, $args.length - $n))) : $call(...$args); }) as never; const $meta = $fn as never as ${metaShape}; if ($src !== null && $src !== undefined) { if ($src.$gdName !== undefined) $meta.$gdName = $src.$gdName; if ($src.$gdStandard === true) $meta.$gdStandard = true; $meta.$gdArity = ($src.$gdArity ?? 0) + $n; $meta.$gdBoundArgs = [...($src.$gdBoundArgs ?? [])]; $meta.$gdUnbound = ($src.$gdUnbound ?? 0) + $n; if ($src.$gdObject !== undefined) $meta.$gdObject = $src.$gdObject; } else { $meta.$gdArity = $n; $meta.$gdBoundArgs = []; $meta.$gdUnbound = $n; } return $fn as never as ${resultType}; })()`;
      }
      case "is_null":
        return `(() => { const $fn = (${object}) as never as object | null | undefined; return $fn === null || $fn === undefined; })()`;
      case "is_valid":
        return `(() => { const $fn = (${object}) as never as object | null | undefined; return $fn !== null && $fn !== undefined; })()`;
      case "is_custom":
        return `(() => { const $fn = (${object}) as never as { $gdStandard?: boolean } | null | undefined; return $fn !== null && $fn !== undefined && $fn.$gdStandard !== true; })()`;
      case "is_standard":
        return `(() => { const $fn = (${object}) as never as { $gdStandard?: boolean } | null | undefined; return $fn !== null && $fn !== undefined && $fn.$gdStandard === true; })()`;
      case "hash":
        return `callableHash((${object}) as never as object | null | undefined)`;
    }
  }
  if (expression.object.type === "math") {
    if (expression.method === "outer" && expression.object.container.mathKind === "vector3") {
      const argument = expression.args[0];
      if (argument === undefined) {
        throw new UnsupportedError("Vector3.outer is missing its argument", expression.span);
      }
      return `(() => { const $v = ${object}; const $w = ${emitExpression(argument)}; return new GdBasis($v.scale($w.x), $v.scale($w.y), $v.scale($w.z)); })()`;
    }
    if (expression.method === "get_support" && expression.object.container.mathKind === "rect2") {
      const argument = expression.args[0];
      if (argument === undefined) {
        throw new UnsupportedError("Rect2.get_support is missing its direction", expression.span);
      }
      return `(() => { const $r = ${object}; const $p = $r.getPosition(); const $s = $r.getSize(); const $d = ${emitExpression(argument)}; return new GdVector2($d.x > 0 ? $p.x + $s.x : $p.x, $d.y > 0 ? $p.y + $s.y : $p.y); })()`;
    }
    const methodMap: Readonly<Record<string, string>> = {
      abs: "abs",
      affine_inverse: "affineInverse",
      angle: "angle",
      basis_xform: "basisXform",
      basis_xform_inv: "basisXformInv",
      determinant: "determinant",
      get_endpoint: "getEndpoint",
      get_longest_axis: "getLongestAxis",
      get_longest_axis_index: "getLongestAxisIndex",
      get_longest_axis_size: "getLongestAxisSize",
      get_shortest_axis: "getShortestAxis",
      get_shortest_axis_index: "getShortestAxisIndex",
      get_shortest_axis_size: "getShortestAxisSize",
      get_support: "getSupport",
      get_origin: "getOrigin",
      get_rotation: "getRotation",
      get_scale: "getScale",
      get_aspect: "getAspect",
      get_far_plane_half_extents: "getFarPlaneHalfExtents",
      get_z_near: "getZNear",
      get_z_far: "getZFar",
      get_fov: "getFov",
      is_orthogonal: "isOrthogonal",
      get_viewport_half_extents: "getViewportHalfExtents",
      get_pixels_per_meter: "getPixelsPerMeter",
      get_lod_multiplier: "getLodMultiplier",
      get_projection_plane: "getProjectionPlane",
      perspective_znear_adjusted: "perspectiveZnearAdjusted",
      interpolate_with: "interpolateWith",
      looking_at: "lookingAt",
      get_rotation_quaternion: "getRotationQuaternion",
      tdotx: "tdotx",
      tdoty: "tdoty",
      tdotz: "tdotz",
      flipped_y: "flippedY",
      jitter_offseted: "jitterOffseted",
      get_volume: "getVolume",
      get_skew: "getSkew",
      is_conformal: "isConformal",
      orthonormalized: "orthonormalized",
      rotated_local: "rotatedLocal",
      scaled: "scaled",
      scaled_local: "scaledLocal",
      translated: "translated",
      translated_local: "translatedLocal",
      transposed: "transposed",
      angle_to: "angleTo",
      angle_to_point: "angleToPoint",
      aspect: "aspect",
      bezier_derivative: "bezierDerivative",
      bezier_interpolate: "bezierInterpolate",
      blend: "blend",
      bounce: "bounce",
      ceil: "ceil",
      clamp: "clamp",
      clampf: "clampf",
      clampi: "clampi",
      cross: "cross",
      cubic_interpolate: "cubicInterpolate",
      cubic_interpolate_in_time: "cubicInterpolateInTime",
      darkened: "darkened",
      direction_to: "directionTo",
      distance_squared_to: "distanceSquaredTo",
      distance_to: "distanceTo",
      dot: "dot",
      encloses: "encloses",
      exp: "exp",
      floor: "floor",
      expand: "expand",
      get_angle: "getAngle",
      get_area: "getArea",
      get_euler: "getEuler",
      get_axis: "getAxis",
      get_center: "getCenter",
      get_luminance: "getLuminance",
      grow: "grow",
      grow_individual: "growIndividual",
      grow_side: "growSide",
      has_area: "hasArea",
      has_surface: "hasSurface",
      has_volume: "hasVolume",
      has_point: "hasPoint",
      intersection: "intersection",
      intersects: "intersects",
      intersects_plane: "intersectsPlane",
      intersect_3: "intersect3",
      intersects_ray: "intersectsRay",
      intersects_segment: "intersectsSegment",
      inverse: "inverse",
      inverted: "inverted",
      is_equal_approx: "isEqualApprox",
      is_finite: "isFinite",
      is_normalized: "isNormalized",
      is_point_over: "isPointOver",
      is_zero_approx: "isZeroApprox",
      length: "length",
      length_squared: "lengthSquared",
      lerp: "lerp",
      lightened: "lightened",
      limit_length: "limitLength",
      log: "log",
      linear_to_srgb: "linearToSrgb",
      max: "max",
      maxf: "maxf",
      maxi: "maxi",
      max_axis_index: "maxAxisIndex",
      merge: "merge",
      min: "min",
      minf: "minf",
      mini: "mini",
      min_axis_index: "minAxisIndex",
      move_toward: "moveToward",
      normalized: "normalized",
      octahedron_encode: "octahedronEncode",
      orthogonal: "orthogonal",
      posmod: "posmod",
      posmodv: "posmodv",
      project: "project",
      reflect: "reflect",
      rotated: "rotated",
      round: "round",
      signed_angle_to: "signedAngleTo",
      sign: "sign",
      slide: "slide",
      slerp: "slerp",
      slerpni: "slerpni",
      spherical_cubic_interpolate: "sphericalCubicInterpolate",
      spherical_cubic_interpolate_in_time: "sphericalCubicInterpolateInTime",
      snapped: "snapped",
      snappedf: "snappedf",
      snappedi: "snappedi",
      srgb_to_linear: "srgbToLinear",
      to_html: "toHtml",
      to_rgba32: "toRgba32",
      to_argb32: "toArgb32",
      to_abgr32: "toAbgr32",
      to_rgba64: "toRgba64",
      to_argb64: "toArgb64",
      to_abgr64: "toAbgr64",
    };
    const emittedMethod = methodMap[method];
    if (emittedMethod === undefined) {
      throw new UnsupportedError(`cannot emit math method '${method}'`, expression.span);
    }
    return asType(`${object}.${emittedMethod}(${args.join(", ")})`, expression.type, expression.container);
  }
  if (expression.object.type === "packed") {
    if (method === "get_string_from_multibyte_char" && expression.object.container.packedKind === "byte") {
      const encoding = args[0] ?? '""';
      return `(() => { const $b = ${object}; const $encoding = ${encoding}.toLowerCase(); if ($encoding !== "" && $encoding !== "utf-8" && $encoding !== "utf8") return ""; let $end = $b.size(); for (let $i = 0; $i < $b.size(); $i += 1) { if (Number($b.get($i)) === 0) { $end = $i; break; } } return $b.slice(0, $end).getStringFromUtf8(); })()`;
    }
    if (method === "compress") {
      const mode = args[0] ?? "0";
      return `(() => { const $b = ${object}; return new GdPackedByteArray(gdCompressBytes($b.values(), ${mode})); })()`;
    }
    if (method === "decompress" || method === "decompress_dynamic") {
      const size = args[0];
      if (size === undefined) {
        throw new UnsupportedError(`PackedByteArray.${method} is missing its size argument`, expression.span);
      }
      const mode = args[1] ?? "0";
      const helper = method === "decompress" ? "gdDecompressBytes" : "gdDecompressDynamicBytes";
      return `(() => { const $b = ${object}; return new GdPackedByteArray(${helper}($b.values(), ${size}, ${mode})); })()`;
    }
    if (method === "encode_var") {
      const offset = args[0];
      const valueExpression = expression.args[1];
      if (offset === undefined || valueExpression === undefined) {
        throw new UnsupportedError("PackedByteArray.encode_var is missing its arguments", expression.span);
      }
      const kindSpec = varToStrKind(valueExpression, expression.span);
      const allowObjects = args[2];
      return `${object}.encodeVar(${offset}, ${args[1]}, ${JSON.stringify(kindSpec)}${allowObjects === undefined ? "" : `, ${allowObjects}`})`;
    }
    const methodMap: Readonly<Record<string, string>> = {
      append: "append",
      append_array: "appendArray",
      bsearch: "bsearch",
      clear: "clear",
      count: "count",
      duplicate: "duplicate",
      erase: "erase",
      fill: "fill",
      find: "find",
      get: "get",
      has: "has",
      insert: "insert",
      is_empty: "isEmpty",
      push_back: "pushBack",
      remove_at: "removeAt",
      resize: "resize",
      reverse: "reverse",
      rfind: "rfind",
      set: "set",
      size: "size",
      slice: "slice",
      sort: "sort",
      to_byte_array: "toByteArray",
      hex_encode: "hexEncode",
      get_string_from_utf8: "getStringFromUtf8",
      get_string_from_multibyte_char: "getStringFromUtf8",
      encode_u8: "encodeU8",
      encode_u16: "encodeU16",
      encode_u32: "encodeU32",
      encode_s8: "encodeS8",
      encode_s16: "encodeS16",
      encode_s32: "encodeS32",
      decode_u8: "decodeU8",
      decode_u16: "decodeU16",
      decode_u32: "decodeU32",
      decode_s8: "decodeS8",
      decode_s16: "decodeS16",
      decode_s32: "decodeS32",
      to_int32_array: "toInt32Array",
      to_float32_array: "toFloat32Array",
      encode_float: "encodeFloat",
      encode_double: "encodeDouble",
      encode_half: "encodeHalf",
      encode_s64: "encodeS64",
      encode_u64: "encodeU64",
      decode_float: "decodeFloat",
      decode_double: "decodeDouble",
      decode_half: "decodeHalf",
      decode_s64: "decodeS64",
      decode_u64: "decodeU64",
      bswap16: "bswap16",
      bswap32: "bswap32",
      bswap64: "bswap64",
      get_string_from_ascii: "getStringFromAscii",
      get_string_from_utf16: "getStringFromUtf16",
      get_string_from_utf32: "getStringFromUtf32",
      get_string_from_wchar: "getStringFromWchar",
      to_int64_array: "toInt64Array",
      to_float64_array: "toFloat64Array",
      to_vector2_array: "toVector2Array",
      to_vector3_array: "toVector3Array",
      to_vector4_array: "toVector4Array",
      to_color_array: "toColorArray",
      decode_var: "decodeVar",
      decode_var_size: "decodeVarSize",
      has_encoded_var: "hasEncodedVar",
    };
    const emittedMethod = methodMap[method];
    if (emittedMethod === undefined) {
      throw new UnsupportedError(`cannot emit packed array method '${method}'`, expression.span);
    }
    const raw = `${object}.${emittedMethod}(${args.join(", ")})`;
    return expression.type === "void" ? raw : asType(raw, expression.type, expression.container);
  }
  if (expression.object.type === "nodePath") {
    switch (method) {
      case "get_name":
        return `gdNodePathName(${object}, ${first})`;
      case "get_name_count":
        return `gdNodePathNameCount(${object})`;
      case "get_subname":
        return `gdNodePathSubname(${object}, ${first})`;
      case "get_subname_count":
        return `gdNodePathSubnameCount(${object})`;
      case "get_concatenated_names":
        return `gdNodePathConcatenatedNames(${object})`;
      case "get_concatenated_subnames":
        return `gdNodePathConcatenatedSubnames(${object})`;
      case "is_absolute":
        return `gdNodePathIsAbsolute(${object})`;
      case "is_empty":
        return `gdNodePathIsEmpty(${object})`;
      case "slice":
        return args.length >= 2 ? `gdNodePathSlice(${object}, ${first}, ${second})` : `gdNodePathSlice(${object}, ${first}, 2147483647)`;
      case "get_as_property_path":
        return `gdNodePathPropertyPath(${object})`;
      case "hash":
        return `gdNodePathHash(${object})`;
      default:
        throw new UnsupportedError(`cannot emit NodePath method '${method}'`, expression.span);
    }
  }
  if (expression.object.type === "string" || expression.object.type === "stringName") {
    switch (method) {
      case "length":
        return `${object}.length`;
      case "to_upper":
        return `gdStringUpper(${object})`;
      case "to_lower":
        return `gdStringLower(${object})`;
      case "substr":
        return `gdStringSubstr(${object}, ${first}, ${second === "" ? "-1" : second})`;
      case "replace":
        return `gdStringReplace(${object}, ${first}, ${second})`;
      case "find":
        return `gdStringFind(${object}, ${first})`;
      case "contains":
        return `gdStringContains(${object}, ${first})`;
      case "split":
        return `new GdArray(${object}.split(${first}), "String")`;
      case "begins_with":
        return `gdStringBeginsWith(${object}, ${first})`;
      case "ends_with":
        return `gdStringEndsWith(${object}, ${first})`;
      case "count":
        return `gdStringCount(${object}, ${first}, ${args[1] ?? "0"}, ${args[2] ?? "0"})`;
      case "countn":
        return `gdStringCountN(${object}, ${first}, ${args[1] ?? "0"}, ${args[2] ?? "0"})`;
      case "rfind":
        return `gdStringRfind(${object}, ${first}, ${args[1] ?? "-1"})`;
      case "rfindn":
        return `gdStringRfindN(${object}, ${first}, ${args[1] ?? "-1"})`;
      case "get_slice":
        return `gdStringGetSlice(${object}, ${first}, ${second})`;
      case "get_slice_count":
        return `gdStringGetSliceCount(${object}, ${first})`;
      case "trim_prefix":
        return `gdStringTrimPrefix(${object}, ${first})`;
      case "trim_suffix":
        return `gdStringTrimSuffix(${object}, ${first})`;
      case "left":
        return `gdStringLeft(${object}, ${first})`;
      case "right":
        return `gdStringRight(${object}, ${first})`;
      case "lpad":
        return `gdStringLpad(${object}, ${first}, ${args[1] ?? '" "'})`;
      case "rpad":
        return `gdStringRpad(${object}, ${first}, ${args[1] ?? '" "'})`;
      case "strip_edges":
        return `gdStringStripEdges(${object}, ${args[0] ?? "true"}, ${args[1] ?? "true"})`;
      case "lstrip":
        return `gdStringLstrip(${object}, ${first})`;
      case "rstrip":
        return `gdStringRstrip(${object}, ${first})`;
      case "pad_decimals":
        return `gdStringPadDecimalsCompat(${object}, ${first})`;
      case "pad_zeros":
        return `gdStringPadZeros(${object}, ${first})`;
      case "repeat":
        return `gdStringRepeat(${object}, ${first})`;
      case "reverse":
        return `gdStringReverse(${object})`;
      case "to_int":
        return `gdStringToIntCompat(${object})`;
      case "to_float":
        return `gdStringToFloatCompat(${object})`;
      case "is_empty":
        return `gdStringIsEmpty(${object})`;
      case "join":
        return `gdStringJoin(${object}, ${first}.values())`;
      case "split_floats":
        return `new GdPackedFloat64Array(gdStringSplitFloats(${object}, ${first}, ${args[1] ?? "true"}))`;
      case "hex_decode":
        return `new GdPackedByteArray(gdStringHexDecode(${object}))`;
      case "to_utf8_buffer":
        return `new GdPackedByteArray(gdStringToUtf8Buffer(${object}))`;
      case "to_multibyte_char_buffer": {
        const encoding = args[0] ?? '""';
        return `(() => { const $text = ${object}; const $encoding = ${encoding}.toLowerCase(); if ($encoding !== "" && $encoding !== "utf-8" && $encoding !== "utf8") return new GdPackedByteArray([]); return new GdPackedByteArray([...gdStringToUtf8Buffer($text), 0]); })()`;
      }
      case "uri_encode":
        return `gdStringUriEncode(${object})`;
      case "uri_decode":
        return `gdStringUriDecode(${object})`;
      case "md5_buffer":
        return `new GdPackedByteArray(gdStringMd5Bytes(${object}))`;
      case "md5_text":
        return `gdStringMd5Text(${object})`;
      case "sha1_buffer":
        return `new GdPackedByteArray(gdStringSha1Bytes(${object}))`;
      case "sha1_text":
        return `gdStringSha1Text(${object})`;
      case "sha256_buffer":
        return `new GdPackedByteArray(gdStringSha256Bytes(${object}))`;
      case "sha256_text":
        return `gdStringSha256Text(${object})`;
      case "format":
        return `gdStringFormat(${object}, ${first}, ${args[1] ?? '"{_}"'})`;
      case "hash":
        return `gdStringHash(${object})`;
      case "hex_to_int":
        return `gdStringHexToInt(${object})`;
      case "bin_to_int":
        return `gdStringBinToInt(${object})`;
      case "is_valid_hex_number":
        return `gdStringIsValidHexNumber(${object}, ${args[0] ?? "false"})`;
      case "to_ascii_buffer":
        return `new GdPackedByteArray(gdStringToAsciiBuffer(${object}))`;
      case "to_utf16_buffer":
        return `new GdPackedByteArray(gdStringToUtf16Buffer(${object}))`;
      case "to_utf32_buffer":
        return `new GdPackedByteArray(gdStringToUtf32Buffer(${object}))`;
      case "to_wchar_buffer":
        return `new GdPackedByteArray(gdStringToWcharBuffer(${object}))`;
      case "c_escape":
        return `gdStringCEscape(${object})`;
      case "c_unescape":
        return `gdStringCUnescape(${object})`;
      case "json_escape":
        return `gdStringJsonEscape(${object})`;
      case "xml_escape":
        return `gdStringXmlEscape(${object}, ${args[0] ?? "false"})`;
      case "xml_unescape":
        return `gdStringXmlUnescape(${object})`;
      case "strip_escapes":
        return `gdStringStripEscapes(${object})`;
      case "containsn":
        return `gdStringContainsN(${object}, ${first})`;
      case "findn":
        return `gdStringFindN(${object}, ${first}, ${args[1] ?? "0"})`;
      case "replacen":
        return `gdStringReplaceN(${object}, ${first}, ${args[1]})`;
      case "rsplit":
        return `new GdPackedStringArray(gdStringRsplit(${object}, ${args[0] ?? '""'}, ${args[1] ?? "true"}, ${args[2] ?? "0"}))`;
      case "get_slicec":
        return `gdStringGetSliceC(${object}, ${first}, ${args[1]})`;
      case "erase":
        return `gdStringErase(${object}, ${first}, ${args[1] ?? "1"})`;
      case "insert":
        return `gdStringInsert(${object}, ${first}, ${args[1]})`;
      case "remove_char":
        return `gdStringRemoveChar(${object}, ${first})`;
      case "remove_chars":
        return `gdStringRemoveChars(${object}, ${first})`;
      case "replace_char":
        return `gdStringReplaceChar(${object}, ${first}, ${args[1]})`;
      case "replace_chars":
        return `gdStringReplaceChars(${object}, ${first}, ${args[1]})`;
      case "unicode_at":
        return `gdStringUnicodeAt(${object}, ${first})`;
      case "match":
        return `gdStringMatch(${object}, ${first}, true)`;
      case "matchn":
        return `gdStringMatch(${object}, ${first}, false)`;
      case "bigrams":
        return `new GdPackedStringArray(gdStringBigrams(${object}))`;
      case "dedent":
        return `gdStringDedent(${object})`;
      case "indent":
        return `gdStringIndent(${object}, ${first})`;
      case "is_subsequence_of":
        return `gdStringIsSubsequenceOf(${object}, ${first}, false)`;
      case "is_subsequence_ofn":
        return `gdStringIsSubsequenceOf(${object}, ${first}, true)`;
      case "similarity":
        return `gdStringSimilarity(${object}, ${first})`;
      case "get_base_dir":
        return `gdStringGetBaseDir(${object})`;
      case "get_basename":
        return `gdStringGetBasename(${object})`;
      case "get_extension":
        return `gdStringGetExtension(${object})`;
      case "get_file":
        return `gdStringGetFile(${object})`;
      case "path_join":
        return `gdStringPathJoin(${object}, ${first})`;
      case "simplify_path":
        return `gdStringSimplifyPath(${object})`;
      case "is_absolute_path":
        return `gdStringIsAbsolutePath(${object})`;
      case "is_relative_path":
        return `gdStringIsRelativePath(${object})`;
      case "validate_node_name":
        return `gdStringValidateNodeName(${object})`;
      case "validate_filename":
        return `gdStringValidateFilename(${object})`;
      case "is_valid_filename":
        return `gdStringIsValidFilename(${object})`;
      case "is_valid_ascii_identifier":
      case "is_valid_identifier":
        return `gdStringIsValidAsciiIdentifier(${object})`;
      case "is_valid_html_color":
        return `gdStringIsValidHtmlColor(${object})`;
      case "uri_file_decode":
        return `gdStringUriFileDecode(${object})`;
      case "is_valid_unicode_identifier":
        return `gdStringIsValidUnicodeIdentifier(${object})`;
      case "is_valid_ip_address":
        return `gdStringIsValidIpAddress(${object})`;
      case "casecmp_to":
        return `gdStringCaseCompareTo(${object}, ${first}, false)`;
      case "nocasecmp_to":
        return `gdStringCaseCompareTo(${object}, ${first}, true)`;
      case "naturalcasecmp_to":
        return `gdStringNaturalCompare(${object}, ${first}, false, false)`;
      case "naturalnocasecmp_to":
        return `gdStringNaturalCompare(${object}, ${first}, true, false)`;
      case "filecasecmp_to":
        return `gdStringNaturalCompare(${object}, ${first}, false, true)`;
      case "filenocasecmp_to":
        return `gdStringNaturalCompare(${object}, ${first}, true, true)`;
      case "to_camel_case":
        return `gdStringToCamelCase(${object})`;
      case "to_pascal_case":
        return `gdStringToPascalCase(${object})`;
      case "to_snake_case":
        return `gdStringToSnakeCase(${object})`;
      case "to_kebab_case":
        return `gdStringToKebabCase(${object})`;
      case "capitalize":
        return `gdStringCapitalize(${object})`;
      case "is_valid_int":
        return `gdStringIsValidInt(${object})`;
      case "is_valid_float":
        return `gdStringIsValidFloat(${object})`;
    }
  }
  if (expression.object.type === "array") {
    const elementPositions: Readonly<Record<string, readonly number[]>> = {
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
    const elementType = expression.object.container.elementType;
    const untyped = elementType === "variant";
    const boxedElements =
      untyped ||
      elementType === "math" ||
      elementType === "packed" ||
      elementType === "array" ||
      elementType === "dict";
    const callbackArg = method === "bsearch_custom" ? expression.args[1] : expression.args[0];
    const callbackReturnsVariant =
      untyped && callbackArg?.type === "callable" && callbackArg.container.callableReturn === "variant";
    const elementArgs = elementPositions[method];
    const arrayArgs = expression.args.map((argument, index) => {
      if (
        (elementType === "class" || elementType === "callable" || elementType === "signal") &&
        elementArgs !== undefined &&
        elementArgs.includes(index)
      ) {
        return `(${emitExpression(argument)} as never)`;
      }
      if (elementArgs !== undefined && elementArgs.includes(index)) {
        if (elementType === "float" && (argument.type === "int" || argument.type === "enum")) {
          return int64LiteralEnabled() ? `gdInt64ToFloat(${emitExpression(argument)})` : `gdFloatFromInt(${emitExpression(argument)})`;
        }
        if (elementType === "int" && argument.type === "float") {
          return int64LiteralEnabled() ? `gdInt64FromFloat(${emitExpression(argument)})` : `gdIntFromFloat(${emitExpression(argument)})`;
        }
      }
      if (boxedElements && elementArgs !== undefined && elementArgs.includes(index) && argument.type !== "variant") {
        return emitVariantOperand(argument);
      }
      return emitExpression(argument);
    });
    const inferredArray = expression.object.container.arrayInferred === true;
    const arraySignature = (container: ContainerTypeInfo): string =>
      container.arrayInferred === true || container.elementType === undefined || container.elementType === "variant"
        ? "variant"
        : elementTypeSignature(container);
    if (method === "is_typed") {
      const typed = !inferredArray && elementType !== undefined && elementType !== "variant";
      return `(() => { const $a = ${object}; void $a; return ${typed ? "true" : "false"}; })()`;
    }
    if (method === "is_same_typed") {
      const other = expression.args[0];
      const same =
        other !== undefined &&
        other.type === "array" &&
        arraySignature(expression.object.container) === arraySignature(other.container);
      const otherValue = other === undefined ? "null" : emitExpression(other);
      return `(() => { const $a = ${object}; const $b = ${otherValue}; void $a; void $b; return ${same ? "true" : "false"}; })()`;
    }
    if (method === "get_typed_builtin") {
      let code = 0;
      if (!inferredArray && elementType !== undefined && elementType !== "variant") {
        code = godotTypeCode(elementType, expression.object.container.elementContainer ?? EMPTY_CONTAINER) ?? 0;
      }
      return `(() => { const $a = ${object}; void $a; return ${String(code)}; })()`;
    }
    if (method === "get_typed_class_name") {
      const className = inferredArray ? '""' : JSON.stringify(dictClassNameForTyping(elementType));
      return `(() => { const $a = ${object}; void $a; return ${className}; })()`;
    }
    if (method === "get_typed_script") {
      const scriptValue = (() => {
        if (!inferredArray && elementType === "class") {
          const className = expression.object.container.elementContainer?.className ?? "";
          return `typedScriptValue(${JSON.stringify(className)}, false)`;
        }
        return `typedScriptValue("", true)`;
      })();
      return `(() => { const $a = ${object}; void $a; return ${scriptValue}; })()`;
    }
    if (method === "is_read_only") {
      return `(((${object}) as never as { $readOnly?: boolean }).$readOnly === true)`;
    }
    if (method === "make_read_only") {
      return `(() => { const $a = ${object}; (($a) as never as { $readOnly?: boolean }).$readOnly = true; })()`;
    }
    if (boxedElements && (method === "has" || method === "erase" || method === "count" || method === "rfind" || method === "find")) {
      const valueArg = arrayArgs[0];
      if (valueArg === undefined) {
        throw new UnsupportedError(`Array.${method} is missing its element argument`, expression.span);
      }
      switch (method) {
        case "has":
          return `variantArrayHas(${object}, ${valueArg})`;
        case "erase":
          return `variantArrayErase(${object}, ${valueArg})`;
        case "count":
          return `variantArrayCount(${object}, ${valueArg})`;
        case "rfind":
          return `variantArrayRfind(${object}, ${valueArg}, ${arrayArgs[1] ?? "undefined"})`;
        case "find":
          return `variantArrayFind(${object}, ${valueArg}, ${arrayArgs[1] ?? "undefined"})`;
      }
    }
    if (method === "find") {
      const valueArg = arrayArgs[0];
      if (valueArg === undefined) {
        throw new UnsupportedError("Array.find is missing its element argument", expression.span);
      }
      const fromArg = arrayArgs[1] ?? "0";
      return `(() => { const $a = ${object}; const $v = ${valueArg}; const $from = ${fromArg}; if ($from < 0) return -1; const $values = $a.values(); for (let $i = $from; $i < $values.length; $i += 1) { if ($values[$i] === $v) return $i; } return -1; })()`;
    }
    if (untyped && (method === "sort" || method === "min" || method === "max" || method === "bsearch")) {
      switch (method) {
        case "sort":
          return `variantArraySort(${object})`;
        case "min":
          return `variantArrayMin(${object}, false)`;
        case "max":
          return `variantArrayMin(${object}, true)`;
        case "bsearch": {
          const valueArg = arrayArgs[0];
          if (valueArg === undefined) {
            throw new UnsupportedError("Array.bsearch is missing its element argument", expression.span);
          }
          return `variantArrayBsearch(${object}, ${valueArg}, ${arrayArgs[1] ?? "true"})`;
        }
      }
    }
    if (method === "reverse") {
      return `(() => { const $a = ${object}; const $values = $a.values().slice().reverse(); $a.clear(); for (const $item of $values) $a.append(($item) as never); })()`;
    }
    if (method === "duplicate_deep") {
      return tagArrayExpression(
        `(copyValueDeep(${object}) as never as ${emitType(expression.type, expression.container)})`,
        expression.container,
      );
    }
    if (method === "assign") {
      const sourceArg = expression.args[0];
      if (sourceArg === undefined) {
        throw new UnsupportedError("Array.assign is missing its source array", expression.span);
      }
      const sourceType = sourceArg.container.elementType ?? "variant";
      const sourceContainer = sourceArg.container.elementContainer ?? EMPTY_CONTAINER;
      const targetType = elementType ?? "variant";
      const targetContainer = expression.object.container.elementContainer ?? EMPTY_CONTAINER;
      let conversion = "$item";
      if (!sameDictStorageType(sourceType, sourceContainer, targetType, targetContainer)) {
        const converted = convertDictValueArgument("$item", sourceType, sourceContainer, targetType, targetContainer);
        if (converted === undefined) {
          throw new UnsupportedError("Array.assign cannot convert between these array element types", expression.span);
        }
        conversion = converted;
      }
      return `(() => { const $a = ${object}; const $s = ${emitExpression(sourceArg)}; const $items = $s.values().map(($item) => ${conversion}); $a.clear(); for (const $item of $items) $a.append(($item) as never); })()`;
    }
    if (method === "hash") {
      return emitHashExpression(expression.object, expression.span);
    }
    if (method === "pop_at") {
      const indexArg = arrayArgs[0] ?? "0";
      const missing = elementType === "variant" ? "variantNull()" : "(null as never)";
      const raw = `(() => { const $a = ${object}; const $rawIndex = ${indexArg}; const $i = $rawIndex < 0 ? $a.size() + $rawIndex : $rawIndex; if ($i < 0 || $i >= $a.size()) return ${missing}; const $v = $a.get($i); $a.removeAt($i); return $v; })()`;
      if (isComplexStorageType(elementType)) {
        return unboxVariantValue(raw, expression.type, expression.container);
      }
      if (elementType === "variant") {
        return `(${raw} as never as ${emitType(expression.type, expression.container)})`;
      }
      return asType(raw, expression.type, expression.container);
    }
    if (method === "find_custom" || method === "rfind_custom") {
      const callback = arrayArgs[0];
      if (callback === undefined) {
        throw new UnsupportedError(`Array.${method} is missing its predicate callback`, expression.span);
      }
      const sourceContainer = expression.object.container.elementContainer ?? EMPTY_CONTAINER;
      const testValue = isComplexStorageType(elementType) ? emitStorageUnbox("item", elementType, sourceContainer) : "item as never";
      const predicate = callbackReturnsVariant
        ? `variantToBool(($fn)(${testValue}))`
        : `Boolean(($fn)(${testValue}))`;
      const reverse = method === "rfind_custom";
      const fromArg = arrayArgs[1] ?? (reverse ? "-1" : "0");
      if (reverse) {
        return `(() => { const $a = ${object}; const $values = $a.values(); const $fn = ${callback}; const $from = ${fromArg}; const $start = $from < 0 ? $values.length - 1 : Math.min($from, $values.length - 1); for (let $i = $start; $i >= 0; $i -= 1) { const item = $values[$i]; if (${predicate}) return $i; } return -1; })()`;
      }
      return `(() => { const $a = ${object}; const $values = $a.values(); const $fn = ${callback}; const $from = ${fromArg}; if ($from < 0) return -1; for (let $i = $from; $i < $values.length; $i += 1) { const item = $values[$i]; if (${predicate}) return $i; } return -1; })()`;
    }
    const methodMap: Readonly<Record<string, string>> = {
      append: "append",
      push_back: "append",
      get: "get",
      set: "set",
      size: "size",
      clear: "clear",
      has: "has",
      front: "front",
      back: "back",
      erase: "erase",
      sort: "sort",
      pop_back: "popBack",
      push_front: "pushFront",
      pop_front: "popFront",
      insert: "insert",
      remove_at: "removeAt",
      fill: "fill",
      resize: "resize",
      count: "count",
      rfind: "rfind",
      slice: "slice",
      duplicate: "duplicate",
      append_array: "appendArray",
      is_empty: "isEmpty",
      min: "min",
      max: "max",
      all: "all",
      any: "any",
      filter: "filter",
      map: "map",
      reduce: "reduce",
      bsearch: "bsearch",
      bsearch_custom: "bsearchCustom",
      sort_custom: "sortCustom",
      pick_random: "pickRandom",
      shuffle: "shuffle",
    };
    const emittedMethod = methodMap[method];
    if (emittedMethod !== undefined) {
      if (callbackReturnsVariant && (method === "all" || method === "any" || method === "filter")) {
        const fn = arrayArgs[0];
        if (fn !== undefined) {
          const raw = `${object}.${emittedMethod}((value: Variant) => variantToBool((${fn})(value)))`;
          if (expression.type === "void") return raw;
          const typed = asType(raw, expression.type, expression.container);
          return method === "filter" ? tagArrayExpression(typed, expression.container) : typed;
        }
      }
      if (callbackReturnsVariant && method === "sort_custom") {
        const fn = arrayArgs[0];
        if (fn !== undefined) {
          return `${object}.sortCustom((left: Variant, right: Variant) => variantToBool((${fn})(left, right)))`;
        }
      }
      if (callbackReturnsVariant && method === "bsearch_custom") {
        const valueArg = arrayArgs[0];
        const fn = arrayArgs[1];
        if (valueArg !== undefined && fn !== undefined) {
          const beforeArg = arrayArgs[2];
          const raw = `${object}.bsearchCustom(${valueArg}, (left: Variant, right: Variant) => variantToBool((${fn})(left, right))${beforeArg === undefined ? "" : `, ${beforeArg}`})`;
          return expression.type === "void" ? raw : asType(raw, expression.type, expression.container);
        }
      }
      const sourceComplex = isComplexStorageType(elementType);
      const sourceContainer = expression.object.container.elementContainer ?? EMPTY_CONTAINER;
      const unboxSource = (raw: string): string => emitStorageUnbox(raw, elementType, sourceContainer);
      const resultElementType = expression.container.elementType;
      const resultContainer = expression.container.elementContainer ?? EMPTY_CONTAINER;
      if (sourceComplex && (method === "all" || method === "any" || method === "filter")) {
        const fn = arrayArgs[0];
        if (fn !== undefined) {
          const wrapped = `((item: never) => (${fn})(${unboxSource("item")})) as never`;
          const raw = `${object}.${emittedMethod}(${wrapped})`;
          if (expression.type === "void") return raw;
          const typed = asType(raw, expression.type, expression.container);
          return method === "filter" ? tagArrayExpression(typed, expression.container) : typed;
        }
      }
      if (sourceComplex && method === "sort_custom") {
        const fn = arrayArgs[0];
        if (fn !== undefined) {
          const wrapped = `((left: never, right: never) => (${fn})(${unboxSource("left")}, ${unboxSource("right")})) as never`;
          return `${object}.sortCustom(${wrapped})`;
        }
      }
      if (sourceComplex && method === "bsearch_custom") {
        const valueArg = arrayArgs[0];
        const fn = arrayArgs[1];
        if (valueArg !== undefined && fn !== undefined) {
          const beforeArg = arrayArgs[2];
          const wrapped = `((left: never, right: never) => (${fn})(${unboxSource("left")}, ${unboxSource("right")})) as never`;
          const raw = `${object}.bsearchCustom(${valueArg}, ${wrapped}${beforeArg === undefined ? "" : `, ${beforeArg}`})`;
          return expression.type === "void" ? raw : asType(raw, expression.type, expression.container);
        }
      }
      if (method === "map") {
        const fn = arrayArgs[0];
        if (fn !== undefined && resultElementType !== undefined) {
          const stored = emitStorageBox(`(${fn})(${unboxSource("item")})`, resultElementType, resultContainer);
          const wrapped = `((item: never) => ${stored}) as never`;
          const mapped = `(${object}).values().map(${wrapped})`;
          const kind = isComplexStorageType(resultElementType) ? "Variant" : elementKind(resultElementType);
          return `new GdArray((${mapped}) as never, "${kind}")`;
        }
      }
      if (method === "reduce") {
        const fn = arrayArgs[0];
        const initialExpression = expression.args[1];
        if (fn !== undefined && initialExpression !== undefined) {
          let initial = emitExpression(initialExpression);
          if (isBoxedStorageType(expression.type)) {
            initial = emitStorageBox(initial, expression.type, expression.container);
          }
          const accInput = isBoxedStorageType(expression.type)
            ? emitStorageUnbox("acc", expression.type, expression.container)
            : "acc";
          const resultStored = isBoxedStorageType(expression.type)
            ? emitStorageBox(`(${fn})(${accInput}, ${unboxSource("item")})`, expression.type, expression.container)
            : `(${fn})(${accInput}, ${unboxSource("item")})`;
          const wrapped = `((acc: never, item: never) => ${resultStored}) as never`;
          const reduced = `(${object}).values().reduce(${wrapped}, (${initial}) as never)`;
          return isBoxedStorageType(expression.type)
            ? unboxVariantValue(`(${reduced})`, expression.type, expression.container)
            : `((${reduced}) as never as ${emitType(expression.type, expression.container)})`;
        }
      }
      const raw = `${object}.${emittedMethod}(${arrayArgs.join(", ")})`;
      const elementReturnMethods = ["front", "back", "pop_back", "pop_front", "min", "max", "pick_random", "get"];
      if (
        elementReturnMethods.includes(method) &&
        (elementType === "math" ||
          elementType === "packed" ||
          elementType === "class" ||
          elementType === "callable" ||
          elementType === "signal" ||
          elementType === "array" ||
          elementType === "dict")
      ) {
        return unboxVariantValue(raw, expression.type, expression.container);
      }
      if (expression.type === "void") return raw;
      const typed = asType(raw, expression.type, expression.container);
      return method === "filter" || method === "slice" || method === "duplicate"
        ? tagArrayExpression(typed, expression.container)
        : typed;
    }
  }
  if (expression.object.type === "dict") {
    const keyType = expression.object.container.keyType;
    const keyContainer = expression.object.container.keyContainer;
    const untypedKey = keyType === "variant";
    const untypedValue = expression.object.container.valueType === "variant";
    const valueType = expression.object.container.valueType;
    const boxedValue =
      untypedValue || valueType === "math" || valueType === "packed" || valueType === "array" || valueType === "dict";
    const valueContainer = expression.object.container.valueContainer;
    if (method === "set") {
      const keyArg = expression.args[0];
      const valueArg = expression.args[1];
      if (keyArg === undefined || valueArg === undefined) {
        throw new UnsupportedError("Dictionary.set is missing its arguments", expression.span);
      }
      const keyConversion = convertDictKeyArgument(
        "$k",
        keyArg.type,
        keyArg.container,
        keyType ?? "variant",
        keyContainer,
      );
      const valueConversion = convertDictValueArgument(
        "$v",
        valueArg.type,
        valueArg.container,
        valueType ?? "variant",
        valueContainer,
      );
      const action =
        keyConversion === undefined || valueConversion === undefined
          ? "return false;"
          : `$d.set((${keyConversion}) as never, (${valueConversion}) as never); return true;`;
      return `(() => { const $d = ${object}; const $k = ${emitExpression(keyArg)}; const $v = ${emitExpression(valueArg)}; if ((($d) as never as { $readOnly?: boolean }).$readOnly === true) return false; ${action} })()`;
    }
    if (method === "assign") {
      const sourceArg = expression.args[0];
      if (sourceArg === undefined) {
        throw new UnsupportedError("Dictionary.assign is missing its source dictionary", expression.span);
      }
      const sourceContainer = sourceArg.container;
      const keyConversion = convertDictKeyStorage(
        "key",
        sourceContainer.keyType ?? "variant",
        sourceContainer.keyContainer,
        keyType ?? "variant",
        keyContainer,
      );
      const valueConversion = convertDictValueStorage(
        "value",
        sourceContainer.valueType ?? "variant",
        sourceContainer.valueContainer,
        valueType ?? "variant",
        valueContainer,
      );
      if (keyConversion === undefined || valueConversion === undefined) {
        throw new UnsupportedError("Dictionary.assign cannot convert these dictionary types", expression.span);
      }
      return `(() => { const $d = ${object}; const $s = ${emitExpression(sourceArg)}; const $entries = $s.keys().map((key) => [key, $s.get(key)] as const); $d.clear(); for (const [key, value] of $entries) { $d.set((${keyConversion}) as never, (${valueConversion}) as never); } })()`;
    }
    if (method === "sort") {
      let comparator: string;
      switch (keyType ?? "variant") {
        case "int":
        case "float":
        case "enum":
          comparator = "Number(left[0]) - Number(right[0])";
          break;
        case "bool":
          comparator = "Number(left[0]) - Number(right[0])";
          break;
        case "string":
        case "stringName":
        case "nodePath":
          comparator =
            'String(left[0]) < String(right[0]) ? -1 : String(left[0]) > String(right[0]) ? 1 : 0';
          break;
        case "variant":
          comparator =
            '(() => { const $l = left[0]; const $r = right[0]; if (typeof $l === "number" && typeof $r === "number") return $l - $r; if (typeof $l === "string" && typeof $r === "string") return $l < $r ? -1 : $l > $r ? 1 : 0; if (typeof $l === "boolean" && typeof $r === "boolean") return Number($l) - Number($r); return 0; })()';
          break;
        case "math": {
          const kind = keyContainer?.mathKind;
          if (
            kind === undefined ||
            !["vector2", "vector2i", "vector3", "vector3i", "vector4", "vector4i"].includes(kind)
          ) {
            throw new UnsupportedError("Dictionary.sort does not support this math key type", expression.span);
          }
          comparator = `(() => { const $l = gdDictKeyDecode(${JSON.stringify(kind)}, String(left[0])); const $r = gdDictKeyDecode(${JSON.stringify(kind)}, String(right[0])); return $l.lessThan($r) ? -1 : $r.lessThan($l) ? 1 : 0; })()`;
          break;
        }
        default:
          throw new UnsupportedError("Dictionary.sort does not support this key type", expression.span);
      }
      return `(() => { const $d = ${object}; if ((($d) as never as { $readOnly?: boolean }).$readOnly === true) return; const $entries = $d.keys().map((key) => [key, $d.get(key)] as const); $entries.sort((left, right) => ${comparator}); $d.clear(); for (const [key, value] of $entries) $d.set(key, value); })()`;
    }
    if (method === "is_read_only") {
      return `(((${object}) as never as { $readOnly?: boolean }).$readOnly === true)`;
    }
    if (method === "make_read_only") {
      return `(() => { const $d = ${object}; (($d) as never as { $readOnly?: boolean }).$readOnly = true; })()`;
    }
    if (method === "is_typed" || method === "is_typed_key" || method === "is_typed_value") {
      const keyCheck = method !== "is_typed_value";
      const valueCheck = method !== "is_typed_key";
      const parts: string[] = [];
      if (keyCheck) parts.push("$m.$keyTyping");
      if (valueCheck) parts.push("$m.$valueTyping");
      return `(() => { const $m = (${object}) as never as { $keyTyping?: string; $valueTyping?: string }; return Boolean(${parts.join(" || ")}); })()`;
    }
    if (method === "is_same_typed" || method === "is_same_typed_key" || method === "is_same_typed_value") {
      const other = expression.args[0];
      if (other === undefined) {
        throw new UnsupportedError(`Dictionary.${method} is missing its argument`, expression.span);
      }
      const keyCheck = method !== "is_same_typed_value";
      const valueCheck = method !== "is_same_typed_key";
      const comparisons: string[] = [];
      if (keyCheck) comparisons.push('(($a.$keyTyping ?? "") === ($b.$keyTyping ?? ""))');
      if (valueCheck) comparisons.push('(($a.$valueTyping ?? "") === ($b.$valueTyping ?? ""))');
      return `(() => { const $a = (${object}) as never as { $keyTyping?: string; $valueTyping?: string }; const $b = (${emitExpression(other)}) as never as { $keyTyping?: string; $valueTyping?: string }; return ${comparisons.join(" && ")}; })()`;
    }
    if (method === "get_typed_key_builtin" || method === "get_typed_value_builtin") {
      const isKey = method === "get_typed_key_builtin";
      const type = isKey ? keyType : valueType;
      const container = isKey ? keyContainer : valueContainer;
      const code = dictBuiltinTypeCode(type, container);
      if (code === 0) return "0";
      const prop = isKey ? "$keyTyping" : "$valueTyping";
      return `(() => { const $m = (${object}) as never as { ${prop}?: string }; return $m.${prop} === undefined ? 0 : ${code}; })()`;
    }
    if (method === "get_typed_key_class_name" || method === "get_typed_value_class_name") {
      const isKey = method === "get_typed_key_class_name";
      const type = isKey ? keyType : valueType;
      const className = dictClassNameForTyping(type);
      if (className === "") return '""';
      const prop = isKey ? "$keyTyping" : "$valueTyping";
      return `(() => { const $m = (${object}) as never as { ${prop}?: string }; return $m.${prop} === undefined ? "" : ${JSON.stringify(className)}; })()`;
    }
    if (method === "get_typed_key_script" || method === "get_typed_value_script") {
      const isKey = method === "get_typed_key_script";
      const type = isKey ? keyType : valueType;
      const container = isKey ? keyContainer : valueContainer;
      if (type === "class") {
        const className = container?.className ?? "";
        return `(() => { const $d = ${object}; void $d; return typedScriptValue(${JSON.stringify(className)}, false); })()`;
      }
      return `(() => { const $d = ${object}; void $d; return typedScriptValue("", true); })()`;
    }
    if (method === "hash") {
      return emitHashExpression(expression.object, expression.span);
    }
    if (boxedValue && (method === "duplicate" || method === "duplicate_deep")) {
      if (method === "duplicate_deep") {
        const arg = expression.args[0];
        const code =
          arg === undefined
            ? `copyDictDeep(${object})`
            : `(() => { const $d = ${object}; void ${emitExpression(arg)}; return copyDictDeep($d); })()`;
        return asType(tagDictExpression(code, expression.container), expression.type, expression.container);
      }
      const arg = expression.args[0];
      if (arg !== undefined && !(arg.kind === "boolLiteral" && arg.value === false)) {
        const code =
          arg.kind === "boolLiteral" && arg.value === true
            ? `copyDictDeep(${object})`
            : `(() => { const $d = ${object}; const $deep = ${emitExpression(arg)}; return $deep ? copyDictDeep($d) : $d.duplicate(); })()`;
        return asType(tagDictExpression(code, expression.container), expression.type, expression.container);
      }
    }
    if (method === "recursive_equal" && (untypedKey || untypedValue)) {
      const sourceArg = expression.args[0];
      const countArg = expression.args[1];
      if (sourceArg === undefined || countArg === undefined) {
        throw new UnsupportedError("Dictionary.recursive_equal is missing its arguments", expression.span);
      }
      return `dictRecursiveEqual(${object}, ${emitExpression(sourceArg)}, ${emitExpression(countArg)})`;
    }
    if (method === "merged" && (untypedKey || untypedValue)) {
      const sourceArg = expression.args[0];
      if (sourceArg === undefined) {
        throw new UnsupportedError("Dictionary.merged is missing its dictionary", expression.span);
      }
      const sourceContainer = sourceArg.container;
      const keyConversion = convertDictKeyStorage(
        "$key",
        sourceContainer.keyType ?? "variant",
        sourceContainer.keyContainer,
        keyType ?? "variant",
        keyContainer,
      );
      const valueConversion = convertDictValueStorage(
        "$v",
        sourceContainer.valueType ?? "variant",
        sourceContainer.valueContainer,
        valueType ?? "variant",
        valueContainer,
      );
      if (keyConversion === undefined || valueConversion === undefined) {
        throw new UnsupportedError("Dictionary.merged cannot convert these dictionary types", expression.span);
      }
      const overwriteArg = expression.args[1];
      const code = `(() => { const $d = ${object}; const $s = ${emitExpression(sourceArg)}; const $overwrite = ${overwriteArg === undefined ? "false" : emitExpression(overwriteArg)}; const $result = $d.duplicate(); for (const $key of $s.keys()) { if (!$overwrite && $result.has((${keyConversion}) as never)) continue; const $v = $s.get($key); $result.set((${keyConversion}) as never, (${valueConversion}) as never); } return $result; })()`;
      return asType(tagDictExpression(code, expression.container), expression.type, expression.container);
    }
    const keyArgument = (method === "has" || method === "erase" || method === "get" || method === "get_or_add") && expression.args.length > 0;
    const dictArgs = expression.args.map((argument, index) => {
      if (keyArgument && index === 0) {
        return emitDictionaryKey(argument, keyType, keyContainer);
      }
      const valueArgument =
        (method === "get" || method === "get_or_add") && index === 1
          ? true
          : method === "find_key" && index === 0;
      if ((valueType === "class" || valueType === "callable" || valueType === "signal") && valueArgument) {
        return `(${emitExpression(argument)} as never)`;
      }
      if (boxedValue && valueArgument && argument.type !== "variant") {
        return emitVariantOperand(argument);
      }
      return emitExpression(argument);
    });
    if (method === "erase") {
      const keyArg = dictArgs[0];
      if (keyArg === undefined) {
        throw new UnsupportedError("Dictionary.erase is missing its key", expression.span);
      }
      return `(() => { const $d = ${object}; const $k = ${keyArg}; if ((($d) as never as { $readOnly?: boolean }).$readOnly === true) return false; return $d.erase($k); })()`;
    }
    if (method === "clear") {
      return `(() => { const $d = ${object}; if ((($d) as never as { $readOnly?: boolean }).$readOnly !== true) $d.clear(); })()`;
    }
    if (method === "merge") {
      if (untypedKey || untypedValue) {
        const sourceArg = expression.args[0];
        if (sourceArg === undefined) {
          throw new UnsupportedError("Dictionary.merge is missing its dictionary", expression.span);
        }
        const sourceContainer = sourceArg.container;
        const keyConversion = convertDictKeyStorage(
          "$key",
          sourceContainer.keyType ?? "variant",
          sourceContainer.keyContainer,
          keyType ?? "variant",
          keyContainer,
        );
        const valueConversion = convertDictValueStorage(
          "$v",
          sourceContainer.valueType ?? "variant",
          sourceContainer.valueContainer,
          valueType ?? "variant",
          valueContainer,
        );
        if (keyConversion === undefined || valueConversion === undefined) {
          throw new UnsupportedError("Dictionary.merge cannot convert these dictionary types", expression.span);
        }
        const overwriteArg = expression.args[1];
        return `(() => { const $d = ${object}; const $s = ${emitExpression(sourceArg)}; const $overwrite = ${overwriteArg === undefined ? "false" : emitExpression(overwriteArg)}; if ((($d) as never as { $readOnly?: boolean }).$readOnly === true) return; for (const $key of $s.keys()) { if (!$overwrite && $d.has((${keyConversion}) as never)) continue; const $v = $s.get($key); $d.set((${keyConversion}) as never, (${valueConversion}) as never); } })()`;
      }
      return `(() => { const $d = ${object}; if ((($d) as never as { $readOnly?: boolean }).$readOnly === true) return; $d.merge(${dictArgs.join(", ")}); })()`;
    }
    if (method === "get_or_add" && untypedValue) {
      const keyArg = dictArgs[0];
      if (keyArg === undefined) {
        throw new UnsupportedError("Dictionary.get_or_add is missing its key", expression.span);
      }
      const defaultArg = expression.args[1];
      const defaultExpr = defaultArg === undefined ? "variantNull()" : dictArgs[1] ?? "variantNull()";
      return `(() => { const $d = ${object}; const $k = ${keyArg}; if ($d.has($k)) return ($d.get($k)) as never as Variant; const $v = ${defaultExpr}; $d.set($k, $v as never); return $v as never as Variant; })()`;
    }
    if (method === "find_key" && (untypedValue || untypedKey)) {
      const searchArg = dictArgs[0];
      if (searchArg === undefined) {
        throw new UnsupportedError("Dictionary.find_key is missing its value", expression.span);
      }
      if (untypedValue) {
        const keyReturn = untypedKey
          ? "boxUntypedDictKey(($key) as never)"
          : keyType === "math"
            ? `gdDictKeyDecode(${JSON.stringify(keyContainer?.mathKind ?? "")}, String($key))`
            : keyType === "class" || keyType === "callable" || keyType === "signal"
              ? `(($key) as never as ${emitType(expression.type, expression.container)})`
              : asType("$key", expression.type, expression.container);
        return `(() => { const $d = ${object}; const $target = (${searchArg}) as never as Variant; for (const $key of $d.keys()) { if (variantDeepEquals(($d.get($key)) as never as Variant, $target, 0)) return ${keyReturn}; } return variantNull(); })()`;
      }
      return `(($key: never) => $key === null || $key === undefined ? variantNull() : boxUntypedDictKey($key as never))((${object}.findKey(${searchArg})) as never)`;
    }
    if (method === "has_all" && untypedKey) {
      const keysArg = expression.args[0];
      if (keysArg === undefined) {
        throw new UnsupportedError("Dictionary.has_all is missing its keys argument", expression.span);
      }
      const keysExpr = emitExpression(keysArg);
      return `(() => { const $d = ${object}; const $keys = ${keysExpr}; return $keys.values().every((item) => $d.has(untypedDictKey(item as never))); })()`;
    }
    if (boxedValue && method === "get") {
      const keyArg = dictArgs[0];
      if (keyArg === undefined) {
        throw new UnsupportedError("Dictionary.get is missing its key", expression.span);
      }
      const raw = `dictGetVariant(${object}, ${keyArg}, ${dictArgs[1] ?? "undefined"})`;
      return untypedValue ? raw : unboxVariantValue(raw, expression.type, expression.container);
    }
    if (method === "has_all" && keyType === "math") {
      const kind = keyContainer?.mathKind ?? "";
      const keysArg = expression.args[0];
      if (keysArg === undefined) {
        throw new UnsupportedError("Dictionary.has_all is missing its keys argument", expression.span);
      }
      return `((${emitExpression(keysArg)}.values()).map((item) => gdDictKeyEncode(${JSON.stringify(kind)}, variantAsMath_${kind}(item as Variant)))).every((key) => ${object}.has(key))`;
    }
    if (method === "has_all" && keyType === "bool") {
      const keysArg = expression.args[0];
      if (keysArg === undefined) {
        throw new UnsupportedError("Dictionary.has_all is missing its keys argument", expression.span);
      }
      return `((${emitExpression(keysArg)}).values()).every((item) => ${object}.has(item as never))`;
    }
    if (method === "has_all" && keyType === "packed") {
      const kind = keyContainer?.packedKind ?? "";
      const keysArg = expression.args[0];
      if (keysArg === undefined) {
        throw new UnsupportedError("Dictionary.has_all is missing its keys argument", expression.span);
      }
      return `((${emitExpression(keysArg)}.values()).map((item) => packedDictKey(variantAsPacked_${kind}(item as Variant), ${JSON.stringify(kind)}))).every((key) => ${object}.has(key))`;
    }
    if (
      method === "has_all" &&
      (keyType === "class" || keyType === "callable" || keyType === "signal")
    ) {
      const keysArg = expression.args[0];
      if (keysArg === undefined) {
        throw new UnsupportedError("Dictionary.has_all is missing its keys argument", expression.span);
      }
      return `((${emitExpression(keysArg)}).values()).every((item) => ${object}.has(item as never))`;
    }
    const methodMap: Readonly<Record<string, string>> = {
      keys: "keys",
      has: "has",
      values: "values",
      size: "size",
      get: "get",
      erase: "erase",
      is_empty: "isEmpty",
      merge: "merge",
      has_all: "hasAll",
      find_key: "findKey",
      duplicate: "duplicate",
      clear: "clear",
      get_or_add: "getOrAdd",
      merged: "merged",
      recursive_equal: "recursiveEqual",
      duplicate_deep: "duplicateDeep",
    };
    const emittedMethod = methodMap[method];
    if (emittedMethod !== undefined) {
      const raw = `${object}.${emittedMethod}(${dictArgs.join(", ")})`;
      if (method === "keys") {
        if (untypedKey) {
          return `new GdArray((${raw}).map((key) => boxUntypedDictKey(key)), "Variant")`;
        }
        if (keyType === "math") {
          const kind = keyContainer?.mathKind ?? "";
          return `new GdArray((${raw}).map((key) => ({ kind: "${kind}" as const, value: gdDictKeyDecode(${JSON.stringify(kind)}, String(key)) })), "Variant")`;
        }
        if (keyType === "packed") {
          return `new GdArray((${raw}).map((key) => packedDictKeyVariant(key as never)), "Variant")`;
        }
        if (keyType === "class" || keyType === "callable" || keyType === "signal") {
          return `new GdArray((${raw}) as never, "Variant")`;
        }
        return `new GdArray(${raw}, "${storageElementKind(expression.container.elementType)}")`;
      }
      if (method === "find_key" && keyType === "math") {
        const kind = keyContainer?.mathKind ?? "";
        return `(($key: number | string | null) => $key === null ? $key as never as ${emitType(expression.type, expression.container)} : gdDictKeyDecode(${JSON.stringify(kind)}, String($key)))((${raw}) as never)`;
      }
      if (method === "find_key" && keyType === "packed") {
        return `(($key: never) => $key === null || $key === undefined ? $key as never as ${emitType(expression.type, expression.container)} : packedDictKeyValue($key) as never as ${emitType(expression.type, expression.container)})((${raw}) as never)`;
      }
      if (boxedValue && !untypedValue && method === "get_or_add") {
        return unboxVariantValue(raw, expression.type, expression.container);
      }
      if (method === "duplicate" || method === "merged" || method === "duplicate_deep") {
        return asType(tagDictExpression(raw, expression.container), expression.type, expression.container);
      }
      return expression.type === "void" ? raw : asType(raw, expression.type, expression.container);
    }
  }
  if (expression.object.type === "signal") {
    switch (method) {
      case "emit": {
        const params = expression.object.container.callableParams ?? [];
        const emittedArgs = expression.args.map((argument, index) => {
          const value =
            params[index] === "variant" && argument.type !== "variant"
              ? emitVariantOperand(argument)
              : emitExpression(argument);
          return `(${value} as never)`;
        });
        return `${object}.emit(${emittedArgs.join(", ")})`;
      }
      case "connect":
        return args[1] === undefined
          ? `${object}.connect(${first} as never)`
          : `${object}.connect(${first} as never, ${args[1]})`;
      case "disconnect":
      case "is_connected":
        return `${object}.${method}(${first} as never)`;
      case "has_connections":
        return `(() => { const $s = (${object}) as never as { $listeners?: readonly { callback: (...args: never[]) => void; flags: number }[] } | null | undefined; if ($s === null || $s === undefined) return false; return ($s.$listeners ?? []).length > 0; })()`;
      case "get_name":
        return `(() => { const $s = (${object}) as never as { $name: string } | null | undefined; return $s === null || $s === undefined ? "" : $s.$name; })()`;
      case "get_object":
        return `(() => { const $s = (${object}) as never as { $owner?: object | null } | null | undefined; const $obj = $s === null || $s === undefined ? undefined : $s.$owner; return $obj === null || $obj === undefined ? variantNull() : ({ kind: "json", printValue: gdFormatGodotObject($obj), jsonValue: "null", rawValue: null, $variantType: "object", $typeCode: 24, $object: $obj } as never as Variant); })()`;
      case "get_object_id":
        return `(() => { const $s = (${object}) as never as { $owner?: object | null } | null | undefined; return godotObjectId($s === null || $s === undefined ? undefined : $s.$owner); })()`;
      case "is_null":
        return `(() => { const $s = (${object}) as never as object | null | undefined; return $s === null || $s === undefined; })()`;
      case "get_connections":
        return `(() => { const $s = (${object}) as never as { $listeners?: readonly { callback: (...args: never[]) => void; flags: number }[] } | null | undefined; if ($s === null || $s === undefined) return new GdArray([], "Variant"); const $entries = $s.$listeners ?? []; return new GdArray($entries.map((entry) => ({ kind: "dict", value: new GdDict([["signal", ({ kind: "json", printValue: "[signal]", jsonValue: "null", rawValue: null, $variantType: "signal", $typeCode: 26, $signal: $s } as never)], ["callable", ({ kind: "json", printValue: "<anonymous lambda>(lambda)", jsonValue: "null", rawValue: null, $variantType: "callable", $typeCode: 25, $callable: entry.callback } as never)], ["flags", variantInt(entry.flags)]], "Variant") } as never)), "Variant"); })()`;
      default:
        throw new UnsupportedError(`cannot emit signal method '${method}'`, expression.span);
    }
  }
  if (expression.object.type === "class") {
    const callArgs = ["host", ...args].join(", ");
    return asType(`${object}.${method}(${callArgs})`, expression.type, expression.container);
  }
  if (expression.object.type === "file") {
    switch (method) {
      case "get_as_text":
        return `host.fs.readAll(${object})`;
      case "get_line":
        return `host.fs.readLine(${object})`;
      case "store_string":
        return `host.fs.storeString(${object}, ${first})`;
      case "close":
        return `host.fs.close(${object})`;
      case "get_length":
        return `host.fs.getLength(${object})`;
      case "eof_reached":
        return `host.fs.eofReached(${object})`;
      case "seek":
        return `host.fs.seek(${object}, ${first})`;
      case "seek_end":
        return `host.fs.seekEnd(${object}, ${args[0] ?? "0"})`;
      case "get_position":
        return `host.fs.getPosition(${object})`;
      case "flush":
        return `host.fs.flush(${object})`;
      case "get_error":
        return `host.fs.getError(${object})`;
      case "is_open":
        return `host.fs.isOpen(${object})`;
      case "get_path":
        return `host.fs.getPath(${object})`;
      case "get_path_absolute":
        return `host.fs.getPathAbsolute(${object})`;
      case "store_line":
        return `host.fs.storeLine(${object}, ${first})`;
      case "get_csv_line":
        return `new GdPackedStringArray(host.fs.readCsvLine(${object}, ${args[0] ?? '","'}))`;
      case "store_csv_line":
        return `host.fs.storeCsvLine(${object}, ${first}.values(), ${args[1] ?? '","'})`;
      case "get_8":
        return `gdFileReadInt(host, ${object}, 1, gdFileIsBigEndian(host, ${object}))`;
      case "get_16":
        return `gdFileReadInt(host, ${object}, 2, gdFileIsBigEndian(host, ${object}))`;
      case "get_32":
        return `gdFileReadInt(host, ${object}, 4, gdFileIsBigEndian(host, ${object}))`;
      case "get_64":
        return `gdFileRead64(host, ${object}, gdFileIsBigEndian(host, ${object}))`;
      case "get_half":
        return `gdFileReadFloat(host, ${object}, 2, gdFileIsBigEndian(host, ${object}), "half")`;
      case "get_float":
      case "get_real":
        return `gdFileReadFloat(host, ${object}, 4, gdFileIsBigEndian(host, ${object}), "float")`;
      case "get_double":
        return `gdFileReadFloat(host, ${object}, 8, gdFileIsBigEndian(host, ${object}), "double")`;
      case "get_buffer":
        return `gdFileReadBuffer(host, ${object}, ${first})`;
      case "store_8":
        return `gdFileWriteInt(host, ${object}, ${first}, 1, gdFileIsBigEndian(host, ${object}))`;
      case "store_16":
        return `gdFileWriteInt(host, ${object}, ${first}, 2, gdFileIsBigEndian(host, ${object}))`;
      case "store_32":
        return `gdFileWriteInt(host, ${object}, ${first}, 4, gdFileIsBigEndian(host, ${object}))`;
      case "store_64":
        return `gdFileWriteInt(host, ${object}, ${first}, 8, gdFileIsBigEndian(host, ${object}))`;
      case "store_half":
        return `gdFileWriteFloat(host, ${object}, ${first}, 2, gdFileIsBigEndian(host, ${object}), "half")`;
      case "store_float":
      case "store_real":
        return `gdFileWriteFloat(host, ${object}, ${first}, 4, gdFileIsBigEndian(host, ${object}), "float")`;
      case "store_double":
        return `gdFileWriteFloat(host, ${object}, ${first}, 8, gdFileIsBigEndian(host, ${object}), "double")`;
      case "store_buffer":
        return `gdFileWriteBytes(host, ${object}, ${first}.values())`;
      case "is_big_endian":
        return `gdFileIsBigEndian(host, ${object})`;
      case "set_big_endian":
        return `gdFileSetBigEndian(host, ${object}, ${first})`;
      case "get_var":
        return `gdFileReadVar(host, ${object}, ${first === "" ? "false" : first})`;
      case "store_var": {
        const value = expression.args[0];
        if (value === undefined) throw new UnsupportedError("FileAccess.store_var is missing its value", expression.span);
        return `gdFileStoreVar(host, ${object}, ${emitVariantOperand(value)}, ${second === "" ? "false" : second})`;
      }
      case "get_pascal_string":
        return `gdFileReadPascalString(host, ${object})`;
      case "store_pascal_string":
        return `gdFileStorePascalString(host, ${object}, ${first})`;
    }
  }
  if (expression.object.type === "dir") {
    const resolved = `gdDirResolve(host, ${object})`;
    switch (method) {
      case "dir_exists":
        return `host.fs.dirExists(${resolved}, ${first})`;
      case "file_exists":
        return `host.fs.dirFileExists(${resolved}, ${first})`;
      case "make_dir":
        return `host.fs.makeDir(${resolved}, ${first})`;
      case "make_dir_recursive":
        return `host.fs.makeDirRecursive(${resolved}, ${first})`;
      case "remove":
        return `host.fs.removeEntry(${resolved}, ${first})`;
      case "rename":
        return `host.fs.renameEntry(${resolved}, ${first}, ${second})`;
      case "copy":
        return `gdDirCopy(host, ${first}, ${second})`;
      case "change_dir":
        return `gdDirChangeDir(host, ${object}, ${first})`;
      case "get_files":
        return `new GdPackedStringArray(gdDirFiles(host, ${object}))`;
      case "get_directories":
        return `new GdPackedStringArray(gdDirDirectories(host, ${object}))`;
      case "get_current_dir":
        return `host.fs.getCurrentDir(${resolved}, ${args[0] ?? "true"})`;
      case "current_is_dir":
        return `gdDirCurrentIsDir(host, ${object})`;
      case "list_dir_begin":
        return `gdDirListBegin(host, ${object})`;
      case "get_next":
        return `gdDirGetNext(host, ${object})`;
      case "list_dir_end":
        return `gdDirListEnd(host, ${object})`;
      case "get_include_hidden":
        return `gdDirGetIncludeHidden(host, ${object})`;
      case "set_include_hidden":
        return `gdDirSetIncludeHidden(host, ${object}, ${first})`;
      case "get_include_navigational":
        return `gdDirGetIncludeNavigational(host, ${object})`;
      case "set_include_navigational":
        return `gdDirSetIncludeNavigational(host, ${object}, ${first})`;
      case "get_filesystem_type":
        return '(() => { const $raw = host.os.getEnvironment("GD2JS_FILESYSTEM_TYPE"); if ($raw !== "") return $raw; const $name = host.os.getName(); return $name === "Windows" ? "NTFS" : $name === "macOS" ? "APFS" : "ext4"; })()';
      case "get_space_left":
        return '(() => { const $raw = host.os.getEnvironment("GD2JS_SPACE_LEFT"); if ($raw === "") return 1000000000; const $value = Math.trunc(Number($raw)); return Number.isFinite($value) && $value >= 0 ? $value : 1000000000; })()';
      case "get_current_drive":
        return "0";
      case "get_drive_count":
        return "1";
      case "get_drive_name":
        return `(() => { const $index = Math.trunc(${first}); return $index === 0 ? "res://" : ""; })()`;
      case "is_case_sensitive":
        return `(() => { void (${first}); const $raw = host.os.getEnvironment("GD2JS_CASE_SENSITIVE"); return $raw === "" ? host.os.getName() !== "Windows" : !($raw === "0" || $raw.toLowerCase() === "false"); })()`;
      case "is_bundle":
        return `(() => { void (${first}); return false; })()`;
      case "is_link":
        return `(() => { void (${first}); return false; })()`;
      case "is_equivalent":
        return `(() => { const $resolved = gdDirResolve(host, ${object}); const $current = host.fs.getCurrentDir($resolved, true); const $normalize = (path: string): string => { const $absolute = path.startsWith("res://") || path.startsWith("/") || path.includes("://") || /^[A-Za-z]:[\\\\/]/.test(path); const $joined = $absolute ? path : ($current.endsWith("/") ? $current + path : $current + "/" + path); return gdStringSimplifyPath($joined); }; const $raw = host.os.getEnvironment("GD2JS_CASE_SENSITIVE"); const $sensitive = $raw === "" ? host.os.getName() !== "Windows" : !($raw === "0" || $raw.toLowerCase() === "false"); let $a = $normalize(${first}); let $b = $normalize(${second}); if (!$sensitive) { $a = $a.toLowerCase(); $b = $b.toLowerCase(); } return $a === $b; })()`;
    }
  }
  throw new UnsupportedError(`cannot emit method '${method}'`, expression.span);
}

