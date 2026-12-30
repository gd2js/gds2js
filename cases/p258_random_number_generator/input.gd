func run() -> void:
	var r := RandomNumberGenerator.new()
	r.seed = 42
	print("prop:", r.seed, "|", typeof(r.seed))
	print("r1:", r.randi(), "|", r.randi())
	r.seed = 42
	print("range:", r.randi_range(1, 10))
	r.seed = 42
	print("weighted:", r.rand_weighted(PackedFloat32Array([0.0, 0.0, 1.0])))
	r.set_seed(1)
	print("s1:", r.get_seed(), "|", r.randi())
	r.set_seed(1)
	print("s2:", r.get_seed(), "|", r.randi())
	r.set_state(12345)
	print("st:", r.get_state(), "|", r.randi())
	print("cls:", r.get_class(), "|", r.is_class("RefCounted"), "|", r.has_method("randi"), "|", r.has_method("set_seed"))

run()
