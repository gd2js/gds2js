var a: Array = [1, 2, 3, 4]
print(a.filter(func(x: Variant) -> bool: return x > 2))
print(a.map(func(x: Variant) -> int: return 10))
print(a.all(func(x: Variant) -> bool: return x > 0), "|", a.any(func(x: Variant) -> bool: return x > 3))
var b: Array = [1, 2, 3, 4]
b.sort_custom(func(x: Variant, y: Variant) -> bool: return x > y)
print(b)
print(a.reduce(func(acc: int, x: Variant) -> int: return acc + (x as int), 0))
