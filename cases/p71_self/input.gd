class C:
	var x: int = 1
	var y: int = 2:
		get:
			return y
		set(v):
			y = v
	func bump() -> int:
		self.x += 1
		self.y = self.x * 2
		return self.x + self.y
	func add(a: int) -> int:
		return self.x + a
	func me() -> C:
		return self
var c := C.new()
print(c.x, "|", c.y)
print(c.bump(), "|", c.x, "|", c.y)
print(c.me() == c, "|", c.me().x)
