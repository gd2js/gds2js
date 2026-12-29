func check(v: Variant) -> void:
	match v:
		[var a, 2]:
			print("arr ", a)
		[1, var a]:
			print("arr ", a)
		_:
			print("none")

func run() -> void:
	var x := 2
	match x:
		1:
			print("one ", x)
		var y:
			print("one ", y)
		_:
			print("other")
	check([3, 2])
	check([1, 4])
	check([9, 9])
	assert(true)
	assert(true, "ok")
	print("assert ok")

run()
