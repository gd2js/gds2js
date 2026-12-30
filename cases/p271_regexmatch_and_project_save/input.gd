func run() -> void:
	var m := RegExMatch.new()
	print("match:", m != null, "|", typeof(m), "|", m.get_class(), "|", m.get_subject() == "", "|", m.get_group_count(), "|", m.get_strings().size(), "|", m.get_names().size())
	print("match2:", m.to_string().contains("<RegExMatch#"), "|", m.get_instance_id() == m.get_instance_id(), "|", m.has_method("to_string"), "|", m.has_method("get_instance_id"), "|", m.has_method("notification"))
	m.cancel_free()
	m.notification(1000)
	print("match3:", m.is_queued_for_deletion())
	var c = ClassDB.instantiate("RegExMatch")
	print("classMatch:", c != null, "|", c.get_class(), "|", c.get_group_count(), "|", c.is_class("RefCounted"))
	var dir := "res://tmp/p4-res/p271_regexmatch_and_project_save/"
	var path := dir + "project.godot"
	ProjectSettings.set_setting("gd2js/p271/value", 42)
	ProjectSettings.set_setting("gd2js/p271/text", "abc")
	var err := ProjectSettings.save_custom(path)
	print("save:", err, "|", FileAccess.file_exists(path), "|", FileAccess.get_size(path) > 0)
	var text := FileAccess.get_file_as_string(path)
	print("text:", text.contains("gd2js/p271/value"), "|", text.contains("42"), "|", text.contains("[gd2js]"), "|", text.contains("gd2js/p271"))
	print("ps:", ProjectSettings.has_setting("gd2js/p271/value"), "|", ProjectSettings.get_setting("gd2js/p271/value"))
	ProjectSettings.set_order("gd2js/p271/value", 2)
	print("ps2:", ProjectSettings.get_order("gd2js/p271/value"))
	ProjectSettings.clear("gd2js/p271/text")
	print("ps3:", ProjectSettings.has_setting("gd2js/p271/text"), "|", ProjectSettings.get_setting("gd2js/p271/text", "fallback"))

run()
