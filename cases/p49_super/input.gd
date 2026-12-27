class Animal:
	func speak() -> String:
		return "animal"
	static func kind() -> String:
		return "animal"

class Dog extends Animal:
	func speak() -> String:
		return super() + "-dog"
	func parent_speak() -> String:
		return super.speak()
	static func kind() -> String:
		return super() + "-dog"
	static func parent_kind() -> String:
		return super.kind()

var d := Dog.new()
print(d.speak(), "|", d.parent_speak(), "|", Dog.kind(), "|", Dog.parent_kind())
