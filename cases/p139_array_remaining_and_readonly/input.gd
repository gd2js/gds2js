
func run() -> void:
	var a: Array[int] = [1, 2, 3, 2]
	print(a.find_custom(func(x: int) -> bool: return x == 2), "|", a.find_custom(func(x: int) -> bool: return x == 2, 2), "|", a.find_custom(func(x: int) -> bool: return x > 9))
	print(a.rfind_custom(func(x: int) -> bool: return x == 2), "|", a.rfind_custom(func(x: int) -> bool: return x == 2, 2), "|", a.rfind_custom(func(x: int) -> bool: return x > 9))
	a.reverse()
	print(a)
	a.push_back(7)
	print(a)
	var b: Array[int] = []
	b.assign([4, 5, 6])
	print(b, "|", b.size())
	var s: Array[String] = []
	s.assign(["x", "y"])
	print(s)
	var nested := [[1, 2], {"a": 3}]
	var copy := nested.duplicate_deep()
	nested[0].append(4)
	nested[1]["a"] = 9
	print(nested, "|", copy)
	var ro: Array[int] = [1, 2]
	ro.make_read_only()
	print(ro.is_read_only(), "|", ro.duplicate().is_read_only(), "|", ro.duplicate(true).is_read_only())
	const CC := [1, 2]
	print(CC.is_read_only())
	const DD: Dictionary = {"a": 1}
	print(DD.is_read_only())

run()

