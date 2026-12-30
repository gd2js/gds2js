class O:
	var x := 1

func run() -> void:
	var o := O.new()
	var v: Variant = o
	var w = weakref(o)
	print(typeof(w), "|", typeof(w.get_ref()), "|", w.get_ref() == o, "|", is_instance_valid(w))
	var w2 = weakref(null)
	print(typeof(w2), "|", w2.get_ref() == null, "|", typeof(w2.get_ref()), "|", is_instance_valid(w2))
	var nv: Variant = null
	var w3 = weakref(nv)
	print(typeof(w3), "|", w3.get_ref() == null, "|", typeof(w3.get_ref()))
	print(is_instance_valid(o), "|", is_instance_valid(v), "|", is_instance_valid(null), "|", is_instance_valid(1), "|", is_instance_valid("x"), "|", is_instance_valid([1]))

run()
