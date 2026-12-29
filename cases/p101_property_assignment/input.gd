class Person:
	var _name := ""
	func get_name() -> String:
		return _name
	func set_name(value: String) -> void:
		_name = value
	var name: String: get = get_name, set = set_name
	var upper: get = get_upper
	func get_upper() -> String:
		return _name.to_upper()

var _v := 0
func get_v() -> int:
	return _v + 1
func set_v(value: int) -> void:
	_v = value * 2
var v: get = get_v, set = set_v

func run() -> void:
	var p := Person.new()
	p.name = "alice"
	print(p.name, p.upper)
	v = 5
	print(v, _v)

run()
