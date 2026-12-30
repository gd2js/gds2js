func run() -> void:
	var base := "res://tmp/p4-res/p205_resource_uid_metadata/"
	print("tres:", ResourceLoader.get_resource_uid(base + "meta.tres"))
	print("scene:", ResourceLoader.get_resource_uid(base + "scene.tscn"))
	print("script:", ResourceLoader.get_resource_uid(base + "script.gd"))
	print("big-positive:", ResourceLoader.get_resource_uid(base + "big.tres") > 0)
	print("plain:", ResourceLoader.get_resource_uid(base + "plain.tres"))
	print("json:", ResourceLoader.get_resource_uid(base + "data.json"))
	print("missing:", ResourceLoader.get_resource_uid(base + "missing.tres"))

run()
