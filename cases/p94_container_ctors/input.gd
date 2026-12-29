var a := Array()
a.append("x")
var b := Array([1, 2])
var d := Dictionary()
d["k"] = true
var e := Dictionary({"a": 1})
print(a, "|", b, "|", d, "|", e)
var typed: Array[int] = [3, 4]
var u := Array(typed)
u.append(5)
print(u, "|", typeof(u[0]), "|", typeof(u[2]), "|", u is Array[int])
var inner: Dictionary[String, int] = {"k": 1}
var du := Dictionary(inner)
du["extra"] = 2
print(du, "|", typeof(du["k"]), "|", typeof(du["extra"]), "|", du is Dictionary[String, int])
var mixed: Dictionary = {"x": "s"}
var dm := Dictionary(mixed)
dm["y"] = true
print(dm, "|", typeof(dm["x"]), "|", dm["y"])
