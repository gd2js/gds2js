func run() -> void:
	for trans in range(12):
		for ease in range(4):
			print("t:", trans, ":", ease, "=", ClassDB.class_call_static("Tween", "interpolate_value", 0.0, 1.0, 0.25, 1.0, trans, ease))
	print("half:", ClassDB.class_call_static("Tween", "interpolate_value", 0.0, 10.0, 0.5, 1.0, 1, 2), "|", ClassDB.class_call_static("Tween", "interpolate_value", 2.5, -4.0, 0.3, 0.8, 2, 2))
	print("zero:", ClassDB.class_call_static("Tween", "interpolate_value", 1.0, 2.0, 0.25, 0.0, 0, 0), "|", ClassDB.class_call_static("Tween", "interpolate_value", 0, 10, 0.25, 1.0, 0, 0), "|", ClassDB.class_call_static("Tween", "interpolate_value", 0, 10.0, 0.25, 1.0, 0, 0))
	print("vec:", ClassDB.class_call_static("Tween", "interpolate_value", Vector2(1, 2), Vector2(3, 4), 0.25, 1.0, 2, 2))
	print("vec3:", ClassDB.class_call_static("Tween", "interpolate_value", Vector3(0, 0, 0), Vector3(10, 20, 30), 0.5, 1.0, 2, 2))
	print("color:", ClassDB.class_call_static("Tween", "interpolate_value", Color(0, 0, 0, 1), Color(1, 0.5, 0, 0), 0.25, 1.0, 4, 2))
	print("vec2i:", ClassDB.class_call_static("Tween", "interpolate_value", Vector2i(0, 0), Vector2i(10, 20), 0.25, 1.0, 0, 0))
	print("thread:", ClassDB.class_call_static("Thread", "is_main_thread"))
	print("meta:", ClassDB.class_has_method("Thread", "is_main_thread", false), "|", ClassDB.class_get_property_list("PhysicsRayQueryParameters2D", true).size() > 0, "|", ClassDB.class_get_method_list("CSGBox3D", true).size() > 0, "|", ClassDB.class_get_property_list("NavigationLink3D", true).size() > 0, "|", ClassDB.class_get_method_list("AnimationNodeBlendSpace2D", true).size() > 0, "|", ClassDB.class_get_property_list("VehicleWheel3D", true).size() > 0, "|", ClassDB.class_get_method_list("GridMap", true).size() > 0)

run()
