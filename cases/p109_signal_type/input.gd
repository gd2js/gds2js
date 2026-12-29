signal changed(value: int)
var s: Signal = changed
func connect_it(sig: Signal) -> void:
	sig.connect(on_changed)
func on_changed(v: int) -> void:
	print("got ", v)
connect_it(s)
changed.emit(7)