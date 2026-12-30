func show_dict(d: Dictionary[String, int]) -> void:
	print("dict=", d, "|space=", Time.get_datetime_string_from_datetime_dict(d, true), "|T=", Time.get_datetime_string_from_datetime_dict(d, false))

func run() -> void:
	for s in ["2024-02-29T12:34:56", "2024-02-29 12:34:56", "2024-02-29", "12:34:56", "2024-2-9T1:2:3", "", "1970-01-01T00:00:00", "1969-12-31T23:59:59", "2024-02-29T12:34:56.789", "2024-02-29T12:34:56Z"]:
		print("str=", s, "|unix=", Time.get_unix_time_from_datetime_string(s), "|dict0=", Time.get_datetime_dict_from_datetime_string(s, false), "|dict1=", Time.get_datetime_dict_from_datetime_string(s, true))
	show_dict({"year": 2024, "month": 2, "day": 29, "hour": 12, "minute": 34, "second": 56})
	show_dict({"year": 2024, "month": 2, "day": 9})
	show_dict({"year": 2024, "month": 2, "day": 9, "hour": 1, "minute": 2})
	show_dict({"year": 1970, "month": 1, "day": 1, "hour": 0, "minute": 0, "second": 0})
	show_dict({"year": 2024})
	show_dict({"year": 1969, "month": 12, "day": 31, "hour": 23, "minute": 59, "second": 59})
	for m in [0, 480, -480, 345, -345, 1440, -1440, 1, -1, 59, -59, 100000, -100000]:
		print("off:", m, "=", Time.get_offset_string_from_offset_minutes(m))

run()
