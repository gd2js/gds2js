class Emitter:
	signal changed(value)
	signal pair(a, b)
	func fire() -> void:
		changed.emit(42)
		pair.emit("x", 3.5)
var e := Emitter.new()
e.changed.connect(func(value):
	print("changed:", value, "|", typeof(value)))
e.pair.connect(func(a, b):
	print("pair:", a, "|", b))
e.fire()
