func run() -> void:
	Engine.set_print_error_messages(false)
	var q2 = PhysicsPointQueryParameters2D.new()
	var q3 = PhysicsPointQueryParameters3D.new()
	print("q2-class:", q2.get_class(), "|", q2.is_class("RefCounted"), "|", q2.is_class("Object"), "|", q2.has_method("set_position"), "|", q2.has_method("set_canvas_instance_id"), "|", q2.has_method("nope"))
	print("q3-class:", q3.get_class(), "|", q3.has_method("set_canvas_instance_id"))
	print("q2-defaults:", q2.position, "|", q2.canvas_instance_id, "|", q2.collision_mask, "|", q2.exclude, "|", q2.collide_with_bodies, "|", q2.collide_with_areas)
	print("q3-defaults:", q3.position, "|", q3.collision_mask, "|", q3.exclude, "|", q3.collide_with_bodies, "|", q3.collide_with_areas)
	var rid = rid_from_int64(42)
	q2.set_position(Vector2(1.5, 2.5))
	q2.set_canvas_instance_id(7)
	q2.set_collision_mask(12)
	var ex = [rid, rid_from_int64(7)]
	q2.set_exclude(ex)
	ex.clear()
	var gotq = q2.get_exclude()
	gotq.append(rid_from_int64(9))
	q2.set_collide_with_bodies(false)
	q2.set_collide_with_areas(true)
	print("q2-set:", q2.get_position(), "|", q2.get_canvas_instance_id(), "|", q2.get_collision_mask(), "|", q2.get_exclude(), "|", q2.is_collide_with_bodies_enabled(), "|", q2.is_collide_with_areas_enabled())
	q2.position = Vector2(3.5, 4.5)
	q2.canvas_instance_id = 8
	q2.collision_mask = 21
	q2.exclude = [rid_from_int64(3)]
	q2.collide_with_bodies = true
	q2.collide_with_areas = false
	print("q2-props:", q2.position, "|", q2.canvas_instance_id, "|", q2.collision_mask, "|", q2.exclude, "|", q2.collide_with_bodies, "|", q2.collide_with_areas)
	q3.set_position(Vector3(1.5, 2.5, 3.5))
	q3.set_collision_mask(99)
	q3.set_exclude([rid_from_int64(3)])
	q3.set_collide_with_bodies(false)
	q3.set_collide_with_areas(true)
	print("q3-set:", q3.position, "|", q3.collision_mask, "|", q3.exclude, "|", q3.is_collide_with_bodies_enabled(), "|", q3.is_collide_with_areas_enabled())
	q3.position = Vector3(4.5, 5.5, 6.5)
	q3.collision_mask = 77
	q3.exclude = [rid_from_int64(4)]
	q3.collide_with_bodies = true
	q3.collide_with_areas = false
	print("q3-props:", q3.position, "|", q3.collision_mask, "|", q3.exclude, "|", q3.collide_with_bodies, "|", q3.collide_with_areas)
	print("--- shape 2D")
	var s2 = PhysicsShapeQueryParameters2D.new()
	var s3 = PhysicsShapeQueryParameters3D.new()
	print("s2-class:", s2.get_class(), "|", s2.is_class("RefCounted"), "|", s2.has_method("set_shape"), "|", s2.has_method("nope"))
	print("s2-defaults:", s2.get_shape() == null, "|", s2.shape_rid, "|", s2.transform, "|", s2.motion, "|", s2.margin, "|", s2.collision_mask, "|", s2.exclude, "|", s2.collide_with_bodies, "|", s2.collide_with_areas)
	print("s3-defaults:", s3.get_shape() == null, "|", s3.shape_rid, "|", s3.transform, "|", s3.motion, "|", s3.margin, "|", s3.collision_mask, "|", s3.exclude, "|", s3.collide_with_bodies, "|", s3.collide_with_areas)
	var shape2 = RectangleShape2D.new()
	shape2.size = Vector2(3, 4)
	s2.set_shape(shape2)
	print("s2-shape:", s2.get_shape() == shape2, "|", s2.shape == shape2, "|", s2.get_shape_rid() == shape2.get_rid(), "|", s2.shape_rid == shape2.get_rid())
	s2.set_shape_rid(rid)
	print("s2-rid:", s2.get_shape() == null, "|", s2.shape == null, "|", s2.get_shape_rid(), "|", s2.shape_rid)
	s2.set_shape(shape2)
	print("s2-shape-again:", s2.get_shape() == shape2, "|", s2.shape_rid == shape2.get_rid())
	s2.set_shape(null)
	print("s2-shape-null:", s2.get_shape() == null, "|", s2.shape_rid == shape2.get_rid())
	s2.set_shape(shape2)
	s2.set_shape_rid(rid_from_int64(43))
	s2.set_transform(Transform2D(0.5, Vector2(2, 3)))
	s2.set_motion(Vector2(0.5, 0.75))
	s2.set_margin(0.6)
	s2.set_collision_mask(33)
	var ex2 = [rid_from_int64(5)]
	s2.set_exclude(ex2)
	ex2.clear()
	s2.set_collide_with_bodies(false)
	s2.set_collide_with_areas(true)
	print("s2-set:", s2.get_shape_rid(), "|", s2.get_transform(), "|", s2.get_motion(), "|", s2.get_margin(), "|", s2.get_collision_mask(), "|", s2.get_exclude(), "|", s2.is_collide_with_bodies_enabled(), "|", s2.is_collide_with_areas_enabled())
	var tcopy2 = s2.get_transform()
	tcopy2.origin = Vector2(99, 99)
	var mcopy2 = s2.get_motion()
	mcopy2.x = 99.0
	print("s2-copies:", s2.get_transform(), "|", s2.get_motion())
	s2.shape = shape2
	s2.transform = Transform2D(0, Vector2(4, 5))
	s2.motion = Vector2(0.75, 0.25)
	s2.margin = 0.7
	s2.collision_mask = 44
	s2.exclude = [rid_from_int64(6)]
	s2.collide_with_bodies = true
	s2.collide_with_areas = false
	print("s2-props:", s2.shape == shape2, "|", s2.shape_rid == shape2.get_rid(), "|", s2.transform, "|", s2.motion, "|", s2.margin, "|", s2.collision_mask, "|", s2.exclude, "|", s2.collide_with_bodies, "|", s2.collide_with_areas)
	print("--- shape 3D")
	var shape3 = BoxShape3D.new()
	s3.set_shape(shape3)
	print("s3-shape:", s3.get_shape() == shape3, "|", s3.shape == shape3, "|", s3.get_shape_rid() == shape3.get_rid())
	s3.set_shape_rid(rid_from_int64(8))
	s3.set_transform(Transform3D(Basis(), Vector3(1, 2, 3)))
	s3.set_motion(Vector3(0.5, 0.75, 1.25))
	s3.set_margin(0.7)
	s3.set_collision_mask(44)
	s3.set_exclude([rid_from_int64(6)])
	s3.set_collide_with_bodies(false)
	s3.set_collide_with_areas(true)
	print("s3-set:", s3.get_shape() == null, "|", s3.get_shape_rid(), "|", s3.get_transform(), "|", s3.get_motion(), "|", s3.get_margin(), "|", s3.get_collision_mask(), "|", s3.get_exclude(), "|", s3.is_collide_with_bodies_enabled(), "|", s3.is_collide_with_areas_enabled())
	var tcopy3 = s3.get_transform()
	tcopy3.origin = Vector3(99, 99, 99)
	var mcopy3 = s3.get_motion()
	mcopy3.z = 99.0
	print("s3-copies:", s3.get_transform(), "|", s3.get_motion())
	s3.shape = shape3
	s3.transform = Transform3D(Basis(), Vector3(4, 5, 6))
	s3.motion = Vector3(1.25, 0.75, 0.5)
	s3.margin = 0.3
	s3.collision_mask = 55
	s3.exclude = [rid_from_int64(7)]
	s3.collide_with_bodies = true
	s3.collide_with_areas = false
	print("s3-props:", s3.shape == shape3, "|", s3.shape_rid == shape3.get_rid(), "|", s3.transform, "|", s3.motion, "|", s3.margin, "|", s3.collision_mask, "|", s3.exclude, "|", s3.collide_with_bodies, "|", s3.collide_with_areas)
	Engine.set_print_error_messages(true)

run()
