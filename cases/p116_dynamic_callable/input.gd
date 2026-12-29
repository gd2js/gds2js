func apply(cb: Callable) -> Variant:
	return cb.call(2)

func applyv(cb: Callable) -> Variant:
	return cb.callv([3])

func make() -> Callable:
	return func(x: int) -> int:
		return x + 1

func run() -> void:
	var doubled := func(x: int) -> int:
		return x * 2
	print(apply(doubled), applyv(doubled))
	var bound: Callable = doubled.bind(1)
	print(bound.call())
	var explicit: Callable = func(y: int) -> int:
		return y + 10
	print(explicit.call(5))
	var f := make()
	print(f.call(7))

run()
