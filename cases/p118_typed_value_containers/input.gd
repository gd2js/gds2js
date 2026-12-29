class C:
	var x: int
	func _init(v: int) -> void:
		x = v

func run() -> void:
	var a: Array[Vector2] = [Vector2(1, 2), Vector2(3, 4)]
	print(a, a.size(), a[0], a[0].x)
	a.append(Vector2(5, 6))
	a[1] = Vector2(7, 8)
	print(a)
	for v in a:
		print(v.x)
	var p: Array[PackedInt32Array] = [PackedInt32Array([1, 2])]
	print(p, p[0].size())
	var d: Dictionary[String, Vector2] = {"a": Vector2(1, 2)}
	print(d, d["a"], d.get("a"))
	print(d.get("missing", Vector2(9, 9)))
	for v in d.values():
		print(v.y)
	d["b"] = Vector2(5, 6)
	print(d)
	var cs: Array[C] = [C.new(1), C.new(2)]
	print(cs.size(), cs[0].x)
	cs.append(C.new(3))
	print(cs[2].x)
	var dc: Dictionary[String, C] = {"a": C.new(4)}
	print(dc.size(), dc["a"].x, dc.get("a").x)

run()
