func run() -> void:
	Engine.set_print_error_messages(false)
	var p2 = PhysicsTestMotionParameters2D.new()
	var p3 = PhysicsTestMotionParameters3D.new()
	print("p2-class:", p2.get_class(), "|", p2.is_class("RefCounted"), "|", p2.is_class("Object"), "|", p2.has_method("set_from"), "|", p2.has_method("get_max_collisions"), "|", p2.has_method("nope"))
	print("p3-class:", p3.get_class(), "|", p3.is_class("RefCounted"), "|", p3.has_method("set_max_collisions"))
	print("p2-defaults:", p2.from, "|", p2.motion, "|", p2.margin, "|", p2.collide_separation_ray, "|", p2.exclude_bodies, "|", p2.exclude_objects, "|", p2.recovery_as_collision)
	print("p3-defaults:", p3.from, "|", p3.motion, "|", p3.margin, "|", p3.max_collisions, "|", p3.collide_separation_ray, "|", p3.exclude_bodies, "|", p3.exclude_objects, "|", p3.recovery_as_collision)
	var rid = rid_from_int64(42)
	var rex = [rid, rid_from_int64(7)]
	p2.set_exclude_bodies(rex)
	p2.set_exclude_objects([2001])
	rex.clear()
	var gotrex = p2.get_exclude_bodies()
	gotrex.append(rid_from_int64(99))
	var gotex = p2.get_exclude_objects()
	gotex.append(99)
	print("p2-excludes-copy:", p2.get_exclude_bodies(), "|", p2.get_exclude_objects(), "|", p2.exclude_bodies, "|", p2.exclude_objects)
	p2.set_from(Transform2D(0.5, Vector2(2, 3)))
	p2.set_motion(Vector2(0.5, 0.75))
	p2.set_margin(0.6)
	p2.set_collide_separation_ray_enabled(true)
	p2.set_recovery_as_collision_enabled(true)
	print("p2-set:", p2.get_from(), "|", p2.get_motion(), "|", p2.get_margin(), "|", p2.is_collide_separation_ray_enabled(), "|", p2.is_recovery_as_collision_enabled())
	var tf2 = p2.get_from()
	tf2.origin = Vector2(99, 99)
	var mv2 = p2.get_motion()
	mv2.x = 99.0
	print("p2-copies:", p2.get_from(), "|", p2.get_motion())
	p2.from = Transform2D(0, Vector2(4, 5))
	p2.motion = Vector2(0.75, 0.25)
	p2.margin = 0.7
	p2.collide_separation_ray = false
	p2.exclude_bodies = [rid_from_int64(5)]
	p2.exclude_objects = [6001]
	p2.recovery_as_collision = false
	print("p2-props:", p2.from, "|", p2.motion, "|", p2.margin, "|", p2.collide_separation_ray, "|", p2.exclude_bodies, "|", p2.exclude_objects, "|", p2.recovery_as_collision)
	p3.set_exclude_bodies([rid_from_int64(3)])
	p3.set_exclude_objects([4001])
	print("p3-excludes:", p3.get_exclude_bodies(), "|", p3.get_exclude_objects())
	p3.set_from(Transform3D(Basis(Vector3(0, 1, 0), 0.5), Vector3(1, 2, 3)))
	p3.set_motion(Vector3(0.5, 0.75, 1.25))
	p3.set_margin(0.7)
	p3.set_max_collisions(5)
	p3.set_collide_separation_ray_enabled(true)
	p3.set_recovery_as_collision_enabled(true)
	print("p3-set:", p3.get_from(), "|", p3.get_motion(), "|", p3.get_margin(), "|", p3.get_max_collisions(), "|", p3.is_collide_separation_ray_enabled(), "|", p3.is_recovery_as_collision_enabled())
	var tf3 = p3.get_from()
	tf3.origin = Vector3(99, 99, 99)
	var mv3 = p3.get_motion()
	mv3.z = 99.0
	print("p3-copies:", p3.get_from(), "|", p3.get_motion())
	p3.from = Transform3D(Basis(), Vector3(4, 5, 6))
	p3.motion = Vector3(1.25, 0.75, 0.5)
	p3.margin = 0.3
	p3.max_collisions = 9
	p3.collide_separation_ray = false
	p3.exclude_bodies = [rid_from_int64(10)]
	p3.exclude_objects = [8001]
	p3.recovery_as_collision = false
	print("p3-props:", p3.from, "|", p3.motion, "|", p3.margin, "|", p3.max_collisions, "|", p3.collide_separation_ray, "|", p3.exclude_bodies, "|", p3.exclude_objects, "|", p3.recovery_as_collision)
	print("--- motion results")
	var r2 = PhysicsTestMotionResult2D.new()
	var r3 = PhysicsTestMotionResult3D.new()
	print("r2-class:", r2.get_class(), "|", r2.is_class("RefCounted"), "|", r2.has_method("get_travel"), "|", r2.has_method("get_collision_count"), "|", r2.has_method("nope"))
	print("r3-class:", r3.get_class(), "|", r3.is_class("RefCounted"), "|", r3.has_method("get_collision_count"))
	print("r2-defaults:", r2.get_travel(), "|", r2.get_remainder(), "|", r2.get_collision_point(), "|", r2.get_collision_normal(), "|", r2.get_collider_velocity(), "|", r2.get_collider_id(), "|", r2.get_collider_rid(), "|", r2.get_collider() == null, "|", r2.get_collider_shape(), "|", r2.get_collision_local_shape(), "|", r2.get_collision_depth(), "|", r2.get_collision_safe_fraction(), "|", r2.get_collision_unsafe_fraction())
	print("r3-defaults:", r3.get_travel(), "|", r3.get_remainder(), "|", r3.get_collision_safe_fraction(), "|", r3.get_collision_unsafe_fraction(), "|", r3.get_collision_count(), "|", r3.get_collision_point(), "|", r3.get_collision_normal(), "|", r3.get_collider_velocity(), "|", r3.get_collider_id(), "|", r3.get_collider_rid(), "|", r3.get_collider() == null, "|", r3.get_collider_shape(), "|", r3.get_collision_local_shape(), "|", r3.get_collision_depth())
	print("r3-index1:", r3.get_collision_point(1), "|", r3.get_collision_normal(1), "|", r3.get_collider_velocity(1), "|", r3.get_collider_id(1), "|", r3.get_collider_rid(1), "|", r3.get_collider(1) == null, "|", r3.get_collider_shape(1), "|", r3.get_collision_local_shape(1), "|", r3.get_collision_depth(1))
	print("r3-invalid:", r3.get_collision_point(99), "|", r3.get_collision_normal(99), "|", r3.get_collider_id(99), "|", r3.get_collider_rid(99), "|", r3.get_collider(99) == null, "|", r3.get_collider_shape(99), "|", r3.get_collision_depth(99))
	Engine.set_print_error_messages(true)

run()
