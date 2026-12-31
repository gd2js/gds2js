func run() -> void:
	var svg1 = "<svg xmlns='http://www.w3.org/2000/svg' width='16' height='8'></svg>"
	var t1 = ClassDB.class_call_static("DPITexture", "create_from_string", svg1)
	print("t1:", t1.get_class(), "|", t1.is_class("Texture2D"), "|", t1.is_class("Texture"), "|", t1.is_class("Resource"), "|", t1.get_size(), "|", t1.get_width(), "|", t1.get_height())
	var t2 = ClassDB.class_call_static("DPITexture", "create_from_string", svg1, 2.0)
	print("t2:", t2.get_size(), "|", t2.get_width(), "|", t2.get_height())
	var svg2 = "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 10'></svg>"
	var t3 = ClassDB.class_call_static("DPITexture", "create_from_string", svg2)
	print("t3:", t3.get_size(), "|", t3.get_width(), "|", t3.get_height())
	var svg3 = "<svg xmlns='http://www.w3.org/2000/svg' width='32' height='16' viewBox='0 0 8 4'></svg>"
	var t4 = ClassDB.class_call_static("DPITexture", "create_from_string", svg3)
	print("t4:", t4.get_size(), "|", t4.get_width(), "|", t4.get_height())
	ClassDB.class_call_static("FileDialog", "set_favorite_list", PackedStringArray(["res://a", "res://b", "/tmp/c", "user://d"]))
	print("fav1:", ClassDB.class_call_static("FileDialog", "get_favorite_list"))
	ClassDB.class_call_static("FileDialog", "set_favorite_list", PackedStringArray(["res://x.txt", "res://dir/"]))
	print("fav2:", ClassDB.class_call_static("FileDialog", "get_favorite_list"))
	ClassDB.class_call_static("FileDialog", "set_recent_list", PackedStringArray(["res://a", "res://b.txt"]))
	print("rec1:", ClassDB.class_call_static("FileDialog", "get_recent_list"))
	ClassDB.class_call_static("FileDialog", "set_recent_list", PackedStringArray())
	print("rec2:", ClassDB.class_call_static("FileDialog", "get_recent_list"))
	print("meta:", ClassDB.class_has_method("DPITexture", "create_from_string", false), "|", ClassDB.class_get_property_list("Font", true).size() > 0, "|", ClassDB.class_get_method_list("FastNoiseLite", true).size() > 0, "|", ClassDB.class_get_property_list("StyleBoxEmpty", true).size() > 0, "|", ClassDB.class_get_method_list("SurfaceTool", true).size() > 0, "|", ClassDB.class_has_method("Crypto", "generate_rsa", false), "|", ClassDB.class_get_property_list("PhysicsShapeQueryParameters2D", true).size() > 0, "|", ClassDB.class_get_method_list("NavigationPathQueryParameters3D", true).size() > 0)

run()
