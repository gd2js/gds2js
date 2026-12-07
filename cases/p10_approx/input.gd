print("finite=", is_finite(1.0), ",", is_finite(INF), ",", is_finite(NAN))
print("equal=", is_equal_approx(1.0, 1.000001), ",", is_equal_approx(1.0, 1.1))
print("zero=", is_zero_approx(0.0), ",", is_zero_approx(0.000001), ",", is_zero_approx(0.1))
