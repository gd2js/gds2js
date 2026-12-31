func run() -> void:
	var base := "res://tmp/p4-res/p323_image_ogg_importer_static/"
	var bmp_bytes := Marshalls.base64_to_raw(FileAccess.get_file_as_string(base + "bmp.b64"))
	var ogg_bytes := Marshalls.base64_to_raw(FileAccess.get_file_as_string(base + "tone.ogg.b64"))
	var bmp_file := FileAccess.open(base + "test.bmp", FileAccess.WRITE)
	bmp_file.store_buffer(bmp_bytes)
	bmp_file.close()
	var ogg_file := FileAccess.open(base + "tone.ogg", FileAccess.WRITE)
	ogg_file.store_buffer(ogg_bytes)
	ogg_file.close()
	var img = ClassDB.class_call_static("Image", "load_from_file", base + "test.bmp")
	print("img:", img != null, "|", img.get_class(), "|", img.is_class("Image"), "|", img.get_width(), "|", img.get_height(), "|", img.get_format(), "|", img.get_data_size(), "|", img.get_pixel(0, 0), "|", img.get_pixel(1, 0), "|", img.get_pixel(0, 1), "|", img.get_pixel(1, 1))
	var og = ClassDB.class_call_static("ResourceImporterOggVorbis", "load_from_buffer", ogg_bytes)
	print("ogbuf:", og != null, "|", og.get_class(), "|", og.is_class("AudioStreamOggVorbis"), "|", og.is_class("AudioStream"), "|", og.get_length(), "|", og.has_loop())
	var ogf = ClassDB.class_call_static("ResourceImporterOggVorbis", "load_from_file", base + "tone.ogg")
	print("ogfile:", ogf != null, "|", ogf.get_class(), "|", ogf.get_length(), "|", ogf.get_packet_sequence() != null)
	print("meta:", ClassDB.class_has_method("ResourceImporterOggVorbis", "load_from_buffer", false), "|", ClassDB.class_get_property_list("AnimationNode", true).size() > 0, "|", ClassDB.class_get_method_list("Input", true).size() > 0, "|", ClassDB.class_get_property_list("AudioEffect", true).size() > 0, "|", ClassDB.class_get_method_list("Geometry2D", true).size() > 0, "|", ClassDB.class_get_property_list("HTTPClient", true).size() > 0, "|", ClassDB.class_has_method("PacketPeer", "get_var", false), "|", ClassDB.class_get_method_list("MultiplayerSpawner", true).size() > 0, "|", ClassDB.class_get_property_list("Translation", true).size() > 0, "|", ClassDB.class_has_method("ZIPReader", "read_file", false))

run()
