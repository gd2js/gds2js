func run() -> void:
	var base := "res://tmp/p4-res/p179_static_file_dir/"
	print(FileAccess.get_file_as_string(base + "a.txt"), "|", FileAccess.get_file_as_string(base + "missing.txt") == "")
	var bytes := FileAccess.get_file_as_bytes(base + "utf.txt")
	print(typeof(bytes), "|", bytes, "|", bytes.get_string_from_utf8())
	print(typeof(DirAccess.get_files_at(base)), "|", DirAccess.get_files_at(base))
	print(typeof(DirAccess.get_directories_at(base)), "|", DirAccess.get_directories_at(base))
	print(DirAccess.dir_exists_absolute(base), "|", DirAccess.dir_exists_absolute(base + "sub"), "|", DirAccess.dir_exists_absolute(base + "nope") == false)

run()
