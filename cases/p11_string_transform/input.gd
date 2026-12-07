var s := "  hello world  "
print("left=", s.left(5), ",", s.right(5))
print("pad=", "x".lpad(3, "-"), ",", "x".rpad(3, "-"))
print("strip=", s.strip_edges(), ",", s.strip_edges(false, true))
print("chars=", "xxhellox".lstrip("x"), ",", "xxhellox".rstrip("x"))
print("misc=", "ab".repeat(3), ",", "abc".reverse(), ",", "a.b.c".trim_prefix("a."), ",", "a.b.c".trim_suffix(".c"))
