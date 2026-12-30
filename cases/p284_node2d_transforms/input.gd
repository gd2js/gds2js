func near(a: Variant, b: float, eps: float) -> bool:
	var d = a - b
	return d < eps and d > -eps

func run() -> void:
	var n := Node2D.new()
	print("n:", n.get_class(), "|", n.is_class("Node2D"), "|", n.is_class("CanvasItem"), "|", n.is_class("Node"), "|", n.name == "", "|", n.position, "|", n.rotation, "|", n.rotation_degrees, "|", n.scale, "|", n.skew, "|", n.transform)
	print("vis:", n.visible, "|", n.z_index, "|", n.z_as_relative, "|", n.y_sort_enabled, "|", n.show_behind_parent, "|", n.modulate, "|", n.self_modulate, "|", n.top_level)
	n.position = Vector2(10, 20)
	n.rotation_degrees = 90
	n.scale = Vector2(2, 3)
	print("t1:", n.position, "|", n.rotation, "|", n.rotation_degrees, "|", n.scale, "|", n.transform)
	n.rotation = 0
	n.scale = Vector2(2, 3)
	n.skew = 0.5
	print("t2:", n.transform, "|", n.get_position(), "|", n.get_rotation(), "|", n.get_rotation_degrees(), "|", n.get_scale(), "|", n.get_skew())
	n.set_transform(Transform2D(0.0, Vector2(1, 2)))
	print("t3:", n.position, "|", n.rotation, "|", n.scale, "|", n.skew, "|", n.transform)
	n.set_position(Vector2(4, 5)); n.set_scale(Vector2(2, 2)); n.set_rotation_degrees(45)
	print("t4:", n.position, "|", n.rotation, "|", n.rotation_degrees, "|", n.scale, "|", n.transform)
	var parent := Node2D.new(); parent.name = "Parent"
	parent.position = Vector2(100, 50); parent.rotation = deg_to_rad(90); parent.scale = Vector2(2, 2)
	var child := Node2D.new(); child.name = "Child"; parent.add_child(child)
	child.position = Vector2(10, 0); child.rotation = deg_to_rad(90)
	print("notree:", child.global_position, "|", child.global_rotation, "|", child.global_rotation_degrees, "|", child.global_scale, "|", child.global_skew, "|", child.global_transform, "|", child.get_global_transform())
	print("local:", child.to_local(Vector2(100, 70)), "|", parent.to_local(Vector2(100, 70)), "|", child.get_relative_transform_to_parent(parent))
	child.set_global_position(Vector2(50, 60))
	print("setgp:", near(child.position.x, 5.0, 0.001), "|", near(child.position.y, 25.0, 0.001), "|", child.global_position)
	child.set_global_rotation(0.0)
	print("setgr:", child.rotation, "|", child.global_rotation)
	child.position = Vector2(10, 0); child.rotation = 0.0
	print("angle:", near(child.get_angle_to(Vector2(100, 50)), PI, 0.001), "|", child.get_relative_transform_to_parent(parent))
	child.position = Vector2(0, 0); child.rotation = 0.0; child.scale = Vector2(1, 1)
	child.translate(Vector2(3, 4))
	print("tr:", child.position, "|", child.transform)
	child.rotate(deg_to_rad(90))
	print("rot:", child.rotation, "|", child.transform)
	child.move_local_x(5)
	child.move_local_y(2)
	print("move:", child.position)
	child.apply_scale(Vector2(2, 2))
	print("scale:", child.scale, "|", child.transform)
	child.scale = Vector2(1, 1); child.rotation = 0.0; child.position = Vector2(0, 0); child.skew = 0.0
	print("angle2:", child.get_angle_to(Vector2(1, 0)), "|", child.get_angle_to(Vector2(0, 1)), "|", child.get_angle_to(Vector2(-1, 0)))
	child.position = Vector2(10, 20); child.rotation = deg_to_rad(30)
	child.look_at(Vector2(100, 50))
	print("look:", child.position, "|", near(child.rotation, -2.0344443, 0.001), "|", near(child.rotation_degrees, -116.565, 0.01))
	child.position = Vector2(2, 3); child.rotation = 0.0; child.scale = Vector2(1, 1); child.skew = 0.0
	child.set_as_top_level(true)
	print("top:", child.is_set_as_top_level(), "|", child.top_level, "|", child.global_transform)
	child.set_as_top_level(false)
	child.visible = false
	print("v1:", child.is_visible(), "|", child.is_visible_in_tree(), "|", child.get_canvas_item().is_valid())
	parent.visible = false
	child.show()
	print("v2:", child.is_visible(), "|", child.is_visible_in_tree())
	parent.visible = true
	child.modulate = Color(0.5, 0.25, 0.125, 1.0)
	child.self_modulate = Color(0.1, 0.2, 0.3, 0.4)
	child.z_index = 7; child.z_as_relative = false; child.y_sort_enabled = true; child.show_behind_parent = true; child.light_mask = 3; child.visibility_layer = 9
	print("c:", child.visible, "|", child.modulate, "|", child.self_modulate, "|", child.z_index, "|", child.z_as_relative, "|", child.y_sort_enabled, "|", child.show_behind_parent, "|", child.light_mask, "|", child.visibility_layer)
	child.set_draw_behind_parent(false); child.set_z_index(2); child.set_light_mask(4); child.set_visibility_layer(15)
	print("cm:", child.is_draw_behind_parent_enabled(), "|", child.get_z_index(), "|", child.get_light_mask(), "|", child.get_visibility_layer(), "|", child.get_modulate(), "|", child.get_self_modulate())
	print("canvasonly:", child.get_global_transform_with_canvas())
	var copy := child.duplicate()
	print("dup:", copy.get_class(), "|", copy.is_class("Node2D"), "|", copy.position, "|", copy.rotation, "|", copy.scale, "|", copy.skew, "|", copy.z_index, "|", copy.visible, "|", copy.modulate)
	var direct = ClassDB.instantiate("Node2D")
	print("classdb:", direct.get_class(), "|", direct.is_class("CanvasItem"), "|", direct.position, "|", direct.scale)
	var gs := Node2D.new(); gs.position = Vector2(3, 4); gs.rotation = deg_to_rad(45); gs.scale = Vector2(2, 0.5); gs.skew = 0.1
	gs.set_global_scale(Vector2(4, 6))
	print("gs:", gs.position, "|", gs.rotation, "|", gs.scale, "|", gs.skew, "|", gs.global_scale)
	gs.position = Vector2(3, 4); gs.rotation = 0.0; gs.scale = Vector2(2, 0.5); gs.skew = 0.1
	gs.set_global_skew(0.25)
	print("gk:", gs.position, "|", gs.rotation, "|", gs.scale, "|", gs.skew, "|", gs.global_skew)
	gs.position = Vector2(3, 4); gs.rotation = deg_to_rad(45); gs.scale = Vector2(2, 0.5); gs.skew = 0.1
	var gt := Transform2D(0.5, Vector2(2, 2), 0.2, Vector2(7, 8))
	gs.set_global_transform(gt)
	print("gt:", gs.position, "|", gs.rotation, "|", gs.scale, "|", gs.skew, "|", gs.global_transform)
	var path := "res://tmp/p4-res/p284_node2d/scene.tscn"
	var packed := ResourceLoader.load(path)
	print("loader:", ResourceLoader.exists(path), "|", ResourceLoader.has_cached(path), "|", ResourceLoader.get_cached_ref(path) == packed, "|", ResourceLoader.get_recognized_extensions_for_type("PackedScene").has("tscn"), "|", ResourceLoader.list_directory("res://tmp/p4-res/p284_node2d").has("scene.tscn"))
	var inst = packed.instantiate()
	var inst_child = inst.get_node("Child")
	print("scene:", inst.get_class(), "|", inst.position, "|", inst.rotation, "|", inst.transform, "|", inst_child.get_class(), "|", inst_child.position, "|", inst_child.scale, "|", inst_child.global_transform)
	var packed2 := PackedScene.new()
	var pack_result := packed2.pack(inst)
	var pack_state = packed2.get_state()
	print("pack:", pack_result, "|", pack_state.get_node_count(), "|", pack_state.get_node_type(0), "|", pack_state.get_node_type(1), "|", pack_state.get_node_name(0), "|", pack_state.get_node_name(1))
	inst.free(); direct.free(); gs.free(); copy.free(); child.free(); parent.free(); n.free()

run()
