class C:
	static var _v: int = 0
	static var v: int:
		get:
			return _v * 2
		set(value):
			_v = value + 1
	static func bump() -> void:
		v += 1
C._v = 0
print(C.v)
C.v = 4
print(C.v)
C.bump()
print(C.v)
var c := C.new()
print(c.v)
c.v = 1
print(C.v)
