class K:
	var id: int = 1

func run() -> void:
	var a: Array = [1, 2, 1, 2]
	print(a.find(2), "|", a.find(2, 2), "|", a.find(2, -2), "|", a.find(2, 9), "|", a.find(9))
	var b: Array[int] = [1, 2, 1, 2]
	print(b.find(2), "|", b.find(2, 2), "|", b.find(2, -2), "|", b.rfind(2), "|", b.count(1), "|", b.has(2))
	var vs: Array[Vector2] = [Vector2(1, 2), Vector2(3, 4), Vector2(1, 2)]
	print(vs.find(Vector2(1, 2)), "|", vs.find(Vector2(3, 4), 1), "|", vs.find(Vector2(9, 9)), "|", vs.has(Vector2(3, 4)), "|", vs.rfind(Vector2(1, 2)), "|", vs.count(Vector2(1, 2)))
	var pk: Array[PackedInt32Array] = [PackedInt32Array([1]), PackedInt32Array([2])]
	print(pk.find(PackedInt32Array([2])), "|", pk.has(PackedInt32Array([1])))
	print(a.is_typed(), "|", b.is_typed(), "|", vs.is_typed())
	print(a.is_same_typed(a), "|", a.is_same_typed(b), "|", b.is_same_typed(b))
	print(b.is_same_typed(a), "|", vs.is_same_typed(vs), "|", vs.is_same_typed(pk))
	print(a.get_typed_builtin(), "|", b.get_typed_builtin(), "|", vs.get_typed_builtin(), "|", pk.get_typed_builtin())
	print(vs.get_typed_class_name(), "|", a.get_typed_class_name())
	var col: Array[Color] = []
	var ti: Array[Transform2D] = []
	var ar: Array[Array] = []
	var di: Array[Dictionary] = []
	print(col.get_typed_builtin(), "|", col.get_typed_class_name(), "|", col.get_typed_script(), "|", typeof(col.get_typed_script()))
	print(ti.get_typed_builtin(), "|", ti.get_typed_class_name(), "|", ti.get_typed_script(), "|", typeof(ti.get_typed_script()))
	print(ar.get_typed_builtin(), "|", ar.get_typed_class_name(), "|", ar.get_typed_script(), "|", typeof(ar.get_typed_script()))
	print(di.get_typed_builtin(), "|", di.get_typed_class_name(), "|", di.get_typed_script(), "|", typeof(di.get_typed_script()))
	print(a.get_typed_script(), "|", a.get_typed_script() == null, "|", typeof(a.get_typed_script()))
	var ks: Array[K] = [K.new()]
	print(ks.get_typed_builtin(), "|", ks.get_typed_class_name(), "|", typeof(ks.get_typed_script()), "|", ks.get_typed_script() == null)
	print(ks.is_typed(), "|", ks.is_same_typed(ks), "|", ks.find(ks[0]))
	print(ks.is_same_typed(a), "|", a.is_same_typed(a))
	var e := [1, 2, 3]
	print(e.is_read_only())
	e.make_read_only()
	print(e.is_read_only())
	var u: Array = [1, 2]
	u.make_read_only()
	print(u.is_read_only(), "|", u.is_typed())

run()
