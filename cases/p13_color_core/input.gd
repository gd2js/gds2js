func adjusted(c: Color) -> Color:
	var result := c
	result.r = result.r + 0.1
	return result

print(Color(), Color(1, 2, 3), Color(0.1, 0.2, 0.3, 0.4), Color(Color(0.2, 0.4, 0.6, 0.8)))
print(Color(Color(0.2, 0.4, 0.6, 0.8), 0.5), Color("#ff0000"), Color("ff0000"), Color("red"), Color("red", 0.5), Color("#12345678"))
print(Color(0.2, 0.4, 0.6, 0.8).r, Color(0.2, 0.4, 0.6, 0.8).g, Color(0.2, 0.4, 0.6, 0.8).b, Color(0.2, 0.4, 0.6, 0.8).a)
print(typeof(Color()), str(Color(1, 0.5, 0.25, 0.75)))
print(Color(0.5, 0.5, 0.5) == Color(0.5, 0.5, 0.5, 1.0), Color(1, 0, 0) != Color(0, 1, 0))
print(Color(0.5, 0.25, 1.0, 0.75) + Color(0.25, 0.5, 0.0, 0.25), Color(0.5, 0.25, 1.0, 0.75) - Color(0.25, 0.5, 0.0, 0.25))
print(Color(0.5, 0.25, 1.0, 0.75) * Color(0.5, 0.5, 0.5, 0.5), Color(0.5, 0.25, 1.0, 0.75) * 2, Color(0.5, 0.25, 1.0, 0.75) * 2.0, 2.0 * Color(0.5, 0.25, 1.0, 0.75))
print(Color(0.5, 0.25, 1.0, 0.75) / 2, Color(0.5, 0.25, 1.0, 0.75) / 2.0, Color(0.5, 0.25, 1.0, 0.75) / Color(0.5, 0.5, 0.5, 0.5), -Color(0.2, 0.5, 0.8, 0.25))
print(Color(0.1, 0.2, 0.3, 0.4) + Color(0.7, 0.8, 0.9, 0.6), Color(0.1, 0.2, 0.3, 0.4) * 0.33)
var c := Color(0.2, 0.4, 0.6, 0.8)
c.r = 0.9
c.g = 0.1
c.b = 0.05
c.a = 2.0
print(c)
print(Color.from_rgba8(255, 128, 0), Color.from_rgba8(255, 128, 0, 64), Color.from_rgba8(256, -1, 128))
print(Color.from_string("red", Color(0.1, 0.2, 0.3)), Color.from_string("#00ff00", Color()), Color.from_string("nope", Color(0.1, 0.2, 0.3)))
print(Color.from_string("alice blue", Color()), Color.from_string("AliceBlue", Color()), Color.from_string("alice_blue", Color()), Color.from_string("alice-blue", Color()))
print(Color.from_string("transparent", Color(0.5, 0.5, 0.5)), Color.from_string("rebeccapurple", Color()))
print(Color.from_string("#abc", Color()), Color.from_string("#abcd", Color()), Color.from_string("12345678", Color()))
print(Color.hex(0xff0000), Color.hex(0x123456), Color.hex(0x80))
print(Color.hex64(0xff000080), Color.hex64(0x12345678))
print(Color.html(""), Color.html("#f00"), Color.html("#f008"), Color.html("abcdef"))
print(Color.html("#ff0000"), Color.html("ff0000"), Color.html("#12345678"), Color.html("#abc"))
print(Color(1, 0.5, 0, 0.5).to_html(), Color(1, 0.5, 0, 0.5).to_html(false), Color(0.2, 0.4, 0.6, 0.8).to_html(true), Color(0.2, 0.4, 0.6, 0.8).to_html(false))
print(Color(0.5, 0.3, 0.1, 0.9).to_html(), Color(1.5, -0.5, 0.999, 0.0).to_html(), Color(0.0, 0.0, 0.0, 0.5).to_html(false))
print(Color(1, 0, 0, 1).lerp(Color(0, 0, 1, 0), 0.25), Color(1, 0, 0).lerp(Color(0, 0, 1), -1.0), Color(1, 0, 0).lerp(Color(0, 0, 1), 2.0))
print(Color(0.1, 0.2, 0.3, 0.4).lerp(Color(0.5, 0.6, 0.7, 0.8), 0.33))
print(Color(0.2, 0.5, 0.8, 0.5).lightened(0.25), Color(0.2, 0.5, 0.8, 0.5).lightened(-0.5))
print(Color(0.2, 0.5, 0.8, 0.5).darkened(0.25), Color(0.2, 0.5, 0.8, 0.5).darkened(-0.5))
print(Color(0.2, 0.5, 0.8, 0.5).inverted())
print(Color(1, 0, 0, 0.5).blend(Color(0, 0, 1, 0.5)), Color(1, 1, 1, 1).blend(Color(0, 0, 0, 0.5)), Color(0.5, 0.5, 0.5, 0).blend(Color(1, 0, 0, 0)))
print(Color(0.2, 0.4, 0.6, 0.3).blend(Color(0.5, 0.25, 0.75, 0.6)))
print(Color(0.5, 0.2, 0.8, 0.4).srgb_to_linear(), Color(0.5, 0.2, 0.8, 0.4).linear_to_srgb())
print(Color(0.02, 0.04045, 0.5, 0.3).srgb_to_linear(), Color(0.002, 0.0031308, 0.5, 0.3).linear_to_srgb())
print(Color(0.2, 0.5, 0.8, 0.5).get_luminance(), Color(1, 0, 0).get_luminance(), Color(0.1, 0.2, 0.3, 0.4).get_luminance())
print(Color(1.5, -0.5, 0.5, 2.0).clamp(), Color(1.5, -0.5, 0.5, 2.0).clamp(Color(0, 0, 0, 0), Color(0.75, 0.75, 0.75, 0.75)), Color(1.5, -0.5, 0.5, 2.0).clamp(Color(0.0, 0.0, 0.0, 0.5)))
print(Color(1234.5678, 0.000123456, 0.5, 1.0))
var original := Color(0.2, 0.4, 0.6, 0.8)
var alias := original
alias.r = 0.75
print(original, alias, original == Color(0.2, 0.4, 0.6, 0.8))
var base := Color(0.2, 0.4, 0.6, 0.8)
print(adjusted(base), base, base.get_luminance())
