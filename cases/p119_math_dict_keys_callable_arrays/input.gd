signal changed(v: int)

func run() -> void:
	var funcs: Array[Callable] = [func(x: int) -> int: return x + 1]
	print(funcs.size(), funcs[0].call(2))
	funcs.append(func(x: int) -> int: return x * 2)
	print(funcs[1].call(3), funcs[0].call(5))
	for f in funcs:
		print(f.call(4))
	var sigs: Array[Signal] = [changed]
	sigs[0].connect(func(v: int) -> void: print("sig", v))
	sigs[0].emit(7)
	var d: Dictionary[Vector2i, bool] = {Vector2i(1, 2): true, Vector2i(3, 4): false}
	print(d[Vector2i(1, 2)], d.has(Vector2i(9, 9)))
	print(d.get(Vector2i(3, 4)), d.get(Vector2i(9, 9), true))
	d[Vector2i(3, 4)] = true
	print(d, d.size())
	print(d.keys(), d.values())
	for k in d:
		print(k.x, k.y)
	print(d.has_all([Vector2i(1, 2), Vector2i(3, 4)]), d.has_all([Vector2i(1, 2), Vector2i(9, 9)]))
	var d2: Dictionary[Vector2, int] = {Vector2(1.5, 2.5): 7}
	print(d2, d2[Vector2(1.5, 2.5)], d2.keys())
	var d3: Dictionary[Color, String] = {Color(1, 0, 0, 1): "red"}
	print(d3, d3.values())

run()
