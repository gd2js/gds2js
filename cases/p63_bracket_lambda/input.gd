print((func(x: int) -> int:
	var y := x + 1
	return y * 2).call(3))
var arr: Array[int] = [1, 2, 3]
var out := arr.map(func(x: int) -> int:
	var y := x + 1
	return y * 2)
print(out)
var filtered := arr.filter(func(x: int) -> bool:
	var limit := 1
	return x > limit)
print(filtered)
