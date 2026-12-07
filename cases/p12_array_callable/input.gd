var a: Array[int] = [1, 2, 3, 4]
var even = func(x: int) -> bool: return x % 2 == 0
var doubled = func(x: int) -> int: return x * 2
var sum = func(acc: int, x: int) -> int: return acc + x
print("all=", a.all(even), ",", a.any(even))
print("filter=", a.filter(even))
print("map=", a.map(doubled))
print("reduce=", a.reduce(sum, 0))
