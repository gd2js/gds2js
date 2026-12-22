var cases: Array[String] = ["hello world", "Hello World", "helloWorldTest", "HTTPServer2Test", "XMLHttpRequest", "foo_bar-baz", "  spaced  out  ", "a2b", "version 1.2.3", "ABC", "abc", ""]
for s in cases:
	print(s.to_snake_case(), "|", s.to_kebab_case(), "|", s.to_camel_case(), "|", s.to_pascal_case(), "|", s.capitalize())
print("valid_int:", "123".is_valid_int(), "-45".is_valid_int(), "+7".is_valid_int(), "1.2".is_valid_int(), "abc".is_valid_int(), "".is_valid_int(), "-".is_valid_int(), "+".is_valid_int(), "12a".is_valid_int())
print("valid_float:", "1.5".is_valid_float(), "-1.5e3".is_valid_float(), "1e-3".is_valid_float(), "1E+3".is_valid_float(), ".5".is_valid_float(), "5.".is_valid_float(), ".".is_valid_float(), "e3".is_valid_float(), "1e".is_valid_float(), "1.2.3".is_valid_float(), "".is_valid_float(), "1e+3".is_valid_float(), "1e1.5".is_valid_float())
print("wchar:", "abc".to_wchar_buffer(), "|", "héllo".to_wchar_buffer(), "|", "😀".to_wchar_buffer(), "|", "".to_wchar_buffer())
