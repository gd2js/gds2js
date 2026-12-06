var neg_i: int = -7
var neg_f: float = -7.5

print("abs_i=", abs(neg_i), " abs_f=", abs(neg_f))
print("sign_i=", sign(neg_i), ",", sign(0), ",", sign(7))
print("sign_f=", sign(neg_f), ",", sign(0.0), ",", sign(2.5))
print("floor=", floor(2.7), ",", floor(-2.7))
print("ceil=", ceil(2.1), ",", ceil(-2.1))
print("round=", round(2.5), ",", round(-2.5))
print("clamp_i=", clamp(15, 0, 10), ",", clamp(-5, 0, 10))
print("clamp_f=", clamp(15.5, 0.0, 10.0), ",", clamp(-5.5, 0.0, 10.0))
print("min_i=", min(3, 7), " max_i=", max(3, 7))
print("min_f=", min(3.5, 7.5), " max_f=", max(3.5, 7.5))
print("pow=", pow(2.0, 10.0), " sqrt=", sqrt(9.0))
print("lerp=", lerp(0.0, 10.0, 0.25))
print("deg=", deg_to_rad(180.0), " rad=", rad_to_deg(3.141592653589793))
print("snapped=", snapped(2.3, 0.5), ",", snapped(-2.3, 0.5))
print("types=", typeof(abs(neg_i)), ",", typeof(abs(neg_f)), ",", typeof(floor(2.7)), ",", typeof(sign(2.5)))
