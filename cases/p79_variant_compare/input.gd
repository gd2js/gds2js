var a: Variant = 2
var b: Variant = 3.5
var s: Variant = "apple"
var n: Variant = null
print(a == 2, "|", a == 2.0, "|", a != 3, "|", n == null, "|", n == 0)
print(a < b, "|", a <= 2, "|", b > a, "|", b >= 3, "|", s < "banana", "|", s >= "apple")
var t: Variant = true
print(t == true, "|", t > false, "|", false < t)
var arr: Array = [1, 2]
var d: Variant = arr
print(d == d, "|", (d as Array).size())
