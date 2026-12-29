enum { A, B, C = 5 }
print(A, B, C)
var d := {key = "value", other = "two"}
print(d["key"], "|", d["other"], "|", d.has("key"), "|", d.has("other"))
var v: Variant = 1
print(v is int, v is not int, v is not String)
class Base:
	var x := 1
class Child extends Base:
	var y := 2
var c := Child.new()
print(c is Base, c is not Base)
