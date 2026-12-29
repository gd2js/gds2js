signal changed(v: int)
signal other(v: int)

class K:
	var id: int
	func _init(i: int) -> void:
		id = i

func run() -> void:
	var k1 := K.new(1)
	var k2 := K.new(2)
	var k3 := K.new(3)
	var d: Dictionary[K, int] = {k1: 10, k2: 20}
	var dup := d.duplicate()
	print(dup.size(), "|", dup[k1], "|", dup.has(K.new(1)))
	var extra: Dictionary[K, int] = {k2: 99, k3: 30}
	d.merge(extra)
	print(d.size(), "|", d[k1], "|", d[k2], "|", d[k3])
	var merged := d.merged(extra, true)
	print(merged.size(), "|", merged[k1], "|", merged[k2], "|", merged[k3])
	print(d.find_key(20).id, "|", d.find_key(999) == null)
	print(d.has_all([k1, k2]), "|", d.has_all([k1, K.new(1)]))
	var got: int = d.get_or_add(k3, 7)
	var added: int = d.get_or_add(K.new(4), 7)
	print(got, "|", added, "|", d.size())
	var cb1 := func(x: int) -> int: return x + 1
	var cb2 := func(x: int) -> int: return x + 2
	var dc: Dictionary[Callable, int] = {cb1: 10, cb2: 20}
	print(dc)
	var dcd := dc.duplicate()
	dc.merge({cb1: 99, cb2: 20})
	print(dc.size(), "|", dcd[cb1], "|", dc[cb1], "|", dc.find_key(20).call(5))
	print(dc.has_all([cb1, cb2]), "|", dc.has_all([cb1, func(x: int) -> int: return x + 3]))
	var dc2 := dc.merged({cb1: 5}, true)
	print(dc2[cb1], "|", dc2[cb2])
	var ds: Dictionary[Signal, int] = {changed: 7}
	var dsd := ds.duplicate()
	var ds_extra: Dictionary[Signal, int] = {other: 8}
	ds.merge(ds_extra)
	print(dsd.size(), "|", dsd[changed], "|", ds.size(), "|", ds[changed], "|", ds[other])
	print(ds.find_key(8) == other, "|", ds.has_all([changed, other]))
	var dsm := ds.merged({changed: 1}, true)
	print(dsm[changed], "|", dsm[other])

run()
