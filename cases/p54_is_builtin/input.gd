var i: int = 1
var f: float = 1.0
var s: String = "a"
var a: Array[int] = [1]
var v: Variant = 2
print(i is int, "|", f is float, "|", s is String, "|", a is Array[int])
print(v is int, "|", v is float, "|", v is String)
print(i as int, "|", f as float)
