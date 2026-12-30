func run() -> void:
	var base := "res://tmp/p4-res/p198_resource_load/"
	print("pre:", ResourceLoader.has_cached(base + "data.json"), "|", ResourceLoader.get_cached_ref(base + "data.json"))
	var res = ResourceLoader.load(base + "data.json")
	print("load:", typeof(res), "|", res.get_data())
	print("post:", ResourceLoader.has_cached(base + "data.json"), "|", ResourceLoader.get_cached_ref(base + "data.json").get_data())
	var res2 = ResourceLoader.load(base + "data.json", "JSON")
	print("reload:", res2.get_data(), "|", res == res2)
	print("other:", ResourceLoader.has_cached(base + "nope.json"), "|", ResourceLoader.get_cached_ref(base + "nope.json"))
	print("queries:", ResourceLoader.exists(base + "data.json"), "|", ResourceLoader.get_recognized_extensions_for_type("JSON"), "|", ResourceLoader.list_directory(base))

run()
