func run() -> void:
	var base := "res://tmp/p4-res/p253_resource_signals/"
	var p := base + "meta.tres"
	var r = ResourceLoader.load(p)
	r.set_name("Res")
	var hits: Array = []
	var cb := func() -> void: hits.append(1)
	r.connect("changed", cb)
	r.emit_changed()
	print("r1:", hits, "|", r.is_connected("changed", cb), "|", r.get_signal_connection_list("changed").size(), "|", r.get_signal_connection_list("changed")[0]["flags"], "|", r.has_signal("changed"), "|", r.has_signal("setup_local_to_scene_requested"))
	r.set_name("Other")
	print("r2:", hits, "|", r.get_name())
	r.set_block_signals(true)
	r.emit_changed()
	print("r3:", hits, "|", r.is_blocking_signals())
	r.set_block_signals(false)
	r.disconnect("changed", cb)
	r.emit_changed()
	print("r4:", hits, "|", r.is_connected("changed", cb))
	var setup_hits: Array = []
	var setup_cb := func() -> void: setup_hits.append(2)
	r.connect("setup_local_to_scene_requested", setup_cb)
	r.setup_local_to_scene()
	print("r5:", setup_hits)
	var props_hits := [0]
	r.connect("property_list_changed", func() -> void: props_hits[0] = props_hits[0] + 1)
	r.notify_property_list_changed()
	print("r6:", props_hits[0])
	print("method:", r.has_method("connect"), "|", r.has_method("emit_changed"), "|", r.has_method("notify_property_list_changed"), "|", r.has_method("set_block_signals"))
	var list := ResourceLoader.list_directory(base)
	print("queries:", ResourceLoader.exists(p), "|", ResourceLoader.has_cached(p), "|", ResourceLoader.get_cached_ref(p) == r, "|", ResourceLoader.get_recognized_extensions_for_type("JSON"), "|", list.has("meta.tres"))

run()
