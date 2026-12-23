var paths: Array[String] = ["res://dir/file.txt", "dir/sub/file", "/abs/path.tar.gz", "C:/win/file", "user://a/b/", "plain", "", "a/b/../c/./d//e", "../a/b", "res://a/../b", "http://host/x/../y", "//server/share/file", "a\\b\\c.txt", ".hidden", "noext"]
for p in paths:
	print(p.get_base_dir(), "|", p.get_basename(), "|", p.get_extension(), "|", p.get_file(), "|", p.is_absolute_path(), "|", p.is_relative_path(), "|", p.simplify_path())
print("join:", "res://a".path_join("b"), "|", "res://a/".path_join("b"), "|", "res://a".path_join("/b"), "|", "".path_join("b"))
print("node:", "a.b:c@d/e\"f%g".validate_node_name(), "|", "a%f".validate_filename(), "|", "a b".validate_filename(), "|", "  a:f  ".validate_filename())
print("validfn:", "file.txt".is_valid_filename(), "|", "a/b".is_valid_filename(), "|", " a".is_valid_filename(), "|", "".is_valid_filename(), "|", "a:b".is_valid_filename(), "|", "a.b".is_valid_filename())
print("ident:", "abc".is_valid_ascii_identifier(), "|", "_a1".is_valid_ascii_identifier(), "|", "1a".is_valid_ascii_identifier(), "|", "a b".is_valid_ascii_identifier(), "|", "héllo".is_valid_ascii_identifier())
print("ident2:", "abc".is_valid_identifier(), "|", "_a1".is_valid_identifier(), "|", "1a".is_valid_identifier(), "|", "héllo".is_valid_identifier(), "|", "中文".is_valid_identifier(), "|", "".is_valid_identifier())
print("html:", "#fff".is_valid_html_color(), "|", "fff".is_valid_html_color(), "|", "#ffaa0088".is_valid_html_color(), "|", "#abcd".is_valid_html_color(), "|", "#12".is_valid_html_color(), "|", "#gggggg".is_valid_html_color())
print("uri:", "a%20b%2Fc".uri_file_decode(), "|", "a%2fb".uri_file_decode(), "|", "a+b".uri_file_decode(), "|", "a%zzb".uri_file_decode())
