func write_text(path: String, text: String) -> void:
	var f = FileAccess.open(path, FileAccess.WRITE)
	f.store_string(text)
	f.close()

func run() -> void:
	var base := "res://tmp/p4-res/p203_text_resource_load/"
	var tp := base + "item.tres"
	write_text(tp, "[gd_resource type=\"Resource\" format=3]\n\n[resource]\nresource_name = \"First\"\n")
	var r = ResourceLoader.load(tp)
	print("load:", r != null, "|", r.get_class(), "|", r.resource_path, "|", r.get_path(), "|", r.resource_name, "|", r.get("resource_name"), "|", r.get("resource_path"), "|", r.get("missing"))
	print("methods:", r.has_method("get_class"), "|", r.has_method("set"), "|", r.has_method("nope"))
	r.set("resource_name", "Renamed")
	print("set:", r.resource_name, "|", r.get("resource_name"))
	print("meta0:", r.get_meta("x", 7), "|", r.has_meta("x"))
	r.set_meta("x", 5)
	print("meta1:", r.get_meta("x"), "|", r.has_meta("x"), "|", r.get_meta("missing", 9))
	print("cached:", ResourceLoader.has_cached(tp), "|", ResourceLoader.get_cached_ref(tp) == r)
	write_text(tp, "[gd_resource type=\"Resource\" format=3]\n\n[resource]\nresource_name = \"Second\"\n")
	var ri = ResourceLoader.load(tp, "", ResourceLoader.CACHE_MODE_IGNORE)
	print("ignore:", ri == r, "|", ri.resource_name, "|", r.resource_name)
	var rr = ResourceLoader.load(tp, "", ResourceLoader.CACHE_MODE_REPLACE)
	print("replace:", rr == r, "|", r.resource_name, "|", ResourceLoader.get_cached_ref(tp).resource_name)
	var sp := base + "scene.tscn"
	write_text(sp, "[gd_scene format=3]\n\n[node name=\"Root\" type=\"Node\"]\n")
	var s = ResourceLoader.load(sp)
	print("scene:", s != null, "|", s.get_class(), "|", s.resource_path, "|", s.resource_name, "|", s.get_path())
	var sp2 := base + "scene_reuse.tscn"
	write_text(sp2, "[gd_scene format=3]\n\n[node name=\"Other\" type=\"Node\"]\n")
	var s2 = ResourceLoader.load(sp2, "", ResourceLoader.CACHE_MODE_REUSE)
	print("scene2:", s2.get_class(), "|", s2.resource_path, "|", s2 == s)
	var list := ResourceLoader.list_directory(base)
	print("queries:", ResourceLoader.exists(tp), "|", ResourceLoader.get_recognized_extensions_for_type("JSON"), "|", list.has("item.tres"), "|", list.has("scene.tscn"))

run()
