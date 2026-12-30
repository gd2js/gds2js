func signal_info(list: Array, name: String) -> String:
	for entry in list:
		if str(entry["name"]) == name:
			return str(entry["args"].size()) + "|" + str(entry["flags"]) + "|" + str(entry["return"]["type"])
	return "missing"

func run() -> void:
	var base := "res://tmp/p4-res/p279_scene_script_integration/"
	var ps = ResourceLoader.load(base + "main.tscn")
	var root = ps.instantiate()
	var sc = root.get_script()
	print("script:", sc != null, "|", sc.get_class(), "|", sc.is_class("GDScript"), "|", sc.is_class("Script"), "|", sc.has_source_code(), "|", sc.get_source_code().contains("signal custom_sig"), "|", sc.get_instance_base_type(), "|", sc.get_global_name() == "", "|", sc.is_tool())
	print("sig:", sc.has_script_signal("custom_sig"), "|", sc.has_script_signal("missing"), "|", sc.get_script_signal_list().size(), "|", root.has_signal("custom_sig"), "|", root.has_signal("missing"), "|", root.get_signal_list().size())
	var sl: Array = root.get_signal_list() as Array
	print("siglist:", signal_info(sl, "custom_sig"), "|", signal_info(sl, "ready"))
	var hits: Array = []
	var cb := func(v: int) -> void: hits.append(v)
	print("conn:", root.connect("custom_sig", cb), "|", root.is_connected("custom_sig", cb), "|", root.get_signal_connection_list("custom_sig").size())
	root.emit_signal("custom_sig", 7)
	print("emit:", hits, "|", root.value)
	root.disconnect("custom_sig", cb)
	print("disc:", root.is_connected("custom_sig", cb), "|", root.get_signal_connection_list("custom_sig").size())
	var direct = ResourceLoader.load(base + "holder.gd")
	print("direct:", direct != null, "|", direct.get_class(), "|", direct.get_source_code().contains("extends Node"), "|", direct.has_script_signal("custom_sig"), "|", direct.get_script_property_list().size(), "|", direct.get_property_default_value("value"))
	print("cache:", ResourceLoader.has_cached(base + "holder.gd"), "|", ResourceLoader.get_cached_ref(base + "holder.gd") == direct, "|", ResourceLoader.get_dependencies(base + "main.tscn").size(), "|", ResourceLoader.exists(base + "main.tscn"), "|", ResourceLoader.get_recognized_extensions_for_type("Script").has("gd"), "|", ResourceLoader.list_directory(base).has("main.tscn"))
	root.free()

run()
