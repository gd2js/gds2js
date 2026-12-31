func make_str(ch: String, n: int) -> String:
	var s: String = ""
	var i: int = 0
	while i < n:
		s += ch
		i += 1
	return s

func show(label: String, pattern: String, subject: String) -> void:
	var r := RegEx.new()
	var err := r.compile(pattern)
	var m = r.search(subject)
	if m == null:
		print(label, ":", err, "|null")
	else:
		print(label, ":", err, "|", m.get_string().length(), "|", m.get_start(), "..", m.get_end(), "|", m.get_group_count())

func run() -> void:
	var ab_pat := "a(?R)?b"
	show("ab1100", ab_pat, make_str("a", 1100) + make_str("b", 1100))
	show("ab1200", ab_pat, make_str("a", 1200) + make_str("b", 1200))
	show("ab1500", ab_pat, make_str("a", 1500) + make_str("b", 1500))
	var r := RegEx.new()
	r.compile(ab_pat)
	var m = r.search(make_str("a", 1200) + make_str("b", 1200))
	print("abcap:", m.get_string().length(), "|", m.get_string(1) == "", "|", m.get_group_count())
	print("abnull:", r.search(make_str("a", 1200)) == null)
	var paren_pat := "(?<paren>\\((?:[^()]|(?&paren))*\\))"
	var nested: String = "x" + make_str("(", 1100) + "a" + make_str(")", 1100) + "y"
	show("paren1100", paren_pat, nested)
	var rp := RegEx.create_from_string(paren_pat)
	var mp = rp.search(nested)
	print("parencap:", mp != null, "|", mp.get_string("paren").length(), "|", rp.get_names())
	print("parensub:", rp.sub(nested, "OK", false))
	var all = rp.search_all("(a)-(b)")
	print("parenall:", all.size(), "|", all[0].get_string(), "|", all[1].get_string())
	var num_pat := "(\\((?:[^()]|(?1))*\\))"
	show("num1050", num_pat, "x" + make_str("(", 1050) + "a" + make_str(")", 1050) + "y")
	var py_pat := "(?P<paren>\\((?:[^()]|(?P>paren))*\\))"
	show("py1100", py_pat, "x" + make_str("(", 1100) + "a" + make_str(")", 1100) + "y")
	var misc_pat := "(?<n>\\((?:[^()]|(?&n))*\\))"
	show("misc1200", misc_pat, make_str("(", 1200) + "a" + make_str(")", 1200))

run()
