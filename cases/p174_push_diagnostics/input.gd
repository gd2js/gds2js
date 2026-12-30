class A:
	func inner() -> void:
		push_warning("warn", 1)
		push_error("err", "x", true)
	func outer() -> void:
		inner()

func run() -> void:
	print("before")
	var a := A.new()
	a.outer()
	print("after")
	push_warning()

run()
