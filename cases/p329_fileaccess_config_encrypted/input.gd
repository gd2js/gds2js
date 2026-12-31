func run() -> void:
	var base: String = "res://tmp/p4-res/p329_fileaccess_config_encrypted/"
	var key := PackedByteArray()
	for i in range(32):
		key.append(i + 1)
	var iv := PackedByteArray()
	for i in range(16):
		iv.append(255 - i)
	var text: String = "alpha\nbeta\n"
	var enc_path: String = base + "key.enc"
	var f = ClassDB.class_call_static("FileAccess", "open_encrypted", enc_path, 2, key, iv)
	f.store_string(text)
	f.close()
	var raw = ClassDB.class_call_static("FileAccess", "get_file_as_bytes", enc_path)
	print("keyw:", raw.size(), "|", raw.hex_encode(), "|", raw.size() == ClassDB.class_call_static("FileAccess", "get_size", enc_path))
	var r = ClassDB.class_call_static("FileAccess", "open_encrypted", enc_path, 1, key, iv)
	print("keyr:", r.get_as_text().length(), "|", r.get_length(), "|", r.get_line(), "|", r.get_line())
	r.close()
	var empty_path: String = base + "empty.enc"
	var ef = ClassDB.class_call_static("FileAccess", "open_encrypted", empty_path, 2, key, iv)
	ef.close()
	var eraw = ClassDB.class_call_static("FileAccess", "get_file_as_bytes", empty_path)
	print("empty:", eraw.size(), "|", eraw.hex_encode())
	var er = ClassDB.class_call_static("FileAccess", "open_encrypted", empty_path, 1, key, iv)
	print("emptyr:", er.get_length(), "|", er.get_as_text().length())
	er.close()
	var bin_path: String = base + "bin.enc"
	var bf = ClassDB.class_call_static("FileAccess", "open_encrypted", bin_path, 2, key, iv)
	bf.store_buffer(PackedByteArray([0, 1, 2, 127, 128, 254, 255, 65]))
	bf.close()
	var braw = ClassDB.class_call_static("FileAccess", "get_file_as_bytes", bin_path)
	print("binw:", braw.size(), "|", braw.hex_encode())
	var br = ClassDB.class_call_static("FileAccess", "open_encrypted", bin_path, 1, key, iv)
	print("binr:", br.get_buffer(8).hex_encode(), "|", br.get_length())
	br.close()
	var pass_path: String = base + "pass.enc"
	var pf = ClassDB.class_call_static("FileAccess", "open_encrypted_with_pass", pass_path, 2, "secret")
	pf.store_string(text)
	pf.close()
	var praw = ClassDB.class_call_static("FileAccess", "get_file_as_bytes", pass_path)
	print("passw:", praw.size(), "|", praw.slice(0, 28).hex_encode(), "|", praw.size() == ClassDB.class_call_static("FileAccess", "get_size", pass_path))
	var pr = ClassDB.class_call_static("FileAccess", "open_encrypted_with_pass", pass_path, 1, "secret")
	print("passr:", pr.get_as_text().length(), "|", pr.get_length(), "|", pr.get_line(), "|", pr.get_line())
	pr.close()
	var names = ["godot_key", "godot_pass", "godot_empty", "godot_bin", "godot_cfg_key", "godot_cfg_pass"]
	for name in names:
		var b64: String = FileAccess.get_file_as_string(base + name + ".b64")
		var data = Marshalls.base64_to_raw(b64)
		var path: String = base + name + ".enc"
		var wf = FileAccess.open(path, FileAccess.WRITE)
		wf.store_buffer(data)
		wf.close()
		if name == "godot_key":
			var rk = ClassDB.class_call_static("FileAccess", "open_encrypted", path, 1, key, iv)
			print("pre ", name, ":", rk.get_length(), "|", rk.get_line(), "|", rk.get_line())
			rk.close()
		elif name == "godot_pass":
			var rp = ClassDB.class_call_static("FileAccess", "open_encrypted_with_pass", path, 1, "secret")
			print("pre ", name, ":", rp.get_length(), "|", rp.get_line(), "|", rp.get_line())
			rp.close()
		elif name == "godot_empty":
			var re = ClassDB.class_call_static("FileAccess", "open_encrypted", path, 1, key, iv)
			print("pre ", name, ":", re.get_length(), "|", re.get_as_text().length())
			re.close()
		elif name == "godot_bin":
			var rb = ClassDB.class_call_static("FileAccess", "open_encrypted", path, 1, key, iv)
			print("pre ", name, ":", rb.get_length(), "|", rb.get_buffer(8).hex_encode())
			rb.close()
		elif name == "godot_cfg_key":
			var ck = ConfigFile.new()
			var ek = ck.load_encrypted(path, key)
			print("pre ", name, ":", ek, "|", ck.get_value("sec", "k"))
		else:
			var cp = ConfigFile.new()
			var ep = cp.load_encrypted_pass(path, "secret")
			print("pre ", name, ":", ep, "|", cp.get_value("sec", "k"))
	var cpath: String = base + "cfg_key.enc"
	var cf = ConfigFile.new()
	cf.set_value("sec", "k", "v")
	var serr = cf.save_encrypted(cpath, key)
	var craw = ClassDB.class_call_static("FileAccess", "get_file_as_bytes", cpath)
	print("cfgkeysave:", serr, "|", craw.size(), "|", craw.slice(0, 28).hex_encode(), "|", craw.size() == ClassDB.class_call_static("FileAccess", "get_size", cpath))
	var cfraw = ClassDB.class_call_static("FileAccess", "open_encrypted", cpath, 1, key, PackedByteArray())
	var cftext = cfraw.get_as_text()
	print("cfgkeyraw:", cftext.length(), "|", cftext == "[sec]\n\nk=\"v\"\n")
	cfraw.close()
	var cf2 = ConfigFile.new()
	var lerr = cf2.load_encrypted(cpath, key)
	print("cfgkeyload:", lerr, "|", cf2.get_value("sec", "k"))
	var cppath: String = base + "cfg_pass.enc"
	var cfp = ConfigFile.new()
	cfp.set_value("sec", "k", "v")
	var serrp = cfp.save_encrypted_pass(cppath, "secret")
	var cpraw = ClassDB.class_call_static("FileAccess", "get_file_as_bytes", cppath)
	print("cfgpasssave:", serrp, "|", cpraw.size(), "|", cpraw.slice(0, 28).hex_encode(), "|", cpraw.size() == ClassDB.class_call_static("FileAccess", "get_size", cppath))
	var cfrawp = ClassDB.class_call_static("FileAccess", "open_encrypted_with_pass", cppath, 1, "secret")
	var cftextp = cfrawp.get_as_text()
	print("cfgpassraw:", cftextp.length(), "|", cftextp == "[sec]\n\nk=\"v\"\n")
	cfrawp.close()
	var cf3 = ConfigFile.new()
	var lerrp = cf3.load_encrypted_pass(cppath, "secret")
	print("cfgpassload:", lerrp, "|", cf3.get_value("sec", "k"))

run()
