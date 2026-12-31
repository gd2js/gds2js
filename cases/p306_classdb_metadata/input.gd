func sigsummary(cls: String, sig: String) -> void:
	var s = ClassDB.class_get_signal(cls, sig)
	var args = s["args"]
	var names: Array[String] = []
	for a in args:
		names.append(str(a["name"]) + ":" + str(a["type"]) + ":" + str(a["class_name"]))
	print("sig:", cls, ".", sig, "|", s["name"], "|", args.size(), "|", ",".join(PackedStringArray(names)), "|", s["flags"], "|", s["return"]["type"])

func showm(cls: String, method: String, noinherit: bool) -> void:
	var arr = ClassDB.class_get_method_list(cls, noinherit)
	var found = false
	for item in arr:
		if item["name"] == method:
			found = true
			print("m:", cls, ".", method, "|", noinherit, "|", item["args"].size(), "|", item["default_args"].size(), "|", item["flags"], "|", item["return"]["type"], "|", item["return"]["class_name"])
	if not found:
		print("m:", cls, ".", method, "|", noinherit, "|missing")

func showp(cls: String, prop: String, noinherit: bool) -> void:
	var arr = ClassDB.class_get_property_list(cls, noinherit)
	var found = false
	for item in arr:
		if item["name"] == prop:
			found = true
			print("p:", cls, ".", prop, "|", noinherit, "|", item["type"], "|", item["hint"], "|", item["hint_string"], "|", item["usage"], "|", item["class_name"])
	if not found:
		print("p:", cls, ".", prop, "|", noinherit, "|missing")

