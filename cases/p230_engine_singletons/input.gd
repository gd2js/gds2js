func run() -> void:
	var base := "res://tmp/p4-res/p230_engine_singletons/"
	var p := base + "other.tres"
	var res = ResourceLoader.load(p)
	print("pre:", Engine.has_singleton("TestCustom"), "|", Engine.get_singleton_list().has("TestCustom"))
	Engine.register_singleton("TestCustom", res)
	var got = Engine.get_singleton("TestCustom")
	print("reg:", Engine.has_singleton("TestCustom"), "|", got == res, "|", got.resource_name, "|", Engine.get_singleton_list().has("TestCustom"))
	Engine.unregister_singleton("TestCustom")
	print("unreg:", Engine.has_singleton("TestCustom"), "|", Engine.get_singleton_list().has("TestCustom"))
	print("flags:", Engine.is_editor_hint(), "|", Engine.get_frames_per_second(), "|", typeof(Engine.get_frames_per_second()))
	var list := ResourceLoader.list_directory(base)
	print("queries:", ResourceLoader.exists(p), "|", ResourceLoader.has_cached(p), "|", ResourceLoader.get_cached_ref(p) == res, "|", ResourceLoader.get_recognized_extensions_for_type("JSON"), "|", list.has("other.tres"))

run()
