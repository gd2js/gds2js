signal changed(v: int)

func run() -> void:
	var s: Signal = changed
	print(s.get_name(), "|", typeof(s.get_name()), "|", s.is_null())
	var calls: Array[int] = []
	var cb := func(v: int) -> void: calls.append(v)
	print(s.get_connections().size(), "|", s.is_connected(cb))
	s.connect(cb, CONNECT_ONE_SHOT)
	print(s.is_connected(cb), "|", s.get_connections().size())
	var entry: Variant = s.get_connections()[0]
	print(entry["signal"] == s, "|", entry["callable"] == cb, "|", entry["flags"])
	s.emit(3)
	s.emit(4)
	print(s.is_connected(cb), "|", calls, "|", s.get_connections().size())
	var n: Signal
	print(n.is_null(), "|", n.get_name(), "|", typeof(n.get_name()), "|", n.get_connections().size())
	s.connect(cb)
	s.emit(7)
	s.disconnect(cb)
	print(s.is_connected(cb), "|", calls)

run()
