func run() -> void:
	var f: Dictionary[float, String] = {1.0: "a", 2.5: "b"}
	print(f, "|", f[1.0], "|", f[2.5])
	f[3.5] = "c"
	f.set(4.0, "d")
	print(f.has(3.5), "|", f.get(9.0, "x"), "|", f.get_or_add(5.0, "e"), "|", f.size())
	print(f.keys(), "|", f.values(), "|", f.find_key("b"), "|", f.has_all([1.0, 2.5]), "|", f.has_all([1.0, 9.0]))
	var keys: Array[float] = []
	for k in f:
		keys.append(k)
	keys.sort()
	print(keys)
	print(f.erase(4.0), "|", f.erase(9.0), "|", f.size())
	f.sort()
	print(f)
	var fc := f.duplicate()
	fc[6.0] = "f"
	var fm: Dictionary[float, String] = {7.0: "g"}
	print(f.has(6.0), "|", fc.has(6.0), "|", fc.merged(fm))

	var b: Dictionary[bool, int] = {true: 1, false: 2}
	b[true] = 10
	b.set(false, 20)
	print(b, "|", b[true], "|", b.has(false), "|", b.get(true), "|", b.size())
	var bg: Dictionary[bool, int] = {true: 1}
	print(b.keys(), "|", b.values(), "|", b.find_key(20), "|", b.has_all([true, false]), "|", bg.has_all([false]))
	var bk: Array[bool] = []
	for k in b:
		bk.append(k)
	print(bk, "|", b.erase(false), "|", b.size())
	var bc := b.duplicate()
	bc[false] = 5
	print(b.has(false), "|", bc.has(false))

	var p: Dictionary[PackedInt32Array, int] = {PackedInt32Array([1, 2]): 7}
	var pk := PackedInt32Array([1, 2])
	print(p, "|", p[PackedInt32Array([1, 2])], "|", p.has(pk), "|", p.get(PackedInt32Array([9]), 42), "|", p.size())
	p[PackedInt32Array([3])] = 8
	p.set(PackedInt32Array([4]), 9)
	print(p.has(PackedInt32Array([3])), "|", p.find_key(8) == PackedInt32Array([3]), "|", p.has_all([pk, PackedInt32Array([4])]), "|", p.has_all([pk, PackedInt32Array([99])]))
	var pkeys := p.keys()
	print(pkeys, "|", p.values(), "|", p.find_key(7) == pk)
	var pkiter: Array[PackedInt32Array] = []
	for k in p:
		pkiter.append(k)
	print(pkiter.size(), "|", pkiter.has(pk), "|", p.erase(PackedInt32Array([4])), "|", p.size())
	var pc := p.duplicate()
	pc[PackedInt32Array([5])] = 10
	print(p.has(PackedInt32Array([5])), "|", pc.has(PackedInt32Array([5])))

run()
