class K:
	var id: int
	func _init(i: int) -> void:
		id = i

func run() -> void:
	const CD: Dictionary[String, int] = {"a": 1}
	const CI := {"a": 1}
	print(CD.is_read_only(), "|", CI.is_read_only(), "|", CD.is_typed())
	var a := {"a": 1}
	var b: Dictionary = {"a": 1}
	var c: Dictionary[String, int] = {"a": 1}
	var d: Dictionary[String, Variant] = {"a": 1}
	var e: Dictionary[Variant, int] = {"a": 1}
	print(a.is_typed(), "|", a.is_typed_key(), "|", a.is_typed_value())
	print(b.is_typed(), "|", b.is_typed_key(), "|", b.is_typed_value())
	print(c.is_typed(), "|", c.is_typed_key(), "|", c.is_typed_value())
	print(d.is_typed(), "|", d.is_typed_key(), "|", d.is_typed_value())
	print(e.is_typed(), "|", e.is_typed_key(), "|", e.is_typed_value())
	print(c.is_same_typed(c), "|", c.is_same_typed(d), "|", c.is_same_typed(b), "|", c.is_same_typed_key(d), "|", c.is_same_typed_value(d))
	print(b.is_same_typed(a), "|", b.is_same_typed_key(a), "|", b.is_same_typed_value(a))
	print(c.duplicate().is_typed(), "|", a.duplicate().is_typed(), "|", Dictionary(c).is_typed(), "|", Dictionary(a).is_typed())
	print(c.get_typed_key_builtin(), "|", c.get_typed_key_class_name(), "|", c.get_typed_key_script() == null)
	print(c.get_typed_value_builtin(), "|", c.get_typed_value_class_name(), "|", c.get_typed_value_script() == null)
	print(d.get_typed_value_builtin(), "|", e.get_typed_key_builtin(), "|", b.get_typed_key_builtin())
	var k1 := K.new(5)
	var kd: Dictionary[K, int] = {k1: 5}
	print(kd[k1], "|", kd.get_typed_key_builtin(), "|", kd.get_typed_key_class_name())
	var vk: Dictionary[Vector2, int] = {}
	print(vk.get_typed_key_builtin(), "|", d.get_typed_key_builtin())
	var vd: Dictionary[Vector2, int] = {Vector2(2, 0): 2, Vector2(1, 0): 1}
	vd.sort()
	print(vd)
	var dn: Dictionary[String, int] = {"b": 2, "a": 1}
	dn.merge({"c": 3})
	dn.merge({"a": 9})
	print(dn)
	var ds: Dictionary[String, int] = {"c": 3, "a": 1, "b": 2}
	ds.sort()
	print(ds)
	var di: Dictionary[int, String] = {3: "c", 1: "a", 2: "b"}
	di.sort()
	print(di)
	var da := {"c": 3, "a": 1, "b": 2}
	da.sort()
	print(da)
	var du: Dictionary = {"c": 3, "a": 1, "b": 2}
	du.sort()
	print(du)
	var unordered: Dictionary = {"b": 2, 1: "x"}
	unordered.sort()
	print(unordered)
	print(c.hash() == hash(c), "|", b.hash() == hash(b))
	var t: Dictionary[String, float] = {"a": 1.0}
	t.assign({"x": 2, "y": 3.5})
	print(t, "|", t.get_typed_value_builtin())
	var u: Dictionary = {"x": 2, "y": 3.5}
	var t2: Dictionary[String, float] = {}
	t2.assign(u)
	print(t2)
	var ints: Dictionary[String, int] = {}
	ints.assign({"p": 1, "q": 2})
	print(ints, "|", ints.size())
	t.clear()
	print(t)
	ints.erase("p")
	print(ints.erase("q"), "|", ints.erase("missing"))
	var ro: Dictionary[String, int] = {"k": 1}
	ro.make_read_only()
	print(ro.is_read_only(), "|", ro.is_typed())
	ro.assign({"z": 9})
	print(ro.is_read_only(), "|", ro)
	var cp: Dictionary[String, int] = ro.duplicate()
	print(cp.is_read_only(), "|", cp.set("k", 6), "|", cp)
	var st: Dictionary[String, int] = {}
	print(st.set("a", 1), "|", st.set("a", 2), "|", st)
	var st2: Dictionary[String, int] = {}
	print(st2.set("a", 2.9), "|", st2)
	var st3: Dictionary[String, float] = {}
	print(st3.set("a", 1), "|", st3)
	var us: Dictionary = {}
	print(us.set("a", 1), "|", us.set(2, "x"), "|", us)
	var ucopy: Dictionary = {}
	ucopy.assign(ints)
	print(ucopy)

run()
