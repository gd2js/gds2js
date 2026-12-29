
func run() -> void:
	var a := [1, 2, 3]
	a.set(1, 9)
	print(a)
	print(a.get(1), "|", typeof(a.get(1)))
	var b: Array[int] = [1, 2]
	b.set(0, 5)
	print(b)
	var ro: Array[int] = [1, 2]
	ro.make_read_only()
	print(ro.is_read_only())

run()

