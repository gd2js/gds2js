func add(a, b):
	return a + b
func f():
	return 1
func g(x):
	print(x)
	return x + 1
var x
print(add(2, 3), "|", f(), "|", g(4))
var l = func(v):
	return v + 1
print(l.call(5))
print(typeof(add(1, 2)), "|", typeof(f()))
print(x)
