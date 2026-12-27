class Counter:
	static var count: int = 0
	var id: int = 0
	static func bump() -> int:
		count += 1
		return count
	static func get_count() -> int:
		return count
	func instance_bump() -> int:
		count += 1
		return count
	func call_static() -> int:
		return bump()
	func get_id() -> int:
		return id
	func set_id(v: int) -> void:
		id = v

Counter.count = 0
var a := Counter.new()
var b := Counter.new()
print(Counter.bump(), "|", Counter.count)
print(a.instance_bump(), "|", b.instance_bump(), "|", Counter.count)
print(a.call_static(), "|", Counter.count)
a.set_id(5)
print(a.get_id(), "|", b.get_id())
Counter.count = 10
print(Counter.get_count())
