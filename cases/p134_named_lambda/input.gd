func run() -> void:
	var named := func my_lambda(n: int) -> int:
		return n + 1
	print(named.call(4), "|", typeof(named), "|", named)
	var outer := 10
	var inc := func add_outer(n: int) -> int:
		return n + outer
	print(inc.call(5), "|", typeof(inc))
	var empty := func noop() -> void:
		pass
	empty.call()
	print(typeof(empty))

run()
