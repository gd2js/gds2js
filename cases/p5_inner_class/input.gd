class Animal:
	var nickname: String = "generic"
	func speak() -> String:
		return nickname

class Dog extends Animal:
	func speak() -> String:
		return nickname + " woof"

var a = Animal.new()
var d = Dog.new()
print(a.speak(), d.speak())
