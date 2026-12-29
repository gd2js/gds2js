enum Shade { RED, GREEN }
var a: Shade = Shade.GREEN
func f(s: Shade) -> int:
	return s + 10
print(a, f(Shade.RED), typeof(a))
class Foo:
	enum E { A = 2, B = 3 }
	var local: E = E.B
	static func get_a() -> int:
		return E.A
print(Foo.get_a(), Foo.E.A, Foo.E.B, Foo.new().local)
