func run() -> void:
	var base := "res://tmp/p4-res/p213_text_resource_values/"
	var p := base + "main.tres"
	var r = ResourceLoader.load(p)
	print("scalar:", r.value, "|", r.get("value"), "|", r.label)
	print("vec:", r.vec, "|", typeof(r.vec), "|color:", r.col, "|", typeof(r.col))
	print("items:", r.items, "|", typeof(r.items))
	print("tags:", r.tags, "|", typeof(r.tags))
	print("tag:", r.tag, "|", typeof(r.tag), "|np:", r.node_path, "|", typeof(r.node_path))
	print("other:", r.other != null, "|", r.other.resource_name, "|", r.other.resource_path, "|", r.get("other") == r.other)
	var sc = r.get_script()
	print("script:", sc != null, "|", sc.get_class(), "|", sc.resource_path)
	var list := ResourceLoader.list_directory(base)
	print("queries:", ResourceLoader.exists(p), "|", ResourceLoader.has_cached(p), "|", ResourceLoader.get_cached_ref(p) == r, "|", ResourceLoader.get_recognized_extensions_for_type("JSON"), "|", list.has("main.tres"))

run()
