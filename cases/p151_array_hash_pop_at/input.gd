func run() -> void:
	var a: Array[int] = [1, 2, 3]
	print(a.hash(), "|", a.pop_at(1), "|", a)
	var b: Array[float] = [1.5, 2.5]
	print(b.hash(), "|", b.pop_at(-1), "|", b)
	var c: Array[String] = ["x", "y"]
	print(c.hash(), "|", c.pop_at(0), "|", c)
	var d: Array[Vector2] = [Vector2(1, 2), Vector2(3, 4)]
	var popped: Vector2 = d.pop_at(0)
	print(popped, "|", d.size())
	var e := [1, 2, 3]
	print(e.pop_at(0), "|", e, "|", e.hash())
	var v: Variant = [10, 20, 30]
	print(v.pop_at(1), "|", v, "|", v.hash() == [10, 30].hash())

run()
