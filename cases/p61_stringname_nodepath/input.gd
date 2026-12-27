var s: String = &"abc"
var sn: StringName = &"abc"
var ns: StringName = "def"
var np: NodePath = ^"a/b"
var np2: NodePath = "c/d"
print(&"a" == "a", "|", "a" == &"a", "|", &"a" == &"a", "|", &"a" + "b", "|", "x" + &"a")
print(&"abc".length(), "|", &"abc".to_upper(), "|", typeof(&"a"), "|", typeof(^"a"))
print(s, "|", sn, "|", ns, "|", np, "|", np2, "|", typeof(sn), "|", typeof(np))
print(&"a" is StringName, "|", ^"a" is NodePath, "|", sn is StringName)
