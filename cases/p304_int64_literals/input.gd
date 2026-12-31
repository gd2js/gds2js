func add_big(a: int, b: int) -> int:
	return a + b

func run() -> void:
	var a = 9007199254740993
	var b = -9007199254740993
	print("lit:", a, "|", b, "|", typeof(a), "|", str(a), "|", str(b))
	print("max:", 9223372036854775807, "|", -9223372036854775807 - 1)
	print("radix:", 0x123456789abcdef0, "|", 0b1000000000000000000000000000000000000000000000000000000000000)
	var x = 9007199254740993
	var y = 3
	print("arith:", x + y, "|", x - y, "|", x * y, "|", x / y, "|", x % y, "|", 2 ** 62)
	print("neg:", add_big(b, 0), "|", -x, "|", ~x)
	print("bits:", 0x123456789abcdef0 & 0xffff, "|", 1 << 63, "|", 9007199254740993 | 1, "|", 9007199254740993 ^ 3)
	print("cmp:", x == 9007199254740993, "|", x != 9007199254740992, "|", x > 9007199254740992, "|", b < -9007199254740992)
	print("float:", float(x), "|", x as float)
	var arr = [x, b, 7]
	print("arr:", arr, "|", arr[0], "|", arr[0] == x)
	var d = {"k": x}
	print("dict:", d["k"], "|", d["k"] == x)
	var v: Variant = x
	print("var:", v, "|", typeof(v), "|", str(v), "|", v == x, "|", v == 9007199254740993)
	print("varop:", v + 1, "|", v - 1, "|", v * 2, "|", v / 3, "|", v % 10, "|", -v, "|", v & 0xff, "|", v > 9007199254740992)
	var typed: Array[int] = [x]
	typed.append(x + 1)
	print("typed:", typed, "|", typed[1], "|", typed.has(x))
	var keyed := {x: "hit"}
	print("keyed:", keyed[x])
	print("math:", abs(b), "|", min(x, 5), "|", max(b, 5), "|", clamp(x, 0, 9007199254740994), "|", sign(b))
	var r = RandomNumberGenerator.new()
	r.seed = 1234567890123456789
	print("rng:", r.seed, "|", r.get_seed(), "|", r.state)
	r.seed = -1234567890123456789
	print("rng2:", r.seed, "|", r.get_seed(), "|", r.state)
	r.set_state(-1234567890123456789)
	print("rng3:", r.state, "|", r.get_state(), "|", r.randi(), "|", r.state)

run()