func run() -> void:
	print("exists:", ClassDB.class_exists("Node"), "|", ClassDB.class_exists("Nope"), "|", ClassDB.class_exists(""))
	print("parent:", ClassDB.get_parent_class("Node"), "|", ClassDB.get_parent_class("Object"))
	print("isparent:", ClassDB.is_parent_class("Node", "Object"), "|", ClassDB.is_parent_class("Object", "Object"), "|", ClassDB.is_parent_class("Object", "Node"), "|", ClassDB.is_parent_class("Node", "Node"))
	print("caninst:", ClassDB.can_instantiate("Node"), "|", ClassDB.can_instantiate("Object"), "|", ClassDB.can_instantiate("Resource"), "|", ClassDB.can_instantiate("PackedScene"))
	print("enabled:", ClassDB.is_class_enabled("Node"))
	print("api:", ClassDB.class_get_api_type("Node"), "|", ClassDB.class_get_api_type("Object"), "|", ClassDB.class_get_api_type("ConfigFile"))
	print("inhcount:", ClassDB.get_inheriters_from_class("Object").size(), "|", ClassDB.get_inheriters_from_class("Node").has("Node2D"), "|", ClassDB.get_inheriters_from_class("Node").has("Node"))
	showm("Node", "get_name", false)
	showm("Node", "get_name", true)
	showm("Node", "get_child", false)
	showm("Node", "get_child", true)
	showm("Node", "get_child_count", false)
	showm("Node", "add_child", false)
	showm("RefCounted", "reference", true)
	showm("Node", "get_meta", false)
	showm("Node", "get_meta", true)
	print("hasm:", ClassDB.class_has_method("Node", "get_name"), "|", ClassDB.class_has_method("Node", "get_name", true), "|", ClassDB.class_has_method("Node", "get_meta", true), "|", ClassDB.class_has_method("Node", "nope"))
	print("argc:", ClassDB.class_get_method_argument_count("Node", "get_name"), "|", ClassDB.class_get_method_argument_count("Node", "get_child"), "|", ClassDB.class_get_method_argument_count("Node", "get_child", true), "|", ClassDB.class_get_method_argument_count("Node", "get_meta"), "|", ClassDB.class_get_method_argument_count("Node", "get_meta", true), "|", ClassDB.class_get_method_argument_count("Node", "add_child"))
	showp("Node", "name", false)
	showp("Node", "name", true)
	showp("Node", "process_priority", false)
	showp("Node", "editor_description", false)
	showp("CanvasItem", "modulate", false)
	showp("CanvasItem", "modulate", true)
	showp("Node", "nope", false)
	print("getter:", ClassDB.class_get_property_getter("Node", "name"), "|", ClassDB.class_get_property_getter("Node", "process_priority"), "|", ClassDB.class_get_property_getter("CanvasItem", "modulate"), "|", ClassDB.class_get_property_getter("Node", "nope"))
	print("setter:", ClassDB.class_get_property_setter("Node", "name"), "|", ClassDB.class_get_property_setter("Node", "process_priority"), "|", ClassDB.class_get_property_setter("CanvasItem", "modulate"), "|", ClassDB.class_get_property_setter("Node", "nope"))
	print("def:", ClassDB.class_get_property_default_value("Node", "process_priority"), "|", ClassDB.class_get_property_default_value("Node", "name"), "|", ClassDB.class_get_property_default_value("CanvasItem", "modulate"), "|", ClassDB.class_get_property_default_value("Node", "nope"))
	print("def2:", ClassDB.class_get_property_default_value("RandomNumberGenerator", "seed"), "|", ClassDB.class_get_property_default_value("RandomNumberGenerator", "state"), "|", ClassDB.class_get_property_default_value("Object", "script"))
	print("sig:", ClassDB.class_has_signal("Node", "ready"), "|", ClassDB.class_has_signal("Node", "nope"), "|", ClassDB.class_has_signal("Node", "tree_entered"))
	sigsummary("Node", "ready")
	sigsummary("Node", "tree_entered")
	sigsummary("Node", "child_entered_tree")
	sigsummary("Object", "script_changed")
	print("siglist:", ClassDB.class_get_signal_list("Node", false).size(), "|", ClassDB.class_get_signal_list("Node", true).size(), "|", ClassDB.class_get_signal_list("Object", true).size())
	var em = ClassDB.class_get_signal("Node", "nope")
	print("sigempty:", em.size(), "|", em.get("name", "NA"), "|", em.get("args", []).size())
	print("const:", ClassDB.class_has_integer_constant("Node", "NOTIFICATION_READY"), "|", ClassDB.class_get_integer_constant("Node", "NOTIFICATION_READY"), "|", ClassDB.class_get_integer_constant_list("Node", false).size(), "|", ClassDB.class_get_integer_constant_list("Node", true).size())
	print("enum:", ClassDB.class_has_enum("Node", "ProcessMode"), "|", ClassDB.class_has_enum("Node", "ProcessMode", true), "|", ClassDB.class_has_enum("Control", "SizeFlags"), "|", ClassDB.class_get_enum_list("Node", false).size(), "|", ClassDB.class_get_enum_list("Node", true).size())
	print("enumc:", ClassDB.class_get_enum_constants("Node", "ProcessMode", true), "|", ClassDB.class_get_integer_constant_enum("Node", "PROCESS_MODE_ALWAYS"), "|", ClassDB.class_get_integer_constant_enum("Node", "PROCESS_MODE_ALWAYS", true), "|", ClassDB.is_class_enum_bitfield("Node", "ProcessMode"), "|", ClassDB.is_class_enum_bitfield("FileAccess", "ModeFlags"))
	showm("Node2D", "look_at", false)
	showm("Node2D", "translate", false)
	showp("Node2D", "position", false)
	showm("Control", "get_rect", false)
	showm("Control", "add_theme_font_override", false)
	showp("Control", "size", false)
	print("controlenum:", ClassDB.class_has_enum("Control", "SizeFlags"), "|", ClassDB.class_get_enum_constants("Control", "SizeFlags", true), "|", ClassDB.is_class_enum_bitfield("Control", "SizeFlags"))
	showm("Image", "resize", false)
	showm("Image", "get_pixel", false)
	print("imageconst:", ClassDB.class_get_integer_constant("Image", "FORMAT_RGBA8"), "|", ClassDB.class_get_enum_constants("Image", "Format", true).size())
	showm("Gradient", "add_point", false)
	showp("Gradient", "offsets", false)
	showm("Curve", "add_point", false)
	showp("Curve", "max_value", false)
	showm("Curve2D", "add_point", false)
	showm("Curve3D", "add_point", false)
	showm("AStarGrid2D", "get_id_path", false)
	showp("AStarGrid2D", "cell_size", false)
	var node = ClassDB.instantiate("Node")
	print("node:", node.get_class(), "|", ClassDB.class_get_property(node, "name"), "|", ClassDB.class_get_property(node, "editor_description"))
	node.free()

run()
