class Base:
	func f() -> int:
		return 1
class Outer:
	class Inner extends Base:
		func g() -> int:
			return super.f() + 10
	class Inner2 extends Outer.Inner:
		func h() -> int:
			return super.g() + 100
class Child extends Outer.Inner2:
	func k() -> int:
		return super.h() + 1000
var x := Outer.Inner2.new()
print(x.h())
print(Child.new().k())
