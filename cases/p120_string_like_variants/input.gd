func run() -> void:
	var a: Variant = &"abc"
	var b: Variant = ^"a/b"
	var c: Variant = "abc"
	print(typeof(a), "|", typeof(b), "|", typeof(c))
	print(a is StringName, "|", a is String, "|", b is NodePath, "|", b is String, "|", c is String, "|", c is StringName)
	print(a as StringName, "|", b as NodePath, "|", c as StringName, "|", c as NodePath)
	print(a == "abc", "|", a, "|", b)
	var arr: Array = [&"x", ^"p/q", "s"]
	print(typeof(arr[0]), "|", typeof(arr[1]), "|", typeof(arr[2]))

run()
