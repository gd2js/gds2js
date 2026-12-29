
func run() -> void:
	var s: Variant = "  Hello World  "
	var t: Variant = "abcdef"
	print(s.length(), "|", s.to_upper(), "|", s.to_lower())
	print(t.substr(2, 3), "|", t.substr(-2), "|", t.substr(1, 99))
	print(t.find("cd"), "|", t.find("cd", 3), "|", t.find("zz"), "|", t.rfind("c"), "|", t.rfind("a"))
	print(t.contains("bc"), "|", t.begins_with("ab"), "|", t.ends_with("ef"), "|", t.count("c"), "|", t.count("a"))
	print(t.replace("cd", "XY"), "|", t.trim_prefix("abc"), "|", t.trim_suffix("def"))
	var p: Variant = "a,b,c,d"
	print(p.split(","), "|", typeof(p.split(",")))
	print(p.get_slice(",", 1), "|", p.get_slice(",", -1), "|", p.get_slice_count(","))
	print(t.left(3), "|", t.right(2), "|", "7".lpad(3, "0"), "|", "7".rpad(3, "0"))
	print(s.strip_edges(), "|", s.strip_edges(false, true), "|", s.strip_edges(true, false))
	print("xxabcxx".lstrip("x"), "|", "xxabcxx".rstrip("x"))
	print("ab".repeat(3), "|", "abc".reverse(), "|", "123".to_int(), "|", "1.5".to_float(), "|", "".is_empty())
	print("a b  c".split(" "), "|", "abc".substr(0, 2))

run()

