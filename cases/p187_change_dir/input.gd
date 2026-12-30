func run() -> void:
	var root := "res://tmp/p4-res/p187_change_dir"
	var base := root + "/"
	var d = DirAccess.open(root)
	print("open:", d != null, "|", d.get_current_dir(), "|", d.get_current_dir(false), "|", d.get_files(), "|", d.get_directories())
	print("cd-sub:", d.change_dir("sub"), "|", d.get_current_dir(), "|", d.get_files(), "|", d.get_directories(), "|", d.dir_exists("deep"), "|", d.file_exists("s.txt"))
	print("cd-deep:", d.change_dir("deep"), "|", d.get_current_dir(), "|", d.get_files())
	print("cd-dotdot:", d.change_dir(".."), "|", d.get_current_dir(), "|", d.get_files())
	print("cd-dot:", d.change_dir("."), "|", d.get_current_dir())
	print("cd-other:", d.change_dir("../other"), "|", d.get_current_dir(), "|", d.get_files())
	print("cd-abs:", d.change_dir(root), "|", d.get_current_dir(), "|", d.get_files(), "|", d.get_directories())
	print("cd-missing:", d.change_dir("nope"), "|", d.get_current_dir(), "|", d.get_files())
	print("cd-file:", d.change_dir("root.txt"), "|", d.get_current_dir(), "|", d.get_files())
	print("cd-empty:", d.change_dir(""), "|", d.get_current_dir())
	d.set_include_navigational(true)
	d.set_include_hidden(true)
	print("hidden-set:", d.get_include_hidden(), "|", d.get_include_navigational())
	d.set_include_hidden(false)
	print("cd-other2:", d.change_dir("other"), "|", d.get_current_dir(), "|", d.get_include_navigational(), "|", d.get_files())
	print("cd-back:", d.change_dir(".."), "|", d.get_current_dir(), "|", d.get_include_navigational(), "|", d.get_directories())
	print("cd-trailing:", d.change_dir("sub/"), "|", d.get_current_dir(), "|", d.get_files())
	print("make-rel:", d.make_dir("newrel"), "|", d.dir_exists("newrel"), "|", d.get_directories())
	print("remove-rel:", d.remove("newrel"), "|", d.dir_exists("newrel"))
	print("cd-back2:", d.change_dir(".."), "|", d.get_current_dir())
	print("iter-begin:", d.list_dir_begin())
	while true:
		var n = d.get_next()
		if n == "":
			break
		print("iter:", n, "|", d.current_is_dir())
	d.list_dir_end()
	print("iter-files:", d.get_files(), "|dirs:", d.get_directories())
	var e = DirAccess.open(base + "other")
	print("other-open:", e != null, "|", e.get_current_dir(), "|", e.get_files(), "|", e.get_directories())
	var missing = DirAccess.open(root + "/missing")
	print("missing-open:", missing == null, "|", DirAccess.get_open_error())

run()
