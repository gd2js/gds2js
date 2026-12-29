
func run() -> void:
	print(angle_difference(0.0, 1.0), "|", angle_difference(3.0, -3.0), "|", angle_difference(-3.0, 3.0))
	print(lerp_angle(0.0, 1.0, 0.5), "|", lerp_angle(3.0, -3.0, 0.5), "|", lerp_angle(1.0, 0.0, 2.0))
	print(rotate_toward(0.0, 1.0, 0.25), "|", rotate_toward(0.0, 3.0, 0.5), "|", rotate_toward(1.0, 1.0, 0.1), "|", rotate_toward(3.0, -3.0, 0.2))
	print(linear_to_db(0.5), "|", linear_to_db(1.0), "|", linear_to_db(0.0), "|", linear_to_db(-1.0))
	print(db_to_linear(-6.0), "|", db_to_linear(0.0), "|", db_to_linear(20.0))
	print(fmod(7.5, 2.0), "|", fmod(-7.5, 2.0), "|", fmod(7.5, -2.0), "|", fmod(-7.5, -2.0))
	print(len("abc"), "|", len([1, 2, 3]), "|", len({"a": 1, "b": 2}), "|", len(PackedInt32Array([1, 2, 3, 4])))
	var dyn: Variant = [1, 2]
	print(len(dyn), "|", len("é😀"))

run()

