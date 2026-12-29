class Base:
	var x: int
	func _init(v: int) -> void:
		x = v

class Child extends Base:
	var y: int = 2

func run() -> void:
	var c := Child.new(3)
	var v: Variant = c
	print(v is Child, "|", v is Base, "|", v is int, "|", typeof(v), "|", typeof(c))
	var cb: Base = v as Base
	print(cb.x, "|", cb is Child)
	var vv: Variant = Base.new(4)
	print(v == c, "|", v == v, "|", v == vv, "|", v != vv)
	var bad: Child = vv as Child
	print(bad == null, "|", vv is Child)
	var arr: Array = [c, Base.new(5)]
	print(typeof(arr[0]), "|", arr[0] is Child, "|", arr[0] is Base, "|", arr.size(), "|", arr[0] == v)
	var d: Dictionary = {"obj": c}
	print(typeof(d["obj"]), "|", d["obj"] is Base, "|", d["obj"] == v)
	var tv: Variant = c
	print(str(tv) == str(c), "|", str(tv).begins_with("<RefCounted#"), "|", str(tv).ends_with(">"))
	var ts: String = str(tv)
	print(ts == str(c))
	print(str(arr).begins_with("[<RefCounted#"), "|", str(arr).ends_with(">]"))
	print(str(d).begins_with("{ \"obj\": <RefCounted#"), "|", str(d).ends_with("> }"))
	if v:
		print("truthy")
	if not vv:
		print("bad")
	else:
		print("truthy2")

run()
