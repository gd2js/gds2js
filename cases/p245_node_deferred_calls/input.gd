func run() -> void:
	var n := Node.new()
	n.set_name("A")
	n.call_deferred("set_name", "B")
	n.set_deferred("name", "C")
	print("before:", n.get_name())
	var cb := func() -> void: print("deferred-name:", n.get_name())
	cb.call_deferred()
	print("after:", n.get_name())
	print("method:", n.has_method("call_deferred"), "|", n.has_method("set_deferred"))
	n.call_deferred("free")

run()
