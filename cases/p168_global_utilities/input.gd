func run() -> void:
	print("c=", Color8(255, 0, 0), "|", Color8(1, 2, 3, 4), "|", Color8(256, -1, 1.9, 300))
	print("r=", rand_from_seed(0), "|", rand_from_seed(4), "|", rand_from_seed(-1), "|", rand_from_seed(123456))
	seed(1)
	print("a=", randi())
	var r := rand_from_seed(4)
	print("q=", r)
	print("b=", randi())
	for i in range(0, 50):
		print(i, "=", error_string(i))
	print("bad=", error_string(-1), "|", error_string(101))
	print_verbose("hidden", 1, true)
	print("done")

run()
