func run() -> void:
	var base := "res://tmp/p4-res/p233_packed_scene_pack/"
	var p := base + "scene.tscn"
	var ps = ResourceLoader.load(p)
	var root = ps.instantiate()
	var child = root.get_node("Child")
	var grand = root.get_node("Child/Grand")
	print("node:", root.get_index(), "|", child.get_index(), "|", grand.get_index(), "|", root.find_child("Grand", true, false) == grand, "|", root.find_child("Child", false, false) == child, "|", root.find_child("Missing", true, false) == null, "|", root.is_ancestor_of(grand), "|", grand.is_ancestor_of(root), "|", root.is_inside_tree())
	child.label = "updated"
	child.set("value", 22)
	var err = ps.pack(root)
	print("pack:", err, "|", ps.can_instantiate(), "|", ps.get_class())
	var state = ps.get_state()
	print("state:", state.get_node_count(), "|", state.get_node_name(1), "|", state.get_node_property_value(1, 1), "|", state.get_node_property_value(1, 2), "|", state.get_node_path(2, false))
	var root2 = ps.instantiate()
	print("repack:", root2.get_name(), "|", root2.get_child_count(), "|", root2.get_node("Child").label, "|", root2.get_node("Child").value, "|", root2.get_node("Child").get_script() != null, "|", root2.get_node("Child/Grand").get_parent() == root2.get_node("Child"), "|", root2.item.resource_name)
	root.free()
	root2.free()
	var list := ResourceLoader.list_directory(base)
	print("queries:", ResourceLoader.exists(p), "|", ResourceLoader.has_cached(p), "|", ResourceLoader.get_cached_ref(p) == ps, "|", ResourceLoader.get_recognized_extensions_for_type("JSON"), "|", list.has("scene.tscn"))

run()
