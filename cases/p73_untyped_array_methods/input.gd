var a: Array = [1, 2, 1, "x", 1]
a.erase(1)
print(a)
var b: Array = ["a", "b", "c", "b"]
print(b.count("b"), "|", b.rfind("b"), "|", b.rfind("b", -3))
print(b.has("b"), "|", b.has(1))
print(a.has(2), "|", a.count(1), "|", a.rfind("x"))
