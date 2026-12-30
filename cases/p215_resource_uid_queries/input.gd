func run() -> void:
	var base := "res://tmp/p4-res/p215_resource_uid_queries/"
	var p := base + "dep.tres"
	var uid := "uid://btnvshsgfnrmr"
	var id := ResourceUID.text_to_id(uid)
	ResourceUID.add_id(id, p)
	print("uid-ops:", ResourceUID.id_to_text(id) == uid, "|", ResourceUID.has_id(id), "|", ResourceUID.get_id_path(id) == p, "|", ResourceUID.uid_to_path(uid) == p, "|", ResourceUID.path_to_uid(p), "|", ResourceUID.ensure_path(uid) == p, "|", ResourceUID.create_id() > 0, "|", ResourceUID.create_id_for_path("res://x") > 0)
	print("exists:", ResourceLoader.exists(uid), "|", ResourceLoader.exists(uid, "Resource"), "|", ResourceLoader.exists(uid, "JSON"), "|", ResourceLoader.exists(p))
	print("deps:", ResourceLoader.get_dependencies(uid), "|", ResourceLoader.get_dependencies(p))
	var list := ResourceLoader.list_directory(base)
	print("queries:", ResourceLoader.get_recognized_extensions_for_type("JSON"), "|", list.has("dep.tres"))
	ResourceUID.set_id(id, base + "alt.tres")
	print("set:", ResourceUID.get_id_path(id) == base + "alt.tres")
	ResourceUID.set_id(id, p)
	ResourceUID.remove_id(id)
	print("removed:", ResourceUID.has_id(id), "|", ResourceUID.id_to_text(id))
	print("uid-value:", ResourceLoader.get_resource_uid(p))

run()
