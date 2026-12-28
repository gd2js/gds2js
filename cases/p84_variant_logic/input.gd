var a: Variant = 1
var b: Variant = 2
var z: Variant = 0
var f: Variant = false
var t: Variant = true
print(a and b, "|", a or z, "|", f and b, "|", f or b, "|", t and t)
print(typeof(a and b), "|", typeof(a or z), "|", typeof(f and b))
if a and b:
	print("both truthy")
if z or f:
	print("bad")
else:
	print("falsy")
