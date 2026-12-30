func run() -> void:
	var base := "res://tmp/p4-res/p226_text_resource_values_ext/"
	var p := base + "main.tres"
	var r = ResourceLoader.load(p)
	print("math:", r.v4, "|", typeof(r.v4), "|", r.v4i, "|", typeof(r.v4i))
	print("rect:", r.rect, "|", typeof(r.rect), "|", r.recti, "|", typeof(r.recti))
	print("plane:", r.plane, "|", typeof(r.plane), "|", r.quat, "|", typeof(r.quat))
	print("nums:", r.pb, "|", typeof(r.pb), "|", r.pi32, "|", typeof(r.pi32), "|", r.pi64, "|", typeof(r.pi64))
	print("floats:", r.pf32, "|", typeof(r.pf32), "|", r.pf64, "|", typeof(r.pf64))
	print("strings:", r.ps, "|", typeof(r.ps))
	print("vectors:", r.pv2, "|", typeof(r.pv2), "|", r.pv3, "|", typeof(r.pv3), "|", r.pv4, "|", typeof(r.pv4))
	print("colors:", r.pc, "|", typeof(r.pc))
	print("get:", r.get("v4") == r.v4, "|", typeof(r.get("v4")))
	var list := ResourceLoader.list_directory(base)
	print("queries:", ResourceLoader.exists(p), "|", ResourceLoader.has_cached(p), "|", ResourceLoader.get_cached_ref(p) == r, "|", ResourceLoader.get_recognized_extensions_for_type("JSON"), "|", list.has("main.tres"))

run()
