func run() -> void:
	var r = RandomNumberGenerator.new()
	r.seed = 12345
	print("seed:", r.seed)
	print("randi:", r.randi(), "|", r.randi(), "|", r.randi(), "|", r.randi())
	r.seed = 12345
	print("randf:", r.randf(), "|", r.randf(), "|", r.randf(), "|", r.randf())
	r.seed = 12345
	print("frange:", r.randf_range(-5.0, 5.0), "|", r.randf_range(0.0, 1.0), "|", r.randf_range(2.0, 7.0), "|", r.randf_range(10.0, 10.0))
	r.seed = 12345
	print("irange:", r.randi_range(0, 10), "|", r.randi_range(-5, 5), "|", r.randi_range(1, 6), "|", r.randi_range(7, 7))
	r.seed = 12345
	var weights1 = PackedFloat32Array([1.0, 2.0, 3.0, 4.0])
	print("weighted:", r.rand_weighted(weights1), "|", r.rand_weighted(weights1), "|", r.rand_weighted(weights1))
	r.seed = 12345
	print("weights2:", r.rand_weighted(PackedFloat32Array([0.0, 1.0, 0.0])), "|", r.rand_weighted(PackedFloat32Array([0.0, 0.0, 0.0])))
	r.seed = 12345
	print("fn:", r.randfn(0.0, 1.0), "|", r.randfn(10.0, 2.0), "|", r.randfn(-1.5, 0.25))
	r.seed = 12345
	print("fndef:", r.randfn(), "|", r.randfn())
	r.seed = 12345
	r.state = 42
	print("state42:", r.state, "|", r.randi(), "|", r.randf())
	r.set_seed(42)
	print("seed42:", r.get_seed(), "|", r.randi())
	r.set_seed(1)
	var a = r.randi()
	r.set_seed(1)
	var b = r.randi()
	print("repeat:", a, "|", b, "|", a == b)
	print("objs:", r.get_class(), "|", r.has_method("randf"), "|", r.has_method("rand_weighted"), "|", r.has_method("randfn"))

run()
