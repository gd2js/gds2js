func run() -> void:
	var s := "h" + String.chr(233) + "llo"
	var buf := s.to_multibyte_char_buffer("UTF-8")
	var buf2 := s.to_multibyte_char_buffer("utf-8")
	print("str:", buf, "|", buf == buf2, "|", buf.size(), "|", buf[buf.size() - 1])
	var b := PackedByteArray([104, 105, 195, 169, 0, 106, 107])
	print("dec:", b.get_string_from_multibyte_char("UTF-8"), "|", b.get_string_from_multibyte_char("utf-8"), "|", b.get_string_from_multibyte_char("UTF-8") == b.get_string_from_multibyte_char("utf-8"))
	var v: Variant = s
	print("var-str:", v.to_multibyte_char_buffer("UTF-8"), "|", v.to_multibyte_char_buffer("UTF-8") == buf)
	var vb: Variant = b
	print("var-dec:", vb.get_string_from_multibyte_char("UTF-8"), "|", vb.get_string_from_multibyte_char("UTF-8") == b.get_string_from_multibyte_char("UTF-8"))

run()
