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
	var cond_pat := "(?<p>\\((?:[^()]|(?&p))*\\))(?(p)!)"
	show("cond1", cond_pat, "x((a))!y")
	show("cond2", cond_pat, "x((a))?y")
	show("cond3", cond_pat, "x(a)!y")
	var look_cond := "(?<p>\\((?:[^()]|(?&p))*\\))(?(?=\\d)\\d|!)"
	show("lcond1", look_cond, "x(a)1y")
	show("lcond2", look_cond, "x((a))!y")
	show("lcond3", look_cond, "x(a)y")
	var ahead := "(?<p>\\((?:[^()]|(?&p))*\\))(?=!)!"
	show("ahead1", ahead, "x(a)!y")
	show("ahead2", ahead, "x((a))!y")
	show("ahead3", ahead, "x(a)?y")
	var nahead := "(?<p>\\((?:[^()]|(?&p))*\\))(?!\\d)\\w"
	show("nahead1", nahead, "x(a)y")
	show("nahead2", nahead, "x((a))z")
	show("nahead3", nahead, "x(a)1")
	var behind := "(?<p>\\((?:[^()]|(?&p))*\\))(?<=[)])!"
	show("behind1", behind, "x(a)!y")
	show("behind2", behind, "x(a)?")
	var cap_back := "(?<p>\\((?:[^()]|(?&p))*\\))(?=(?<tail>!))\\k<tail>"
	var r := RegEx.create_from_string(cap_back)
	var m = r.search("x((a))!y")
	print("cap1:", m != null, "|", m.get_string(), "|", m.get_string("p"), "|", m.get_string("tail"), "|", m.get_group_count())
	show("cap2", cap_back, "x(a)?y")
	var num_back := "(?<p>\\((?:[^()]|(?&p))*\\))(?=(!))\\2"
	var rn := RegEx.create_from_string(num_back)
	var mn = rn.search("x(a)!y")
	print("num1:", mn != null, "|", mn.get_string(), "|", mn.get_string(1), "|", mn.get_string(2), "|", mn.get_group_count())
	var rec_back := "^(?<p>\\((?:[^()]|(?&p))*\\))(?<tail>.)\\k<tail>$"
	show("rback1", rec_back, "(a)!!")
	show("rback2", rec_back, "(a)!?")
	var deep := "x" + make_str("(", 1100) + "a" + make_str(")", 1100) + "!y"
	var rd := RegEx.new()
	var derr := rd.compile(cap_back)
	var dm = rd.search(deep)
	if dm == null:
		print("deep:", derr, "|null")
	else:
		print("deep:", derr, "|true|", dm.get_string().length(), "|", dm.get_start(), "..", dm.get_end())
	show("deep-cond", cond_pat, "x" + make_str("(", 1100) + "a" + make_str(")", 1100) + "!")

run()
