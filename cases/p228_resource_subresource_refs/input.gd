func run() -> void:
	var base := "res://tmp/p4-res/p228_resource_subresource_refs/"
	var p := base + "main.tres"
	var r = ResourceLoader.load(p)
	print("root:", r.resource_name, "|", r.value, "|", r.other.resource_name, "|", r.child != null, "|", r.leaf != null, "|", r.nested == r.child)
	print("child:", r.child.resource_name, "|", r.child.value, "|", r.child.label, "|", r.child.get_class(), "|", r.child.get_script() != null, "|", r.child.get_script().resource_path)
	print("refs:", r.child.other == r.other, "|", r.child.nested == r.leaf, "|", r.leaf.resource_name, "|", r.leaf.value, "|", r.leaf.get_script() != null)
	print("consts:", Resource.DEEP_DUPLICATE_NONE, "|", Resource.DEEP_DUPLICATE_INTERNAL, "|", Resource.DEEP_DUPLICATE_ALL)
	var d = r.duplicate_deep(Resource.DEEP_DUPLICATE_ALL)
	print("deep:", d.child != r.child, "|", d.child.nested == d.leaf, "|", d.other != r.other, "|", d.child.value, "|", d.child.get_script() != null)
	ResourceLoader.set_abort_on_missing_resources(false)
	var list := ResourceLoader.list_directory(base)
	print("queries:", ResourceLoader.exists(p), "|", ResourceLoader.has_cached(p), "|", ResourceLoader.get_cached_ref(p) == r, "|", ResourceLoader.get_recognized_extensions_for_type("JSON"), "|", list.has("main.tres"))

run()
