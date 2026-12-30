func run() -> void:
	print("types:", OS.get_stdin_type(), "|", OS.get_stdout_type(), "|", OS.get_stderr_type())
	print("keys1:", OS.get_keycode_string(0), "|", OS.get_keycode_string(32), "|", OS.get_keycode_string(48), "|", OS.get_keycode_string(65), "|", OS.get_keycode_string(97), "|", OS.get_keycode_string(233).length(), "|", OS.get_keycode_string(233).unicode_at(0))
	print("keys2:", OS.get_keycode_string(4194305), "|", OS.get_keycode_string(4194310), "|", OS.get_keycode_string(4194321), "|", OS.get_keycode_string(4194417), "|", OS.get_keycode_string(8388607), "|", OS.get_keycode_string(16777321))
	print("keys3:", OS.get_keycode_string(33), "|", OS.get_keycode_string(40), "|", OS.get_keycode_string(126))
	print("unicode:", OS.is_keycode_unicode(0), "|", OS.is_keycode_unicode(32), "|", OS.is_keycode_unicode(65), "|", OS.is_keycode_unicode(233), "|", OS.is_keycode_unicode(4194304), "|", OS.is_keycode_unicode(4194305), "|", OS.is_keycode_unicode(4194419), "|", OS.is_keycode_unicode(8388607), "|", OS.is_keycode_unicode(16777321))
	print("find:", OS.find_keycode_from_string("A"), "|", OS.find_keycode_from_string("a"), "|", OS.find_keycode_from_string("space"), "|", OS.find_keycode_from_string("KP ENTER"), "|", OS.find_keycode_from_string("Exclam"), "|", OS.find_keycode_from_string("("), "|", OS.find_keycode_from_string(""), "|", OS.find_keycode_from_string("Unknown"), "|", OS.find_keycode_from_string("Nope"))

run()
