var a: Array[int] = [10, 20, 20, 30, 40]
print("bsearch:", a.bsearch(20), a.bsearch(20, false), a.bsearch(5), a.bsearch(50))
print("custom:", a.bsearch_custom(20, func(x: int, y: int) -> bool: return x < y), a.bsearch_custom(20, func(x: int, y: int) -> bool: return x > y))
var b: Array[int] = [3, 1, 4, 1, 5, 9, 2]
b.sort_custom(func(x: int, y: int) -> bool: return x > y)
print("sorted desc:", b)
var s: Array[String] = ["apple", "banana", "cherry"]
print("str bsearch:", s.bsearch("banana"), s.bsearch("cherry", false), s.bsearch("blue"))
seed(12345)
var r: Array[int] = [1, 2, 3, 4, 5, 6]
print("pick:", r.pick_random(), r.pick_random(), r.pick_random())
seed(12345)
print("shuffle:", r)
r.shuffle()
print("shuffled:", r)
var empty: Array[int] = [1]
empty.clear()
empty.shuffle()
print("empty shuffle:", empty)
seed(12345)
print("pick again:", r.pick_random())
