class K:
	func method1(a: int, b: int = 2) -> int:
		return a + b

func top(a: int) -> int:
	return a + 1

func run() -> void:
	var f := func add(a: int, b: int = 2) -> int:
		return a + b
	print(f.get_method(), "|", f.get_argument_count(), "|", f.is_custom(), "|", f.is_null(), "|", f.is_valid(), "|", f.is_standard())
	var anon := func(a: int) -> int:
		return a
	print(anon.get_method(), "|", typeof(anon.get_method()))
	var bound := f.bind(5)
	print(bound.get_method(), "|", bound.get_argument_count(), "|", bound.get_bound_arguments(), "|", bound.call(3))
	var k := K.new()
	var m := k.method1
	print(m.get_method(), "|", m.get_argument_count(), "|", m.call(4), "|", m.is_valid(), "|", m.is_standard(), "|", m.is_custom(), "|", m.get_bound_arguments())
	var g := top
	print(g.get_method(), "|", g.call(9), "|", g.is_standard())
	var n: Callable
	print(n.is_null(), "|", n.is_valid(), "|", n.get_argument_count(), "|", n.get_bound_arguments(), "|", n.get_method(), "|", typeof(n.get_method()))
	print(f == f, "|", f == anon, "|", f.hash() == f.hash())
	var v: Variant = f
	print(v.get_method(), "|", v.get_argument_count(), "|", v.is_custom(), "|", v.is_standard(), "|", v.get_bound_arguments(), "|", v.hash() == f.hash())

run()
