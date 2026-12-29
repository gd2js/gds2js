func run() -> void:
	var d: Dictionary = {"a": 1, "b": 2}
	d.merge({"b": 20, "c": 3})
	print("merge ", d)
	d.merge({"a": 100, "d": 4}, true)
	print("merge2 ", d)
	var m := d.merged({"a": 0, "e": 5})
	print("merged ", m, "|", d)
	var m2 := d.merged({"a": 9}, true)
	print("merged2 ", m2)
	print("find ", d.find_key(2), "|", d.find_key(20), "|", d.find_key(999), "|", d.find_key(true))
	var f: Dictionary = {"arr": [1, 2], "dict": {"x": 1}}
	print("findarr ", f.find_key([1, 2]), "|", f.find_key({"x": 1}))
	print("hasall ", d.has_all(["a", "c"]), "|", d.has_all([1, 2]), "|", d.has_all(["a", 999]))
	var g: Dictionary = {"a": 1}
	print("goa ", g.get_or_add("a", 5), "|", g.get_or_add("b", 2), "|", g.get_or_add("c"), "|", g)
	var u: Dictionary = {"a": 1}
	print("goa2 ", u.get_or_add("x"), "|", typeof(u.get_or_add("y")), "|", u)
	var arr_val: Array = [1, 2]
	var dict_val: Dictionary = {"k": "v"}
	var dup1: Dictionary = {"a": arr_val, "b": dict_val}
	var dd := dup1.duplicate_deep()
	var dda := dd["a"] as Array
	dda.append(3)
	var ddb := dd["b"] as Dictionary
	ddb["k"] = "changed"
	print("deep ", dup1, "|", dd)
	var ds := dup1.duplicate()
	var dsa := ds["a"] as Array
	dsa.append(4)
	print("shallow ", dup1, "|", ds)
	var dt := dup1.duplicate(true)
	var dta := dt["a"] as Array
	dta.append(5)
	print("dupdeep ", dup1, "|", dt)
	print("req ", d.recursive_equal(d, 0), "|", d.recursive_equal({"a": 1}, 0))
	var n1: Dictionary = {"a": [1, 2], "b": {"x": 1}}
	var n2: Dictionary = {"a": [1, 2], "b": {"x": 1}}
	var n3: Dictionary = {"a": [1, 2], "b": {"x": 2}}
	var n4: Dictionary = {"a": [1, 2], "b": {"x": 1}}
	n4["extra"] = 1
	print("reqnested ", n1.recursive_equal(n2, 0), "|", n1.recursive_equal(n3, 0), "|", n1.recursive_equal(n4, 0))
	var rt: Dictionary = {"a": 1}
	var tt: Dictionary[String, int] = {"a": 1}
	print("reqtyped ", rt.recursive_equal(tt, 0))
	var mixed: Dictionary[String, int] = {"b": 9}
	var un: Dictionary = {"a": 1}
	un.merge(mixed)
	print("merge typed ", un)
	var un2 := un.merged(mixed)
	print("merged typed ", un2)
	print("find typed ", un.find_key(9), "|", un.get_or_add("c", mixed))

run()
