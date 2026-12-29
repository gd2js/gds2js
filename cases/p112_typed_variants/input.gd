var d: Dictionary[Variant, bool] = {1: true, "x": false}
print(d.get(1), d.get("x"), d.has(1), d.keys())
var n: Dictionary[String, Variant] = {"a": 1, "b": "x"}
print(n["a"], n["b"])
var a: Array[StringName] = [&"x", &"y"]
print(a, a[0], a.has(&"y"))
