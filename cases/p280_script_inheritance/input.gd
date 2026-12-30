func names_of(list: Array) -> String:
	var names := PackedStringArray()
	for entry in list:
		names.append(str(entry["name"]))
	return ",".join(names)

func run() -> void:
	var base := "res://tmp/p4-res/p280_script_inheritance/"
	var child = ResourceLoader.load(base + "child.gd")
	var base_gd = ResourceLoader.load(base + "base.gd")
	print("child:", child != null, "|", child.get_class(), "|", child.is_class("GDScript"), "|", child.get_instance_base_type(), "|", child.get_global_name() == "", "|", child.is_tool(), "|", child.get_base_script() != null)
	print("baseeq:", child.get_base_script() == base_gd, "|", ResourceLoader.has_cached(base + "base.gd"), "|", ResourceLoader.get_cached_ref(base + "base.gd") == base_gd)
	var bs = child.get_base_script()
	print("base:", bs.get_class(), "|", bs.get_global_name(), "|", bs.get_instance_base_type(), "|", bs.is_tool(), "|", bs.get_base_script() == null, "|", bs.get_source_code().contains("base_value"), "|", bs.has_script_signal("base_sig"))
	var cs: Array = child.get_script_signal_list() as Array
	var cbs: Array = bs.get_script_signal_list() as Array
	print("signals:", names_of(cs), "|", names_of(cbs), "|", child.has_script_signal("child_sig"), "|", child.has_script_signal("base_sig"), "|", child.has_script_signal("missing"))
	var cp: Array = child.get_script_property_list() as Array
	var bp: Array = bs.get_script_property_list() as Array
	print("props:", names_of(cp), "|", names_of(bp), "|", child.get_property_default_value("child_value"), "|", child.get_property_default_value("base_value"), "|", child.get_property_default_value("plain_base") == null)
	var cm: Array = child.get_script_method_list() as Array
	var bm: Array = bs.get_script_method_list() as Array
	print("methods:", names_of(cm), "|", names_of(bm))
	print("consts:", child.get_script_constant_map().size(), "|", child.get_script_constant_map()["CHILD_CONST"], "|", child.get_script_constant_map().has("BASE_CONST"), "|", bs.get_script_constant_map()["BASE_CONST"])
	print("cache:", ResourceLoader.exists(base + "child.gd"), "|", ResourceLoader.get_recognized_extensions_for_type("Script").has("gd"), "|", ResourceLoader.list_directory(base).has("child.gd"), "|", ResourceLoader.get_dependencies(base + "child.gd").size())

run()
