func run() -> void:
	var r := Resource.new()
	print("new:", r != null, "|", typeof(r), "|", r.get_class(), "|", r.is_class("Resource"), "|", r.is_class("Object"), "|", r.is_class("Node"))
	r.resource_name = "Res"
	r.set_indexed("resource_name", "Indexed")
	print("indexed:", r.resource_name, "|", r.get_indexed("resource_name"), "|", r.get_indexed("missing") == null)
	print("str:", r.to_string().contains("<Resource#"), "|", r.get_instance_id() == r.get_instance_id())
	print("conn:", r.has_connections("changed"), "|", r.get_incoming_connections().size())
	print("queue:", r.is_queued_for_deletion())
	r.cancel_free()
	r.notification(1000)
	print("tr:", r.tr("hello"), "|", r.tr_n("one", "many", 2), "|", r.get_translation_domain(), "|", r.can_translate_messages())
	r.set_message_translation(false)
	r.set_translation_domain("dom")
	print("tr2:", r.can_translate_messages(), "|", r.get_translation_domain())

run()
