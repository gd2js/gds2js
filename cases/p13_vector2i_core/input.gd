func moved(p: Vector2i) -> Vector2i:
	var result := p
	result.x = result.x + 10
	return result

var i := Vector2i(3, -4)
print(i, i.x, i.y, typeof(i), str(i))
i.x = 7
print(i, i + Vector2i(1, 2), i - Vector2i(1, 2))
print(i * 2, 2 * i, i * Vector2i(2, 3), i / 2, i / Vector2i(2, 3))
print(Vector2i(7, -7) / 2, Vector2i(-7, 7) / Vector2i(2, 2))
print(i * 2.0, 2.0 * i, i / 2.0)
print(-i, i.abs(), i.sign(), Vector2i(0, 0).sign())
print(i == Vector2i(7, -4), i != Vector2i(0, 0))
print(i < Vector2i(8, 0), i <= Vector2i(7, -4), i > Vector2i(6, 9), i >= Vector2i(7, -4))
print(Vector2i(1, 5) < Vector2i(2, 1), Vector2i(1, 5).min(Vector2i(3, 2)), Vector2i(1, 5).max(Vector2i(3, 2)))
print(i.mini(0), i.maxi(9), i.clampi(-1, 2), i.clamp(Vector2i(0, -5), Vector2i(2, 3)))
print(i.clamp(Vector2i(5, 5), Vector2i(1, 1)))
print(Vector2i(3, 4).length(), Vector2i(3, 4).length_squared(), i.distance_to(Vector2i(0, 0)), i.distance_squared_to(Vector2i(0, 0)))
print(Vector2i(1, 2).length(), Vector2i(100000, 100000).length_squared())
print(Vector2i(1, 2).max_axis_index(), Vector2i(2, 1).min_axis_index(), Vector2i(1, 1).max_axis_index(), Vector2i(1, 1).min_axis_index())
print(Vector2i(5, 7).snapped(Vector2i(2, 4)), Vector2i(5, 7).snappedi(2), Vector2i(-5, -7).snappedi(2))
print(Vector2i(), Vector2i(Vector2(1.9, -1.9)), Vector2i(Vector2i(3, 4)), Vector2i(1.9, -2.9), Vector2i(2147483648, 0))
print(Vector2i(2147483647, 2) * 2, Vector2i(-2147483648, 1).abs())
var original := Vector2i(1, 2)
var alias := original
alias.x = 5
print(original, alias, original == Vector2i(1, 2))
var base := Vector2i(2, 3)
print(moved(base), base)
