func run() -> void:
	var x := 1
	var f := func() -> int:
		return x
	x = 2
	print(f.call())
	var y := 1
	var g := func() -> void:
		y = 2
	g.call()
	print(y)
	var arr := [1]
	var push := func() -> void:
		arr.append(2)
	push.call()
	print(arr)

run()
