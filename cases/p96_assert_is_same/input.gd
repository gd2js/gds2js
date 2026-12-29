var t: Variant = 1
assert(t, "truthy variant")
assert(true, "bool")
var f: Variant = true
assert(f)
print("assert ok")
print(is_same("a", "a"), "|", is_same(&"a", &"a"), "|", is_same(^"a", ^"a"), "|", is_same("a", &"a"), "|", is_same(&"a", ^"a"))
