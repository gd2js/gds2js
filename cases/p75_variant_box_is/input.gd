var a: Array[int] = [1, 2]
var v: Variant = a
print(typeof(v), "|", v is Array, "|", v is Array[int], "|", v is Array[float], "|", v is Dictionary)
print(v)
var d: Dictionary[String, int] = {"a": 1}
var w: Variant = d
print(typeof(w), "|", w is Dictionary, "|", w is Dictionary[String, int], "|", w is Dictionary[String, float], "|", w is Array)
print(w)
var m: Variant = Vector2(1, 2)
print(typeof(m), "|", m is Vector2, "|", m is Vector3, "|", m)
var p: Variant = PackedInt32Array([3, 4])
print(typeof(p), "|", p is PackedInt32Array, "|", p is PackedFloat64Array, "|", p)
