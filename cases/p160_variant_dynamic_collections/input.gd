func run() -> void:
	var a: Variant = [3, 1, 2]
	a.reverse()
	print(a)
	var src: Variant = [7, 8, 9]
	a.assign(src)
	print(a, "|", a.is_read_only())
	a.make_read_only()
	a.assign([1])
	print(a.is_read_only(), "|", a)
	print(a.duplicate_deep())
	a.make_read_only()
	var d: Variant = {"b": 2, "a": 1}
	print(d.values(), "|", d.keys())
	d.sort()
	print(d)
	var dsrc: Variant = {"c": 3}
	d.assign(dsrc)
	print(d, "|", d.is_read_only())
	d.make_read_only()
	d.assign({"x": 9})
	print(d.is_read_only(), "|", d)
	print(d.duplicate_deep())
	var d2: Variant = {"x": 1, "y": 2}
	print(d2.hash() == d2.hash(), "|", typeof(d2.hash()))

run()
