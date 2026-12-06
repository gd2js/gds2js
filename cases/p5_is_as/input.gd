class Animal:
	var nickname: String = "generic"
class Dog extends Animal:
	func speak() -> String:
		return "woof"

var d = Dog.new()
print(d is Dog, d is Animal)
print(d.nickname)
var a = d as Animal
print(a.nickname)
