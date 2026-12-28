func truth(v: Variant) -> String:
	if v:
		return "T"
	return "F"
print(truth(true), "|", truth(false), "|", truth(0), "|", truth(1), "|", truth(0.0), "|", truth(0.5))
print(truth(""), "|", truth("x"), "|", truth(null), "|", truth([1]), "|", truth([]), "|", truth({"a": 1}), "|", truth({}))
var v: Variant = true
print(not v, "|", ("yes" if v else "no"))
var count := 0
var loop: Variant = 3
while loop:
	count += 1
	loop = (loop as int) - 1
print(count)
