func get_rid() -> RID:
	return rid_from_int64(77)

func take_rid(value: RID) -> String:
	return str(value) + ":" + str(value.get_id()) + ":" + str(value.is_valid())

func run() -> void:
	var zero: RID = RID()
	var r: RID = rid_from_int64(123)
	var rv: Variant = rid_from_int64(456)
	print(zero, "|", typeof(zero), "|", zero.is_valid(), "|", zero.get_id())
	print(r, "|", typeof(r), "|", r.is_valid(), "|", r.get_id(), "|", take_rid(r))
	print(r == rid_from_int64(123), "|", r != rid_from_int64(124), "|", r is RID, "|", rv is RID)
	var casted := rv as RID
	print(casted.get_id(), "|", get_rid().get_id(), "|", take_rid(get_rid()))
	print(r < rid_from_int64(124), "|", rid_from_int64(-1) < r)
	var v: Variant = r
	print(v is RID, "|", (v as RID).get_id())

run()
