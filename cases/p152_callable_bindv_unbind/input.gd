class Obj:
	func f(a: int, b: int, c: int) -> int:
		return a * 100 + b * 10 + c

signal changed(v: int)

func run() -> void:
	var o := Obj.new()
	var cb: Callable = o.f
	print(cb.get_argument_count(), "|", cb.get_bound_arguments_count(), "|", cb.get_unbound_arguments_count())
	var b1: Callable = cb.bind(2, 3)
	print(b1.call(1), "|", b1.get_argument_count(), "|", b1.get_bound_arguments_count(), "|", b1.get_unbound_arguments_count())
	var b2: Callable = cb.bindv([2, 3])
	print(b2.call(1), "|", b2.get_argument_count(), "|", b2.get_bound_arguments_count(), "|", b2.get_unbound_arguments_count(), "|", b2.get_bound_arguments())
	var u1: Callable = b1.unbind(1)
	print(u1.call(1, 9), "|", u1.get_argument_count(), "|", u1.get_bound_arguments_count(), "|", u1.get_unbound_arguments_count(), "|", u1.get_bound_arguments())
	var u2: Callable = b1.unbind(2)
	print(u2.call(1, 7, 8), "|", u2.get_argument_count(), "|", u2.get_unbound_arguments_count())
	var lam := func(a: int, b: int) -> int: return a - b
	var lb: Callable = lam.bind(10)
	var lu: Callable = lb.unbind(1)
	print(lb.call(3), "|", lu.call(7, 99), "|", lu.get_argument_count(), "|", lu.get_unbound_arguments_count())
	var v: Variant = func(a: int, b: int) -> int: return a * 10 + b
	print(v.bindv([5]).call(2), "|", v.bind(5).call(2), "|", v.bind(5).unbind(1).call(2, 9))
	var sv: Variant = v.bind(5)
	print(sv.get_bound_arguments_count(), "|", sv.get_unbound_arguments_count(), "|", sv.get_argument_count())
	var s: Signal = changed
	print(s.has_connections())
	var calls: Array[int] = []
	var scb := func(x: int) -> void: calls.append(x)
	s.connect(scb)
	print(s.has_connections(), "|", calls.size())
	s.emit(4)
	print(calls)
	s.disconnect(scb)
	print(s.has_connections())
	var u3: Callable = cb.unbind(1)
	print(u3.call(1, 2, 3, 9), "|", u3.get_argument_count(), "|", u3.get_unbound_arguments_count())

run()
