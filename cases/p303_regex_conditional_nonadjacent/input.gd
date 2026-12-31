func show(r, label: String, pattern: String, subject: String) -> void:
	var err = r.compile(pattern)
	var m = r.search(subject)
	if m == null:
		print(label, ":", err, "|null")
	else:
		print(label, ":", err, "|", m.get_string(), "|", m.get_start(), "..", m.get_end(), "|", m.get_string(1), "|", m.get_string(2))

func run() -> void:
	var r := RegEx.new()
	show(r, "a1", "(a)?x(?(1)b|c)", "axb")
	show(r, "a2", "(a)?x(?(1)b|c)", "xc")
	show(r, "a3", "(a)?x(?(1)b|c)", "axc")
	show(r, "a4", "(a)?x(?(1)b|c)", "xcaxb")
	show(r, "a5", "(a)?(x)(?(1)b|c)", "axb")
	show(r, "a6", "(a)?(x)(?(1)b|c)", "xc")
	show(r, "a7", "(a)?(d)(?(1)b|c)", "adb")
	show(r, "a8", "(a)?(d)(?(1)b|c)", "dc")
	show(r, "a9", "((a))?x(?(2)b|c)", "axb")
	show(r, "a10", "((a))?x(?(2)b|c)", "xc")
	show(r, "a11", "(a)*x(?(1)b|c)", "aaxb")
	show(r, "a12", "(a)*x(?(1)b|c)", "xc")
	show(r, "a13", "(a)*x(?(1)b|c)", "xac")
	show(r, "a14", "(a)?x??(?(1)b|c)", "axb")
	show(r, "a15", "(a)?x(?(1)b|c)y", "axby")
	show(r, "a16", "(a)?x(?(1)b|c)y", "xcy")
	show(r, "a17", "(a)?x(?(1)b|c)y", "axcy")
	show(r, "a18", "(a)?x(?(1)b|c)y", "xay")
	show(r, "a19", "(?<g>a)?x(?(<g>)b|c)", "axb")
	show(r, "a20", "(?<g>a)?x(?(<g>)b|c)", "xc")
	show(r, "a21", "z(a)?x(?(1)b|c)", "zaxb")
	show(r, "a22", "z(a)?x(?(1)b|c)", "zxc")

run()
