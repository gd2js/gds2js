var strs: Array[String] = ["a", "b", "c"]
print("{0} {1} {2}".format(strs))
print("{} {} {}".format(strs, "{}"))
print("[{_}]".format(strs, "[{_}]"))
var ints: Array[int] = [2, -7]
print("int {0} {1}".format(ints))
var floats: Array[float] = [0.1, 2.0, -1.5, 1000000.0]
print("{0} {1} {2} {3}".format(floats))
var bools: Array[bool] = [true, false]
print("{0} {1}".format(bools))
var names: Dictionary[String, String] = {"name": "Bob", "city": "Tokyo"}
print("hi {name} in {city} / {name}".format(names))
var nums: Dictionary[String, int] = {"x": 7, "y": 30}
print("{x}/{y} no {z}".format(nums))
var fnums: Dictionary[String, float] = {"v": 2.5, "w": 2.0}
print("{v}|{w}".format(fnums))
var keys: Dictionary[int, String] = {0: "zero", 1: "one"}
print("{0}-{1}".format(keys))
print("custom {a}".format(names, "[{_}]"))
var n: Array[String] = ["z"]
print("{0}".format(n), "|", "{0}".format(n, "{}"))
print("no placeholder".format(strs))
