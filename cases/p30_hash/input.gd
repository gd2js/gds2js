print(hash(null), "|", hash(true), "|", hash(false), "|", hash(42), "|", hash(-7), "|", hash(1.5), "|", hash(""), "|", hash("abc"), "|", hash("héllo 中文"))
print(hash(Vector2(1.0, 2.0)), "|", hash(Vector2i(1, 2)), "|", hash(Vector3(1.0, 2.0, 3.0)), "|", hash(Vector3i(1, 2, 3)))
print(hash(Vector4(1.0, 2.0, 3.0, 4.0)), "|", hash(Vector4i(1, 2, 3, 4)), "|", hash(Rect2(1.0, 2.0, 3.0, 4.0)), "|", hash(Rect2i(1, 2, 3, 4)))
print(hash(Color(0.5, 0.25, 0.75, 1.0)), "|", hash(Color(0.5, 0.9, 0.75, 1.0)), "|", hash(Plane(1.0, 2.0, 3.0, 4.0)), "|", hash(Quaternion(1.0, 2.0, 3.0, 4.0)))
var ai: Array[int] = [1, 2]
var astr: Array[String] = ["a", "b"]
var empty: Array[int] = [1]
empty.clear()
print(hash(ai), "|", hash(astr), "|", hash(empty))
var d1: Dictionary[String, int] = {"a": 1, "b": 2}
var d2: Dictionary[String, int] = {"b": 2, "a": 1}
var ed: Dictionary[String, int] = {"a": 1}
ed.erase("a")
print(hash(d1), "|", hash(d2), "|", hash(ed))
print(hash(PackedByteArray([1, 2])), "|", hash(PackedInt32Array([1, 2])), "|", hash(PackedInt32Array()), "|", hash(PackedFloat32Array([1.0, 2.0])), "|", hash(PackedStringArray(["a", "b"])), "|", hash(PackedStringArray()))
print(hash(PackedVector2Array([Vector2(1, 2)])), "|", hash(PackedColorArray([Color(1, 0, 0, 1)])), "|", hash(PackedFloat64Array([1.5])), "|", hash(PackedVector3Array([Vector3(1.0, 2.0, 3.0)])), "|", hash(PackedVector4Array([Vector4(1.0, 2.0, 3.0, 4.0)])))
