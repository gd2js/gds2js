func prop_type(props: Array, key: String) -> String:
	for item in props:
		if item["name"] == key:
			return str(item["type"])
	return "missing"

func run() -> void:
	var base := "res://tmp/p4-res/p227_text_resource_math/"
	var p := base + "main.tres"
	var r = ResourceLoader.load(p)
	print("t2:", r.t2, "|", typeof(r.t2), "|", r.get("t2") == r.t2)
	print("basis:", r.basis, "|", typeof(r.basis))
	print("t3:", r.t3, "|", typeof(r.t3))
	print("aabb:", r.aabb, "|", typeof(r.aabb))
	print("projection:", r.projection, "|", typeof(r.projection))
	var props: Array = r.get_property_list() as Array
	print("prop-types:", prop_type(props, "t2"), "|", prop_type(props, "t3"), "|", prop_type(props, "basis"), "|", prop_type(props, "aabb"), "|", prop_type(props, "projection"))
	print("members:", r.t2.origin, "|", r.basis.x, "|", r.t3.origin, "|", r.aabb.size, "|", r.projection.w)
	var list := ResourceLoader.list_directory(base)
	print("queries:", ResourceLoader.exists(p), "|", ResourceLoader.has_cached(p), "|", ResourceLoader.get_cached_ref(p) == r, "|", ResourceLoader.get_recognized_extensions_for_type("JSON"), "|", list.has("main.tres"))

run()
