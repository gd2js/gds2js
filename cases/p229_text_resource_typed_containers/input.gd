func run() -> void:
	var base := "res://tmp/p4-res/p229_text_resource_typed_containers/"
	var p := base + "main.tres"
	var r = ResourceLoader.load(p)
	print("arrays:", r.ai, "|", typeof(r.ai), "|", r.ai.is_typed(), "|", r.ai.get_typed_builtin())
	print("arrays2:", r.af, "|", r.af.get_typed_builtin(), "|", r.astr, "|", r.astr.get_typed_builtin(), "|", r.ab, "|", r.ab.get_typed_builtin())
	print("vec:", r.av2, "|", r.av2.is_typed(), "|", r.av2.get_typed_builtin(), "|", r.av, "|", r.av.is_typed())
	print("dict1:", r.di, "|", r.di.is_typed(), "|", r.di.get_typed_key_builtin(), "|", r.di.get_typed_value_builtin())
	print("dict2:", r.dk, "|", r.dk.is_typed(), "|", r.dk.get_typed_key_builtin(), "|", r.dk.get_typed_value_builtin())
	print("dict3:", r.dv, "|", r.dv.is_typed(), "|", r.dv.get_typed_key_builtin(), "|", r.dv.get_typed_value_builtin(), "|", r.dv["p"])
	var list := ResourceLoader.list_directory(base)
	print("queries:", ResourceLoader.exists(p), "|", ResourceLoader.has_cached(p), "|", ResourceLoader.get_cached_ref(p) == r, "|", ResourceLoader.get_recognized_extensions_for_type("JSON"), "|", list.has("main.tres"))

run()
