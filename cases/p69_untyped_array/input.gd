var a: Array = []
var b = []
a.append(1)
a.append("x")
print(a, "|", a.size(), "|", a[0], "|", typeof(a[0]), "|", a[1], "|", typeof(a[1]))
print(a[0] + 2)
var c: Array = [1, "x", true]
print(c)
var d := []
print(d, "|", d.is_empty())
a.push_front("start")
a.insert(1, 9)
var popped: Variant = a.pop_back()
print(a, "|", popped, "|", a.front())
for item in a:
	print(typeof(item))
