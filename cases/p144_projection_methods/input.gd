func run() -> void:
	var p := Projection(Vector4(2, 0, 0, 0), Vector4(0, 3, 0, 0), Vector4(0, 0, 1, 1), Vector4(0, 0, -1, 0))
	print(p.get_aspect())
	print(p.flipped_y())
	print(p.jitter_offseted(Vector2(0.5, 0.25)))
	print(Projection.create_depth_correction(false))
	print(Projection.create_depth_correction(true))
	print(Projection.create_orthogonal(-2.0, 2.0, -3.0, 3.0, -4.0, 100.0))
	var pp := Projection.create_perspective(60.0, 1.5, 0.1, 100.0)
	print(pp)
	print(pp.get_aspect(), "|", pp.get_far_plane_half_extents())
	var pf := Projection.create_perspective(60.0, 1.5, 0.1, 100.0, true)
	print(pf)
	var fr := Projection.create_frustum(-1.0, 2.0, -3.0, 4.0, 0.5, 50.0)
	print(fr)
	print(fr.get_far_plane_half_extents())

run()

