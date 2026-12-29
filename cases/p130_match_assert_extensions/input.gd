func check(v: Variant) -> void:
	match v:
		[var a, 2], [1, var a]:
			print("arr ", a)
		_:
			print("none")

func run() -> void:
	var x := 2
	match x:
		1, var y:
			print("one ", y)
		_:
			print("other")
	check([3, 2])
	check([1, 4])
	check([9, 9])
	var f = assert
	f.call(true)
	var g: Callable = assert
	g.call(true, "ok")
	print(typeof(f), "|", f)
	print(f is Callable)

run()
