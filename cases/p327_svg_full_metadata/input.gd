func run() -> void:
	var base: String = "res://tmp/p4-res/p327_svg_full_metadata/"
	for name in ["rects", "fraction", "viewbox", "alpha"]:
		var path: String = base + name + ".svg"
		var img = ClassDB.class_call_static("Image", "load_from_file", path)
		print(name, ":", img != null, "|", img.get_width(), "|", img.get_height(), "|", img.get_format(), "|", img.get_data_size())
		if img != null:
			for y in img.get_height():
				var row: Array = []
				for x in img.get_width():
					row.append(img.get_pixel(x, y))
				print(" ", row)
	print("meta:", ClassDB.class_has_method("DisplayServer", "window_set_title", false), "|", ClassDB.class_get_property_list("VisualShader", true).size() > 0, "|", ClassDB.class_has_method("VisualShaderNodeFloatOp", "set_operator", false), "|", ClassDB.class_get_method_list("OpenXRInterface", true).size() > 0, "|", ClassDB.class_has_method("RenderingServer", "get_rendering_device", false), "|", ClassDB.class_get_property_list("EditorInterface", true).size() > 0, "|", ClassDB.class_get_method_list("TextServerManager", true).size() > 0, "|", ClassDB.class_has_method("XRVRS", "make_vrs_texture", false))

run()
