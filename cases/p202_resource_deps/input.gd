func run() -> void:
	var base := "res://tmp/p4-res/p202_resource_deps/"
	print("tres:", ResourceLoader.get_dependencies(base + "one.tres"))
	print("tscn:", ResourceLoader.get_dependencies(base + "two.tscn"))
	print("plain:", ResourceLoader.get_dependencies(base + "plain.tres"))
	print("other:", ResourceLoader.get_dependencies(base + "note.txt"))
	print("uid:", ResourceLoader.get_resource_uid(base + "one.tres"))

run()
