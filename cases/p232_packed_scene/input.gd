func run() -> void:
	var base := "res://tmp/p4-res/p232_packed_scene/"
	var p := base + "scene.tscn"
	var ps = ResourceLoader.load(p)
	print("scene:", ps != null, "|", ps.get_class(), "|", ps.can_instantiate(), "|", ps.has_method("instantiate"))
	var state = ps.get_state()
	print("state:", state != null, "|", state.get_node_count(), "|", state.get_node_name(0), "|", state.get_node_type(0), "|", state.get_node_path(0, true), "|", state.get_node_path(1, true), "|", state.get_node_path(1, false))
	print("props:", state.get_node_property_count(0), "|", state.get_node_property_name(0, 0), "|", state.get_node_property_name(0, 1), "|", state.get_node_property_name(0, 2), "|", state.get_node_property_name(0, 3), "|", state.get_node_property_value(0, 1), "|", state.get_node_property_value(0, 2))
	print("props1:", state.get_node_property_count(1), "|", state.get_node_property_name(1, 1), "|", state.get_node_property_value(1, 1), "|", state.get_node_path(2, false))
	var root = ps.instantiate()
	print("inst:", root != null, "|", root.get_class(), "|", root.get_name(), "|", root.get_child_count(), "|", root.value, "|", root.label, "|", root.item.resource_name, "|", root.get_script() != null)
	var child = root.get_node("Child")
	var grand = root.get_node("Child/Grand")
	print("child:", child.get_class(), "|", child.get_name(), "|", child.get_parent() == root, "|", child.value, "|", child.label, "|", child.get_script() != null)
	print("grand:", grand.get_class(), "|", grand.get_name(), "|", grand.get_parent() == child, "|", grand.get_child_count(), "|", grand.get_script() != null)
	print("children:", root.get_child(0) == child, "|", root.get_children().size(), "|", child.get_child(0) == grand, "|", root.has_node("Child/Grand"))
	child.label = "changed"
	child.set("value", 11)
	var missing = root.get_node_or_null("Missing")
	print("mut:", child.label, "|", child.get("value"), "|", root.get_node("Child") == child, "|", missing == null)
	root.free()
	var list := ResourceLoader.list_directory(base)
	print("queries:", ResourceLoader.exists(p), "|", ResourceLoader.has_cached(p), "|", ResourceLoader.get_cached_ref(p) == ps, "|", ResourceLoader.get_recognized_extensions_for_type("JSON"), "|", list.has("scene.tscn"))

run()
