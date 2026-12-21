func shifted(p: Vector4) -> Vector4:
	var result := p
	result.w = result.w + 10.0
	return result

var v := Vector4(1.5, -2.25, 3.0, 4.25)
print(Vector4(), Vector4(0.1, 0.2, 0.3, 0.4), Vector4(1, 2, 3, 4), Vector4(Vector4i(1, 2, 3, 4)), Vector4(Vector4(0.5, 1.5, 2.5, 3.5)))
print(v.x, v.y, v.z, v.w)
v.w = 7.5
print(v, -v)
print(v + Vector4(1.0, 1.0, 1.0, 1.0), v - Vector4(1.0, 1.0, 1.0, 1.0), v * 2, v * 2.5, 2.0 * v, 2 * v)
print(v * Vector4(2.0, 2.0, 2.0, 2.0), v / 2.0, v / 2, v / Vector4(2.0, 3.0, 5.0, 1.5))
print(v == Vector4(1.5, -2.25, 3.0, 7.5), v != v, v < Vector4(2.0, 0.0, 0.0, 0.0), v <= v, v > Vector4(1.0, 9.0, 9.0, 9.0), v >= v)
print(Vector4(1.0, 1.0, 1.0, 1.0) < Vector4(1.0, 1.0, 1.0, 2.0), Vector4(1.0, 1.0, 2.0, 1.0) < Vector4(1.0, 1.0, 1.0, 9.0))
print(Vector4(-1.5, 2.5, -3.5, 0.5).abs(), Vector4(-1.5, 0.0, 2.5, -4.0).sign())
print(Vector4(1.0, 5.0, 3.0, 2.0).min(Vector4(3.0, 2.0, 4.0, 1.0)), Vector4(1.0, 5.0, 3.0, 2.0).max(Vector4(3.0, 2.0, 4.0, 1.0)))
print(Vector4(5.0, -3.0, 0.5, 9.0).clamp(Vector4(-1.0, 0.0, 1.0, 0.0), Vector4(2.0, 4.0, 3.0, 4.0)))
print(Vector4(1.0, 2.0, 2.0, 4.0).length(), Vector4(1.0, 2.0, 2.0, 4.0).length_squared())
print(Vector4(1.0, 1.0, 1.0, 1.0).length(), Vector4(1.0, 1.0, 1.0, 1.0).distance_to(Vector4(2.0, 2.0, 2.0, 2.0)))
print(Vector4(1.0, 1.0, 1.0, 1.0).distance_squared_to(Vector4(2.0, 2.0, 2.0, 2.0)))
print(Vector4(3.0, 1.0, 2.0, 4.0).max_axis_index(), Vector4(3.0, 1.0, 2.0, 4.0).min_axis_index())
print(Vector4(1.0, 1.0, 1.0, 1.0).max_axis_index(), Vector4(1.0, 1.0, 1.0, 1.0).min_axis_index())
print(Vector4(1.0, 2.0, 2.0, 2.0).max_axis_index(), Vector4(1.0, 2.0, 2.0, 2.0).min_axis_index())
print(Vector4(2.0, 2.0, 1.0, 2.0).max_axis_index(), Vector4(2.0, 2.0, 1.0, 2.0).min_axis_index())
print(Vector4(2.3, 2.7, -2.3, 1.2).snapped(Vector4(0.5, 1.0, 0.5, 0.25)), Vector4(0.0, 1.0, 2.0, 3.0).snapped(Vector4(0.0, 0.0, 0.0, 0.0)))
print(typeof(v), str(v), Vector4(1234.5678, 0.000123456, 1000000.0, -0.0), Vector4(INF, -INF, NAN, 1.0))
var original := Vector4(1.0, 2.0, 3.0, 4.0)
var alias := original
alias.y = 9.0
print(original, alias, original == Vector4(1.0, 2.0, 3.0, 4.0))
var base := Vector4(2.0, 3.0, 4.0, 5.0)
print(shifted(base), base)
