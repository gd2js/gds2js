func prop_info(props: Array, key: String) -> String:
	for item in props:
		if item["name"] == key:
			return str(item["type"]) + "|" + str(item["usage"]) + "|" + str(item["hint"]) + "|" + str(item["hint_string"]) + "|" + str(item["class_name"])
	return "missing"

func run() -> void:
	var base := "res://tmp/p4-res/p219_resource_property_list/"
	var p := base + "main.tres"
	var r = ResourceLoader.load(p)
	r.set_meta("m", 5)
	var props: Array = r.get_property_list() as Array
	print("count:", props.size(), "|", typeof(props))
	print("class:", prop_info(props, "RefCounted"), "|", prop_info(props, "Resource"))
	print("builtins:", prop_info(props, "resource_local_to_scene"), "|", prop_info(props, "resource_path"), "|", prop_info(props, "resource_name"), "|", prop_info(props, "resource_scene_unique_id"))
	print("script:", prop_info(props, "script"), "|", prop_info(props, "holder.gd"))
	print("custom:", prop_info(props, "value"), "|", prop_info(props, "label"))
	print("meta:", prop_info(props, "metadata/m"))
	print("revert:", r.property_can_revert("resource_name"), "|", r.property_can_revert("value"), "|", r.property_can_revert("missing"), "|", r.property_get_revert("value"))
	var list := ResourceLoader.list_directory(base)
	print("queries:", ResourceLoader.exists(p), "|", ResourceLoader.has_cached(p), "|", ResourceLoader.get_cached_ref(p) == r, "|", ResourceLoader.get_recognized_extensions_for_type("JSON"), "|", list.has("main.tres"))

run()
