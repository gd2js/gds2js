var f := func(x: int = 2) -> int: return x
print(f.call(), f.call(5))
class Calc:
	func add(a: int, b: int = 10) -> int:
		return a + b
var c := Calc.new()
print(c.add(5), c.add(5, 2))
var add_ref := c.add
print(add_ref.call(3), add_ref.call(3, 4))
