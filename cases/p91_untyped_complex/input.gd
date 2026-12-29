var a: Array = [1, "x", [2, 3], Vector2(4, 5)]
print(a)
print(a[2])
print(a[3])
print(typeof(a[2]), "|", typeof(a[3]))
var inner: Dictionary = {"k": 1}
var d: Dictionary = {"arr": [6, 7], "vec": Vector3(1, 2, 3), "p": PackedInt32Array([8, 9]), "inner": inner}
print(d)
print(typeof(d["arr"]), "|", typeof(d["vec"]), "|", typeof(d["p"]), "|", typeof(d["inner"]))
