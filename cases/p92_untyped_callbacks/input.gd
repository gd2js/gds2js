var a: Array = [1, 2, 3, 4]
print(a.filter(func(x): return x > 2))
print(a.map(func(x): return x * 2))
print(a.all(func(x): return x > 0), "|", a.any(func(x): return x > 3))
var b: Array = [1, 2, 3, 4]
b.sort_custom(func(x, y): return x > y)
print(b)
var zero: Variant = 0
print(a.reduce(func(acc, x): return acc + x, zero))
var sorted: Array = [1, 2, 3, 4]
print(sorted.bsearch_custom(3, func(x, y): return x < y))
