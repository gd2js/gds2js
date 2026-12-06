var path: String = "res://tmp/p4-res/p4_file_write/written.txt"
var w = FileAccess.open(path, FileAccess.WRITE)
print(w != null)
w.store_string("one\ntwo\n")
w.close()
var r = FileAccess.open(path, FileAccess.READ)
print(r.get_as_text())
r.close()
print(FileAccess.file_exists(path))
