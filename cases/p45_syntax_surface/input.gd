@warning_ignore("unused_variable")
const C: int = 3
const K := 2
enum E { A = 10, B, C = 1 + 2 }

func add(a: int, b: int = 1) -> int: return a + b

func strings() -> void:
	print(r"a\nb", "|", """x
	y""", "|", "\u0041", "|", "\a\b\f\v".length())

var x := 1
x += 2
x *= 3
x %= 5
print(x, "|", C, K, E.A, E.B, E.C)
print(add(1), "|", add(1, 2), "|", add(1, 2,))
var arr := [
	1,
	2,
	3,
]
print(arr, "|", arr.size(),)
print(0b1010, "|", 0xFF_FF, "|", 1_000, "|", 1e3, "|", 1.5e-2, "|", .5, "|", 1.)
strings()
print(true && false, true || false, !false)
if true: print("inline if")
else: print("inline else")
for i in range(2): print("for", i)
while false: print("never")
breakpoint
var f := func(n: int) -> int:
	var total := 0
	for i in range(n):
		total += i
	return total
print(f.call(4))
print(1 + \
	2)
