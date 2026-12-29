var x := 5
var y := x + 1
var _backing := 3
var p: int:
	get:
		return _backing
	set(value):
		_backing = value
func f() -> int:
	return x + y
print(f())
x = 7
print(f())
func bump() -> void:
	x += 1
bump()
print(x)
print(p)
p = 9
print(p)
