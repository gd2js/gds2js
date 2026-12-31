func run() -> void:
	var g1 = GradientTexture1D.new()
	g1.width = 16
	var grad = Gradient.new()
	g1.gradient = grad
	var ig1 = g1.get_image()
	print("g1img:", ig1.get_width(), "|", ig1.get_height(), "|", ig1.get_format(), "|", ig1.get_size(), "|", ig1.has_mipmaps(), "|", ig1.get_pixel(0, 0), "|", ig1.get_pixel(8, 0), "|", ig1.get_pixel(15, 0), "|", ig1.get_data_size(), "|", ig1.get_data().slice(0, 8))
	var g1h = GradientTexture1D.new()
	g1h.width = 16
	g1h.use_hdr = true
	g1h.gradient = grad
	var ig1h = g1h.get_image()
	print("g1hdr:", ig1h.get_format(), "|", ig1h.get_pixel(8, 0), "|", ig1h.get_data_size())
	var g2 = GradientTexture2D.new()
	g2.width = 4
	g2.height = 4
	g2.gradient = grad
	var ig2 = g2.get_image()
	print("g2img:", ig2.get_width(), "|", ig2.get_height(), "|", ig2.get_format(), "|", ig2.get_size(), "|", ig2.get_pixel(0, 0), "|", ig2.get_pixel(1, 0), "|", ig2.get_pixel(3, 0), "|", ig2.get_pixel(0, 3), "|", ig2.get_pixel(3, 3), "|", ig2.get_data().slice(0, 8))
	var g2h = GradientTexture2D.new()
	g2h.width = 4
	g2h.height = 4
	g2h.use_hdr = true
	g2h.fill = GradientTexture2D.FILL_RADIAL
	g2h.gradient = grad
	var ig2h = g2h.get_image()
	print("g2hdr:", ig2h.get_format(), "|", ig2h.get_pixel(0, 2), "|", ig2h.get_pixel(3, 1), "|", ig2h.get_data_size())
	var single = Gradient.new()
	single.remove_point(1)
	single.set_color(0, Color(1, 0, 0, 1))
	var g2s = GradientTexture2D.new()
	g2s.width = 2
	g2s.height = 2
	g2s.gradient = single
	var ig2s = g2s.get_image()
	print("g2single:", ig2s.get_pixel(0, 0), "|", ig2s.get_pixel(1, 1), "|", ig2s.get_data_size())
	var img = Image.new()
	print("new:", img.get_class(), "|", img.is_class("Resource"), "|", img.is_class("RefCounted"), "|", img.is_class("Object"), "|", img.is_empty(), "|", img.get_width(), "|", img.get_height(), "|", img.get_format(), "|", img.has_mipmaps(), "|", img.get_size(), "|", img.get_data_size())
	var c1 = Image.create(2, 2, false, Image.FORMAT_RGBA8)
	print("create:", c1.get_width(), "|", c1.get_height(), "|", c1.get_size(), "|", c1.is_empty(), "|", c1.get_format(), "|", c1.has_mipmaps(), "|", c1.get_data_size(), "|", c1.get_data().size())
	c1.fill(Color(0, 0, 0, 1))
	c1.set_pixel(1, 0, Color(1, 0.5, 0.25, 1))
	print("pixels:", c1.get_pixel(0, 0), "|", c1.get_pixel(1, 0), "|", c1.get_pixelv(Vector2i(1, 0)), "|", c1.get_data().slice(0, 8))
	c1.set_pixelv(Vector2i(0, 1), Color(0.2, 0.4, 0.6, 0.8))
	print("pixelv:", c1.get_pixel(0, 1), "|", c1.get_data().slice(12, 16))
	c1.fill_rect(Rect2i(1, 1, 1, 1), Color(0, 1, 0, 1))
	print("rect:", c1.get_pixel(1, 1), "|", c1.get_used_rect())
	var reg = c1.get_region(Rect2i(0, 0, 1, 2))
	print("region:", reg.get_width(), "|", reg.get_height(), "|", reg.get_format(), "|", reg.get_pixel(0, 0), "|", reg.get_pixel(0, 1))
	var copy = c1.duplicate()
	print("dup:", copy.get_class(), "|", copy.get_size(), "|", copy.get_format(), "|", copy.get_pixel(1, 0), "|", copy.get_pixel(1, 1))
	var copied = Image.create(1, 1, false, Image.FORMAT_RGBA8)
	copied.copy_from(c1)
	print("copyfrom:", copied.get_size(), "|", copied.get_format(), "|", copied.get_pixel(1, 0))
	c1.convert(Image.FORMAT_RGB8)
	print("convert:", c1.get_format(), "|", c1.get_data_size(), "|", c1.get_pixel(1, 1), "|", c1.get_data().slice(0, 6))
	var rgb = Image.create(3, 2, false, Image.FORMAT_RGB8)
	rgb.fill(Color(0.2, 0.4, 0.6, 0.8))
	print("rgb:", rgb.get_width(), "|", rgb.get_height(), "|", rgb.get_format(), "|", rgb.get_size(), "|", rgb.get_pixel(0, 0), "|", rgb.get_data().slice(0, 4))
	var float_img = Image.create(2, 1, false, Image.FORMAT_RGBAF)
	float_img.fill(Color(0.25, 0.5, 0.75, 1.0))
	print("float:", float_img.get_format(), "|", float_img.get_pixel(0, 0), "|", float_img.get_data_size(), "|", float_img.get_data().slice(0, 4))
	var from_data = Image.create_from_data(1, 1, false, Image.FORMAT_RGBA8, PackedByteArray([10, 20, 30, 255]))
	print("fromdata:", from_data.get_pixel(0, 0), "|", from_data.get_data().slice(0, 4))
	var empty2 = Image.create_empty(3, 2, false, Image.FORMAT_RGBA8)
	empty2.fill(Color(1, 0, 0, 1))
	print("empty2:", empty2.get_width(), "|", empty2.get_height(), "|", empty2.get_format(), "|", empty2.get_pixel(2, 1), "|", empty2.get_data_size())
	print("enums:", Image.FORMAT_L8, "|", Image.FORMAT_RGBA8, "|", Image.FORMAT_RGBF, "|", Image.FORMAT_RGBAF, "|", Image.INTERPOLATE_NEAREST, "|", Image.MAX_WIDTH)
	var curve = Curve.new()
	curve.add_point(Vector2(0, 0))
	curve.add_point(Vector2(1, 1))
	var ct = CurveTexture.new()
	ct.curve = curve
	var cxyz = CurveXYZTexture.new()
	cxyz.curve_x = curve
	print("curveimg:", ct.get_image() == null, "|", cxyz.get_image() == null, "|", ct.has_method("get_image"), "|", cxyz.has_method("get_image"))
	var mip = Image.create(4, 4, true, Image.FORMAT_RGBA8)
	mip.fill(Color(1, 0, 0, 1))
	print("mip:", mip.has_mipmaps(), "|", mip.get_mipmap_count(), "|", mip.get_data_size(), "|", mip.get_mipmap_offset(0), "|", mip.get_mipmap_offset(1), "|", mip.get_mipmap_offset(2), "|", mip.get_data().slice(64, 68))

run()
