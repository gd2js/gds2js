print(typeof(Quaternion()), Quaternion(), Quaternion(1.0, 2.0, 3.0, 4.0), Quaternion(Quaternion(1.0, 2.0, 3.0, 4.0)))
print(Quaternion(Vector3(0.0, 1.0, 0.0), 1.0), Quaternion(Vector3(1.0, 0.0, 0.0), Vector3(0.0, 1.0, 0.0)))
var q := Quaternion(1.0, 2.0, 3.0, 4.0)
print(q.x, q.y, q.z, q.w)
q.w = 5.0
q.x = 0.5
print(q, -q)
print(q + Quaternion(1.0, 1.0, 1.0, 1.0), q - Quaternion(1.0, 1.0, 1.0, 1.0), q * 2, q * 2.0, 2 * q, 2.0 * q, q / 2, q / 2.0)
print(q == Quaternion(0.5, 2.0, 3.0, 5.0), q != q, q.is_equal_approx(Quaternion(0.5, 2.0, 3.0, 5.0)))
var qn := Quaternion(Vector3(0.0, 1.0, 0.0), 1.0)
print(qn.length(), qn.length_squared(), qn.is_normalized(), qn.normalized(), qn.inverse(), qn.get_axis(), qn.get_angle())
print(qn.dot(Quaternion(Vector3(0.0, 1.0, 0.0), 2.0)), qn.angle_to(Quaternion(Vector3(0.0, 1.0, 0.0), 2.0)))
print(qn.slerp(Quaternion(Vector3(0.0, 1.0, 0.0), 2.0), 0.5), qn.slerp(Quaternion(Vector3(0.0, 1.0, 0.0), 2.0), 0.0), qn.slerp(Quaternion(Vector3(0.0, 1.0, 0.0), 2.0), 1.0))
print(qn * Quaternion(Vector3(0.0, 1.0, 0.0), 0.5), qn * Vector3(1.0, 2.0, 3.0), Vector3(1.0, 2.0, 3.0) * qn)
var q2 := Quaternion(1.0, 2.0, 3.0, 4.0).normalized()
print(q2, q2 * q2, q2 * Vector3(1.0, 2.0, 3.0), q2.inverse(), q2.dot(q2), q2.is_equal_approx(q2), q2.is_finite())
print(Quaternion(NAN, 0.0, 0.0, 1.0).is_finite(), Quaternion(Vector3(0.0, 0.0, 1.0), 0.5).get_axis())
var original := Quaternion(1.0, 2.0, 3.0, 4.0)
var alias := original
alias.x = 9.0
print(original, alias, original == Quaternion(1.0, 2.0, 3.0, 4.0))
