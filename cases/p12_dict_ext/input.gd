var d := {"a": 1, "b": 2}
d.merge({"b": 3, "c": 4})
print("merged=", d)
var keys: Array[String] = ["a", "c"]
print("has_all=", d.has_all(keys))
print("find_key=", d.find_key(4), ",", d.get("a"), ",", d.get("z", -1))
print("dup=", d.duplicate())
d.clear()
print("cleared=", d, ",", d.is_empty())
