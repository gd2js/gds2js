func run() -> void:
	var base := "res://tmp/p4-res/p217_resource_api/"
	var p := base + "main.tres"
	var r = ResourceLoader.load(p)
	var list := ResourceLoader.list_directory(base)
	print("queries:", ResourceLoader.exists(p), "|", ResourceLoader.has_cached(p), "|", ResourceLoader.get_cached_ref(p) == r, "|", ResourceLoader.get_recognized_extensions_for_type("JSON"), "|", list.has("main.tres"))
	print("initial:", r.get_class(), "|", r.get_name(), "|", r.is_local_to_scene(), "|", r.get_scene_unique_id() == "", "|", r.resource_path, "|", r.is_built_in())
	r.set_name("Renamed")
	r.set_local_to_scene(true)
	r.set_scene_unique_id("newid")
	print("set:", r.get_name(), "|", r.is_local_to_scene(), "|", r.get_scene_unique_id(), "|", r.resource_name, "|", r.resource_local_to_scene)
	r.set_meta("m", 5)
	var d = r.duplicate()
	print("dup:", d != null, "|", d.get_class(), "|", d.get_name(), "|", d.is_local_to_scene(), "|", d.resource_path == "", "|", d.get_scene_unique_id() == "", "|", d.has_meta("m"), "|", d.get_meta("m"), "|", d.value, "|", d.label)
	var dd = r.duplicate_deep()
	print("deep:", dd != null, "|", dd.resource_path == "", "|", dd.get_name(), "|", dd.value)
	r.set_name("Base")
	print("independent:", d.get_name(), "|", r.get_name())
	var q := base + "moved.tres"
	r.set_path(q)
	print("set-path:", r.resource_path, "|", r.get_path(), "|", r.is_built_in())
	var q2 := base + "moved2.tres"
	r.take_over_path(q2)
	print("take:", r.resource_path, "|", r.is_built_in())
	var rid = r.get_rid()
	print("rid:", typeof(rid), "|", rid.is_valid(), "|", rid.get_id())
	r.emit_changed()
	print("emit:true")
	var child = r.child
	print("child:", child.is_built_in(), "|", child.resource_path)

run()
