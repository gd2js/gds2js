func run() -> void:
	var base: String = "res://tmp/p4-res/p330_native_resource_saver/"
	var r = Resource.new()
	r.resource_name = "BinRes"
	r.set_scene_unique_id("fixed123")
	r.set_meta("tag", "meta")
	r.set_meta("nums", [1, 2, 3])
	r.set_meta("enabled", true)
	r.set_meta("ratio", 1.5)
	r.set_meta("vec", Vector2(3.5, -2.25))
	r.set_meta("tint", Color(0.25, 0.5, 0.75, 1.0))
	r.set_meta("info", {"a": 1, "b": "x"})
	r.set_meta("nested", [[1, 2], "z"])
	var path: String = base + "saved.res"
	var err := ResourceSaver.save(r, path)
	var raw = ClassDB.class_call_static("FileAccess", "get_file_as_bytes", path)
	print("save:", err, "|", raw.size(), "|", raw.size() == ClassDB.class_call_static("FileAccess", "get_size", path))
	print("hex:", raw.hex_encode())
	var r2 = ResourceLoader.load(path)
	print("load:", r2 != null, "|", r2.get_class(), "|", r2.resource_name, "|", r2.get_meta("tag"), "|", r2.get_meta("nums"), "|", r2.get_meta("enabled"), "|", r2.get_meta("ratio"), "|", r2.get_meta("vec"), "|", r2.get_meta("tint"), "|", r2.get_meta("info"), "|", r2.get_meta("nested"), "|", r2.get_scene_unique_id(), "|", r2.get_path() == path)
	var pre_path: String = base + "godot_simple.res"
	var b64: String = FileAccess.get_file_as_string(base + "godot_simple.b64")
	var data = Marshalls.base64_to_raw(b64)
	var wf = FileAccess.open(pre_path, FileAccess.WRITE)
	wf.store_buffer(data)
	wf.close()
	var rp = ResourceLoader.load(pre_path)
	print("pre:", rp != null, "|", rp.get_class(), "|", rp.resource_name, "|", rp.get_meta("tag"), "|", rp.get_meta("nums"), "|", rp.get_meta("enabled"), "|", rp.get_meta("ratio"), "|", rp.get_meta("vec"), "|", rp.get_meta("tint"), "|", rp.get_meta("info"), "|", rp.get_meta("nested"), "|", rp.get_scene_unique_id(), "|", rp.get_path() == pre_path)

run()
