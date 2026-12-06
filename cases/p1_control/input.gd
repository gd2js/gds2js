var n = 2
if n == 1:
	print("one")
elif n == 2:
	print("two")
else:
	print("other")
var x = 0
while x < 5:
	x = x + 1
	if x == 2:
		continue
	if x == 4:
		break
	print("w", x)
for i in 4:
	if i == 1:
		pass
	print("f", i)
