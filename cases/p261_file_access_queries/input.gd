func run() -> void:
	var base := "res://tmp/p4-res/p261_file_access_queries/"
	var path := base + "data.txt"
	var missing := base + "missing.txt"
	print("error0:", FileAccess.get_open_error())
	var f := FileAccess.open(path, FileAccess.READ)
	print("open1:", FileAccess.get_open_error(), "|", f != null)
	var text := f.get_as_text()
	f.close()
	var g := FileAccess.open(missing, FileAccess.READ)
	print("open2:", FileAccess.get_open_error(), "|", g == null)
	var h := FileAccess.open(path, FileAccess.READ)
	print("open3:", FileAccess.get_open_error(), "|", h != null)
	h.close()
	print("size:", FileAccess.get_size(path), "|", FileAccess.file_exists(path), "|", FileAccess.file_exists(missing))
	print("times:", FileAccess.get_modified_time(path) > 0, "|", FileAccess.get_access_time(path) > 0)
	print("perm:", FileAccess.get_unix_permissions(path), "|", FileAccess.get_unix_permissions(missing))
	print("attrs:", FileAccess.get_extended_attributes_list(path))
	print("text:", text)

run()
