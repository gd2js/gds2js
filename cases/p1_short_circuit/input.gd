func t() -> bool:
	print("T")
	return true

func f() -> bool:
	print("F")
	return false

print(false and t())
print(true or f())
print(true and t())
