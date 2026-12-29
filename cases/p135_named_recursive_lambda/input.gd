func run() -> void:
	var fact := func f(n: int) -> int:
		if n <= 1:
			return 1
		return n * f.call(n - 1)
	print(fact.call(5), "|", fact)
	var fact2 := func f2(n: int) -> int:
		if n <= 1:
			return 1
		return n * f2(n - 1)
	print(fact2.call(6))
	var outer := 10
	var scaled := func scale(n: int) -> int:
		if n <= 0:
			return 0
		return n * outer + scale.call(n - 1)
	print(scaled.call(3))

run()
