var a: Array[int] = [3, 1, 2, 2]
print(a.size())
print(a.has(2))
print(a.front(), a.back())
a.append(4)
print(a)
a.erase(2)
print(a)
var b: Array[int] = [3, 1, 2]
b.sort()
print(b)
print(b.pop_back(), b)
b.clear()
print(b, b.size())
