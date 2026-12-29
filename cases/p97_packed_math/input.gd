var p: Variant = PackedVector2Array([Vector2(1, 2), Vector2(3, 4)])
for v in p:
	print(v, "|", typeof(v))
print(Vector2(3, 4) in p, "|", Vector2(5, 6) in p)
var c: Variant = PackedColorArray([Color(1, 0, 0), Color(0, 1, 0)])
for col in c:
	print(col, "|", typeof(col))
print(Color(0, 1, 0) in c, "|", Color(0, 0, 1) in c)
