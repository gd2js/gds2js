func run() -> void:
	var src: Array = [1, 2, 3, 4]
	var a: Variant = src
	print(a.map(func(x): return x * 2))
	print(a.filter(func(x): return x % 2 == 0))
	print(a.any(func(x): return x > 3), "|", a.all(func(x): return x > 0))
	print(a.reduce(func(acc, x): return acc + x, 0))
	print(a.find_custom(func(x): return x == 3), "|", a.rfind_custom(func(x): return x < 3))
	var bsrc: Array = [3, 1, 2]
	var b: Variant = bsrc
	b.sort_custom(func(x, y): return x < y)
	print(b)
	var ta: Array[int] = [1, 2, 3]
	var tv: Variant = ta
	print(tv.is_typed(), "|", tv.get_typed_builtin(), "|", tv.get_typed_class_name(), "|", tv.get_typed_script() == null)
	var td: Dictionary[String, int] = {"b": 2, "a": 1}
	var dv: Variant = td
	print(dv.is_typed(), "|", dv.is_typed_key(), "|", dv.is_typed_value(), "|", dv.get_typed_key_builtin(), "|", dv.get_typed_value_builtin(), "|", dv.get_typed_key_class_name(), "|", dv.get_typed_value_class_name(), "|", dv.get_typed_key_script() == null, "|", dv.get_typed_value_script() == null)
	var ua: Array = [1, 2]
	var uv: Variant = ua
	print(uv.is_typed(), "|", uv.get_typed_builtin(), "|", uv.is_same_typed(ta))
	var ud: Dictionary = {"a": 1}
	var udv: Variant = ud
	print(udv.is_typed(), "|", udv.is_typed_key(), "|", udv.is_typed_value(), "|", udv.get_typed_key_builtin(), "|", udv.is_same_typed(td))
	var inf: Variant = [1, 2, 3]
	print(inf.is_typed(), "|", inf.get_typed_builtin(), "|", inf.is_same_typed(uv))
	var vec: Array[Vector2] = [Vector2(1, 2)]
	var vv: Variant = vec
	print(vv.is_typed(), "|", vv.get_typed_builtin(), "|", vv.get_typed_class_name())
	var ta2: Array[int] = [3, 1, 2]
	var tv2: Variant = ta2
	print(tv2.map(func(x): return x * 2), "|", tv2.map(func(x): return x * 2).is_typed())
	print(tv2.filter(func(x): return x > 1), "|", tv2.filter(func(x): return x > 1).is_typed())
	var dup = tv2.duplicate_deep()
	print(dup, "|", dup.is_typed(), "|", dup.get_typed_builtin())
	var ddup = tv2.duplicate()
	print(ddup.is_typed(), "|", ddup.get_typed_builtin())
	var ua2: Array = [1, 2, 3]
	var uv2: Variant = ua2
	print(uv2.map(func(x): return x + 1), "|", uv2.map(func(x): return x + 1).is_typed())
	print(uv2.reduce(func(acc, x): return acc + x), "|", uv2.reduce(func(acc, x): return acc + x, 10))
	var empty: Array = []
	var ev: Variant = empty
	print(ev.reduce(func(acc, x): return acc + x, 7), "|", ev.reduce(func(acc, x): return acc + x))
	print(ev.all(func(x): return typeof(x) == -1), "|", ev.any(func(x): return typeof(x) != -1), "|", ev.find_custom(func(x): return typeof(x) == -1), "|", ev.rfind_custom(func(x): return typeof(x) == -1))
	print(uv2.find_custom(func(x): return x == 3), "|", uv2.find_custom(func(x): return x == 3, 3), "|", uv2.find_custom(func(x): return x == 3, -2))
	print(uv2.rfind_custom(func(x): return x < 3), "|", uv2.rfind_custom(func(x): return x < 3, 0), "|", uv2.rfind_custom(func(x): return x < 3, -2))
	print(uv2.bsearch_custom(2, func(x, v): return x < v), "|", uv2.bsearch(2))
	uv2.shuffle()
	print(uv2.has(1), "|", uv2.has(2), "|", uv2.has(3))
	print(uv2.pick_random() != null)
	uv2.erase(2)
	uv2.sort()
	print(uv2)
	var ia = [1, 2, 3]
	print(ia.is_typed(), "|", ia.get_typed_builtin())
	var ib: Array[int] = [1, 2, 3]
	print(ia.is_same_typed(ib), "|", ib.is_same_typed(ia), "|", ib.is_same_typed(ib))
	var mapped = ib.map(func(x: int): return x * 2)
	print(mapped.is_typed(), "|", mapped.get_typed_builtin())
	var filtered = ib.filter(func(x: int) -> bool: return x > 1)
	print(filtered.is_typed(), "|", filtered.get_typed_builtin())
	var dupstatic = ib.duplicate()
	var dupv: Variant = dupstatic
	print(dupv.is_typed(), "|", dupv.get_typed_builtin())

run()

