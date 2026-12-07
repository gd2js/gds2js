var s := "abcabc"
print("begins=", s.begins_with("abc"), ",", s.begins_with("bc"))
print("ends=", s.ends_with("abc"), ",", s.ends_with("ab"))
print("count=", s.count("a"), ",", s.countn("A"))
print("rfind=", s.rfind("a"), ",", s.rfindn("B"))
print("slice=", s.get_slice("b", 1), ",", s.get_slice_count("b"))
