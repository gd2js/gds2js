func shifted(p: Vector3) -> Vector3:
	var result := p
	result.z = result.z + 10.0
	return result

var v := Vector3(1.5, -2.25, 3.0)
print(Vector3(), Vector3(0.1, 0.2, 0.3), Vector3(1, 2, 3), Vector3(Vector3i(1, 2, 3)), Vector3(Vector3(0.5, 1.5, 2.5)))
print(v.x, v.y, v.z)
v.z = 7.5
print(v, -v)
print(v + Vector3(1.0, 1.0, 1.0), v - Vector3(1.0, 1.0, 1.0), v * 2, v * 2.5, 2.0 * v, 2 * v)
print(v * Vector3(2.0, 2.0, 2.0), v / 2.0, v / 2, v / Vector3(2.0, 3.0, 5.0))
print(v == Vector3(1.5, -2.25, 7.5), v != v, v < Vector3(2.0, 0.0, 0.0), v <= v, v > Vector3(1.0, 9.0, 9.0), v >= v)
print(Vector3(1.0, 1.0, 1.0) < Vector3(1.0, 1.0, 2.0), Vector3(1.0, 2.0, 1.0) < Vector3(1.0, 1.0, 9.0))
print(Vector3(-1.5, 2.5, -3.5).abs(), Vector3(-1.5, 0.0, 2.5).sign())
print(Vector3(1.0, 5.0, 3.0).min(Vector3(3.0, 2.0, 4.0)), Vector3(1.0, 5.0, 3.0).max(Vector3(3.0, 2.0, 4.0)))
print(Vector3(5.0, -3.0, 0.5).clamp(Vector3(-1.0, 0.0, 1.0), Vector3(2.0, 4.0, 3.0)))
print(Vector3(1.0, 2.0, 2.0).length(), Vector3(1.0, 2.0, 2.0).length_squared())
print(Vector3(1.0, 1.0, 1.0).length(), Vector3(1.0, 1.0, 1.0).distance_to(Vector3(2.0, 2.0, 2.0)))
print(Vector3(1.0, 1.0, 1.0).distance_squared_to(Vector3(2.0, 2.0, 2.0)))
print(Vector3(3.0, 1.0, 2.0).max_axis_index(), Vector3(3.0, 1.0, 2.0).min_axis_index())
print(Vector3(1.0, 1.0, 1.0).max_axis_index(), Vector3(1.0, 1.0, 1.0).min_axis_index(), Vector3(1.0, 2.0, 2.0).max_axis_index(), Vector3(1.0, 2.0, 2.0).min_axis_index())
print(Vector3(2.0, 2.0, 1.0).max_axis_index(), Vector3(2.0, 2.0, 1.0).min_axis_index())
print(Vector3(2.3, 2.7, -2.3).snapped(Vector3(0.5, 1.0, 0.5)), Vector3(0.0, 1.0, 2.0).snapped(Vector3(0.0, 0.0, 0.0)))
print(typeof(v), str(v), Vector3(1234.5678, 0.000123456, 1000000.0), Vector3(INF, -INF, NAN))
var original := Vector3(1.0, 2.0, 3.0)
var alias := original
alias.y = 9.0
print(original, alias, original == Vector3(1.0, 2.0, 3.0))
var base := Vector3(2.0, 3.0, 4.0)
print(shifted(base), base)
