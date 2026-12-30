func arg_summary(list: Array) -> String:
	var parts := PackedStringArray()
	for entry in list:
		parts.append(str(entry["name"]) + ":" + str(entry["type"]) + ":" + str(entry["class_name"]))
	return ",".join(parts)

func method_info(entry: Dictionary) -> String:
	return str(entry["name"]) + "|" + arg_summary(entry["args"] as Array) + "|" + str(entry["default_args"]) + "|" + str(entry["flags"]) + "|" + str(entry["return"]["type"]) + ":" + str(entry["return"]["class_name"]) + ":" + str(entry["return"]["usage"])

func prop_info(entry: Dictionary) -> String:
	return str(entry["name"]) + "|" + str(entry["type"]) + "|" + str(entry["class_name"]) + "|" + str(entry["hint"]) + "|" + str(entry["hint_string"]) + "|" + str(entry["usage"])

func rpc_summary(config: Dictionary) -> String:
	var parts := PackedStringArray()
	for key in config.keys():
		var item: Dictionary = config[key] as Dictionary
		parts.append(str(key) + "=" + str(item["rpc_mode"]) + "," + str(item.get("call_local", "-")) + "," + str(item.get("transfer_mode", "-")) + "," + str(item.get("channel", "-")))
	return " ".join(parts)

func run() -> void:
	var base := "res://tmp/p4-res/p282_script_signatures/"
	var s = ResourceLoader.load(base + "sample.gd")
	print("cache:", ResourceLoader.exists(base + "sample.gd"), "|", ResourceLoader.has_cached(base + "sample.gd"), "|", ResourceLoader.get_cached_ref(base + "sample.gd") == s, "|", ResourceLoader.get_recognized_extensions_for_type("Script").has("gd"), "|", ResourceLoader.list_directory(base).has("sample.gd"))
	var methods: Array = s.get_script_method_list() as Array
	print("methodCount:", methods.size())
	for entry in methods:
		print("m:", method_info(entry as Dictionary))
	var signals: Array = s.get_script_signal_list() as Array
	print("signalCount:", signals.size())
	for entry in signals:
		print("s:", str(entry["name"]), "|", arg_summary(entry["args"] as Array), "|", str(entry["default_args"].size()), "|", str(entry["flags"]))
	var props: Array = s.get_script_property_list() as Array
	for entry in props:
		print("p:", prop_info(entry as Dictionary))
	print("defaults:", str(s.get_property_default_value("arr")), "|", str(s.get_property_default_value("vec")), "|", str(s.get_property_default_value("dict")), "|", str(s.get_property_default_value("plain")), "|", str(s.get_property_default_value("stored")), "|", str(s.get_property_default_value("ranged")), "|", s.get_property_default_value("typed_plain") == null, "|", s.get_property_default_value("missing") == null, "|", s.get_property_default_value("base_value"))
	var consts: Dictionary = s.get_script_constant_map() as Dictionary
	print("constants:", consts.size(), "|", str(consts["NAMES"]), "|", str(consts["TEXT"]), "|", str(consts["MAP"]), "|", str(consts["V"]), "|", consts.has("BASE_CONST"))
	var rpc: Dictionary = s.get_rpc_config() as Dictionary
	print("rpc:", rpc.size(), "|", rpc_summary(rpc))
	var bs = s.get_base_script()
	var brpc: Dictionary = bs.get_rpc_config() as Dictionary
	print("baseRpc:", brpc.size(), "|", rpc_summary(brpc))

run()
