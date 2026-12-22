var texts: Array[String] = ["", "abc", "hello world", "héllo 中文", "line1\nline2\n", "The quick brown fox jumps over the lazy dog"]
for t in texts:
	print(t.md5_text(), "|", t.sha1_text(), "|", t.sha256_text())
print("buf md5:", "abc".md5_buffer())
print("buf sha1:", "abc".sha1_buffer())
print("buf sha256:", "abc".sha256_buffer())
var long := "0123456789".repeat(13)
print("long:", long.md5_text(), "|", long.sha1_text(), "|", long.sha256_text(), "|", long.to_utf8_buffer().size())
print("sizes:", "abc".md5_buffer().size(), "abc".sha1_buffer().size(), "abc".sha256_buffer().size(), typeof("abc".md5_buffer()), typeof("abc".sha1_text()))
