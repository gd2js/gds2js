@export_category("Settings")
@export var count: int = 2
@export_range(0, 10, 1) var level: int = 3
@export_enum("A", "B") var mode: String = "A"
@export_multiline var text: String = "hi"
@export_group("Group")
@export_subgroup("Sub")
@export var nested: bool = true
@warning_ignore("unused_variable")
const K: int = 5
@rpc("any_peer")
func ping() -> int:
	return K + count
func run() -> void:
	@warning_ignore("unused_variable")
	var local := ping() + level
	print(local, "|", mode, "|", text, "|", nested, "|", local)
run()
