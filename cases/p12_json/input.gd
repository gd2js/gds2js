var d: Dictionary[String, int] = {"b": 2, "a": 1}
var text := JSON.stringify(d)
print(text)
var parsed: Variant = JSON.parse_string(text)
print(parsed)
print(JSON.parse_string("{\"n\":null,\"f\":1.5}"))
