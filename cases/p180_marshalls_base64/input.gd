func show_raw(p: PackedByteArray) -> void:
	var b = Marshalls.raw_to_base64(p)
	print("r:", p, "=>", b, "|dec=", Marshalls.base64_to_raw(b))

func run() -> void:
	for s in ["", "a", "ab", "abc", "hello world", "héllo"]:
		var b = Marshalls.utf8_to_base64(s)
		print("u:", s, "=>", b, "|dec=", Marshalls.base64_to_utf8(b))
	show_raw(PackedByteArray([0]))
	show_raw(PackedByteArray([1, 2, 3]))
	show_raw(PackedByteArray([255, 254, 253, 252]))
	show_raw(PackedByteArray([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]))
	print("v1:", Marshalls.variant_to_base64(42), "|", Marshalls.base64_to_variant(Marshalls.variant_to_base64(42)), "|", typeof(Marshalls.base64_to_variant(Marshalls.variant_to_base64(42))))
	print("v2:", Marshalls.variant_to_base64([1, "x", true]), "|", Marshalls.base64_to_variant(Marshalls.variant_to_base64([1, "x", true])))
	print("v3:", Marshalls.variant_to_base64({"a": 1, "b": 2.5}), "|", Marshalls.base64_to_variant(Marshalls.variant_to_base64({"a": 1, "b": 2.5})))
	print("v2f:", Marshalls.variant_to_base64([1, "x", true], true), "|", Marshalls.base64_to_variant(Marshalls.variant_to_base64([1, "x", true], true), true))
	print("vnull:", Marshalls.variant_to_base64(null), "|", typeof(Marshalls.base64_to_variant(Marshalls.variant_to_base64(null))))

run()
