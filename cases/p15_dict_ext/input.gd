var d: Dictionary[String, int] = {"a": 1, "b": 2}
print("goa:", d.get_or_add("a", 9), d.get_or_add("c", 5), d)
var d2: Dictionary[String, int] = {"b": 20, "d": 4}
var m := d.merged(d2)
print("merged:", m, " orig:", d, " overwrite:", d.merged(d2, true))
var d3: Dictionary[String, int] = {"a": 1, "b": 2, "c": 5}
print("equal:", d.recursive_equal(d3, 5), d.recursive_equal(d3, 0))
var d4: Dictionary[String, int] = {"a": 2, "b": 2, "c": 5}
var d5: Dictionary[String, int] = {"a": 1}
print("equal2:", d.recursive_equal(d4, 5), d.recursive_equal(d5, 5))
var dd := d.duplicate_deep()
print("dupdeep:", dd, dd.recursive_equal(d, 5))
print("goa2:", dd.get_or_add("z", 9), d.has("z"), dd)
var dd1 := d.duplicate_deep(2)
print("dupdeep2:", dd1)
