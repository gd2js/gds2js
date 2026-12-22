var base := "res://tmp/p19-res/p19_file_hash/"
print(FileAccess.get_md5(base + "a.txt"))
print(FileAccess.get_md5(base + "b.txt"), "|", FileAccess.get_md5(base + "empty.txt"), "|", FileAccess.get_md5(base + "utf.txt"))
print(FileAccess.get_sha256(base + "a.txt"))
print(FileAccess.get_sha256(base + "b.txt"), "|", FileAccess.get_sha256(base + "empty.txt"), "|", FileAccess.get_sha256(base + "utf.txt"))
print("match:", FileAccess.get_md5(base + "a.txt") == "hello world".md5_text(), FileAccess.get_sha256(base + "utf.txt") == "héllo 中文\n".sha256_text(), typeof(FileAccess.get_md5(base + "a.txt")))
