func run() -> void:
	var s := "Hello"
	print(s.to_multibyte_char_buffer())
	var b := PackedByteArray([104, 105, 0, 106])
	print(b.get_string_from_multibyte_char())
	var v: Variant = "hello"
	print(v.to_ascii_buffer(), "|", v.to_utf8_buffer(), "|", v.to_multibyte_char_buffer(), "|", v.to_utf16_buffer(), "|", v.to_wchar_buffer())
	print(v.md5_text(), "|", v.sha1_text(), "|", v.sha256_text())
	print(v.md5_buffer(), "|", v.sha1_buffer(), "|", v.sha256_buffer())
	var nv: Variant = "12.3"
	print(nv.pad_decimals(2), "|", "7".pad_zeros(3), "|", "616263".hex_decode())
	var fmt: Variant = "{0}-{1}"
	print(fmt.format(["a", "b"]))
	var joinv: Variant = "-"
	print(joinv.join(PackedStringArray(["a", "b", "c"])))
	print("abc".bigrams())
	var pv: Variant = PackedByteArray([104, 105, 0, 106])
	print(pv.get_string_from_multibyte_char())

run()
