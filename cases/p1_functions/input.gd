func add(a: int, b: int = 2) -> int:
	return a + b

func noop() -> void:
	pass

print(add(1))
print(add(1, 5))
noop()
