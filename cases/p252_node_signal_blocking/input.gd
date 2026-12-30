func run() -> void:
	var n := Node.new()
	n.add_user_signal("ping")
	var hits: Array = []
	var cb := func(x: int) -> void: hits.append(x)
	n.connect("ping", cb)
	var changed := [0]
	var prop_cb := func() -> void: changed[0] = changed[0] + 1
	n.connect("property_list_changed", prop_cb)
	print("block0:", n.is_blocking_signals())
	n.set_block_signals(true)
	print("block1:", n.is_blocking_signals())
	n.emit_signal("ping", 1)
	n.notify_property_list_changed()
	print("blocked:", hits, "|", changed[0])
	n.set_block_signals(false)
	print("block2:", n.is_blocking_signals())
	n.emit_signal("ping", 2)
	n.notify_property_list_changed()
	n.notify_property_list_changed()
	print("unblocked:", hits, "|", changed[0])
	print("method:", n.has_method("set_block_signals"), "|", n.has_method("is_blocking_signals"), "|", n.has_method("notify_property_list_changed"))
	n.free()

run()
