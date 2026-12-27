var a: Array[int] = []
a.append(1)
var d: Dictionary[String, int] = {}
d["a"] = 2
const C: Array[String] = []
func f() -> Array[int]:
	return []
func g() -> Dictionary[String, int]:
	return {}
var b: Array[int] = []
b = []
class K:
	var xs: Array[int] = []
	var map: Dictionary[String, int] = {}
print(a, "|", d, "|", C, "|", f(), "|", g(), "|", b)
print(K.new().xs, "|", K.new().map)
