func greet(name := "Godot", count := 2) -> String:
	return name.repeat(count)

func show_strings() -> void:
	print(r"\tchar=\"\\t\"")
	print("a\
	b")

print(greet(), "|", greet("A", 3))
show_strings()
