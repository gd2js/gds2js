func run() -> void:
	var base := "res://tmp/p4-res/p186_dir_iter/"
	var d = DirAccess.open(base)
	print("open:", d != null, "|", d.get_include_hidden(), "|", d.get_include_navigational())
	print("default-begin:", d.list_dir_begin())
	while true:
		var n1 = d.get_next()
		if n1 == "":
			break
		print("default:", n1, "|", d.current_is_dir())
	print("default-end:", d.current_is_dir())
	d.list_dir_end()
	print("default-after:", d.get_next(), "|", d.current_is_dir())
	print("default-files:", d.get_files(), "|dirs:", d.get_directories())
	d.set_include_navigational(true)
	print("nav-flags:", d.get_include_navigational(), "|", d.get_include_hidden())
	print("nav-begin:", d.list_dir_begin())
	while true:
		var n2 = d.get_next()
		if n2 == "":
			break
		print("nav:", n2, "|", d.current_is_dir())
	d.list_dir_end()
	print("nav-files:", d.get_files(), "|dirs:", d.get_directories())
	d.set_include_hidden(true)
	d.set_include_navigational(false)
	print("hidden-flags:", d.get_include_hidden(), "|", d.get_include_navigational())
	print("reset-begin:", d.list_dir_begin())
	while true:
		var n3 = d.get_next()
		if n3 == "":
			break
		print("reset:", n3, "|", d.current_is_dir())
	d.list_dir_end()
	d.set_include_hidden(false)
	d.set_include_navigational(true)
	print("begin1:", d.list_dir_begin(), "|first:", d.get_next(), "|second:", d.get_next())
	print("begin2:", d.list_dir_begin(), "|first2:", d.get_next())
	d.list_dir_end()
	print("after-end:", d.get_next(), "|", d.current_is_dir())
	var sub = DirAccess.open(base + "deep")
	print("sub-begin:", sub.list_dir_begin())
	while true:
		var n4 = sub.get_next()
		if n4 == "":
			break
		print("sub:", n4, "|", sub.current_is_dir())
	sub.list_dir_end()
	print("sub-files:", sub.get_files(), "|dirs:", sub.get_directories())
	print("deep2:", DirAccess.open(base + "Sub") != null, "|", DirAccess.get_open_error())

run()
