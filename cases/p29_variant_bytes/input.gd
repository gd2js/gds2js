var ai: Array[int] = [1, 2]
var af: Array[float] = [1.5, 0.1]
var astr: Array[String] = ["hé", "x"]
var ab: Array[bool] = [true, false]
var di: Dictionary[String, int] = {"a": 1, "bb": 2}
var dn: Dictionary[int, String] = {1: "one", 10: "ten"}
print(var_to_bytes(null))
print(var_to_bytes(true), "|", var_to_bytes(false))
print(var_to_bytes(42), "|", var_to_bytes(-7), "|", var_to_bytes(3000000000), "|", var_to_bytes(-3000000000))
print(var_to_bytes(0.1), "|", var_to_bytes(3.0), "|", var_to_bytes(1.5))
print(var_to_bytes("hé"), "|", var_to_bytes(""), "|", var_to_bytes("abcd"))
print(var_to_bytes(ai))
print(var_to_bytes(af))
print(var_to_bytes(astr))
print(var_to_bytes(ab))
print(var_to_bytes(di))
print(var_to_bytes(dn))
var e1: Array[int] = [1]
e1.clear()
print(var_to_bytes(e1))
print(bytes_to_var(var_to_bytes(42)), "|", typeof(bytes_to_var(var_to_bytes(42))))
print(bytes_to_var(var_to_bytes(0.1)), "|", bytes_to_var(var_to_bytes(1.5)), "|", bytes_to_var(var_to_bytes(3000000000)))
print(bytes_to_var(var_to_bytes("hé")), "|", bytes_to_var(var_to_bytes(true)), "|", bytes_to_var(var_to_bytes(null)), "|", typeof(bytes_to_var(var_to_bytes(null))))
print(bytes_to_var(var_to_bytes(ai)), "|", typeof(bytes_to_var(var_to_bytes(ai))))
print(bytes_to_var(var_to_bytes(af)), "|", bytes_to_var(var_to_bytes(astr)), "|", bytes_to_var(var_to_bytes(ab)))
print(bytes_to_var(var_to_bytes(di)), "|", typeof(bytes_to_var(var_to_bytes(di))))
print(bytes_to_var(var_to_bytes(dn)))
print(bytes_to_var(var_to_bytes(42) + PackedByteArray([1, 2, 3, 4])))
print(bytes_to_var(PackedByteArray([3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0])))
