func run() -> void:
	print("before")
	var c := func(x: int) -> void: print("foo", x)
	c.call_deferred(5)
	print("after")
	var v: Variant = c
	v.call_deferred(7)
	print("end")
	var r = RID()
	print(r, "|", typeof(r), "|", r.is_valid(), "|", r.get_id())
	var r2 = rid_from_int64(123)
	print(r2.is_valid(), "|", r2.get_id(), "|", rid_from_int64(0).is_valid(), "|", rid_from_int64(-1).get_id())

run()
