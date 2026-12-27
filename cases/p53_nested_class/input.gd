class Outer:
	const K: int = 7
	class Inner:
		var x: int = 3
		func get_x() -> int:
			return x
		static func make() -> Inner:
			return Inner.new()
	var inner: Inner = Inner.new()
	func make_inner() -> Inner:
		return Inner.new()
	class Base:
		func f() -> int:
			return 1
	class Child extends Base:
		func f() -> int:
			return super() + 1
var i := Outer.Inner.new()
print(i.x, "|", i.get_x(), "|", Outer.Inner.make().get_x(), "|", Outer.K)
var o := Outer.new()
print(o.inner.get_x(), "|", o.make_inner().get_x())
var j: Outer.Inner = Outer.Inner.new()
print(j.x, "|", j is Outer.Inner)
var c := Outer.Child.new()
print(c.f(), "|", c is Outer.Base)
