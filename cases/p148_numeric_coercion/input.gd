func take_float(a: float) -> float:
	return a
func take_int(a: int) -> int:
	return a
func ret_float() -> float:
	return 1
func ret_int() -> int:
	return 2.9

class Box:
	var f: float = 1
	var i: int = 2.9
	func set_values() -> void:
		f = 4
		i = 5.7

func default_float(a: float = 7) -> float:
	return a

func default_int(a: int = 8.9) -> int:
	return a

func run() -> void:
	var x: float = 1
	x = 2
	x += 3
	print(x)
	var n: int = 1.9
	n = 2.8
	n += 0.7
	print(n)
	print(take_float(5), take_int(6.9), ret_float(), ret_int())
	print(default_float(), default_int())
	var arr: Array[float] = [1, 2, 3]
	var arr2: Array[int] = [4.9, 5.1]
	print(arr, arr2)
	var df: Dictionary[String, float] = {"a": 1, "b": 2}
	var di: Dictionary[String, int] = {"a": 1.9, "b": 2.2}
	print(df, di)
	var dk: Dictionary[float, String] = {1: "a", 2: "b"}
	print(dk, dk.keys())
	var v := Vector2(1, 2)
	v.x = 3
	var vi := Vector2i(1, 2)
	vi.x = 1.9
	var c := Color(1, 0, 0)
	c.r = 1
	var r := Rect2(1, 2, 3, 4)
	r.end.x = 1
	print(v, vi, c, r)
	var b := Box.new()
	b.set_values()
	print(b.f, b.i)

run()
