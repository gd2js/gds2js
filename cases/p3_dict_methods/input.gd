var d: Dictionary[String, int] = {"a": 1, "b": 2}
print(d.size(), d.has("a"), d.is_empty())
print(d.get("a"))
print(d.values())
print(d.keys())
d.erase("a")
print(d)
