signal changed(value: int)
func fire(v: int) -> void:
	changed.emit(v)
var seen: Array[int] = []
var cb := func(v: int) -> void:
	seen.append(v)
changed.connect(cb)
fire(5)
print(seen, "|", changed.is_connected(cb))
changed.disconnect(cb)
fire(6)
print(seen, "|", changed.is_connected(cb))
