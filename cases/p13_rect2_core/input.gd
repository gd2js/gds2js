func shifted(r: Rect2) -> Rect2:
	var result := r
	result.position = result.position + Vector2(10.0, 10.0)
	return result

var r := Rect2(1.0, 2.0, 3.0, 4.0)
print(Rect2(), Rect2(1, 2, 3, 4), Rect2(Vector2(1.0, 2.0), Vector2(3.0, 4.0)), Rect2(Rect2i(1, 2, 3, 4)), Rect2(r))
print(r.position, r.size, r.end, r.position.x, r.size.y, r.end.x)
print(r.get_center(), r.get_area(), r.has_area(), typeof(r), str(r))
print(r.has_point(Vector2(1.0, 2.0)), r.has_point(Vector2(4.0, 6.0)), r.has_point(Vector2(3.9, 5.9)), r.has_point(Vector2(1.0, 6.0)))
print(r.grow(2.0), r.grow(-0.5), r.grow_individual(1.0, 2.0, 3.0, 4.0), r.grow_side(0, 1.0), r.grow_side(1, 1.0), r.grow_side(2, 1.0), r.grow_side(3, 1.0), r.grow_side(4, 1.0))
print(Rect2(1.0, 2.0, -3.0, -4.0).abs(), Rect2(1.0, 2.0, -3.0, 4.0).abs())
print(r.expand(Vector2(10.0, 20.0)), r, r.expand(Vector2(2.0, 3.0)), r.expand(Vector2(0.0, 0.0)))
print(Rect2(0.0, 0.0, 10.0, 10.0).encloses(Rect2(1.0, 1.0, 2.0, 2.0)), Rect2(0.0, 0.0, 10.0, 10.0).encloses(Rect2(0.0, 0.0, 10.0, 10.0)), Rect2(0.0, 0.0, 10.0, 10.0).encloses(Rect2(1.0, 1.0, 10.0, 2.0)), Rect2(0.0, 0.0, 10.0, 10.0).encloses(Rect2(-1.0, 1.0, 2.0, 2.0)))
print(Rect2(0.0, 0.0, 4.0, 4.0).intersects(Rect2(4.0, 4.0, 4.0, 4.0)), Rect2(0.0, 0.0, 4.0, 4.0).intersects(Rect2(4.0, 4.0, 4.0, 4.0), true), Rect2(0.0, 0.0, 4.0, 4.0).intersects(Rect2(2.0, 2.0, 4.0, 4.0)), Rect2(0.0, 0.0, 4.0, 4.0).intersects(Rect2(5.0, 5.0, 1.0, 1.0)))
print(Rect2(0.0, 0.0, 4.0, 4.0).intersection(Rect2(2.0, 2.0, 4.0, 4.0)), Rect2(0.0, 0.0, 4.0, 4.0).intersection(Rect2(4.0, 4.0, 4.0, 4.0)), Rect2(0.0, 0.0, 4.0, 4.0).intersection(Rect2(5.0, 5.0, 1.0, 1.0)))
print(Rect2(0.0, 0.0, 4.0, 4.0).merge(Rect2(2.0, 2.0, 4.0, 4.0)), Rect2(0.0, 0.0, 4.0, 4.0).merge(Rect2(6.0, 7.0, 1.0, 1.0)))
print(r == Rect2(1.0, 2.0, 3.0, 4.0), r != Rect2(Vector2(1, 2), Vector2(3, 4)))
r.position = Vector2(5.0, 6.0)
r.size = Vector2(7.0, 8.0)
print(r, r.end)
r.end = Vector2(10.0, 10.0)
print(r, r.position, r.size, r.end)
r.position.x = 8.0
r.size.y = 3.5
r.end.x = 12.0
print(r, r.end)
var p := r.position
p.x = 99.0
print(r, p)
var original := Rect2(1.0, 2.0, 3.0, 4.0)
var alias := original
alias.position = Vector2(9.0, 9.0)
print(original, alias, original == Rect2(1.0, 2.0, 3.0, 4.0))
var base := Rect2(2.0, 3.0, 4.0, 5.0)
print(shifted(base), base)
print(r.position + Vector2(1.0, 1.0), r.size * 2.0, (r.position + r.size).x, r.get_center().y)
