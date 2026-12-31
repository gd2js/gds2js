func run() -> void:
	var base := "res://tmp/p4-res/p326_image_tga_static/"
	for name in ["tga24", "tga32", "tga24top"]:
		var bytes := Marshalls.base64_to_raw(FileAccess.get_file_as_string(base + name + ".b64"))
		var path: String = base + name + ".tga"
		var f := FileAccess.open(path, FileAccess.WRITE)
		f.store_buffer(bytes)
		f.close()
		var img = ClassDB.class_call_static("Image", "load_from_file", path)
		print(name, ":", img != null, "|", img.get_width(), "|", img.get_height(), "|", img.get_format(), "|", img.get_data_size(), "|", img.get_pixel(0, 0), "|", img.get_pixel(1, 0), "|", img.get_pixel(0, 1), "|", img.get_pixel(1, 1))
	print("meta:", ClassDB.class_get_property_list("ENetConnection", true).size() > 0, "|", ClassDB.class_has_method("ENetMultiplayerPeer", "create_server", false), "|", ClassDB.class_get_property_list("WebRTCPeerConnection", true).size() > 0, "|", ClassDB.class_get_method_list("GLTFDocument", true).size() > 0, "|", ClassDB.class_get_property_list("GLTFState", true).size() > 0, "|", ClassDB.class_has_method("ResourceImporterTexture", "import", false), "|", ClassDB.class_get_method_list("MovieWriter", true).size() > 0)

run()
