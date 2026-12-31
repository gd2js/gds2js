func showm(cls: String, method: String, noinherit: bool) -> void:
	var arr = ClassDB.class_get_method_list(cls, noinherit)
	var found = false
	for item in arr:
		if item["name"] == method:
			found = true
			print("m:", cls, ".", method, "|", noinherit, "|", item["args"].size(), "|", item["default_args"].size(), "|", item["flags"], "|", item["return"]["type"])
	if not found:
		print("m:", cls, ".", method, "|", noinherit, "|missing")

func showp(cls: String, prop: String, noinherit: bool) -> void:
	var arr = ClassDB.class_get_property_list(cls, noinherit)
	var found = false
	for item in arr:
		if item["name"] == prop:
			found = true
			print("p:", cls, ".", prop, "|", noinherit, "|", item["type"], "|", item["hint"], "|", item["hint_string"], "|", item["usage"])
	if not found:
		print("p:", cls, ".", prop, "|", noinherit, "|missing")

func run() -> void:
	showm("TextEdit", "set_text", false)
	showp("TextEdit", "text", false)
	showm("RigidBody2D", "apply_central_impulse", false)
	showp("RigidBody2D", "mass", false)
	showm("StaticBody2D", "set_constant_linear_velocity", false)
	showp("StaticBody2D", "constant_linear_velocity", false)
	showm("NavigationAgent2D", "set_target_position", false)
	showp("NavigationAgent2D", "target_position", false)
	showm("NavigationAgent3D", "set_target_position", false)
	showp("NavigationAgent3D", "target_desired_distance", false)
	showm("TileMap", "set_cell", false)
	showp("TileMap", "tile_set", false)
	showm("TileSet", "add_source", false)
	showp("TileSet", "tile_size", false)
	showm("CPUParticles2D", "restart", false)
	showp("CPUParticles2D", "amount", false)
	showm("CPUParticles3D", "restart", false)
	showp("CPUParticles3D", "amount", false)
	showm("Environment", "set_background", false)
	showp("Environment", "background_mode", false)
	var img = ClassDB.class_call_static("Image", "create", 2, 3, false, 5)
	img.set_pixel(0, 0, Color(1.0, 0.0, 0.0, 1.0))
	var tex = ClassDB.class_call_static("ImageTexture", "create_from_image", img)
	print("tex:", tex != null, "|", tex.get_class(), "|", tex.is_class("ImageTexture"), "|", tex.is_class("Texture2D"), "|", tex.is_class("Resource"), "|", tex.get_width(), "|", tex.get_height(), "|", tex.get_size(), "|", tex.has_alpha())
	var img2 = tex.get_image()
	print("img2:", img2 != null, "|", img2.get_width(), "|", img2.get_height(), "|", img2.get_pixel(0, 0), "|", img2.get_pixel(1, 1))
	var img3 = ClassDB.class_call_static("Image", "create", 2, 3, false, 5)
	img3.set_pixel(1, 1, Color(0.0, 1.0, 0.0, 1.0))
	tex.update(img3)
	print("tex2:", tex.get_width(), "|", tex.get_height(), "|", tex.has_alpha(), "|", tex.get_size())
	var img4 = ClassDB.class_call_static("Image", "create", 2, 3, false, 4)
	tex.set_image(img4)
	print("tex3:", tex.get_width(), "|", tex.get_height(), "|", tex.has_alpha())

run()
