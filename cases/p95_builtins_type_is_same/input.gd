print(type_string(0), "|", type_string(TYPE_INT), "|", type_string(TYPE_STRING), "|", type_string(TYPE_VECTOR2), "|", type_string(TYPE_PACKED_VECTOR4_ARRAY))
var a: Array = [1, 2]
var b := a
var c: Array = [1, 2]
print(is_same(a, b), "|", is_same(a, c), "|", is_same(1, 1), "|", is_same(1, 1.0), "|", is_same("a", "a"))
var v1: Variant = a
var v2: Variant = b
print(is_same(v1, v2), "|", is_same(v1, c), "|", is_same(Vector2(1, 2), Vector2(1, 2)), "|", is_same(Vector2(1, 2), Vector2(1, 3)), "|", is_same(null, null))
var d1: Dictionary = {"a": 1}
var d2 := d1
var d3: Dictionary = {"a": 1}
print(is_same(d1, d2), "|", is_same(d1, d3))
