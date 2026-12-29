func run() -> void:
	var t := Transform2D()
	print(t, "|", Transform2D.IDENTITY, "|", Transform2D.FLIP_X, "|", Transform2D.FLIP_Y)
	var t2 := Transform2D(0.5, Vector2(3, 4))
	print(t2)
	var t3 := Transform2D(Vector2(2, 0), Vector2(0, 3), Vector2(5, 6))
	print(t3.x, "|", t3.y, "|", t3.origin, "|", t3[0], "|", t3[1], "|", t3[2])
	print(t3 * Vector2(1, 2), "|", t3 * t2, "|", t3 * 2, "|", t3 / 2)
	print(t3 == Transform2D(Vector2(2, 0), Vector2(0, 3), Vector2(5, 6)), "|", t3 != t2)
	print(t3.inverse(), "|", t3.affine_inverse())
	print(t3.determinant(), "|", t3.get_rotation(), "|", t3.get_scale(), "|", t3.get_skew(), "|", t3.get_origin())
	print(t3.basis_xform(Vector2(1, 0)), "|", t3.basis_xform_inv(Vector2(2, 0)))
	print(t3.orthonormalized(), "|", t3.rotated(0.5), "|", t3.rotated_local(0.5))
	print(t3.scaled(Vector2(2, 3)), "|", t3.scaled_local(Vector2(2, 3)))
	print(t3.translated(Vector2(1, 1)), "|", t3.translated_local(Vector2(1, 1)))
	print(t3.is_equal_approx(t3), "|", t3.is_finite(), "|", t3.is_conformal())
	var t4 := Transform2D(0.5, Vector2(2, 2), 0.25, Vector2(1, 2))
	print(t4, "|", t4 * Vector2(2, 3))
	print(t3 * Rect2(1, 2, 3, 4))
	var arr: Array[Transform2D] = [t3, t]
	print(arr, "|", arr[0])
	var d: Dictionary[String, Transform2D] = {"a": t3}
	print(d, "|", d["a"])
	var v: Variant = t3
	print(typeof(v), "|", v is Transform2D, "|", v as Transform2D)
	print(v, "|", v == t3, "|", v == t)
	t3.x = Vector2(4, 1)
	t3.origin.y = 7.0
	print(t3, "|", t3.origin.y)

run()
