func dump_node(x) -> String:
	var t = x.get_node_type()
	if t == 3:
		return str(t) + ":text:" + str(x.get_node_data())
	if t == 1:
		var attrs := PackedStringArray()
		for i in x.get_attribute_count():
			attrs.append(str(x.get_attribute_name(i)) + "=" + str(x.get_attribute_value(i)))
		return str(t) + ":" + str(x.get_node_name()) + ":" + ",".join(attrs) + ":" + str(x.is_empty())
	if t == 2 or t == 4 or t == 5 or t == 6:
		return str(t) + ":" + str(x.get_node_name())
	return str(t)

func run() -> void:
	var xml := XMLParser.new()
	print("new:", xml.get_class(), "|", xml.is_class("RefCounted"), "|", xml.is_empty(), "|", xml.get_current_line())
	var source := "<?xml version=\"1.0\"?>\n<!-- note -->\n<root a=\"1\" b=\"two\">text<child c=\"3\" empty=\"yes\"/>tail<![CDATA[raw<data>]]></root>"
	print("openbuf:", xml.open_buffer(source.to_utf8_buffer()))
	for i in range(9):
		var err := xml.read()
		if err != 0:
			print("eof:", err, "|", xml.is_empty())
			break
		print("n", i, ":", dump_node(xml), "|line=", xml.get_current_line(), "|off=", xml.get_node_offset())
		if xml.get_node_type() == 1 and xml.get_node_name() == "root":
			print("attrs:", xml.has_attribute("a"), "|", xml.get_named_attribute_value("b"), "|", xml.has_attribute("z"), "|", xml.get_named_attribute_value_safe("z") == "", "|", xml.get_attribute_count())
	var nested := XMLParser.new()
	nested.open_buffer("<a><b><c/></b><d/></a>".to_utf8_buffer())
	print("skip0:", nested.read(), "|", nested.get_node_name())
	print("skip1:", nested.read(), "|", nested.get_node_name())
	nested.skip_section()
	print("skip2:", nested.read(), "|", nested.get_node_type(), "|", nested.get_node_name())
	var file_xml := XMLParser.new()
	print("fileOpen:", file_xml.open("res://tmp/p4-res/p285_aux_runtime_classes/simple.xml"), "|", file_xml.read(), "|", file_xml.get_node_type(), "|", file_xml.get_node_name(), "|", file_xml.get_current_line())
	print("fileRead:", file_xml.read(), "|", file_xml.get_node_type(), "|", file_xml.get_node_name())
	print("seek0:", file_xml.seek(0), "|", file_xml.get_current_line())
	print("seekRead:", file_xml.read(), "|", file_xml.get_node_type(), "|", file_xml.get_node_name())
	var rp := ResourcePreloader.new()
	print("rp:", rp.get_class(), "|", rp.is_class("Node"), "|", rp.name == "", "|", rp.get_resource_list(), "|", rp.resources.size(), "|", rp.has_resource("missing"))
	var r1 := Resource.new(); r1.resource_name = "R1"
	var r2 := Resource.new(); r2.resource_name = "R2"
	rp.add_resource("first", r1)
	rp.add_resource("second", r2)
	print("rp1:", rp.has_resource("first"), "|", rp.get_resource("first") == r1, "|", rp.get_resource_list(), "|", rp.resources.size())
	rp.rename_resource("first", "renamed")
	print("rp2:", rp.has_resource("first"), "|", rp.has_resource("renamed"), "|", rp.get_resource_list(), "|", rp.get_resource("renamed") == r1)
	rp.remove_resource("second")
	print("rp3:", rp.has_resource("second"), "|", rp.get_resource_list(), "|", rp.resources.size())
	var rp2 = ClassDB.instantiate("ResourcePreloader")
	print("rpclass:", rp2.get_class(), "|", rp2.is_class("Node"), "|", rp2.get_resource_list().size())
	var w := WeakRef.new()
	print("w:", w.get_class(), "|", w.is_class("RefCounted"), "|", w.get_ref() == null, "|", w.has_method("get_ref"))
	var target := Node.new(); target.name = "Target"
	var w2 = weakref(target)
	print("w2:", w2.get_ref() == target, "|", w2.get_ref().name)
	var m := Mutex.new()
	print("m:", m.get_class(), "|", m.try_lock(), "|", m.try_lock())
	m.unlock()
	print("m2:", m.try_lock())
	m.unlock()
	var sem := Semaphore.new()
	print("s:", sem.get_class(), "|", sem.try_wait(), "|", sem.try_wait())
	sem.post()
	print("s2:", sem.try_wait(), "|", sem.try_wait())
	var wx = ClassDB.instantiate("XMLParser")
	print("classdb:", wx.get_class(), "|", wx.is_empty(), "|", ClassDB.instantiate("WeakRef").get_class(), "|", ClassDB.instantiate("Mutex").get_class(), "|", ClassDB.instantiate("Semaphore").get_class())
	rp.free(); rp2.free(); target.free()

run()
