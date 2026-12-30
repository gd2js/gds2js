func run() -> void:
	var v := Vector3(1, 2, 3)
	print(v.outer(Vector3(4, 5, 6)))
	var r := Rect2(1, 2, 3, 4)
	print(r.get_support(Vector2(1, 1)), "|", r.get_support(Vector2(-1, -1)), "|", r.get_support(Vector2.ZERO))
	var b := Basis.from_euler(Vector3(0.2, 0.3, 0.4))
	print(b)
	for order in 6:
		print(order, ":", Basis.from_euler(Vector3(0.2, 0.3, 0.4), order))
	print(Basis.looking_at(Vector3(1, 2, 3)))
	print(Basis.looking_at(Vector3(1, 2, 3), Vector3(0, 1, 0), true))
	print(Transform2D(0.0, Vector2(1, 2)).looking_at(Vector2(4, 6)))
	print(Transform2D(0.0, Vector2(1, 2)).looking_at(Vector2(1, 2)))
	print(Transform3D(Basis(), Vector3(1, 2, 3)).looking_at(Vector3(4, 5, 6)))
	print(Transform3D(Basis(), Vector3(1, 2, 3)).looking_at(Vector3(4, 5, 6), Vector3(0, 1, 0), true))

run()
