func write_text(path: String, text: String) -> void:
	var f = FileAccess.open(path, FileAccess.WRITE)
	f.store_string(text)
	f.close()

func run() -> void:
	var base := "res://tmp/p4-res/p201_resource_cache/"
	var p := base + "data.json"
	write_text(p, "{\"v\":1}")
	print("pre:", ResourceLoader.has_cached(p), "|", ResourceLoader.get_cached_ref(p))
	var r1 = ResourceLoader.load(p)
	print("load1:", r1 != null, "|", r1.get_data(), "|", ResourceLoader.has_cached(p))
	write_text(p, "{\"v\":2}")
	var r_reuse = ResourceLoader.load(p, "", ResourceLoader.CACHE_MODE_REUSE)
	print("reuse:", r_reuse == r1, "|", r_reuse.get_data(), "|cache:", ResourceLoader.get_cached_ref(p).get_data())
	var r_ignore = ResourceLoader.load(p, "", ResourceLoader.CACHE_MODE_IGNORE)
	print("ignore:", r_ignore == r1, "|", r_ignore.get_data(), "|cached:", ResourceLoader.has_cached(p), "|cache:", ResourceLoader.get_cached_ref(p).get_data())
	var r_deep = ResourceLoader.load(p, "", ResourceLoader.CACHE_MODE_IGNORE_DEEP)
	print("ignore-deep:", r_deep == r1, "|", r_deep.get_data(), "|cache:", ResourceLoader.get_cached_ref(p).get_data())
	var r_replace = ResourceLoader.load(p, "", ResourceLoader.CACHE_MODE_REPLACE)
	print("replace:", r_replace == r1, "|", r_replace.get_data(), "|r1:", r1.get_data(), "|cache:", ResourceLoader.get_cached_ref(p).get_data(), "|same:", r_replace == ResourceLoader.get_cached_ref(p))
	write_text(p, "{\"v\":3}")
	var r_replace_deep = ResourceLoader.load(p, "", ResourceLoader.CACHE_MODE_REPLACE_DEEP)
	print("replace-deep:", r_replace_deep == r1, "|", r_replace_deep.get_data(), "|cache:", ResourceLoader.get_cached_ref(p).get_data())
	var p2 := base + "fresh.json"
	write_text(p2, "{\"f\":9}")
	var r_ignore_fresh = ResourceLoader.load(p2, "JSON", ResourceLoader.CACHE_MODE_IGNORE)
	print("ignore-fresh:", r_ignore_fresh != null, "|", r_ignore_fresh.get_data(), "|cached:", ResourceLoader.has_cached(p2), "|ref:", ResourceLoader.get_cached_ref(p2))
	var r_replace_fresh = ResourceLoader.load(p2, "", ResourceLoader.CACHE_MODE_REPLACE)
	print("replace-fresh:", r_replace_fresh.get_data(), "|cached:", ResourceLoader.has_cached(p2), "|same:", r_replace_fresh == ResourceLoader.get_cached_ref(p2))
	write_text(p2, "{\"f\":10}")
	print("th-pre:", ResourceLoader.load_threaded_get_status(p2), "|cached:", ResourceLoader.has_cached(p2))
	print("th-req:", ResourceLoader.load_threaded_request(p2, "JSON", false, ResourceLoader.CACHE_MODE_REUSE))
	var prog: Array = []
	print("th-status:", ResourceLoader.load_threaded_get_status(p2, prog), "|size:", prog.size(), "|one:", prog[0] == 1.0)
	var tr = ResourceLoader.load_threaded_get(p2)
	print("th-get:", tr == r_replace_fresh, "|", tr.get_data(), "|cached:", ResourceLoader.has_cached(p2))
	print("th-after:", ResourceLoader.load_threaded_get_status(p2), "|again-null:", ResourceLoader.load_threaded_get(p2) == null)
	var list := ResourceLoader.list_directory(base)
	print("queries:", ResourceLoader.exists(p), "|", ResourceLoader.get_recognized_extensions_for_type("JSON"), "|", ResourceLoader.get_resource_uid(p), "|", ResourceLoader.get_dependencies(p), "|", list.size() >= 2, "|", list.has("data.json"), "|", list.has("fresh.json"))

run()
