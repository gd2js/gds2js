func check(d: Dictionary) -> String:
	match d:
		{"name", "age"}:
			return "both"
		{"name"}:
			return "name"
		_:
			return "other"
print(check({"name": "D", "age": "3"}), check({"name": "D"}), check({"x": "1"}))
var v: Variant = {"name": "D", "age": "4"}
match v:
	{"name", ..}:
		print("variant ok")