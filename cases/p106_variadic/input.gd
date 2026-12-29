func my_func(a, b = 0, ...args):
	print(a, b, args.size())
my_func(1)
my_func(1, 2, 3, 4)
func count(...values: Array) -> int:
	return values.size()
print(count(1, 2, 3), count())
func log_data(...values):
	print(values)
func test_func(...args):
	log_data.callv(args)
test_func("a", 2, true)
var lam := func(prefix: String, ...items: Array) -> String:
	return prefix + str(items.size())
print(lam.call("x", 1, 2))
var ref := count
print(ref.call(5, 6))
class Calc:
	static func total(base: int, ...xs: Array) -> int:
		return base + xs.size()
	func add(...xs: Array) -> int:
		return total(xs.size(), 10)
print(Calc.total(10, 1, 2, 3), Calc.new().add(4, 5))