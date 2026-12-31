func show(r, label: String, pattern: String, subject: String) -> void:
	var err = r.compile(pattern)
	var m = r.search(subject)
	if m == null:
		print(label, ":", err, "|null")
	else:
		print(label, ":", err, "|", m.get_string(), "|", m.get_start(), "..", m.get_end(), "|", m.get_group_count(), "|", m.get_string(1), "|", m.get_start(1), "..", m.get_end(1))

func run() -> void:
	var r := RegEx.new()
	show(r, "br1", "(?|(a)|(b))", "b")
	show(r, "br2", "(?|(a)(b)|(c)(d))", "cd")
	show(r, "br3a", "(?|(a)(b)|(c))(d)", "cd")
	show(r, "br3b", "(?|(a)(b)|(c))(d)", "abd")
	show(r, "br5", "(?|(?<x>a)|(?<x>b))", "b")
	show(r, "br6", "(?|a(b)|c(d))", "cd")
	show(r, "br7", "(?|(a)+|(b)+)", "bbb")
	show(r, "br8", "x(?|(a)|(b))y", "xby")
	show(r, "br9", "(?|(a++)|(b++))", "bbb")
	r.compile("(?|(a)(b)|(c))(d)")
	var m = r.search("cd")
	print("br3groups:", m.get_group_count(), "|", m.get_string(1), "|", m.get_string(2), "|", m.get_start(2), "|", m.get_end(2), "|", m.get_string(3), "|", m.get_start(3), "..", m.get_end(3))
	r.compile("(?|(?<x>a)(b)|(?<x>c)(d))(e)")
	m = r.search("cde")
	print("brnames:", r.get_names(), "|", m.get_names(), "|", m.get_group_count(), "|", m.get_string("x"), "|", m.get_string(1), "|", m.get_string(2), "|", m.get_string(3), "|", m.get_string("x"))
	var sre = RegEx.create_from_string("(?|(a)|(b))")
	print("sub1:", sre.sub("a b", "<$1>", true))
	print("sub2:", sre.sub("a b", "<$1>", false))
	var nested = RegEx.create_from_string("(?|(a(?|(b)|(c)))|(d))")
	var nm = nested.search("ac")
	if nm == null:
		print("nested:null")
	else:
		print("nested:", nested.get_group_count(), "|", nm.get_group_count(), "|", nm.get_string(0), "|", nm.get_string(1), "|", nm.get_string(2), "|", nm.get_string(3))

run()
