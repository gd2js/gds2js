class A:
	var x: int = 1:
		get:
			return x + 10
		set(value):
			x = value
	func f() -> void:
		print(x)
		x = 5
		print(x)
class B:
	var y: int = 1:
		set(value):
			y = value * 2
	func f() -> void:
		print(y)
		y = 5
		print(y)
class C:
	var _v: int = 0
	var v: int:
		get:
			return _v * 2
		set(value):
			_v = value + 1
	func bump() -> void:
		v += 1
var a := A.new()
a.f()
print(a.x)
a.x = 7
print(a.x)
var b := B.new()
b.f()
print(b.y)
b.y = 7
print(b.y)
var c := C.new()
print(c.v)
c.v = 4
print(c.v)
c.bump()
print(c.v)
