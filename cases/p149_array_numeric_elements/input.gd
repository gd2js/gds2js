func run() -> void:
	var a: Array[float] = []
	a.append(1)
	a.push_back(2)
	a.push_front(3)
	a.insert(0, 4)
	a.set(0, 5)
	a.fill(6)
	print(a)
	var b: Array[int] = []
	b.append(1.9)
	b.push_back(2.9)
	b.push_front(3.9)
	b.insert(0, 4.9)
	b.set(1, 5.9)
	b.fill(6.9)
	print(b)
	var c: Array[int] = [1, 2, 3, 2]
	print(c.has(2.0), "|", c.count(2.0), "|", c.find(2.9), "|", c.rfind(2.9))
	c.erase(2.0)
	print(c)
	var d: Array[float] = [1.0, 2.0, 2.0]
	print(d.has(2), "|", d.count(1), "|", d.find(2), "|", d.rfind(1))
	d.erase(1)
	print(d)
	var s: Array[int] = [1, 2, 3, 4]
	print(s.bsearch(2.0))
	var x: Array[Vector2] = []
	x.push_back(Vector2(1, 2))
	print(x)

run()
