func run() -> void:
	var base := "res://tmp/p4-res/p214_resource_uid_load/"
	var p := base + "other.tres"
	var uid := "uid://cvevm0jtgbyfc"
	var id := ResourceUID.text_to_id(uid)
	print("before:", ResourceUID.id_to_text(id), "|", ResourceUID.has_id(id), "|", ResourceUID.create_id() > 0, "|", ResourceUID.create_id_for_path("res://foo/bar.txt") > 0)
	ResourceUID.add_id(id, p)
	print("state:", ResourceUID.has_id(id), "|", ResourceUID.get_id_path(id), "|", ResourceUID.uid_to_path(uid), "|", ResourceUID.ensure_path(uid), "|", ResourceUID.path_to_uid(p))
	var r = ResourceLoader.load(uid)
	print("load:", r != null, "|", r.resource_path, "|", r.resource_name)
	print("cache:", ResourceLoader.has_cached(uid), "|", ResourceLoader.has_cached(p), "|", ResourceLoader.get_cached_ref(uid) == r, "|", ResourceLoader.get_cached_ref(p) == r)
	ResourceUID.set_id(id, base + "renamed.tres")
	print("set:", ResourceUID.get_id_path(id), "|", ResourceUID.path_to_uid(p), "|", ResourceUID.ensure_path("res://plain/path.txt"))
	ResourceUID.remove_id(id)
	print("remove:", ResourceUID.has_id(id), "|", ResourceUID.id_to_text(id))
	var c1 = ResourceUID.create_id()
	var c2 = ResourceUID.create_id()
	print("create:", c1 > 0, "|", c2 > 0, "|", c1 != c2, "|", ResourceUID.id_to_text(c1).begins_with("uid://"))
	var cid = ResourceUID.create_id_for_path("res://foo/bar.txt")
	print("create-path:", cid > 0, "|", cid == ResourceUID.create_id_for_path("res://foo/bar.txt"), "|", ResourceUID.id_to_text(cid).begins_with("uid://"))
	var list := ResourceLoader.list_directory(base)
	print("queries:", ResourceLoader.exists(p), "|", ResourceLoader.get_recognized_extensions_for_type("JSON"), "|", list.has("other.tres"))

run()
