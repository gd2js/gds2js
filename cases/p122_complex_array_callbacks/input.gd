class C:
	var v: int
	func _init(x: int) -> void:
		v = x

func run() -> void:
	var a: Array[Vector2] = [Vector2(1, 2), Vector2(3, 4)]
	print(a.map(func(v: Vector2) -> Vector2: return Vector2(v.x * 2, v.y * 2)))
	print(a.map(func(v: Vector2) -> Vector3: return Vector3(v.x, v.y, 1)))
	print(a.filter(func(v: Vector2) -> bool: return v.x > 1))
	print(a.all(func(v: Vector2) -> bool: return v.x > 0), "|", a.any(func(v: Vector2) -> bool: return v.y > 3))
	print(a.reduce(func(acc: Vector2, v: Vector2) -> Vector2: return acc + v, Vector2.ZERO))
	print(a.reduce(func(acc: float, v: Vector2) -> float: return acc + v.x, 0.0))
	var sorted := a.duplicate()
	sorted.sort_custom(func(left: Vector2, right: Vector2) -> bool: return left.x > right.x)
	print(sorted)
	print(sorted.bsearch_custom(Vector2(3, 4), func(left: Vector2, right: Vector2) -> bool: return left.x < right.x))
	var cs: Array[C] = [C.new(3), C.new(1), C.new(2)]
	print(cs.map(func(c: C) -> int: return c.v * 10))
	print(cs.filter(func(c: C) -> bool: return c.v > 1).map(func(c: C) -> int: return c.v * 10))
	var aa: Array[Array] = [[1, 2], [3]]
	print(aa.map(func(x: Array) -> Array: return [x.size()]))
	var da: Dictionary[String, Vector2] = {"k": Vector2(5, 6)}
	print(da.values().map(func(v: Vector2) -> Vector2: return v * 2))

run()
