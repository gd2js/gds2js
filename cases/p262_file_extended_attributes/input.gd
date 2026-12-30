func run() -> void:
	var base := "res://tmp/p4-res/p262_file_extended_attributes/"
	var path := base + "data.txt"
	var missing := base + "missing.txt"
	print("exts0:", FileAccess.get_extended_attributes_list(path))
	print("get0:", FileAccess.get_extended_attribute(path, "user.tag"), "|", FileAccess.get_extended_attribute_string(path, "user.note"))
	print("set:", FileAccess.set_extended_attribute(path, "user.tag", PackedByteArray([1, 2, 3])), "|", FileAccess.set_extended_attribute_string(path, "user.note", "hello"))
	print("exts1:", FileAccess.get_extended_attributes_list(path))
	print("get1:", FileAccess.get_extended_attribute(path, "user.tag"), "|", FileAccess.get_extended_attribute_string(path, "user.note"))
	print("missing:", FileAccess.get_extended_attribute(missing, "user.tag"), "|", FileAccess.get_extended_attribute_string(missing, "user.note"), "|", FileAccess.get_extended_attributes_list(missing))
	var removed := FileAccess.remove_extended_attribute(path, "user.tag")
	var missing_removed := FileAccess.remove_extended_attribute(path, "missing")
	print("remove:", removed, "|", missing_removed)
	print("get2:", FileAccess.get_extended_attribute(path, "user.tag"), "|", FileAccess.get_extended_attribute_string(path, "user.note"), "|", FileAccess.get_extended_attributes_list(path))
	var temp := FileAccess.create_temp(FileAccess.READ_WRITE)
	print("temp:", temp != null, "|", temp.is_open(), "|", temp.get_path() != "")
	if temp != null:
		temp.store_string("temp-data")
		temp.seek(0)
		print("tempread:", temp.get_as_text())
		temp.close()

run()
