func run() -> void:
	var r = RandomNumberGenerator.new()
	r.seed = 12345
	print("state1:", r.state, "|", r.get_state(), "|", r.state == r.get_state(), "|", typeof(r.state), "|", str(r.state))
	var st = r.state
	print("rand:", r.randi(), "|", r.state)
	r.set_state(st)
	print("rt:", r.state == st, "|", r.state, "|", r.get_state() == st)
	r.seed = 42
	print("s2:", r.seed, "|", r.get_seed(), "|", r.state, "|", typeof(r.seed), "|", str(r.seed))
	r.seed = st
	print("s3:", r.seed == st, "|", r.seed, "|", r.get_seed() == st, "|", r.state)
	r.set_state(123456789)
	print("s4:", r.state, "|", r.randi(), "|", r.state)
	r.state = r.get_state()
	print("s5:", r.state, "|", r.get("state") == r.state)
	r.seed = -42
	print("s6:", r.seed, "|", typeof(r.seed), "|", r.state)
	var st2 = r.get_state()
	r.seed = st2
	print("s7:", r.seed == st2, "|", r.seed)

run()
