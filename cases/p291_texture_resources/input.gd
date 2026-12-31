func run() -> void:
	var curve = Curve.new()
	curve.add_point(Vector2(0, 0))
	curve.add_point(Vector2(1, 1))
	var gradient = Gradient.new()
	gradient.add_point(0.5, Color(1, 0, 0, 1))
	var ct = CurveTexture.new()
	print("ctcls:", ct.get_class(), "|", ct.is_class("Texture2D"), "|", ct.is_class("Texture"), "|", ct.is_class("Resource"), "|", ct.is_class("RefCounted"), "|", ct.is_class("Object"))
	print("ctinit:", ct.get_width(), "|", ct.get_height(), "|", ct.get_size(), "|", ct.has_alpha(), "|", ct.texture_mode, "|", ct.curve == null, "|", ct.has_method("set_width"), "|", ct.has_method("get_curve"))
	ct.width = 128
	ct.texture_mode = CurveTexture.TEXTURE_MODE_RED
	ct.curve = curve
	print("ctedit:", ct.width, "|", ct.get_width(), "|", ct.get_height(), "|", ct.get_size(), "|", ct.texture_mode, "|", ct.get_texture_mode(), "|", ct.get_curve() == curve, "|", ct.get_curve().get_point_count(), "|", ct.curve.get_class())
	ct.set_width(64)
	ct.set_texture_mode(CurveTexture.TEXTURE_MODE_RGB)
	var curve2 = Curve.new()
	ct.set_curve(curve2)
	print("ctset:", ct.get_width(), "|", ct.get_texture_mode(), "|", ct.get_curve() == curve2, "|", ct.curve == curve2)
	ct.curve = null
	print("ctnull:", ct.get_curve() == null, "|", ct.curve == null)
	var cxyz = CurveXYZTexture.new()
	print("cxyzcls:", cxyz.get_class(), "|", cxyz.is_class("Texture2D"), "|", cxyz.get_width(), "|", cxyz.get_height(), "|", cxyz.get_size(), "|", cxyz.has_alpha())
	cxyz.width = 128
	cxyz.curve_x = curve
	cxyz.curve_y = curve
	cxyz.curve_z = curve2
	print("cxyzedit:", cxyz.get_width(), "|", cxyz.get_curve_x() == curve, "|", cxyz.get_curve_y() == curve, "|", cxyz.get_curve_z() == curve2, "|", cxyz.curve_x.get_class())
	var g1 = GradientTexture1D.new()
	print("g1cls:", g1.get_class(), "|", g1.is_class("Texture2D"), "|", g1.get_width(), "|", g1.get_height(), "|", g1.get_size(), "|", g1.has_alpha(), "|", g1.use_hdr, "|", g1.gradient == null)
	g1.gradient = gradient
	g1.width = 512
	g1.use_hdr = true
	print("g1edit:", g1.width, "|", g1.get_width(), "|", g1.get_height(), "|", g1.get_size(), "|", g1.get_gradient() == gradient, "|", g1.gradient.get_class(), "|", g1.use_hdr, "|", g1.is_using_hdr())
	g1.set_width(128)
	g1.set_use_hdr(false)
	var g1b = Gradient.new()
	g1.set_gradient(g1b)
	print("g1set:", g1.get_width(), "|", g1.is_using_hdr(), "|", g1.get_gradient() == g1b, "|", g1.gradient == g1b)
	g1.gradient = null
	print("g1null:", g1.get_gradient() == null, "|", g1.gradient == null)
	var g2 = GradientTexture2D.new()
	print("g2cls:", g2.get_class(), "|", g2.is_class("Texture2D"), "|", g2.get_width(), "|", g2.get_height(), "|", g2.get_size(), "|", g2.has_alpha(), "|", g2.use_hdr, "|", g2.gradient == null)
	print("g2props:", g2.fill, "|", g2.repeat, "|", g2.fill_from, "|", g2.fill_to, "|", g2.get_fill(), "|", g2.get_repeat(), "|", g2.get_fill_from(), "|", g2.get_fill_to())
	g2.gradient = gradient
	g2.width = 128
	g2.height = 64
	g2.fill = GradientTexture2D.FILL_RADIAL
	g2.repeat = GradientTexture2D.REPEAT_MIRROR
	g2.fill_from = Vector2(0.1, 0.2)
	g2.fill_to = Vector2(0.9, 0.8)
	g2.use_hdr = true
	print("g2edit:", g2.width, "|", g2.get_width(), "|", g2.height, "|", g2.get_height(), "|", g2.get_size(), "|", g2.get_gradient() == gradient, "|", g2.gradient.get_class(), "|", g2.fill, "|", g2.repeat, "|", g2.fill_from, "|", g2.fill_to, "|", g2.use_hdr, "|", g2.is_using_hdr())
	g2.set_width(256)
	g2.set_height(32)
	g2.set_fill(GradientTexture2D.FILL_SQUARE)
	g2.set_repeat(GradientTexture2D.REPEAT)
	g2.set_fill_from(Vector2(0.25, 0.25))
	g2.set_fill_to(Vector2(0.75, 0.75))
	g2.set_use_hdr(false)
	var g2b = Gradient.new()
	g2.set_gradient(g2b)
	print("g2set:", g2.get_width(), "|", g2.get_height(), "|", g2.get_fill(), "|", g2.fill, "|", g2.get_repeat(), "|", g2.repeat, "|", g2.get_fill_from(), "|", g2.get_fill_to(), "|", g2.get_gradient() == g2b, "|", g2.is_using_hdr())
	print("enums:", CurveTexture.TEXTURE_MODE_RGB, "|", CurveTexture.TEXTURE_MODE_RED, "|", GradientTexture2D.FILL_LINEAR, "|", GradientTexture2D.FILL_RADIAL, "|", GradientTexture2D.FILL_SQUARE, "|", GradientTexture2D.REPEAT_NONE, "|", GradientTexture2D.REPEAT, "|", GradientTexture2D.REPEAT_MIRROR)
	print("classdb:", ClassDB.instantiate("CurveTexture").get_class(), "|", ClassDB.instantiate("CurveXYZTexture").get_class(), "|", ClassDB.instantiate("GradientTexture1D").get_class(), "|", ClassDB.instantiate("GradientTexture2D").get_class())

run()
