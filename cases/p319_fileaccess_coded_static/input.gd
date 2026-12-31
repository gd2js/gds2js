func run() -> void:
	var base := "res://tmp/p4-res/p319_fileaccess_coded_static/"
	var key := PackedByteArray()
	for i in range(32):
		key.append(i + 1)
	var iv := PackedByteArray()
	for i in range(16):
		iv.append(255 - i)
	var enc_path := base + "key.enc"
	var fw = ClassDB.class_call_static("FileAccess", "open_encrypted", enc_path, 2, key, iv)
	print("encw:", fw != null, "|", fw.is_open(), "|", fw.get_path() == enc_path)
	fw.store_string("alpha\nbeta\n")
	print("encw2:", fw.get_position(), "|", fw.get_length())
	fw.close()
	print("encexists:", ClassDB.class_call_static("FileAccess", "file_exists", enc_path), "|", ClassDB.class_call_static("FileAccess", "get_size", enc_path) > 0)
	var fr = ClassDB.class_call_static("FileAccess", "open_encrypted", enc_path, 1, key, iv)
	print("encr:", fr != null, "|", fr.is_open(), "|", fr.get_length(), "|", fr.get_position())
	print("enctext:", fr.get_as_text().length(), "|", fr.get_position(), "|", fr.get_line(), "|", fr.get_line())
	fr.close()
	var enc_path2 := base + "pass.enc"
	var fw2 = ClassDB.class_call_static("FileAccess", "open_encrypted_with_pass", enc_path2, 2, "secret")
	print("passw:", fw2 != null, "|", fw2.store_line("hello"), "|", fw2.store_line("world"))
	fw2.close()
	var fr2 = ClassDB.class_call_static("FileAccess", "open_encrypted_with_pass", enc_path2, 1, "secret")
	print("pass:", fr2.get_as_text().length(), "|", fr2.get_line(), "|", fr2.get_line())
	fr2.close()
	var cmp_path := base + "cmp.dat"
	var fc = ClassDB.class_call_static("FileAccess", "open_compressed", cmp_path, 2, 1)
	fc.store_string("compressed-content-123")
	fc.close()
	var cr = ClassDB.class_call_static("FileAccess", "open_compressed", cmp_path, 1, 1)
	print("cmp:", cr.get_as_text(), "|", cr.get_length(), "|", cr.get_position())
	cr.close()
	var cmp2_path := base + "cmp2.dat"
	var fc2 = ClassDB.class_call_static("FileAccess", "open_compressed", cmp2_path, 2)
	fc2.store_string("zstd?")
	fc2.close()
	var cr2 = ClassDB.class_call_static("FileAccess", "open_compressed", cmp2_path, 1)
	print("cmp2:", cr2.get_as_text(), "|", cr2.get_length())
	cr2.close()
	var miss = ClassDB.class_call_static("FileAccess", "open_encrypted", base + "missing.enc", 1, key, iv)
	print("miss:", miss == null, "|err=", ClassDB.class_call_static("FileAccess", "get_open_error"))
	print("meta:", ClassDB.class_has_method("PopupMenu", "add_item", false), "|", ClassDB.class_get_property_list("FileDialog", true).size() > 0, "|", ClassDB.class_get_method_list("GraphEdit", true).size() > 0, "|", ClassDB.class_get_property_list("CodeEdit", true).size() > 0, "|", ClassDB.class_get_method_list("NavigationMesh", true).size() > 0, "|", ClassDB.class_has_method("RayCast2D", "is_colliding", false), "|", ClassDB.class_get_property_list("CollisionPolygon2D", true).size() > 0)

run()
