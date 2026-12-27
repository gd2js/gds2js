class Config:
	const A: int = 3
	const B := A + 2
	static var total: int = B
	var x: int = A
	func calc() -> int:
		return A + B + total + x
	static func sum() -> int:
		return A + B + total
Config.total = Config.B
var c := Config.new()
print(Config.A, "|", Config.B, "|", c.calc(), "|", Config.sum(), "|", c.x, "|", c.A)
Config.total = 10
print(Config.sum(), "|", c.calc())
