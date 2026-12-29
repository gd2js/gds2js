var x: int = 5:
	get:
		return x + 10
	set(value):
		x = value * 2
func show() -> int:
	return x
print(x)
x = 3
print(x)
print(show())
