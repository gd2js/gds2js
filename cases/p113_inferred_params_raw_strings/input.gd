func greet(name := "Godot", count := 2) -> String:
	return name.repeat(count)

print(greet(), "|", greet("A", 3))
print(r"\tchar=\"\\t\"")
print("a\
b")
