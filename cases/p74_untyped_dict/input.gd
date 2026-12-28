var d: Dictionary = {}
d["a"] = 1
d["b"] = "x"
d[3] = true
print(d.size(), "|", d.has("a"), "|", d.has("z"), "|", d.get("a"), "|", d.get("z"))
print(d["a"], "|", d["b"], "|", d[3], "|", typeof(d["a"]), "|", typeof(d["b"]))
var e := {}
e["k"] = 2.5
print(e, "|", e["k"])
var f: Dictionary = {"x": 1, "y": "z", 2: false}
print(f)
var keys := d.keys()
print(keys.size(), "|", keys.has("a"))
for k in d:
	print(typeof(k), "|", k)
d.erase("a")
print(d.has("a"), "|", d.size())
