func shifted(p: Vector2) -> Vector2:
	var result := p
	result.x = result.x + 10.0
	return result

var v := Vector2(0.1, 0.2)
print(v, v.x, v.y, v.length(), v.length_squared())
v.x = 3.5
v.y = -4.0
print(v, v + Vector2(1.0, 1.0), v - Vector2(0.5, 0.5))
print(v * 2.0, v * 2, 2.0 * v, 2 * v, v * Vector2(2.0, 3.0))
print(v / 2.0, v / 2, v / Vector2(2.0, 2.0))
print(-v, v == Vector2(3.5, -4.0), v != Vector2(1.0, 2.0))
print(v < Vector2(4.0, 0.0), v <= Vector2(3.5, -4.0), v > Vector2(1.0, 1.0), v >= Vector2(3.5, -4.0))
print(Vector2(-1.5, 2.5).abs(), Vector2(-1.5, 2.5).sign())
print(Vector2(1.0, 5.0).min(Vector2(3.0, 2.0)), Vector2(1.0, 5.0).max(Vector2(3.0, 2.0)))
print(Vector2(5.0, -3.0).clamp(Vector2(-1.0, 0.0), Vector2(2.0, 4.0)))
print(Vector2(5.0, -3.0).clamp(Vector2(2.0, 4.0), Vector2(-1.0, 0.0)))
print(Vector2(3.0, 4.0).length(), Vector2(3.0, 4.0).length_squared())
print(Vector2(0.0, 0.0).distance_to(Vector2(3.0, 4.0)), Vector2(1.0, 1.0).distance_squared_to(Vector2(4.0, 5.0)))
print(Vector2(1.0, 2.0).max_axis_index(), Vector2(2.0, 1.0).min_axis_index(), Vector2(1.0, 1.0).max_axis_index(), Vector2(1.0, 1.0).min_axis_index())
print(Vector2(2.3, 2.7).snapped(Vector2(0.5, 1.0)), Vector2(-2.3, -2.7).snapped(Vector2(0.5, 0.5)))
print(Vector2(1.25, -1.25).snapped(Vector2(0.5, 0.5)), Vector2(2.3, 2.7).snapped(Vector2(0.0, 0.0)))
print(Vector2(1, 2), Vector2(Vector2i(3, 4)), Vector2(), Vector2(Vector2(1.5, 2.5)), typeof(v), str(v))
print(Vector2(1234.5678, 0.000123456), Vector2(999999.9, 1000000.0))
print(Vector2(INF, -INF), Vector2(NAN, -0.0))
var original := Vector2(1.0, 2.0)
var alias := original
alias.x = 5.0
print(original, alias, original == Vector2(1.0, 2.0))
var base := Vector2(2.0, 3.0)
print(shifted(base), base)
