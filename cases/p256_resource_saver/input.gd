func run() -> void:
	var base := "res://tmp/p4-res/p256_resource_saver/"
	var src := base + "base.tres"
	var r = ResourceLoader.load(src)
	r.resource_name = "MyRes"
	r.set_meta("tag", "meta")
	r.set_meta("nums", [1, 2])
	r.set_meta("enabled", true)
	var path := base + "saved.tres"
	var err := ResourceSaver.save(r, path)
	print("save:", err)
	var f := FileAccess.open(path, FileAccess.READ)
	var text := f.get_as_text()
	f.close()
	print("TEXT_START")
	print(text)
	print("TEXT_END")
	var r2 = ResourceLoader.load(path)
	print("load:", r2 != null, "|", r2.get_class(), "|", r2.resource_name, "|", r2.get_meta("tag", "none"), "|", r2.get_meta("nums"), "|", r2.get_meta("enabled"), "|", r2.get_path() == path)
	print("ext:", ResourceSaver.get_recognized_extensions(r), "|", ResourceSaver.FLAG_NONE, "|", ResourceSaver.FLAG_RELATIVE_PATHS, "|", ResourceSaver.FLAG_CHANGE_PATH, "|", ResourceSaver.FLAG_OMIT_EDITOR_PROPERTIES, "|", ResourceSaver.FLAG_COMPRESS)
	print("id:", ResourceSaver.get_resource_id_for_path(base + "missing.tres", false))
	var list := ResourceLoader.list_directory(base)
	print("queries:", ResourceLoader.exists(src), "|", ResourceLoader.has_cached(src), "|", ResourceLoader.get_cached_ref(src) == r, "|", ResourceLoader.get_recognized_extensions_for_type("JSON"), "|", list.has("base.tres"))

run()
