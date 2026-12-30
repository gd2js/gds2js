func write_text(path: String, text: String) -> void:
	var f = FileAccess.open(path, FileAccess.WRITE)
	f.store_string(text)
	f.close()

func run() -> void:
	var base := "res://tmp/p4-res/p220_resource_uid_threaded/"
	var p := base + "other.tres"
	var uid := "uid://btnvshsgfnrmr"
	var id := ResourceUID.text_to_id(uid)
	print("uid-ops:", ResourceUID.id_to_text(id) == uid, "|", ResourceUID.has_id(id), "|", ResourceUID.create_id() > 0, "|", ResourceUID.create_id_for_path("res://x") > 0)
	ResourceUID.add_id(id, p)
	print("state:", ResourceUID.has_id(id), "|", ResourceUID.get_id_path(id) == p, "|", ResourceUID.uid_to_path(uid) == p, "|", ResourceUID.ensure_path(uid) == p, "|", ResourceUID.path_to_uid(p))
	var r = ResourceLoader.load(uid)
	print("load:", r != null, "|", r.resource_name, "|", r.resource_path, "|", r.get_path(), "|", ResourceLoader.has_cached(uid))
	print("thread-req:", ResourceLoader.load_threaded_request(uid))
	var prog: Array = []
	print("thread-status:", ResourceLoader.load_threaded_get_status(uid, prog), "|", prog.size(), "|", prog[0] == 1.0)
	var tr = ResourceLoader.load_threaded_get(uid)
	print("thread-get:", tr == r, "|", tr.resource_name, "|", ResourceLoader.load_threaded_get_status(uid))
	write_text(p, "[gd_resource type=\"Resource\" format=3]\n\n[resource]\nresource_name = \"NewRes\"\n")
	var rr = ResourceLoader.load(uid, "", ResourceLoader.CACHE_MODE_REPLACE)
	print("replace:", rr == r, "|", r.resource_name, "|", ResourceLoader.get_cached_ref(uid).resource_name)
	print("reset:", r.has_method("reset_state"), "|", r.has_method("set_path_cache"))
	r.reset_state()
	print("after-reset:", r.resource_name, "|", r.resource_path)
	ResourceUID.set_id(id, base + "moved.tres")
	print("set:", ResourceUID.get_id_path(id) == base + "moved.tres")
	ResourceUID.remove_id(id)
	print("removed:", ResourceUID.has_id(id))
	var list := ResourceLoader.list_directory(base)
	print("queries:", ResourceLoader.exists(p), "|", ResourceLoader.get_dependencies(p).size(), "|", ResourceLoader.get_recognized_extensions_for_type("JSON"), "|", list.has("other.tres"))

run()
