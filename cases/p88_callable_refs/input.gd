func double(x: int) -> int:
	return x * 2
class C:
	static func static_double(x: int) -> int:
		return x * 2
	func triple(x: int) -> int:
		return x * 3
	func self_ref_value(x: int) -> int:
		var f := self.triple
		return f.call(x)
	func bare_ref(x: int) -> int:
		var f := triple
		return f.call(x)
var a: Array[int] = [1, 2, 3]
print(a.map(double))
var c := C.new()
print(a.map(c.triple))
var f := double
print(f.call(4))
print(a.map(func(x: int) -> int: return x + 1))
var sf := C.static_double
print(a.map(sf))
print(a.map(C.static_double))
var c1 := C.new()
var old := c1
var g := c1.triple
c1 = C.new()
print(g.call(4))
print(C.new().self_ref_value(5))
print(C.new().bare_ref(6))
