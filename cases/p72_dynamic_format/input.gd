var fmt := "Hello %s"
print(fmt % "world")
var fmt2 := "%s=%d"
var pair: Array = ["a", 3]
print(fmt2 % pair)
var fmt3 := "%.2f %05d %x %X %o %c %%"
var nums: Array = [1.234, 42, 255, 255, 8, 65]
print(fmt3 % nums)
var fmt4 := "%s has %d"
var args4: Array = ["dynamic", 7]
print(fmt4 % args4)
var fmt5 := "100%%"
print(fmt5 % [])
print("%s items" % [2])
