func moved(p: Vector3i) -> Vector3i:
	var result := p
	result.x = result.x + 10
	return result

var i := Vector3i(3, -4, 5)
print(Vector3i(), i, i.x, i.y, i.z, Vector3i(Vector3(1.9, -2.9, 3.1)), Vector3i(1.9, -2.9, 3.1), Vector3i(Vector3i(7, 8, 9)))
i.z = 9
print(i)
print(i + Vector3i(1, 2, 3), i - Vector3i(1, 2, 3), i * 2, i * Vector3i(2, 2, 2), i / 2, i / Vector3i(2, 2, 2))
print(i * 2.0, 2.0 * i, i / 2.0, 2 * i, -i)
print(i.abs(), i.sign(), Vector3i(0, 0, 0).sign())
print(i == Vector3i(3, -4, 9), i != Vector3i(0, 0, 0), i < Vector3i(4, 0, 0), i <= i, i > Vector3i(2, 9, 9), i >= i)
print(Vector3i(1, 5, 3).min(Vector3i(3, 2, 4)), Vector3i(1, 5, 3).max(Vector3i(3, 2, 4)), Vector3i(1, 5, 3).mini(2), Vector3i(1, 5, 3).maxi(4))
print(i.clampi(-1, 6), Vector3i(5, -3, 0).clamp(Vector3i(-1, 0, 1), Vector3i(2, 4, 3)))
print(Vector3i(1, 2, 2).length(), Vector3i(1, 2, 2).length_squared(), Vector3i(1, 1, 1).distance_to(Vector3i(2, 2, 2)), Vector3i(1, 1, 1).distance_squared_to(Vector3i(2, 2, 2)))
print(Vector3i(3, 1, 2).max_axis_index(), Vector3i(3, 1, 2).min_axis_index(), Vector3i(1, 1, 1).max_axis_index(), Vector3i(1, 1, 1).min_axis_index())
print(Vector3i(1, 2, 2).max_axis_index(), Vector3i(1, 2, 2).min_axis_index(), Vector3i(2, 2, 1).max_axis_index(), Vector3i(2, 2, 1).min_axis_index())
print(Vector3i(5, 7, 9).snapped(Vector3i(2, 4, 5)), Vector3i(5, 7, 9).snappedi(2), Vector3i(-5, -7, 9).snappedi(2))
print(typeof(i), str(i), Vector3i(2147483647, 2, -1) * 2, Vector3i(-2147483648, 1, 0).abs())
var original := Vector3i(1, 2, 3)
var alias := original
alias.y = 9
print(original, alias, original == Vector3i(1, 2, 3))
var base := Vector3i(2, 3, 4)
print(moved(base), base)
