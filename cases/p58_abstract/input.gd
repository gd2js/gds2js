@abstract
class Shape:
	@abstract func area() -> int
	func describe() -> String:
		return "area=" + str(area())
class Square extends Shape:
	var side: int = 3
	func area() -> int:
		return side * side
var s := Square.new()
print(s.area(), "|", s.describe())
