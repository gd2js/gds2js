class Empty:
	pass
func get_five() -> int:
	return 5
func get_value() -> Variant:
	return await get_five()
func run() -> void:
	await get_five()
print(Empty.new() is Empty, await get_value(), await get_five())
