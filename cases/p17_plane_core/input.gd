print(typeof(Plane()), Plane(), Plane(1, 2, 3, 4), Plane(Vector3(2.0, 0.0, 0.0), 4.0), Plane(Vector3(0, 1, 0), Vector3(0, 5, 0)), Plane(Plane(1, 2, 3, 4)), Plane(Vector3(1, 0, 0), Vector3(0, 1, 0), Vector3(0, 0, 1)))
var p := Plane(3.0, 4.0, 0.0, 10.0)
print(p.normal, p.d, p.x, p.y, p.z)
p.normal = Vector3(0.0, 0.0, 2.0)
p.d = 6.0
p.x = 1.0
print(p, p.normal, p.x)
print(p.distance_to(Vector3(0.0, 0.0, 5.0)), p.is_point_over(Vector3(0.0, 0.0, 5.0)), p.is_point_over(Vector3(0.0, 0.0, 0.0)))
print(p.get_center(), p.has_point(Vector3(4.0, 3.0, 1.0)), p.has_point(Vector3(4.0, 3.0, 1.001)), p.has_point(Vector3(4.0, 3.0, 1.001), 0.01))
print(p.project(Vector3(7.0, 3.0, 9.0)), p.normalized())
var q := Plane(Vector3(3.0, 4.0, 0.0), 10.0)
print(q.normalized(), q.distance_to(Vector3(1.0, 2.0, 3.0)), q.get_center(), q.project(Vector3(9.0, 9.0, 9.0)))
print(-q, q == Plane(Vector3(3.0, 4.0, 0.0), 10.0), q != p, q.is_equal_approx(Plane(Vector3(3.0, 4.0, 0.0), 10.0001)))
print(q.is_finite(), Plane(Vector3(INF, 0.0, 0.0), 0.0).is_finite())
var original := Plane(1.0, 2.0, 3.0, 4.0)
var alias := original
alias.d = 9.0
alias.x = 5.0
print(original, alias, original == Plane(1.0, 2.0, 3.0, 4.0))
var n := original.normal
n.x = 8.0
print(original.normal, n)
