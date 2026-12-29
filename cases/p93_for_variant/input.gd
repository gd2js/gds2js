var count: Variant = 3
for i in count:
	print(i)
var s: Variant = "ab"
for c in s:
	print(c)
var arr: Array = [1, 2]
var av: Variant = arr
for x in av:
	print(x)
var typed: Array[int] = [3, 4]
var tv: Variant = typed
for x in tv:
	print(x, "|", typeof(x))
var d: Dictionary = {"a": 1, "b": 2}
var dv: Variant = d
for k in dv:
	print(k)
var p: Variant = PackedInt32Array([5, 6])
for x in p:
	print(x)
