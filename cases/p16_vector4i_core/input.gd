func moved(p: Vector4i) -> Vector4i:
	var result := p
	result.x = result.x + 10
	return result

var i := Vector4i(3, -4, 5, -6)
print(Vector4i(), i, i.x, i.y, i.z, i.w, Vector4i(Vector4(1.9, -2.9, 3.1, 4.9)), Vector4i(1.9, -2.9, 3.1, 4.9), Vector4i(Vector4i(7, 8, 9, 10)))
i.w = 9
print(i)
print(i + Vector4i(1, 2, 3, 4), i - Vector4i(1, 2, 3, 4), i * 2, i * Vector4i(2, 2, 2, 2), i / 2, i / Vector4i(2, 2, 2, 2))
print(i * 2.0, 2.0 * i, i / 2.0, 2 * i, -i)
print(i.abs(), i.sign(), Vector4i(0, 0, 0, 0).sign())
print(i == Vector4i(3, -4, 5, 9), i != Vector4i(0, 0, 0, 0), i < Vector4i(4, 0, 0, 0), i <= i, i > Vector4i(2, 9, 9, 9), i >= i)
print(Vector4i(1, 5, 3, 2).min(Vector4i(3, 2, 4, 1)), Vector4i(1, 5, 3, 2).max(Vector4i(3, 2, 4, 1)), Vector4i(1, 5, 3, 2).mini(2), Vector4i(1, 5, 3, 2).maxi(4))
print(i.clampi(-1, 6), Vector4i(5, -3, 0, 7).clamp(Vector4i(-1, 0, 1, 0), Vector4i(2, 4, 3, 4)))
print(Vector4i(1, 2, 2, 4).length(), Vector4i(1, 2, 2, 4).length_squared(), Vector4i(1, 1, 1, 1).distance_to(Vector4i(2, 2, 2, 2)), Vector4i(1, 1, 1, 1).distance_squared_to(Vector4i(2, 2, 2, 2)))
print(Vector4i(3, 1, 2, 4).max_axis_index(), Vector4i(3, 1, 2, 4).min_axis_index(), Vector4i(1, 1, 1, 1).max_axis_index(), Vector4i(1, 1, 1, 1).min_axis_index())
print(Vector4i(1, 2, 3, 1).max_axis_index(), Vector4i(1, 2, 3, 1).min_axis_index(), Vector4i(1, 1, 3, 2).max_axis_index(), Vector4i(1, 1, 3, 2).min_axis_index())
print(Vector4i(5, 7, 9, 11).snapped(Vector4i(2, 4, 5, 4)), Vector4i(5, 7, 9, 11).snappedi(2), Vector4i(-5, -7, 9, -11).snappedi(2))
print(typeof(i), str(i), Vector4i(2147483647, 2, -1, 4) * 2, Vector4i(-2147483648, 1, 0, -2).abs())
var original := Vector4i(1, 2, 3, 4)
var alias := original
alias.y = 9
print(original, alias, original == Vector4i(1, 2, 3, 4))
var base := Vector4i(2, 3, 4, 5)
print(moved(base), base)
