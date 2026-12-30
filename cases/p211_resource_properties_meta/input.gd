func write_text(path: String, text: String) -> void:
	var f = FileAccess.open(path, FileAccess.WRITE)
	f.store_string(text)
	f.close()

func run() -> void:
	var base := "res://tmp/p4-res/p211_resource_properties_meta/"
	var p := base + "props.tres"
	write_text(p, "[gd_resource type=\"Resource\" format=3]\n\n[resource]\nresource_name = \"Props\"\nresource_local_to_scene = true\nresource_scene_unique_id = \"uid123\"\nunknown_value = 42\n")
	var r = ResourceLoader.load(p)
	print("props:", r.get_class(), "|", r.resource_name, "|", r.resource_local_to_scene, "|", r.resource_scene_unique_id, "|", r.get("resource_local_to_scene"), "|", r.get("resource_scene_unique_id"))
	print("unknown:", r.get("unknown_value"))
	r.set("resource_local_to_scene", false)
	print("set:", r.resource_local_to_scene, "|", r.get("resource_local_to_scene"))
	r.set_meta("a", 1)
	r.set_meta("b", "two")
	var metas = r.get_meta_list()
	print("metas:", typeof(metas), "|", metas.size(), "|", metas.has("a"), "|", metas.has("b"))
	r.remove_meta("a")
	var metas2 = r.get_meta_list()
	print("removed:", r.has_meta("a"), "|", metas2.size(), "|", metas2.has("a"), "|", metas2.has("b"))
	r.remove_meta("missing")
	print("missing-ok:", r.has_meta("b"))
	var plain := base + "plain.tres"
	write_text(plain, "[gd_resource type=\"Resource\" format=3]\n\n[resource]\n")
	var pr = ResourceLoader.load(plain)
	print("defaults:", "|", pr.resource_name, "|", pr.resource_local_to_scene, "|", pr.resource_scene_unique_id)
	var list := ResourceLoader.list_directory(base)
	print("queries:", ResourceLoader.exists(p), "|", ResourceLoader.has_cached(p), "|", ResourceLoader.get_cached_ref(p) == r, "|", ResourceLoader.get_recognized_extensions_for_type("JSON"), "|", list.has("props.tres"), "|", list.has("plain.tres"))

run()
