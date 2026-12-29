func run() -> void:
	var v: Variant = Vector2(1, 2)
	print(v is Vector2, "|", v as Vector2)
	var p: Variant = PackedInt32Array([1, 2])
	print(p is PackedInt32Array, "|", p as PackedInt32Array)
	var a: int
	var b: Array[String]
	var c: Dictionary[String, int]
	print(a, "|", b, "|", c)

run()
