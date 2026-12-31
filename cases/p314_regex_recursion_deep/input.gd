func show(r, label: String, pattern: String, subject: String) -> void:
	var err = r.compile(pattern)
	var m = r.search(subject)
	if m == null:
		print(label, ":", err, "|null")
	else:
		print(label, ":", err, "|", m.get_string().length(), "|", m.get_start(), "..", m.get_end(), "|", m.get_group_count(), "|", m.get_string(1).length())

func run() -> void:
	var r := RegEx.new()
	var a80 = "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa" + "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb"
	show(r, "ab80", "a(?R)?b", a80)
	var a120 = "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa" + "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb"
	show(r, "ab120", "a(?R)?b", a120)
	var parens80 = "x" + "((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((a" + "))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))y"
	show(r, "paren80", "(?<paren>\\((?:[^()]|(?&paren))*\\))", parens80)
	show(r, "paren80n", "(\\((?:[^()]|(?1))*\\))", parens80)
	show(r, "paren80p", "(?P<paren>\\((?:[^()]|(?P>paren))*\\))", parens80)
	var parens100 = "x" + "((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((a" + "))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))y"
	show(r, "paren100", "(?<paren>\\((?:[^()]|(?&paren))*\\))", parens100)
	show(r, "bad120", "a(?R)?b", a120 + "b")
	r.compile("(?<paren>\\((?:[^()]|(?&paren))*\\))")
	print("names:", r.get_names())
	var m = r.search(parens80)
	print("cap:", m.get_string().length(), "|", m.get_string("paren").length(), "|", m.get_group_count())

run()
