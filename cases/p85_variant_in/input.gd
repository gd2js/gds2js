var arr: Array = [1, "x", true]
var v1: Variant = 1
var vx: Variant = "x"
var v2: Variant = 2
print(v1 in arr, "|", vx in arr, "|", v2 in arr, "|", v2 not in arr)
var typed: Array[int] = [3, 4]
var vt: Variant = 4
var v5: Variant = 5
print(vt in typed, "|", v5 in typed)
var d: Variant = {"a": 1}
print("a" in d, "|", "b" in d, "|", "a" not in d)
var s: Variant = "hello"
print("ell" in s, "|", "z" in s)
var container: Variant = [10, 20]
print(10 in container, "|", 30 in container)
