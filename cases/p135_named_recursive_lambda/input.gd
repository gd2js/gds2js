func run() -> void:
	var double := func(n: int) -> int: return n * 2
	var add := func(a: int, b: int) -> int: return a + b
	print(double.call(21), "|", double)
	print(add.call(2, 3))
	var outer := 10
	var scaled := func(n: int) -> int: return n * outer
	print(scaled.call(3))

run()
