func run() -> void:
	var samples := ["hello", "", "12", "12.3", "12.345", "-0.5", "abc.def", " 12.3 ", "1e3", ".5", "12.", "a.b.c"]
	for s in samples:
		for n in [0, 1, 2, 3]:
			print("[", s, "]|", n, "=>[", s.pad_decimals(n), "]")
	for s in ["12.3", "hello", "12", "a.b.c", ".5"]:
		print("[", s, "]|neg=>[", s.pad_decimals(-1), "]")
	var v: Variant = "hello"
	print("dyn=", v.pad_decimals(2))
	v = "12.345"
	print("dyn2=", v.pad_decimals(2))
	v = ""
	print("dyn3=", v.pad_decimals(0), "|", v.pad_decimals(2))

run()
