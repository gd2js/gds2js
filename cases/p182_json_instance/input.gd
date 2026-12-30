func run() -> void:
	var j = JSON.new()
	print(typeof(j), "|", j.get_data(), "|", j.get_error_line(), "|", j.get_error_message(), "|", j.get_parsed_text())
	var e = j.parse('{"a": 1, "b": [true, "x"]}')
	print(e, "|", j.get_data(), "|", j.get_error_line(), "|", j.get_error_message(), "|", j.get_parsed_text())
	j.set_data([1, 2])
	print(j.get_data(), "|", j.data)
	var e2 = j.parse("[1, 2]", true)
	print(e2, "|", j.get_data(), "|", j.get_parsed_text())
	var bad = j.parse("{bad json")
	print(bad, "|", j.get_data(), "|", j.get_parsed_text(), "|", j.get_error_line(), "|", j.get_parsed_text().length())

run()
