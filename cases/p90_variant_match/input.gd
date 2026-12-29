var a: Array = [1, 2]
var v: Variant = a
match v:
	[1, 2]:
		print("array")
	_:
		print("no")
var typed: Array[int] = [1, 2]
var tv: Variant = typed
match tv:
	[1, 2]:
		print("typed array")
	_:
		print("no")
var d: Dictionary = {"a": 1, "b": "x"}
var dv: Variant = d
match dv:
	{"a": 1, "b": var s} when s == "x":
		print("dict guard:", s)
	_:
		print("no")
var other: Variant = 5
match other:
	[1, 2]:
		print("bad")
	_:
		print("not array")
var guard: Variant = 1
match 1:
	1 when guard:
		print("variant guard")
	_:
		print("no guard")
