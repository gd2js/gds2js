import type { IrMathKind, IrPackedKind } from "../types.ts";
export const HOST_NAMESPACES: readonly string[] = ["FileAccess", "DirAccess", "OS", "Time", "JSON", "ConfigFile", "RegEx", "RegExMatch", "PackedDataContainer", "RandomNumberGenerator", "StreamPeerBuffer", "Node", "Node2D", "PackedScene", "Resource", "Marshalls", "Engine", "ProjectSettings", "ClassDB", "ResourceLoader", "ResourceSaver", "ResourceUID", "Translation", "TranslationDomain", "TranslationServer", "WeakRef", "XMLParser", "ResourcePreloader", "Mutex", "Semaphore", "AStar2D", "AStar3D", "AStarGrid2D", "Geometry2D", "Geometry3D", "Curve", "Curve2D", "Curve3D", "Gradient", "CurveTexture", "CurveXYZTexture", "GradientTexture1D", "GradientTexture2D"];
export const PACKED_TYPE_NAMES: Readonly<Record<string, IrPackedKind>> = {
  PackedStringArray: "string",
  PackedInt32Array: "int32",
  PackedFloat32Array: "float32",
  PackedByteArray: "byte",
  PackedInt64Array: "int64",
  PackedFloat64Array: "float64",
  PackedVector2Array: "vector2",
  PackedVector3Array: "vector3",
  PackedVector4Array: "vector4",
  PackedColorArray: "color",
};
export const MATH_TYPE_NAMES: Readonly<Record<string, IrMathKind>> = {
  Vector2: "vector2",
  Vector2i: "vector2i",
  Vector3: "vector3",
  Vector3i: "vector3i",
  Vector4: "vector4",
  Vector4i: "vector4i",
  Plane: "plane",
  Quaternion: "quaternion",
  Rect2: "rect2",
  Rect2i: "rect2i",
  Transform2D: "transform2d",
  Transform3D: "transform3d",
  Basis: "basis",
  AABB: "aabb",
  Projection: "projection",
  Color: "color",
};
export const FILE_MODE_VALUES: Readonly<Record<string, number>> = { READ: 1, WRITE: 2, READ_WRITE: 3 };
export const RESOURCE_UID_CONSTANT_VALUES: Readonly<Record<string, number>> = { INVALID_ID: -1 };
export const CURVE_CONSTANT_VALUES: Readonly<Record<string, number>> = {
  TANGENT_FREE: 0,
  TANGENT_LINEAR: 1,
  TANGENT_MODE_COUNT: 2,
};
export const GRADIENT_CONSTANT_VALUES: Readonly<Record<string, number>> = {
  GRADIENT_INTERPOLATE_LINEAR: 0,
  GRADIENT_INTERPOLATE_CONSTANT: 1,
  GRADIENT_INTERPOLATE_CUBIC: 2,
  GRADIENT_COLOR_SPACE_SRGB: 0,
  GRADIENT_COLOR_SPACE_LINEAR_SRGB: 1,
  GRADIENT_COLOR_SPACE_OKLAB: 2,
};
export const CURVE_TEXTURE_CONSTANT_VALUES: Readonly<Record<string, number>> = {
  TEXTURE_MODE_RGB: 0,
  TEXTURE_MODE_RED: 1,
};
export const GRADIENT_TEXTURE_2D_CONSTANT_VALUES: Readonly<Record<string, number>> = {
  FILL_LINEAR: 0,
  FILL_RADIAL: 1,
  FILL_SQUARE: 2,
  REPEAT_NONE: 0,
  REPEAT: 1,
  REPEAT_MIRROR: 2,
};
export const ASTAR_GRID_CONSTANT_VALUES: Readonly<Record<string, number>> = {
  HEURISTIC_EUCLIDEAN: 0,
  HEURISTIC_MANHATTAN: 1,
  HEURISTIC_OCTILE: 2,
  HEURISTIC_CHEBYSHEV: 3,
  HEURISTIC_MAX: 4,
  DIAGONAL_MODE_ALWAYS: 0,
  DIAGONAL_MODE_NEVER: 1,
  DIAGONAL_MODE_AT_LEAST_ONE_WALKABLE: 2,
  DIAGONAL_MODE_ONLY_IF_NO_OBSTACLES: 3,
  DIAGONAL_MODE_MAX: 4,
  CELL_SHAPE_SQUARE: 0,
  CELL_SHAPE_ISOMETRIC_RIGHT: 1,
  CELL_SHAPE_ISOMETRIC_DOWN: 2,
  CELL_SHAPE_MAX: 3,
};
export const RESOURCE_CONSTANT_VALUES: Readonly<Record<string, number>> = { DEEP_DUPLICATE_NONE: 0, DEEP_DUPLICATE_INTERNAL: 1, DEEP_DUPLICATE_ALL: 2 };
export const NODE_CONSTANT_VALUES: Readonly<Record<string, number>> = {
  DUPLICATE_SIGNALS: 1,
  DUPLICATE_GROUPS: 2,
  DUPLICATE_SCRIPTS: 4,
  DUPLICATE_USE_INSTANTIATION: 8,
};
export const RESOURCE_SAVER_CONSTANT_VALUES: Readonly<Record<string, number>> = {
  FLAG_NONE: 0,
  FLAG_RELATIVE_PATHS: 1,
  FLAG_BUNDLE_RESOURCES: 2,
  FLAG_CHANGE_PATH: 4,
  FLAG_OMIT_EDITOR_PROPERTIES: 8,
  FLAG_SAVE_BIG_ENDIAN: 16,
  FLAG_COMPRESS: 32,
  FLAG_REPLACE_SUBRESOURCE_PATHS: 64,
};
export const RESOURCE_LOADER_CONSTANT_VALUES: Readonly<Record<string, number>> = {
  CACHE_MODE_IGNORE: 0,
  CACHE_MODE_REUSE: 1,
  CACHE_MODE_REPLACE: 2,
  CACHE_MODE_IGNORE_DEEP: 3,
  CACHE_MODE_REPLACE_DEEP: 4,
  THREAD_LOAD_INVALID_RESOURCE: 0,
  THREAD_LOAD_IN_PROGRESS: 1,
  THREAD_LOAD_FAILED: 2,
  THREAD_LOAD_LOADED: 3,
};
export const VECTOR_AXIS_VALUES: Readonly<Record<string, Readonly<Record<string, number>>>> = {
  Vector2: { AXIS_X: 0, AXIS_Y: 1 },
  Vector2i: { AXIS_X: 0, AXIS_Y: 1 },
  Vector3: { AXIS_X: 0, AXIS_Y: 1, AXIS_Z: 2 },
  Vector3i: { AXIS_X: 0, AXIS_Y: 1, AXIS_Z: 2 },
  Vector4: { AXIS_X: 0, AXIS_Y: 1, AXIS_Z: 2, AXIS_W: 3 },
  Vector4i: { AXIS_X: 0, AXIS_Y: 1, AXIS_Z: 2, AXIS_W: 3 },
};
export const VECTOR_CONSTANT_VALUES: Readonly<Record<string, Readonly<Record<string, readonly number[]>>>> = {
  Vector2: {
    ZERO: [0, 0],
    ONE: [1, 1],
    INF: [Number.POSITIVE_INFINITY, Number.POSITIVE_INFINITY],
    LEFT: [-1, 0],
    RIGHT: [1, 0],
    UP: [0, -1],
    DOWN: [0, 1],
  },
  Vector2i: {
    ZERO: [0, 0],
    ONE: [1, 1],
    MIN: [-2147483648, -2147483648],
    MAX: [2147483647, 2147483647],
    LEFT: [-1, 0],
    RIGHT: [1, 0],
    UP: [0, -1],
    DOWN: [0, 1],
  },
  Vector3: {
    ZERO: [0, 0, 0],
    ONE: [1, 1, 1],
    INF: [Number.POSITIVE_INFINITY, Number.POSITIVE_INFINITY, Number.POSITIVE_INFINITY],
    LEFT: [-1, 0, 0],
    RIGHT: [1, 0, 0],
    UP: [0, 1, 0],
    DOWN: [0, -1, 0],
    FORWARD: [0, 0, -1],
    BACK: [0, 0, 1],
    MODEL_LEFT: [1, 0, 0],
    MODEL_RIGHT: [-1, 0, 0],
    MODEL_TOP: [0, 1, 0],
    MODEL_BOTTOM: [0, -1, 0],
    MODEL_FRONT: [0, 0, 1],
    MODEL_REAR: [0, 0, -1],
  },
  Vector3i: {
    ZERO: [0, 0, 0],
    ONE: [1, 1, 1],
    MIN: [-2147483648, -2147483648, -2147483648],
    MAX: [2147483647, 2147483647, 2147483647],
    LEFT: [-1, 0, 0],
    RIGHT: [1, 0, 0],
    UP: [0, 1, 0],
    DOWN: [0, -1, 0],
    FORWARD: [0, 0, -1],
    BACK: [0, 0, 1],
  },
  Vector4: {
    ZERO: [0, 0, 0, 0],
    ONE: [1, 1, 1, 1],
    INF: [Number.POSITIVE_INFINITY, Number.POSITIVE_INFINITY, Number.POSITIVE_INFINITY, Number.POSITIVE_INFINITY],
  },
  Vector4i: {
    ZERO: [0, 0, 0, 0],
    ONE: [1, 1, 1, 1],
    MIN: [-2147483648, -2147483648, -2147483648, -2147483648],
    MAX: [2147483647, 2147483647, 2147483647, 2147483647],
  },
};
export const OS_SYSTEM_DIR_VALUES: Readonly<Record<string, number>> = {
  SYSTEM_DIR_DESKTOP: 0,
  SYSTEM_DIR_DCIM: 1,
  SYSTEM_DIR_DOCUMENTS: 2,
  SYSTEM_DIR_DOWNLOADS: 3,
  SYSTEM_DIR_MOVIES: 4,
  SYSTEM_DIR_MUSIC: 5,
  SYSTEM_DIR_PICTURES: 6,
  SYSTEM_DIR_RINGTONES: 7,
};
