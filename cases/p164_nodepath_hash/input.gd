func run() -> void:
	var paths := ["", "/", "a", "a/b:c", "/a/b:c", ":x", "a:b:c", "/root/Node2D:position:x", "a//b", "a/./b", "a/../b", "a:", ":", "//", "a:b:", "/a/:b", "a/b/c", "/a/b/c"]
	for p in paths:
		var np := NodePath(p)
		print(p, "=>", np.hash(), "|", np.get_name_count(), "|", np.get_subname_count(), "|", np.is_absolute(), "|", np.is_empty())
	print("lit=", ^"a/b:c".hash(), "|", NodePath("a/b:c").hash())
	var v: Variant = ^"a/b:c"
	var s: Variant = "a/b:c"
	var sn: Variant = &"a/b:c"
	print("var=", v.hash(), "|", s.hash(), "|", sn.hash())
	print("unicode=", ^"中文/节点:属性".hash(), "|", NodePath("中文/节点:属性").hash())
	var q := NodePath("/root/Node2D:position:x")
	print("parts=", q.get_name(0), "|", q.get_name(1), "|", q.get_subname(0), "|", q.get_subname(1), "|", q.get_concatenated_names(), "|", q.get_concatenated_subnames(), "|", q.slice(1).hash(), "|", q.slice(1, 2), "|", q.get_as_property_path().hash())

run()

