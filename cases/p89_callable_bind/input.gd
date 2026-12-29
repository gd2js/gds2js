func add(a: int, b: int) -> int:
	return a * 10 + b
var f := func(a: int, b: int) -> int: return a * 10 + b
var g := f.bind(1)
print(g.call(2))
var h := f.bind(3, 4)
print(h.call())
print(add.callv([5, 6]))
var arr: Array[int] = [7, 8]
print(f.callv(arr))
var c := func(x: int) -> int: return x * 2
print(c.bind(5).call())
