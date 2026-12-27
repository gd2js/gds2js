var x := 2
match x:
	1, 2:
		print("one or two")
	_:
		print("other")
match [1, 2, 3]:
	[1, var b, ..]:
		print("bind ", b)
	_:
		print("no")
match {"a": 1, "b": 2}:
	{"a": var v, ..}:
		print("dict bind ", v)
	_:
		print("no")
match {"a": 1}:
	{"a": 1}:
		print("exact dict")
	_:
		print("no exact")
match {"a": 1, "b": 2}:
	{"a": 1}:
		print("bad exact")
	_:
		print("not exact")
match 5:
	var y when y > 3:
		print("guard ", y)
	_:
		print("no guard")
match 5:
	var y when y > 10:
		print("bad guard")
	_:
		print("guard fallthrough")
match [1, 7]:
	[1, var z] when z > 5:
		print("array guard ", z)
	_:
		print("no array guard")
enum E { A, B }
match E.B:
	E.A:
		print("A")
	E.B:
		print("B")
	_:
		print("none")
match "abc":
	"a":
		print("a")
	"abc":
		print("abc")
	_:
		print("none")
