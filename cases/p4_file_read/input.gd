var path: String = "res://tmp/p4-res/p4_file_read/data.txt"
var f = FileAccess.open(path, FileAccess.READ)
print(f != null)
print(f.get_as_text())
f.close()
print(FileAccess.file_exists(path))
print(FileAccess.file_exists("res://tmp/p4-res/p4_file_read/missing.txt"))
