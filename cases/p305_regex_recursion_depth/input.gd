func show(r, label: String, pattern: String, subject: String) -> void:
	var err = r.compile(pattern)
	var m = r.search(subject)
	if m == null:
		print(label, ":", err, "|null")
	else:
		print(label, ":", err, "|", m.get_string(), "|", m.get_start(), "..", m.get_end(), "|", m.get_group_count(), "|", m.get_string(1))

func run() -> void:
	var r := RegEx.new()
	var pairs = "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa" + "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb"
	show(r, "deep1", "a(?R)?b", pairs)
	show(r, "deep2", "a(?R)?b", "aaaaaaaaaaaaaaaabbbbbbbbbbbbbbb")
	show(r, "deep3", "a(?R)?b", pairs + "b")
	show(r, "deep32", "a(?R)?b", "aaaaaaaaaaaaaaaaaaaaaaaa" + "bbbbbbbbbbbbbbbbbbbbbbbb")
	var parens = "x((((((((((((((((((((((((((((((((a))))))))))))))))))))))))))))))))y"
	show(r, "paren1", "(?<paren>\\((?:[^()]|(?&paren))*\\))", parens)
	show(r, "paren2", "(\\((?:[^()]|(?1))*\\))", parens)
	show(r, "paren3", "(?P<paren>\\((?:[^()]|(?P>paren))*\\))", parens)
	show(r, "paren4", "(?<paren>\\((?:[^()]|(?&paren))*\\))", "x(((a))y")
	show(r, "paren24", "(\\((?:[^()]|(?1))*\\))", "x((((((((((((((((((((((((a))))))))))))))))))))))))y")
	var mixed = "((((((((((((((((a)b)c)d)e)f)g)h)i)j)k)l)m)n)o)p"
	show(r, "nested", "(?<n>\\((?:[^()]|(?&n))*\\))", mixed)
	r.compile("(?<paren>\\((?:[^()]|(?&paren))*\\))")
	print("names:", r.get_names())
	var subj = "((a)(b))"
	var m = r.search(subj)
	print("cap:", m.get_string(), "|", m.get_string("paren"), "|", m.get_group_count())

run()
