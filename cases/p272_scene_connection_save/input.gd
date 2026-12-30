func run() -> void:
	var base := "res://tmp/p4-res/p272_scene_connection_save/"
	var src := base + "scene.tscn"
	var saved := base + "saved.tscn"
	var ps = ResourceLoader.load(src)
	var st = ps.get_state()
	print("load:", st.get_connection_count(), "|", st.get_connection_source(0), "|", st.get_connection_signal(0), "|", st.get_connection_target(0), "|", st.get_connection_method(0), "|", st.get_connection_flags(0), "|", st.get_connection_binds(0), "|", st.get_connection_unbinds(0))
	var err := ResourceSaver.save(ps, saved)
	print("save:", err)
	var text := FileAccess.get_file_as_string(saved)
	print("text:", text.contains("[connection"), "|", text.contains("signal=\"tree_entered\""), "|", text.contains("from=\".\""), "|", text.contains("to=\"Child\""), "|", text.contains("method=\"queue_free\""), "|", text.contains("flags=3"), "|", text.contains("binds"), "|", text.contains("unbinds=1"))
	var ps2 = ResourceLoader.load(saved)
	var st2 = ps2.get_state()
	print("reload:", st2.get_connection_count(), "|", st2.get_connection_source(0), "|", st2.get_connection_signal(0), "|", st2.get_connection_target(0), "|", st2.get_connection_method(0), "|", st2.get_connection_flags(0), "|", st2.get_connection_binds(0), "|", st2.get_connection_unbinds(0))
	var inst = ps.instantiate()
	var err2 = ps.pack(inst)
	var st3 = ps.get_state()
	print("pack:", err2, "|", st3.get_connection_count())
	inst.free()
	print("ext:", ResourceSaver.get_recognized_extensions(ps), "|", ResourceSaver.get_resource_id_for_path(base + "missing.tscn", false))
	var list := ResourceLoader.list_directory(base)
	print("queries:", ResourceLoader.exists(src), "|", ResourceLoader.has_cached(src), "|", ResourceLoader.get_cached_ref(src) == ps, "|", ResourceLoader.get_recognized_extensions_for_type("JSON"), "|", list.has("saved.tscn"))

run()
