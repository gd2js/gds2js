signal changed(v: int)
signal other(v: int)

class K:
	var id: int
	func _init(i: int) -> void:
		id = i

func run() -> void:
	var v := Vector2(1, 2)
	var b := Basis()
	var c := Color(1, 0, 0)
	var t := Transform2D()
	var k1 := K.new(1)
	var k2 := K.new(2)
	var cb := func(x: int) -> int: return x + 1
	var d := {v: 1, b: 2, c: 3, t: 4}
	print(d)
	print(d.size(), "|", d[v], "|", d[Vector2(1, 2)], "|", d[b], "|", d[Basis()], "|", d.has(Vector3()), "|", d.get(Color(0, 0, 0), 9))
	print(d.keys())
	d[Vector2(3, 4)] = 7
	d.erase(Basis())
	print(d)
	for key in d:
		print(key, "=", d[key])
	var inferred := {Vector2(1, 2): 1, Vector2(3, 4): 2}
	print(inferred, "|", inferred[Vector2(3, 4)])
	var mixed := {"x": 1, Vector2(1, 2): 2, 3: 4, true: 5, null: 6, 1.5: 7}
	print(mixed, "|", mixed.size())
	var objd: Dictionary = {k1: 10, cb: 20, changed: 30}
	print(objd.size(), "|", objd[k1], "|", objd[cb], "|", objd[changed])
	print(objd.has(k1), "|", objd.has(k2), "|", objd.has(cb), "|", objd.has(changed), "|", objd.has(other))
	print(objd.get(k1), "|", objd.get(k2, 99))
	objd[Vector2(4, 5)] = 40
	objd.erase(k1)
	print(objd.size(), "|", objd.has(k1), "|", objd.has(Vector2(4, 5)), "|", objd[Vector2(4, 5)])
	var ks := objd.keys()
	print(ks.size(), "|", typeof(ks[0]), "|", typeof(ks[1]), "|", typeof(ks[2]))
	var vk: Variant = objd.find_key(20)
	print(vk == cb, "|", objd.find_key(99) == null)
	for key in objd:
		print(typeof(key))
	var ro: Dictionary = {Vector2(1, 2): 1}
	var eq2: Dictionary = {Vector2(1, 2): 1}
	print(ro == eq2, "|", ro.hash() == eq2.hash())
	var dup := objd.duplicate()
	print(dup.size(), "|", dup[cb], "|", dup[Vector2(4, 5)])
	ro.make_read_only()
	print(ro.is_read_only(), "|", ro.is_typed())

run()
