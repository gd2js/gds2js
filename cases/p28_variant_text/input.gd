var ai: Array[int] = [1, 2]
var af: Array[float] = [1.5, 2.0, 0.1]
var astr: Array[String] = ["x", "a\"b\\c"]
var ab: Array[bool] = [true, false]
var di: Dictionary[String, int] = {"b": 2, "a": 1}
var df: Dictionary[String, float] = {"a": 1.5, "b": 2.0}
var dn: Dictionary[int, String] = {10: "ten", 2: "two", 1: "one"}
print(var_to_str(null), "|", var_to_str(true), "|", var_to_str(false))
print(var_to_str(42), "|", var_to_str(-7), "|", var_to_str(1.5), "|", var_to_str(2.0), "|", var_to_str(0.1), "|", var_to_str(1.0 / 3.0))
print(var_to_str(100.0), "|", var_to_str(100000000000000000000.0), "|", var_to_str(0.0000001), "|", var_to_str(0.0001), "|", var_to_str(123456789012345.0), "|", var_to_str(1234567890123456.0))
print(var_to_str("hi"), "|", var_to_str("line1\nline2 \"q\" \\ sl"))
print(var_to_str(ai), "|", var_to_str(af), "|", var_to_str(astr), "|", var_to_str(ab))
print(var_to_str(di))
print(var_to_str(df))
print(var_to_str(dn))
var e1: Array[int] = [1]
e1.clear()
print(var_to_str(e1))
var ed: Dictionary[String, int] = {"a": 1}
ed.erase("a")
print(var_to_str(ed))
print(var_to_str("") != "", var_to_str(INF), var_to_str(-INF), var_to_str(NAN))
print(str_to_var(var_to_str(42)), "|", typeof(str_to_var("42")), "|", typeof(str_to_var("1.5")), "|", typeof(str_to_var("true")), "|", typeof(str_to_var("null")))
print(str_to_var("[1, 2, 3]"), "|", typeof(str_to_var("[1, 2, 3]")), "|", str_to_var("[\"a\", 2.5, false, null]"))
print(str_to_var("{\n\"a\": 1,\n\"b\": [true, null]\n}"), "|", typeof(str_to_var("{\"a\": 1}")))
print(str_to_var("Array[int]([1, 2])"), "|", str_to_var("Dictionary[String, int]({\n\"x\": 5\n})"))
print(str_to_var("bad"), "|", str_to_var(""), "|", str_to_var("[1, 2"), "|", str_to_var("42 extra"))
print(str_to_var("\"hi\""), "|", typeof(str_to_var("\"hi\"")))
