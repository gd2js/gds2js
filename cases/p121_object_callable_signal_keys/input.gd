signal changed(v: int)

class K:
	var id: int
	func _init(i: int) -> void:
		id = i

func run() -> void:
	var k1 := K.new(1)
	var k2 := K.new(2)
	var k3 := K.new(1)
	var d: Dictionary[K, bool] = {k1: true, k2: false}
	print(d.size(), "|", d[k1], "|", d.has(k2), "|", d.has(k3), "|", d.get(k3, false))
	d[k2] = true
	print(d.size(), "|", d[k2], "|", d.has_all([k1, k2]), "|", d.has_all([k1, k3]))
	var keys := d.keys()
	print(keys.size(), "|", keys[0].id, "|", keys[1].id)
	for k in d:
		print(k.id)
	d.erase(k1)
	print(d.size(), "|", d.has(k1))
	var cb1 := func(x: int) -> int: return x + 1
	var cb2 := func(x: int) -> int: return x + 2
	var dc: Dictionary[Callable, int] = {cb1: 10, cb2: 20}
	print(dc[cb1], "|", dc[cb2], "|", dc.has(cb1), "|", dc.size(), "|", dc.keys().size())
	var ds: Dictionary[Signal, int] = {changed: 7}
	print(ds[changed], "|", ds.has(changed), "|", ds.keys().size(), "|", ds.size())
	for sig in ds:
		sig.connect(func(v: int) -> void: print("sig key ", v))
	changed.emit(9)

run()
