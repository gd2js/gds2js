class O:
	signal changed
	func f() -> int:
		return 7

func run() -> void:
	var o := O.new()
	var c := o.f
	var id := c.get_object_id()
	print(id != 0, "|", is_instance_id_valid(id), "|", instance_from_id(id) == o, "|", typeof(instance_from_id(id)), "|", is_instance_valid(instance_from_id(id)))
	var s: Signal = o.changed
	var sid := s.get_object_id()
	print(sid == id, "|", instance_from_id(sid) == o)
	for n in [0, 1, 12345, -1, -12345]:
		var r = rid_from_int64(n)
		print(n, "=>", str(r), "|type=", typeof(r), "|bool=", type_convert(r, TYPE_BOOL), "|eq=", r == rid_from_int64(n), "|ne=", r == rid_from_int64(n + 1), "|lt=", rid_from_int64(n) < rid_from_int64(n + 1), "|int=", type_convert(r, TYPE_INT), "|str=", type_convert(r, TYPE_STRING))
	var a = rid_allocate_id()
	var b = rid_allocate_id()
	print("alloc:", typeof(a), "|", a > 0, "|", b > 0, "|", a != b, "|", b - a)

run()
