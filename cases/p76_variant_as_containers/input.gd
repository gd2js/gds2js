var a: Array[int] = [1, 2]
var v: Variant = a
var u: Array[int] = v as Array[int]
print(typeof(u), "|", u is Array[int], "|", u)
var e: Array = []
e.append(5)
var v2: Variant = e
var u2: Array = v2 as Array
print(typeof(u2), "|", u2[0], "|", u2[0] + 1)
var d: Dictionary = {"a": 1}
var w: Variant = d
var du: Dictionary = w as Dictionary
print(typeof(du), "|", du["a"], "|", du.get("b"))
var d2: Dictionary[String, int] = {"b": 2}
var w2: Variant = d2
var du2: Dictionary[String, int] = w2 as Dictionary[String, int]
print(typeof(du2), "|", du2["b"], "|", du2.size())
