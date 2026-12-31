func check_scene(label: String, ps, sub_path: String) -> void:
	var st = ps.get_state()
	print(label, "state:", ps != null, "|", ps.get_class(), "|", st.get_node_count(), "|", st.get_node_name(0), "|", st.get_node_name(2), "|", st.get_node_type(2), "|", st.get_node_groups(2).has("instance_group"), "|", st.get_node_property_count(0) > 0, "|", st.get_connection_count(), "|", st.get_connection_source(0), "|", st.get_connection_target(0), "|", st.get_connection_signal(0), "|", st.get_connection_method(0), "|", st.get_connection_flags(0))
	var r2 = ps.instantiate()
	var inst = r2.get_node("Holder/Instance")
	print(label, "inst:", r2.get_name(), "|", r2.get_child_count(), "|", r2.value, "|", r2.label, "|", r2.item.resource_name, "|", r2.get_script() != null, "|", r2.get_node("Holder").get_child_count(), "|", inst.get_name(), "|", inst.get_child_count(), "|", inst.get_node("SubChild").get_name(), "|", inst.is_in_group("sub_root_group"), "|", inst.is_in_group("instance_group"), "|", inst.get_editor_description(), "|", inst.get_scene_file_path() == sub_path)
	r2.free()

func run() -> void:
	var base: String = "res://tmp/p4-res/p333_native_complex_scene/"
	var main_path: String = base + "main.tscn"
	var sub_path: String = base + "sub.tscn"
	var ps = ResourceLoader.load(main_path)
	print("load:", ps != null, "|", ps.get_class())
	var scn_path: String = base + "saved.scn"
	var serr := ResourceSaver.save(ps, scn_path)
	var raw = ClassDB.class_call_static("FileAccess", "get_file_as_bytes", scn_path)
	print("scn:", serr, "|", raw.size() > 0, "|", raw.slice(0, 4).get_string_from_ascii(), "|", raw.slice(raw.size() - 4, raw.size()).get_string_from_ascii(), "|", raw.size() == ClassDB.class_call_static("FileAccess", "get_size", scn_path))
	print("scnhex:", raw.slice(0, 80).hex_encode())
	var ps2 = ResourceLoader.load(scn_path)
	check_scene("scn", ps2, sub_path)
	var res_path: String = base + "saved.res"
	var serr2 := ResourceSaver.save(ps, res_path)
	var raw2 = ClassDB.class_call_static("FileAccess", "get_file_as_bytes", res_path)
	print("res:", serr2, "|", raw2.size() > 0, "|", raw2.slice(0, 4).get_string_from_ascii(), "|", raw2.slice(raw2.size() - 4, raw2.size()).get_string_from_ascii())
	var ps3 = ResourceLoader.load(res_path)
	check_scene("res", ps3, sub_path)
	var pre_path: String = base + "godot_complex.res"
	var b64: String = FileAccess.get_file_as_string(base + "godot_complex.b64")
	var data = Marshalls.base64_to_raw(b64)
	var wf = FileAccess.open(pre_path, FileAccess.WRITE)
	wf.store_buffer(data)
	wf.close()
	var ps4 = ResourceLoader.load(pre_path)
	check_scene("pre", ps4, sub_path)

run()
