class Counter:
	static var count: int = 0
	static func _static_init() -> void:
		count = 5
static var script_value: int = 1
static func _static_init() -> void:
	script_value = 2
print(Counter.count, script_value)