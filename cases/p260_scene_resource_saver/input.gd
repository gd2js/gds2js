func run() -> void:
	var base := "res://tmp/p4-res/p260_scene_resource_saver/"
	var src := base + "main.tscn"
	var path := base + "saved.tscn"
	var ps = ResourceLoader.load(src)
	var err := ResourceSaver.save(ps, path)
	print("save:", err)
	var f := FileAccess.open(path, FileAccess.READ)
	var text := f.get_as_text()
	f.close()
	print("text:", text.contains("[ext_resource type=\"Script\" path=\"" + base + "holder.gd\""), "|", text.contains("[ext_resource type=\"PackedScene\" path=\"" + base + "sub.tscn\""), "|", text.contains("[sub_resource type=\"Resource\""), "|", text.contains("resource_name = \"ItemRes\""), "|", text.contains("script = ExtResource("), "|", text.contains("item = SubResource("), "|", text.contains("instance=ExtResource("), "|", text.contains("editor_description = \"from main\""))
	var ps2 = ResourceLoader.load(path)
	var state = ps2.get_state()
	print("state:", ps2 != null, "|", ps2.get_class(), "|", state.get_node_count(), "|", state.get_node_name(0), "|", state.get_node_name(2), "|", state.get_node_type(2) == "", "|", state.get_node_groups(2).has("instance_group"), "|", state.get_node_property_count(0) > 0)
	var r2 = ps2.instantiate()
	var inst = r2.get_node("Holder/Instance")
	print("inst:", r2.get_name(), "|", r2.get_child_count(), "|", r2.value, "|", r2.label, "|", r2.item.resource_name, "|", r2.get_script() != null, "|", r2.get_node("Holder").get_child_count(), "|", inst.get_name(), "|", inst.get_child_count(), "|", inst.get_node("SubChild").get_name(), "|", inst.is_in_group("sub_root_group"), "|", inst.is_in_group("instance_group"), "|", inst.get_editor_description(), "|", inst.get_scene_file_path() == base + "sub.tscn")
	print("ext:", ResourceSaver.get_recognized_extensions(ps), "|", ResourceSaver.get_resource_id_for_path(base + "missing.tscn", false))
	r2.free()
	var list := ResourceLoader.list_directory(base)
	print("queries:", ResourceLoader.exists(src), "|", ResourceLoader.has_cached(src), "|", ResourceLoader.get_cached_ref(src) == ps, "|", ResourceLoader.get_recognized_extensions_for_type("JSON"), "|", list.has("saved.tscn"))

run()
