func run() -> void:
	var pdc := PackedDataContainer.new()
	pdc.pack({"a": 1, "b": ["x", 2, {"k": true}], "c": "str"})
	print("cls:", pdc.get_class(), "|", pdc.is_class("Resource"), "|", pdc.size())
	var a = pdc["a"]
	var b = pdc["b"]
	var c = pdc["c"]
	print("vals:", a, "|", typeof(a), "|", c, "|", typeof(c))
	print("b:", typeof(b), "|", b.get_class(), "|", b.size(), "|", b[0], "|", b[1], "|", typeof(b[2]), "|", b[2]["k"])
	pdc.pack({"0": 10, "1": "y", "2": {"0": 20}})
	print("arrlike:", pdc.size(), "|", pdc["0"], "|", pdc["1"], "|", pdc["2"].size(), "|", pdc["2"]["0"])
	print("method:", pdc.has_method("pack"), "|", pdc.has_method("size"), "|", b.has_method("size"), "|", pdc.is_class("PackedDataContainer"))

run()
