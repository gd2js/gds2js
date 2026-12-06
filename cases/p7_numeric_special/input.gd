var zero: float = 0.0
var nan: float = zero / zero
var inf: float = 1.0 / zero
var neg_inf: float = -1.0 / zero

print("nan=", nan, " inf=", inf, " neg_inf=", neg_inf)
print("is_nan=", is_nan(nan), ",", is_nan(1.0))
print("is_inf=", is_inf(inf), ",", is_inf(neg_inf), ",", is_inf(nan))
