class Obj:
	signal changed(v: int)
	static func sf(x: int) -> int:
		return x * 2
	func f(x: int) -> int:
		return x + 1

signal top_sig(v: int)

func top(x: int) -> int:
	return x * 2

func run() -> void:
	var o := Obj.new()
	var o2 := Obj.new()
	var m := o.f
	print(m.get_object() == o, "|", m.get_object() == o2, "|", typeof(m.get_object()), "|", typeof(m.get_object_id()))
	print(m.get_object_id() != 0, "|", m.get_object_id() == o.f.get_object_id(), "|", m.get_object_id() != o2.f.get_object_id())
	var bound := m.bind(1)
	var unbound := bound.unbind(1)
	var boundv := m.bindv([1])
	print(bound.get_object() == o, "|", bound.get_object_id() == m.get_object_id(), "|", unbound.get_object() == o, "|", boundv.get_object() == o)
	var lam := func(x: int) -> int: return x
	print(lam.get_object() != null, "|", lam.get_object_id() != 0, "|", lam.bind(1).get_object() == lam.get_object())
	var t := top
	print(t.get_object() != null, "|", t.get_object_id() != 0)
	var sf := Obj.sf
	print(sf.get_object() != null, "|", sf.get_object_id() != 0)
	var s: Signal = o.changed
	print(s.get_object() == o, "|", s.get_object_id() == m.get_object_id())
	var ts: Signal = top_sig
	print(ts.get_object() != null, "|", ts.get_object_id() != 0)
	var nc: Callable
	var ns: Signal
	print(nc.get_object() == null, "|", nc.get_object_id() == 0, "|", ns.get_object() == null, "|", ns.get_object_id() == 0)
	var v: Variant = m
	print(v.get_object() == o, "|", v.get_object_id() == m.get_object_id(), "|", v.bind(1).get_object() == o, "|", v.bindv([1]).get_object() == o)
	var sv: Variant = s
	print(sv.get_object() == o, "|", sv.get_object_id() == m.get_object_id())

run()
