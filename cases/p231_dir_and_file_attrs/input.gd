func run() -> void:
	var base := "res://tmp/p4-res/p231_dir_and_file_attrs/"
	var f := base + "dir/file.txt"
	var d := DirAccess.open(base)
	print("dir:", d != null, "|", d.get_filesystem_type(), "|", d.is_case_sensitive(base), "|", d.is_bundle(base), "|", d.is_link(f), "|", d.get_space_left() > 0)
	print("equiv:", d.is_equivalent("dir/file.txt", "sub/../dir/file.txt"), "|", d.is_equivalent("dir", "dir/file.txt"), "|", d.is_equivalent(base, base + "sub"))
	print("attr:", FileAccess.get_hidden_attribute(f), "|", FileAccess.get_read_only_attribute(f))
	print("seth:", FileAccess.set_hidden_attribute(f, true), "|", FileAccess.get_hidden_attribute(f))
	print("cleh:", FileAccess.set_hidden_attribute(f, false), "|", FileAccess.get_hidden_attribute(f))
	print("setr:", FileAccess.set_read_only_attribute(f, true), "|", FileAccess.get_read_only_attribute(f))
	print("clr:", FileAccess.set_read_only_attribute(f, false), "|", FileAccess.get_read_only_attribute(f))

run()
