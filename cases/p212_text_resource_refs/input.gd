func run() -> void:
	var base := "res://tmp/p4-res/p212_text_resource_refs/"
	var p := base + "custom.tres"
	var r = ResourceLoader.load(p)
	print("root:", r.get_class(), "|", r.resource_path, "|", r.resource_name)
	print("props:", r.value, "|", r.get("value"), "|", r.label, "|", r.get("label"))
	var sc = r.get_script()
	print("script:", sc != null, "|", typeof(sc), "|", sc.get_class(), "|", sc.resource_path)
	var ch = r.child
	print("child:", ch != null, "|", typeof(ch), "|", ch.get_class(), "|", ch.resource_name, "|", ch.resource_local_to_scene, "|", ch.resource_path)
	print("methods:", r.has_method("get_script"), "|", r.get("child") == ch)
	var list := ResourceLoader.list_directory(base)
	print("queries:", ResourceLoader.exists(p), "|", ResourceLoader.has_cached(p), "|", ResourceLoader.get_cached_ref(p) == r, "|", ResourceLoader.get_recognized_extensions_for_type("JSON"), "|", list.has("custom.tres"))

run()
