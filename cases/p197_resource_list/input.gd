func run() -> void:
	var base := "res://tmp/p4-res/p197_resource_list/"
	print("list:", ResourceLoader.list_directory(base))
	print("list-slash:", ResourceLoader.list_directory(base))
	print("list-missing:", ResourceLoader.list_directory(base + "nope"))
	print("uid:", ResourceLoader.get_resource_uid(base + "a.gd"), "|", ResourceLoader.get_resource_uid(base + "b.json"), "|", ResourceLoader.get_resource_uid(base + "nope.gd"))
	print("deps:", ResourceLoader.get_dependencies(base + "a.gd"), "|", ResourceLoader.get_dependencies(base + "b.json"))
	print("exists:", ResourceLoader.exists(base + "a.gd"), "|", ResourceLoader.get_recognized_extensions_for_type("Script"))

run()
