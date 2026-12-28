class Point:
	var x: int
	var y: int
	func _init(px: int, py: int = 0) -> void:
		x = px
		y = py
class Point3 extends Point:
	var z: int
	func _init(px: int, py: int, pz: int) -> void:
		super._init(px, py)
		z = pz
class Inherited extends Point:
	var extra: int = 1
var p := Point.new(3, 4)
print(p.x, "|", p.y)
var p2 := Point.new(5)
print(p2.x, "|", p2.y)
var p3 := Point3.new(1, 2, 3)
print(p3.x, "|", p3.y, "|", p3.z)
var p4 := Inherited.new(7, 8)
print(p4.x, "|", p4.y, "|", p4.extra)
var p5 := Inherited.new(9)
print(p5.x, "|", p5.y, "|", p5.extra)
