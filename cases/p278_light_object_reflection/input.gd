func find_entry(list: Array, name: String) -> Dictionary:
	for entry in list:
		if str(entry["name"]) == name:
			return entry as Dictionary
	return {}

func entry_field(list: Array, name: String, field: String) -> String:
	for entry in list:
		if str(entry["name"]) == name:
			return str(entry[field])
	return "missing"

func method_info(list: Array, name: String) -> String:
	for entry in list:
		if str(entry["name"]) == name:
			return str(entry["args"].size()) + "|" + str(entry["default_args"].size()) + "|" + str(entry["flags"]) + "|" + str(entry["return"]["type"])
	return "missing"

func run() -> void:
	var cf := ConfigFile.new()
	cf.set_meta("x", 5)
	print("cf:", cf.get_method_list().size(), "|", cf.get_property_list().size(), "|", cf.get_method_argument_count("set_value"), "|", cf.get_method_argument_count("get_value"), "|", cf.get_method_argument_count("missing"), "|", cf.get_method_argument_count("script"))
	var cf_methods: Array = cf.get_method_list() as Array
	print("cfm:", find_entry(cf_methods, "set_value").size() > 0, "|", find_entry(cf_methods, "connect").size() > 0, "|", entry_field(cf_methods, "set_value", "name"), "|", entry_field(cf_methods, "cancel_free", "name"))
	var cf_props: Array = cf.get_property_list() as Array
	print("cfp:", find_entry(cf_props, "ConfigFile").size() > 0, "|", entry_field(cf_props, "script", "usage"), "|", entry_field(cf_props, "metadata/x", "type"), "|", entry_field(cf_props, "metadata/x", "usage"))
	var j := JSON.new()
	var j_methods: Array = j.get_method_list() as Array
	print("json:", j_methods.size(), "|", j.get_property_list().size(), "|", entry_field(j_methods, "stringify", "name"), "|", entry_field(j_methods, "cancel_free", "name"), "|", j.get_method_argument_count("stringify"), "|", j.get_method_argument_count("parse"), "|", j.get_method_argument_count("parse_string"), "|", j.get_method_argument_count("get_data"))
	print("parse:", method_info(j_methods, "parse"))
	var jd = j.duplicate()
	print("jdup:", jd.get_method_list().size(), "|", jd.get_property_list().size(), "|", jd.get_method_argument_count("parse"))
	var spb := StreamPeerBuffer.new()
	var spb_methods: Array = spb.get_method_list() as Array
	print("spb:", spb_methods.size(), "|", spb.get_property_list().size(), "|", entry_field(spb_methods, "seek", "name"), "|", entry_field(spb_methods, "cancel_free", "name"), "|", spb.get_method_argument_count("put_u8"), "|", spb.get_method_argument_count("get_size"))
	var rx := RegEx.new()
	var rx_methods: Array = rx.get_method_list() as Array
	print("rx:", rx_methods.size(), "|", rx.get_property_list().size(), "|", rx.get_method_argument_count("compile"), "|", rx.get_method_argument_count("is_valid"))
	print("rxc:", method_info(rx_methods, "compile"))
	var rm := RegExMatch.new()
	var rm_props: Array = rm.get_property_list() as Array
	print("rm:", rm.get_method_list().size(), "|", rm_props.size(), "|", rm.get_method_argument_count("get_string"), "|", entry_field(rm_props, "subject", "name"), "|", entry_field(rm_props, "names", "name"), "|", entry_field(rm_props, "strings", "name"))
	var rng := RandomNumberGenerator.new()
	var rng_props: Array = rng.get_property_list() as Array
	print("rng:", rng.get_method_list().size(), "|", rng_props.size(), "|", rng.get_method_argument_count("set_seed"), "|", entry_field(rng_props, "seed", "name"), "|", entry_field(rng_props, "state", "name"))
	var pdc := PackedDataContainer.new()
	print("pdc:", pdc.get_method_list().size(), "|", pdc.get_property_list().size(), "|", pdc.get_method_argument_count("pack"), "|", pdc.get_method_argument_count("size"))
	var o = ClassDB.instantiate("Object")
	var o_props: Array = o.get_property_list() as Array
	print("obj:", o.get_method_list().size(), "|", o_props.size(), "|", o.get_method_argument_count("has_method"), "|", o.get_method_argument_count("get_meta"), "|", o.get_method_argument_count("connect"), "|", o.get_method_argument_count("missing"), "|", entry_field(o_props, "script", "name"))
	o.free()
	var r = ClassDB.instantiate("RefCounted")
	var r_props: Array = r.get_property_list() as Array
	print("ref:", r.get_method_list().size(), "|", r_props.size(), "|", r.get_method_argument_count("get_reference_count"), "|", entry_field(r_props, "RefCounted", "usage"), "|", entry_field(r_props, "script", "name"))
	print("has:", cf.has_method("get_method_list"), "|", j.has_method("get_property_list"), "|", spb.has_method("get_method_argument_count"))

run()
