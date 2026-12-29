
class K:
	var id: int = 3
	func add(x: int) -> int:
		return id + x

func run() -> void:
	var v: Variant = Vector2(3, 4)
	print(v.x, "|", v.y, "|", v.length(), "|", v.normalized(), "|", v.dot(Vector2(1, 0)))
	var vv: Variant = Vector3(1, 2, 3)
	print(vv.x, "|", vv.z, "|", vv.length(), "|", vv.cross(Vector3(1, 0, 0)))
	var c: Variant = Color(1, 0.5, 0, 1)
	print(c.r, "|", c.g, "|", c.b, "|", c.a)
	var r: Variant = Rect2(1, 2, 3, 4)
	print(r.position, "|", r.size, "|", r.end)
	var t: Variant = Transform2D(0, Vector2(3, 4))
	print(t.x, "|", t.y, "|", t.origin)
	var b: Variant = Basis(Vector3(2, 0, 0), Vector3(0, 3, 0), Vector3(0, 0, 4))
	print(b.x, "|", b.y, "|", b.z)
	var a: Variant = AABB(Vector3(1, 2, 3), Vector3(4, 5, 6))
	print(a.position, "|", a.size, "|", a.get_volume())
	var arr: Variant = [1, 2, 3]
	print(arr.size(), "|", arr[0], "|", arr.has(2), "|", arr.front(), "|", arr.back())
	arr.push_back(4)
	print(arr)
	var s: Dictionary = {"a": 1}
	var dv: Variant = s
	print(dv.size(), "|", dv.has("a"), "|", dv.get("a"), "|", dv.keys())
	dv["b"] = 2
	print(dv)
	var o: Variant = K.new()
	print(o.id, "|", o.add(4))
	o.id = 9
	print(o.id, "|", o.add(4))
	print(typeof(o), "|", o is K)
	var pv: Variant = v
	pv.x = 10
	print(pv)

run()

