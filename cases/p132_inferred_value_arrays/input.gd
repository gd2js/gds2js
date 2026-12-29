func run() -> void:
	var a := [Vector2(1, 2), Vector2(3, 4)]
	print(a, "|", typeof(a), "|", a[0])
	a.append(Vector2(5, 6))
	print(a, "|", a[0])
	var b := [Vector2i(1, 2)]
	print(b)
	var c := [Basis(), Basis.FLIP_X]
	print(c)
	var d := [Color(1, 0, 0), Color(0, 1, 0)]
	print(d)
	var e := [Transform2D(), Transform2D.IDENTITY]
	print(e)
	var f := [PackedInt32Array([1]), PackedInt32Array([2])]
	print(f)
	var g := [Vector2(1, 2), Vector3(1, 2, 3)]
	print(g)
	var h: Array = [Vector2(1, 2)]
	h.append(Vector2(3, 4))
	h.append("x")
	print(h)
	print(a.has(Vector2(1, 2)), a.rfind(Vector2(3, 4)), a == [Vector2(1, 2), Vector2(3, 4), Vector2(5, 6)])
	print(a.slice(1).size(), a.duplicate())
	var t1: Array[int] = [1, 2]
	var t2: Array[int] = [1, 2]
	var t3: Array[int] = [2, 1]
	var d1: Dictionary[String, int] = {"a": 1, "b": 2}
	var d2: Dictionary[String, int] = {"b": 2, "a": 1}
	var d3: Dictionary[String, int] = {"a": 1}
	var nested: Array = [[Vector2(1, 2)], [Vector2(3, 4)]]
	print(t1 == t2, "|", t1 == t3, "|", t1 != t3, "|", d1 == d2, "|", d1 == d3)
	print(nested == [[Vector2(1, 2)], [Vector2(3, 4)]], "|", [Basis()] == [Basis()], "|", [Vector2(1, 2)] == [Vector2(1, 3)])

run()
