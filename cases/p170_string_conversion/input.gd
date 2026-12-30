func run() -> void:
	var strings: Array[String] = ["42x", " 42", "0x10", "1e2", "1.9", "-42", "--5", "4 2", "  +7", "abc", "", "999"]
	for s in strings:
		print("int(", s, ")=", int(s), " method=", s.to_int())
	var floats: Array[String] = ["3.5abc", " 3.5", "1e2", "abc", "0x10", "inf", "nan", "-.5", "1.2.3", "", "+.5", "1e+2", "1e-2", "1e", "2."]
	for s in floats:
		print("float(", s, ")=", float(s), " method=", s.to_float())
	var sv: Variant = "0x10"
	var fv: Variant = "3.5abc"
	print("variant=", sv.to_int(), "|", fv.to_float())

run()
