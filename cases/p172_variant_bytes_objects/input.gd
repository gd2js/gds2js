func run() -> void:
	var arr: Array[int] = [1, 2]
	var dict: Dictionary[String, float] = {"a": 1.5}
	print(var_to_bytes_with_objects(null), "|", var_to_bytes_with_objects(true), "|", var_to_bytes_with_objects(42))
	print(var_to_bytes_with_objects(1.5), "|", var_to_bytes_with_objects("hé"), "|", var_to_bytes_with_objects(arr))
	print(var_to_bytes_with_objects(dict), "|", var_to_bytes_with_objects(Vector2(1.5, 2.5)))
	print(var_to_bytes_with_objects(42) == var_to_bytes(42), "|", var_to_bytes_with_objects(arr) == var_to_bytes(arr))
	print(bytes_to_var_with_objects(var_to_bytes_with_objects(42)), "|", typeof(bytes_to_var_with_objects(var_to_bytes_with_objects(42))))
	print(bytes_to_var_with_objects(var_to_bytes_with_objects("hé")), "|", bytes_to_var_with_objects(var_to_bytes_with_objects(arr)))
	print(bytes_to_var_with_objects(var_to_bytes_with_objects(dict)), "|", typeof(bytes_to_var_with_objects(var_to_bytes_with_objects(dict))))

run()
