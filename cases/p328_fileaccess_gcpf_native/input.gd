func run() -> void:
	var base: String = "res://tmp/p4-res/p328_fileaccess_gcpf_native/"
	var text: String = "hello world hello world hello world"
	for m in range(4):
		var path: String = base + "write_m" + str(m) + ".cmp"
		var f = ClassDB.class_call_static("FileAccess", "open_compressed", path, 2, m)
		f.store_string(text)
		f.close()
		var raw = ClassDB.class_call_static("FileAccess", "get_file_as_bytes", path)
		print("w", m, ":", raw.size() == ClassDB.class_call_static("FileAccess", "get_size", path), "|", raw.slice(0, 16).hex_encode(), "|", raw.slice(raw.size() - 4, raw.size()).hex_encode())
		if m == 0:
			print("w0hex:", raw.hex_encode())
		var r = ClassDB.class_call_static("FileAccess", "open_compressed", path, 1, m)
		print("r", m, ":", r.get_as_text(), "|", r.get_length(), "|", r.get_position())
		r.close()
	var empty_path: String = base + "write_empty.cmp"
	var ef = ClassDB.class_call_static("FileAccess", "open_compressed", empty_path, 2, 0)
	ef.close()
	var eraw = ClassDB.class_call_static("FileAccess", "get_file_as_bytes", empty_path)
	print("empty:", eraw.size(), "|", eraw.hex_encode())
	var er = ClassDB.class_call_static("FileAccess", "open_compressed", empty_path, 1, 0)
	print("emptyr:", er.get_as_text().length(), "|", er.get_length())
	er.close()
	var big: String = ""
	var count: int = 0
	while count < 200:
		big += "ABCDEFGHIJKLMNOPQRSTUVWXYZ"
		count += 1
	big = big.substr(0, 5000)
	for m in [0, 1]:
		var big_path: String = base + "write_big" + str(m) + ".cmp"
		var bf = ClassDB.class_call_static("FileAccess", "open_compressed", big_path, 2, m)
		bf.store_string(big)
		bf.close()
		var braw = ClassDB.class_call_static("FileAccess", "get_file_as_bytes", big_path)
		if m == 0:
			print("big", m, ":", braw.size(), "|", braw.slice(0, 24).hex_encode(), "|", braw.slice(braw.size() - 4, braw.size()).hex_encode(), "|", ClassDB.class_call_static("FileAccess", "get_size", big_path))
		else:
			print("big", m, ":", braw.size() == ClassDB.class_call_static("FileAccess", "get_size", big_path), "|", braw.slice(0, 16).hex_encode(), "|", braw.slice(braw.size() - 4, braw.size()).hex_encode())
		var br = ClassDB.class_call_static("FileAccess", "open_compressed", big_path, 1, m)
		var bgot = br.get_as_text()
		print("bigr", m, ":", bgot.length(), "|", bgot == big)
		br.close()
	var bin_path: String = base + "write_bin.cmp"
	var binf = ClassDB.class_call_static("FileAccess", "open_compressed", bin_path, 2, 0)
	binf.store_buffer(PackedByteArray([0, 1, 2, 127, 128, 254, 255, 65]))
	binf.close()
	var binraw = ClassDB.class_call_static("FileAccess", "get_file_as_bytes", bin_path)
	print("bin:", binraw.size(), "|", binraw.slice(0, 4).hex_encode(), "|", binraw.slice(binraw.size() - 4, binraw.size()).hex_encode())
	var binr = ClassDB.class_call_static("FileAccess", "open_compressed", bin_path, 1, 0)
	print("binr:", binr.get_buffer(8).hex_encode(), "|", binr.get_length())
	binr.close()
	for name in ["godot_m0", "godot_m1", "godot_m2", "godot_m3", "godot_big0", "godot_big1", "godot_empty"]:
		var b64: String = FileAccess.get_file_as_string(base + name + ".b64")
		var raw = Marshalls.base64_to_raw(b64)
		var path: String = base + name + ".cmp"
		var wf = FileAccess.open(path, FileAccess.WRITE)
		wf.store_buffer(raw)
		wf.close()
		var r = ClassDB.class_call_static("FileAccess", "open_compressed", path, 1, 0)
		var t = r.get_as_text()
		print("pre ", name, ":", t.length(), "|", t.substr(0, 20), "|", r.get_length())
		r.close()

run()
