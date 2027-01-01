func dump_polys(tag: String, polys) -> void:
	print(tag, ":", polys.size())
	for p in polys:
		print("  ", p.size(), "|", p)

func run() -> void:
	Engine.set_print_error_messages(false)
	var square = BitMap.new()
	square.create(Vector2i(6, 6))
	for y in range(1, 5):
		for x in range(1, 5): square.set_bit(x, y, true)
	for eps in [0.0, 1.0, 2.0]:
		dump_polys("square-" + str(eps), square.opaque_to_polygons(Rect2i(0, 0, 6, 6), eps))
	dump_polys("square-default", square.opaque_to_polygons(Rect2i(0, 0, 6, 6)))
	var stair = BitMap.new()
	stair.create(Vector2i(8, 6))
	for x in range(1, 7): stair.set_bit(x, 1, true)
	for x in range(2, 7): stair.set_bit(x, 2, true)
	for x in range(1, 4): stair.set_bit(x, 3, true)
	for x in range(2, 5): stair.set_bit(x, 4, true)
	for eps in [0.0, 0.5, 1.0, 2.0, 5.0]:
		dump_polys("stair-" + str(eps), stair.opaque_to_polygons(Rect2i(0, 0, 8, 6), eps))
	var hole = BitMap.new()
	hole.create(Vector2i(7, 7))
	for y in range(1, 6):
		for x in range(1, 6):
			if not (x == 3 and y == 3): hole.set_bit(x, y, true)
	for eps in [0.0, 2.0]:
		dump_polys("hole-" + str(eps), hole.opaque_to_polygons(Rect2i(0, 0, 7, 7), eps))
	for eps in [0.0, 2.0]:
		dump_polys("clip-" + str(eps), square.opaque_to_polygons(Rect2i(2, 2, 3, 2), eps))
		dump_polys("partial-neg-" + str(eps), square.opaque_to_polygons(Rect2i(-1, -1, 4, 4), eps))
		dump_polys("partial-pos-" + str(eps), square.opaque_to_polygons(Rect2i(3, 3, 10, 10), eps))
	dump_polys("outside", square.opaque_to_polygons(Rect2i(10, 10, 3, 3), 2.0))
	var diag = BitMap.new()
	diag.create(Vector2i(4, 4))
	diag.set_bit(1, 1, true)
	diag.set_bit(2, 2, true)
	for eps in [0.0, 2.0]:
		dump_polys("diag-" + str(eps), diag.opaque_to_polygons(Rect2i(0, 0, 4, 4), eps))
	var cross = BitMap.new()
	cross.create(Vector2i(5, 5))
	for p in [Vector2i(1, 1), Vector2i(2, 2), Vector2i(3, 3), Vector2i(1, 3), Vector2i(3, 1)]:
		cross.set_bit(p.x, p.y, true)
	for eps in [0.0, 2.0]:
		dump_polys("cross-" + str(eps), cross.opaque_to_polygons(Rect2i(0, 0, 5, 5), eps))
	var line = BitMap.new()
	line.create(Vector2i(6, 3))
	for x in range(1, 5): line.set_bit(x, 1, true)
	for eps in [0.0, 2.0]:
		dump_polys("line-" + str(eps), line.opaque_to_polygons(Rect2i(0, 0, 6, 3), eps))
	var single = BitMap.new()
	single.create(Vector2i(3, 3))
	single.set_bit(1, 1, true)
	dump_polys("single", single.opaque_to_polygons(Rect2i(0, 0, 3, 3), 2.0))
	Engine.set_print_error_messages(true)

run()
