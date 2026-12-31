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
		print(label, ":", err, "|", m.get_string().length(), "|", m.get_start(), "..", m.get_end(), "|", m.get_group_count(), "|", m.get_string(1).length())

func run() -> void:
	show("ab300", "a(?R)?b", make_str("a", 300) + make_str("b", 300))
	show("ab500", "a(?R)?b", make_str("a", 500) + make_str("b", 500))
	show("ab800", "a(?R)?b", make_str("a", 800) + make_str("b", 800))
	var pat: String = "(?<paren>\\((?:[^()]|(?&paren))*\\))"
	for d in [140, 150, 160, 180]:
		show("p" + str(d), pat, "x" + make_str("(", d) + "a" + make_str(")", d) + "y")
	var r := RegEx.create_from_string(pat)
	var subj: String = "x" + make_str("(", 200) + "a" + make_str(")", 200) + "y"
	var m = r.search(subj)
	print("cap200:", m != null, "|", m.get_string().length(), "|", m.get_string("paren").length())
	print("sub:", r.sub("x" + make_str("(", 150) + "a" + make_str(")", 150) + "y", "OK", false))
	var all = r.search_all("(a)-(b)")
	print("all:", all.size(), "|", all[0].get_string(), "|", all[1].get_string())

run()
