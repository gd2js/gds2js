func show(label: Variant, value: Variant, target: int) -> void:
	var result: Variant = type_convert(value, target)
	print(label, "->", type_string(target), ":", typeof(result), "=", str(result), "|b=", type_convert(result, TYPE_BOOL))

func run() -> void:
	var values: Array = [
		["nil", null],
		["true", true],
		["int", 42],
		["neg", -7],
		["float", 3.7],
		["snum", "42"],
		["sneg", "-42"],
		["sfloat", "3.5abc"],
		["sempty", ""],
		["v2", Vector2(1.5, 2.5)],
		["v2i", Vector2i(2, 3)],
		["v3", Vector3(1.5, 2.5, 3.5)],
		["v3i", Vector3i(2, 3, 4)],
		["v4", Vector4(1.5, 2.5, 3.5, 4.5)],
		["v4i", Vector4i(2, 3, 4, 5)],
		["rect2", Rect2(1, 2, 3, 4)],
		["rect2i", Rect2i(2, 3, 4, 5)],
		["plane", Plane(1, 2, 3, 4)],
		["quat", Quaternion(0.1, 0.2, 0.3, 0.9)],
		["color", Color(0.2, 0.4, 0.6, 0.8)],
		["black", Color(0, 0, 0, 1)],
		["transparent", Color(0, 0, 0, 0)],
		["red", "red"],
		["hex", "#112233"],
		["abc", "abc"],
		["sn", &"abc"],
		["np", ^"a/b"],
		["arr", [1, "x", true, Vector2(1, 2)]],
		["p32", PackedInt32Array([1, 2])],
		["pstr", PackedStringArray(["a", "b"])],
		["pvec", PackedVector2Array([Vector2(1, 2)])],
		["pcol", PackedColorArray([Color(1, 0, 0)])],
		["emptyarr", []],
		["dict", {"a": 1}],
		["emptydict", {}],
	]
	for t in [0, 1, 2, 3, 4, 21, 22, 23, 24, 25, 26, 27, 28]:
		for pair in values:
			show(pair[0], pair[1], t)
	for t in [1, 5, 6, 9, 10, 12, 13, 20]:
		for pair in [values[0], values[1], values[2], values[3], values[4], values[9], values[10], values[11], values[12], values[13], values[14], values[16], values[18], values[19], values[20], values[21], values[22], values[23], values[25], values[28]]:
			show(pair[0], pair[1], t)
	for t in [5, 6, 7, 8, 9, 10, 12, 13, 14, 15, 16, 17, 18, 19]:
		for pair in [values[0], values[3], values[4], values[9], values[10], values[11], values[12], values[13], values[14], values[15], values[16], values[17], values[18], values[19]]:
			show(pair[0], pair[1], t)
	for t in [29, 30, 31, 32, 33, 34, 35, 36, 38]:
		for pair in [values[0], values[27], values[28], values[29], values[30], values[31], values[32]]:
			show(pair[0], pair[1], t)
	for pair in [values[0], values[28], values[30], values[31], values[32]]:
		show(pair[0], pair[1], 37)
	for t in [999, -1]:
		print("invalid-target|", t, "|", typeof(type_convert(42, t)), "=", str(type_convert(42, t)))
		print("invalid-nil|", t, "|", typeof(type_convert(null, t)), "=", str(type_convert(null, t)))
	print("static|", type_convert(42, TYPE_STRING), "|", type_convert(Vector2(1.5, 2.5), TYPE_VECTOR2I), "|", type_convert([1, 2], TYPE_PACKED_FLOAT64_ARRAY))
	print("static2|", type_convert("0x10", TYPE_INT), "|", type_convert("3.5abc", TYPE_FLOAT), "|", type_convert(255, TYPE_COLOR))

run()
