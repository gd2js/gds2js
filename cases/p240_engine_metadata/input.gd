func run() -> void:
	var authors := Engine.get_author_info()
	print("authors:", typeof(authors), "|", authors.size(), "|", authors.has("lead_developers"), "|", authors.has("developers"), "|", authors.keys().has("founders"))
	var leads = authors["lead_developers"]
	var devs = authors["developers"]
	print("authors1:", typeof(leads), "|", leads.size(), "|", leads[0], "|", devs.size(), "|", devs[0], "|", devs[devs.size() - 1])
	var donors := Engine.get_donor_info()
	print("donors:", typeof(donors), "|", donors.size(), "|", donors.keys().has("gold_members"), "|", donors["patrons"].size(), "|", donors["platinum_sponsors"].size(), "|", donors["gold_sponsors"].size(), "|", donors["silver_sponsors"].size(), "|", donors["diamond_members"].size(), "|", donors["titanium_members"].size(), "|", donors["platinum_members"].size(), "|", donors["gold_members"].size())
	print("donors1:", donors["patrons"][0], "|", donors["platinum_sponsors"][0], "|", donors["gold_members"][donors["gold_members"].size() - 1])
	var copyright := Engine.get_copyright_info()
	print("copyright:", typeof(copyright), "|", copyright.size(), "|", typeof(copyright[0]), "|", copyright[0]["name"], "|", copyright[0]["parts"].size(), "|", copyright[0]["parts"][0]["files"][0], "|", copyright[0]["parts"][0]["copyright"].size(), "|", copyright[0]["parts"][0]["license"])
	print("copyright1:", copyright[1]["name"], "|", copyright[2]["name"], "|", copyright[2]["parts"].size(), "|", copyright[2]["parts"][0]["files"][0], "|", copyright[copyright.size() - 1]["name"])
	var licenses := Engine.get_license_info()
	print("licenses:", typeof(licenses), "|", licenses.size(), "|", licenses.has("Apache-2.0"), "|", licenses.has("Expat"), "|", licenses.has("Zlib"), "|", licenses.has("Missing"), "|", licenses["Expat"].length(), "|", licenses["Apache-2.0"].length(), "|", licenses["MPL-2.0"].length())
	print("license-expat:", licenses["Expat"].begins_with("Copyright (c) 2014-present Godot Engine contributors"), "|", licenses["Zlib"].length(), "|", licenses["Apache-2.0"].begins_with("Apache License\nVersion 2.0"))
	var text := Engine.get_license_text()
	print("license-text:", text.length(), "|", text.begins_with("Copyright (c) 2014-present Godot Engine contributors"), "|", text.contains("THE SOFTWARE IS PROVIDED \"AS IS\""))
	print(text)

run()
