class K:
	var id: int
	func _init(i: int) -> void:
		id = i

func run() -> void:
	var v: Variant = Vector2(1, 2)
	print(v is Vector2, "|", v as Vector2)
	var p: Variant = PackedInt32Array([1, 2])
	print(p is PackedInt32Array, "|", p as PackedInt32Array)
	var s: Variant = &"abc"
	print(s is StringName, "|", s as StringName)
	var n: Variant = ^"A/B"
	print(n is NodePath, "|", n as NodePath)
	var cb: Variant = func(x: int) -> int: return x + 1
	print(cb is Callable, "|", cb.call(2), "|", typeof(cb))
	print(cb)
	var c2: Callable = cb as Callable
	print(c2.call(3), "|", c2 is Callable)
	print(cb is Signal, "|", cb is int)
	print(p is Callable, "|", p is PackedInt32Array)
	var b: Variant = cb.bind(5)
	print(b.call(), "|", b is Callable)
	var cv: Variant = cb.callv([10])
	print(cv)
	const MD: Dictionary[Vector2i, bool] = {Vector2i(1, 2): true, Vector2i(3, 4): false}
	print(hash(MD), "|", MD.hash())
	var vd: Dictionary[String, Vector2] = {"a": Vector2(1, 2), "b": Vector2(3, 4)}
	print(vd.hash(), "|", hash(vd))
	var k1 := K.new(7)
	var kd: Dictionary[K, int] = {k1: 1}
	var ks: Variant = kd.get_typed_key_script()
	print(kd[k1], "|", typeof(ks), "|", ks == null, "|", ks != null, "|", kd.get_typed_key_script() == kd.get_typed_key_script())
	var d: Dictionary[String, int] = {}
	var ds: Variant = d.get_typed_key_script()
	print(typeof(ds), "|", ds == null, "|", ds != null)
	print(ds, "|", str(ds))
	if kd.get_typed_key_script():
		print("script true")
	if d.get_typed_key_script():
		print("null script true")
	else:
		print("null script false")

run()
