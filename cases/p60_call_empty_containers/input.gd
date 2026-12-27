func takes(xs: Array[int], d: Dictionary[String, int]) -> void:
	print(xs, d)
takes([], {})
class C:
	func m(xs: Array[int]) -> void:
		print(xs)
	static func s(xs: Array[int]) -> void:
		print(xs)
var c := C.new()
c.m([])
C.s([])
