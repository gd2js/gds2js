print("before")
func bad_math() -> void:
	var v: Variant = "x"
	print(v as Vector2)
func caller() -> void:
	bad_math()
caller()
