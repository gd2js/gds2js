func run() -> void:
	var base := "res://tmp/p4-res/p218_resource_path_ids/"
	var p := base + "main.tres"
	var r = ResourceLoader.load(p)
	print("has:", r.has_method("generate_scene_unique_id"), "|", r.has_method("get_id_for_path"), "|", r.has_method("get_local_scene"))
	var id1 := r.generate_scene_unique_id()
	var id2 := r.generate_scene_unique_id()
	print("gen:", typeof(id1), "|", id1.length() > 0, "|", id1 != id2)
	r.set_scene_unique_id(id1)
	print("scene:", r.get_scene_unique_id() == id1, "|", r.get_scene_unique_id().length() > 0)
	print("path0:", "[" + r.get_id_for_path("res://foo") + "]")
	r.set_id_for_path("res://foo", "fid")
	print("path1:", r.get_id_for_path("res://foo"), "|", r.get_id_for_path("res://bar"))
	print("local:", r.get_local_scene() == null)
	r.setup_local_to_scene()
	print("setup:true")
	var list := ResourceLoader.list_directory(base)
	print("queries:", ResourceLoader.exists(p), "|", ResourceLoader.has_cached(p), "|", ResourceLoader.get_cached_ref(p) == r, "|", ResourceLoader.get_recognized_extensions_for_type("JSON"), "|", list.has("main.tres"))

run()
