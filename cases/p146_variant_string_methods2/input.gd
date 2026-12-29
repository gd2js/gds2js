func run() -> void:
	var s: Variant = "Hello_World"
	print(s.to_camel_case(), "|", s.to_pascal_case(), "|", s.to_snake_case(), "|", s.to_kebab_case(), "|", "hello world".capitalize())
	var p: Variant = "/a/b/file.txt"
	print(p.get_base_dir(), "|", p.get_basename(), "|", p.get_extension(), "|", p.get_file(), "|", p.path_join("c.txt"), "|", "a//b/../c".simplify_path(), "|", p.is_absolute_path(), "|", "rel/x".is_relative_path())
	var h: Variant = "ff"
	print(h.hex_to_int(), "|", "1010".bin_to_int(), "|", "0xff".is_valid_hex_number(true), "|", "123".is_valid_int(), "|", "1.5".is_valid_float(), "|", "abc".is_valid_ascii_identifier(), "|", "#ff00ff".is_valid_html_color(), "|", "1.2.3.4".is_valid_ip_address(), "|", "bad:name".validate_filename())
	var c: Variant = "abcABCabc"
	print(c.findn("BC"), "|", c.rfindn("BC"), "|", c.countn("bc"), "|", c.containsn("CBA"), "|", c.replacen("bc", "X"))
	print(c.insert(1, "Z"), "|", c.erase(1, 2), "|", "a,b,c".get_slicec(44, 1), "|", "abc".unicode_at(0), "|", "a-b".remove_char(45), "|", "a-b-c".remove_chars("-"), "|", "a-b".replace_char(45, 95), "|", "a-b-c".replace_chars("-", 95))
	print("a b".uri_encode(), "|", "a%20b".uri_decode(), "|", "a%20b".uri_file_decode())
	print("a\nb".c_escape(), "|", "a\\nb".c_unescape(), "|", "\"x\"".json_escape(), "|", "<a&b>".xml_escape(), "|", "&lt;a&gt;".xml_unescape())
	print("abc123".match("abc*"), "|", "ABC123".matchn("abc*"), "|", "abc".is_subsequence_of("a1b2c3"), "|", "abc".is_subsequence_ofn("A1B2C3"))
	print("abc".casecmp_to("abd"), "|", "ABC".nocasecmp_to("abc"), "|", "a2".naturalcasecmp_to("a10"), "|", "a2".naturalnocasecmp_to("A10"))
	print("1,2,3".split_floats(","), "|", "a-b-c".rsplit("-", true, 1))
	print("abc".hash() == "abc".hash(), "|", "abc".capitalize(), "|", "  hi".dedent(), "|", "hi".indent("> "), "|", "abc".similarity("abd"))

run()
