class Emitter:
	signal fired(value: int)
	func run() -> void:
		fired.emit(7)
var e := Emitter.new()
var seen: Array[int] = []
var cb := func(v: int) -> void:
	seen.append(v)
print(e.fired.is_connected(cb))
e.fired.connect(cb)
print(e.fired.is_connected(cb))
e.run()
print(seen)
e.fired.disconnect(cb)
e.run()
print(seen, "|", e.fired.is_connected(cb))
