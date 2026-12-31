func show(r, label: String, pattern: String, subject: String) -> void:
	var err = r.compile(pattern)
	var m = r.search(subject)
	if m == null:
		print(label, ":", err, "|null")
	else:
		print(label, ":", err, "|", m.get_string(), "|", m.get_start(), "..", m.get_end(), "|", m.get_string(1), "|", m.get_string(2))

func run() -> void:
	var r := RegEx.new()
	show(r, "c1", "(a)?(?(1)b|c)", "ab")
	show(r, "c2", "(a)?(?(1)b|c)", "c")
	show(r, "c3", "(a)?(?(1)b|c)", "ac")
	show(r, "c4", "(a)?(?(1)b|c)", "abb")
	show(r, "c5", "(?<x>a)?(?(<x>)b|c)", "ab")
	show(r, "c6", "(?<x>a)?(?(<x>)b|c)", "ac")
	show(r, "c7", "(a)*(?(1)b|c)", "aab")
	show(r, "c8", "(a)*(?(1)b|c)", "c")
	show(r, "c9", "(a)*(?(1)b|c)", "ac")
	show(r, "c10", "(?<x>a)(?(<x>)b|c)", "ab")
	show(r, "c11", "(?<x>a)(?(<x>)b|c)", "c")
	show(r, "c12", "(a)?(?(1)b)", "ab")
	show(r, "c13", "(a)?(?(1)b)", "ac")
	show(r, "c14", "x(a)?(?(1)b|c)y", "xcy")
	show(r, "c15", "x(a)?(?(1)b|c)y", "xacy")
	show(r, "c16", "((a))?(?(2)b|c)", "ab")
	show(r, "c17", "((a))?(?(2)b|c)", "ac")

run()
