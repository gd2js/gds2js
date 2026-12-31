func run() -> void:
	var q2 = ClassDB.class_call_static("PhysicsRayQueryParameters2D", "create", Vector2(1, 2), Vector2(3, 4))
	print("q2:", q2.get_class(), "|", q2.is_class("RefCounted"), "|", q2.is_class("Object"), "|", q2.get_from(), "|", q2.get_to(), "|", q2.get_collision_mask(), "|", q2.get_exclude().size(), "|", q2.is_collide_with_bodies_enabled(), "|", q2.is_collide_with_areas_enabled(), "|", q2.is_hit_from_inside_enabled())
	print("q2prop:", q2.from, "|", q2.to, "|", q2.collision_mask, "|", q2.collide_with_bodies, "|", q2.collide_with_areas, "|", q2.hit_from_inside, "|", q2.exclude.size())
	q2.collision_mask = 5
	q2.collide_with_areas = true
	q2.hit_from_inside = true
	q2.from = Vector2(7, 8)
	print("q2set:", q2.get_collision_mask(), "|", q2.collision_mask, "|", q2.get_from(), "|", q2.from, "|", q2.is_collide_with_areas_enabled(), "|", q2.is_hit_from_inside_enabled())
	var q2b = ClassDB.class_call_static("PhysicsRayQueryParameters2D", "create", Vector2(0, 0), Vector2(5, 0), 7)
	print("q2b:", q2b.collision_mask, "|", q2b.exclude.size())
	var q3 = ClassDB.class_call_static("PhysicsRayQueryParameters3D", "create", Vector3(1, 2, 3), Vector3(4, 5, 6))
	print("q3:", q3.get_class(), "|", q3.get_from(), "|", q3.get_to(), "|", q3.get_collision_mask(), "|", q3.get_exclude().size(), "|", q3.is_collide_with_bodies_enabled(), "|", q3.is_collide_with_areas_enabled(), "|", q3.is_hit_from_inside_enabled(), "|", q3.is_hit_back_faces_enabled())
	print("q3prop:", q3.from, "|", q3.to, "|", q3.collision_mask, "|", q3.collide_with_bodies, "|", q3.collide_with_areas, "|", q3.hit_from_inside, "|", q3.hit_back_faces)
	q3.hit_back_faces = false
	q3.collision_mask = 9
	q3.to = Vector3(9, 8, 7)
	print("q3set:", q3.is_hit_back_faces_enabled(), "|", q3.hit_back_faces, "|", q3.collision_mask, "|", q3.to, "|", q3.get_to())
	var q3b = ClassDB.class_call_static("PhysicsRayQueryParameters3D", "create", Vector3(0, 0, 0), Vector3(1, 1, 1), 12)
	print("q3b:", q3b.collision_mask)
	print("focus:", ClassDB.class_call_static("Window", "get_focused_window") == null)
	print("meta:", ClassDB.class_has_method("PhysicsRayQueryParameters2D", "create", false), "|", ClassDB.class_get_property_list("PhysicsDirectSpaceState2D", true).size() > 0, "|", ClassDB.class_get_method_list("PhysicsTestMotionParameters2D", true).size() > 0, "|", ClassDB.class_get_property_list("BoxShape3D", true).size() > 0, "|", ClassDB.class_get_method_list("SphereMesh", true).size() > 0, "|", ClassDB.class_get_property_list("StyleBoxFlat", true).size() > 0, "|", ClassDB.class_has_method("InputEventKey", "is_pressed", false), "|", ClassDB.class_get_property_list("ShaderMaterial", true).size() > 0, "|", ClassDB.class_get_method_list("Theme", true).size() > 0, "|", ClassDB.class_get_property_list("Resource", true).size() > 0)

run()
