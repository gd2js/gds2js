func run() -> void:
	var base := "res://tmp/p4-res/p223_resource_cache/"
	var leaf := base + "leaf.tres"
	var nested := base + "nested.tres"
	var main := base + "main.tres"
	print("before:", ResourceLoader.has_cached(leaf), "|", ResourceLoader.has_cached(main))
	var r = ResourceLoader.load(main)
	print("root:", r != null, "|", r.resource_name)
	print("refs:", r.leaf_a != null, "|", r.leaf_b != null, "|", r.leaf_a == r.leaf_b, "|", r.nested != null, "|", r.nested.resource_name, "|", r.nested.leaf == r.leaf_a)
	print("ident:", ResourceLoader.has_cached(leaf), "|", ResourceLoader.has_cached(nested), "|", ResourceLoader.get_cached_ref(leaf) == r.leaf_a, "|", ResourceLoader.get_cached_ref(nested) == r.nested)
	print("reload:", ResourceLoader.load(leaf) == r.leaf_a, "|", ResourceLoader.load(nested) == r.nested, "|", ResourceLoader.load(main) == r)
	var main2 = ResourceLoader.load(main, "", ResourceLoader.CACHE_MODE_IGNORE)
	print("ignore:", main2 != null, "|", main2 == r, "|", main2.leaf_a == r.leaf_a, "|", main2.leaf_a == main2.leaf_b, "|", ResourceLoader.get_cached_ref(main) == r)
	var main3 = ResourceLoader.load(main, "", ResourceLoader.CACHE_MODE_REPLACE)
	print("replace:", main3 == r, "|", main3.leaf_a == r.leaf_a, "|", main3.leaf_a == main3.leaf_b)
	var raw = ResourceLoader.load(main, "", ResourceLoader.CACHE_MODE_IGNORE)
	print("ignore-ident:", raw != null, "|", raw.leaf_a == raw.leaf_b, "|", raw.nested.leaf == raw.leaf_a)
	var list := ResourceLoader.list_directory(base)
	print("queries:", ResourceLoader.exists(main), "|", ResourceLoader.has_cached(main), "|", ResourceLoader.get_dependencies(main).size(), "|", ResourceLoader.get_recognized_extensions_for_type("JSON"), "|", list.has("main.tres"))

run()
