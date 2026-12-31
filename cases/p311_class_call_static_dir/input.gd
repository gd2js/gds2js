func run() -> void:
	var dir := "res://tmp/p311_classdb_dir"
	ClassDB.class_call_static("DirAccess", "make_dir_recursive_absolute", dir)
	var fa = ClassDB.class_call_static("FileAccess", "open", dir + "/a.txt", 2)
	fa.store_string("A")
	fa.close()
	var fb = ClassDB.class_call_static("FileAccess", "open", dir + "/b.txt", 2)
	fb.store_string("B")
	fb.close()
	ClassDB.class_call_static("DirAccess", "make_dir_absolute", dir + "/sub")
	var fi = ClassDB.class_call_static("FileAccess", "open", dir + "/sub/inner.txt", 2)
	fi.store_string("I")
	fi.close()
	var d = ClassDB.class_call_static("DirAccess", "open", dir)
	print("open:", d != null, "|", d.get_class(), "|", d.is_class("DirAccess"), "|", d.is_class("RefCounted"), "|", d.get_current_dir(), "|", d.get_files().size(), "|", d.get_files().has("a.txt"), "|", d.get_files().has("b.txt"), "|", d.get_directories().has("sub"))
	print("dirs:", d.dir_exists("sub"), "|", d.dir_exists("missing"), "|", d.file_exists("a.txt"), "|", d.file_exists("missing.txt"))
	var begin = d.list_dir_begin()
	var names = []
	for i in 4:
		var n = d.get_next()
		if n == "":
			break
		names.append(n + ":" + str(d.current_is_dir()))
	d.list_dir_end()
	print("list:", begin, "|", names)
	print("make:", d.make_dir("newdir"), "|", d.dir_exists("newdir"), "|", d.remove("newdir"), "|", d.dir_exists("newdir"))
	print("change:", d.change_dir("sub"), "|", d.get_current_dir(), "|", d.file_exists("inner.txt"), "|", d.change_dir(".."), "|", d.get_current_dir())
	d.set_include_hidden(true)
	d.set_include_navigational(true)
	d.list_dir_begin()
	var nav = []
	for i in 2:
		nav.append(d.get_next())
	d.list_dir_end()
	print("nav:", nav, "|", d.get_include_hidden(), "|", d.get_include_navigational())
	print("copy:", d.copy(dir + "/a.txt", dir + "/copy.txt"), "|", d.file_exists("copy.txt"), "|", d.rename("copy.txt", "renamed.txt"), "|", d.file_exists("copy.txt"), "|", d.file_exists("renamed.txt"))
	ClassDB.class_call_static("DirAccess", "remove_absolute", dir + "/renamed.txt")
	print("missing:", ClassDB.class_call_static("DirAccess", "open", dir + "/missing") == null, "|", ClassDB.class_call_static("DirAccess", "get_open_error"))
	var t = ClassDB.class_call_static("DirAccess", "create_temp", "p311_", false)
	print("temp:", t != null, "|", t.get_class(), "|", t.get_files().size())

run()



