func shifted(r: Rect2i) -> Rect2i:
	var result := r
	result.position = result.position + Vector2i(10, 10)
	return result

var r := Rect2i(1, 2, 3, 4)
print(Rect2i(), Rect2i(1.9, 2.9, 3.1, 4.8), Rect2i(Vector2i(1, 2), Vector2i(3, 4)), Rect2i(Rect2(1.9, -2.9, 3.1, 4.8)), Rect2i(r))
print(r.position, r.size, r.end, r.position.x, r.size.y, r.end.x)
print(r.get_center(), r.get_area(), r.has_area(), typeof(r), str(r))
print(r.has_point(Vector2i(1, 2)), r.has_point(Vector2i(4, 6)), r.has_point(Vector2i(3, 5)), r.has_point(Vector2i(1, 6)))
print(r.grow(2), r.grow(-1), r.grow_individual(1, 2, 3, 4), r.grow_side(0, 1), r.grow_side(1, 1), r.grow_side(2, 1), r.grow_side(3, 1), r.grow_side(4, 1))
print(Rect2i(1, 2, -3, -4).abs(), Rect2i(1, 2, -3, 4).abs())
print(r.expand(Vector2i(10, 20)), r, r.expand(Vector2i(2, 3)))
print(Rect2i(0, 0, 10, 10).encloses(Rect2i(1, 1, 2, 2)), Rect2i(0, 0, 10, 10).encloses(Rect2i(0, 0, 10, 10)), Rect2i(0, 0, 10, 10).encloses(Rect2i(1, 1, 10, 2)))
print(Rect2i(0, 0, 4, 4).intersects(Rect2i(4, 4, 4, 4)), Rect2i(0, 0, 4, 4).intersects(Rect2i(3, 3, 4, 4)), Rect2i(0, 0, 4, 4).intersects(Rect2i(5, 5, 1, 1)))
print(Rect2i(0, 0, 4, 4).intersection(Rect2i(2, 2, 4, 4)), Rect2i(0, 0, 4, 4).intersection(Rect2i(4, 4, 4, 4)), Rect2i(0, 0, 4, 4).intersection(Rect2i(5, 5, 1, 1)))
print(Rect2i(0, 0, 4, 4).merge(Rect2i(2, 2, 4, 4)), Rect2i(0, 0, 4, 4).merge(Rect2i(6, 7, 1, 1)))
print(Rect2i(100000, 0, 100000, 100000).get_area(), Rect2i(0, 0, -3, 4).get_area())
print(Rect2i(2, 4, 6, 8).get_center(), Rect2i(2, 4, 5, 9).get_center())
print(r == Rect2i(1, 2, 3, 4), r != Rect2i(1, 2, 3, 4))
r.position = Vector2i(5, 6)
r.size = Vector2i(7, 8)
print(r, r.end)
r.end = Vector2i(10, 10)
print(r, r.position, r.size, r.end)
r.position.x = 8
r.size.y = 3
r.end.x = 12
print(r, r.end)
var p := r.position
p.x = 99
print(r, p)
var original := Rect2i(1, 2, 3, 4)
var alias := original
alias.position = Vector2i(9, 9)
print(original, alias, original == Rect2i(1, 2, 3, 4))
var base := Rect2i(2, 3, 4, 5)
print(shifted(base), base)
print(r.position + Vector2i(1, 1), r.size * 2, (r.position + r.size).x, r.get_center().y)
