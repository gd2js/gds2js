func run() -> void:
	var f: Dictionary[float, String] = {1: "a"}
	f[2] = "b"
	f.set(3, "c")
	var added: String = f.get_or_add(4, "d")
	print(f, "|", f.has(2), "|", f.get(3), "|", f.get(9, "x"), "|", added, "|", f.has_all([1, 4]), "|", f.has_all([1, 9]), "|", f.size())
	var arr: Array[int] = [1, 3]
	print(f.has_all(arr))
	f.erase(2)
	print(f, "|", f.keys(), "|", f.find_key("c"))
	var i: Dictionary[int, String] = {1: "a"}
	i[2] = "b"
	i.set(3.9, "c")
	print(i, "|", i.has(1.0), "|", i.get(2.9, "x"), "|", i.get(3.1), "|", i.has_all([2.0, 3.0]), "|", i.size())
	var erased: bool = i.erase(1.0)
	print(erased, "|", i.size())
	var bl: Dictionary[bool, int] = {true: 1, false: 2}
	bl.set(1, 10)
	print(bl, "|", bl.has(1), "|", bl.has(0), "|", bl.has(2), "|", bl.get(0), "|", bl.size())
	var berased: bool = bl.erase(1)
	print(berased, "|", bl.size(), "|", bl)

run()
