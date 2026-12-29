signal changed(v: int)

const TOP: int = 7
const NAME := "gds"
const D: Dictionary[String, int] = {"a": 1, "b": 2}

class K:
	var id: int
	func _init(i: int) -> void:
		id = i
	func describe() -> String:
		return NAME + ":" + str(TOP + D["a"] + id)

func read_const() -> String:
	return NAME + ":" + str(TOP) + ":" + str(D["a"]) + ":" + str(D.is_read_only())

func run() -> void:
	print(read_const())
	print(K.new(3).describe())
	var c1 := K.new(1)
	var arr_c: Array[K] = [c1]
	var cb := func(x: int) -> int: return x + 1
	var arr_cb: Array[Callable] = [cb]
	var d_cb: Dictionary[String, Callable] = {"f": cb}
	var d_c: Dictionary[String, K] = {"a": c1}
	var d_arr: Dictionary[String, Array] = {"a": [1, 2]}
	print(arr_cb)
	print(d_cb)
	print(cb)
	print(str(arr_c).begins_with("[<RefCounted#"), "|", str(arr_c).ends_with(">]"))
	print(str(d_c).begins_with("{ \"a\": <RefCounted#"), "|", str(d_c).ends_with("> }"))
	print(d_arr)
	print(str(arr_cb) == "[" + str(cb) + "]", "|", str(d_cb) == "{ \"f\": " + str(cb) + " }")
	var arr_sig: Array[Signal] = [changed]
	var d_sig: Dictionary[String, Signal] = {"s": changed}
	print(str(arr_sig).ends_with("[signal]changed]"), "|", str(d_sig).ends_with("[signal]changed }"))

run()
