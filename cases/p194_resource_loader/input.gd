func run() -> void:
	var base := "res://tmp/p4-res/p194_resource_loader/"
	print("exists:", ResourceLoader.exists(base + "script.gd"), "|", ResourceLoader.exists(base + "data.json"), "|", ResourceLoader.exists(base + "note.txt"), "|", ResourceLoader.exists(base + "shader.gdshader"), "|", ResourceLoader.exists(base + "resource.tres"), "|", ResourceLoader.exists(base + "missing.gd"))
	print("script:", ResourceLoader.exists(base + "script.gd", "Script"), "|", ResourceLoader.exists(base + "script.gd", "Resource"), "|", ResourceLoader.exists(base + "script.gd", "TextFile"))
	print("json:", ResourceLoader.exists(base + "data.json", "JSON"), "|", ResourceLoader.exists(base + "data.json", "Resource"), "|", ResourceLoader.exists(base + "data.json", "TextFile"))
	print("tres:", ResourceLoader.exists(base + "resource.tres", "Resource"), "|", ResourceLoader.exists(base + "resource.tres", "NoSuchType"), "|", ResourceLoader.exists(base + "note.txt", "TextFile"))
	print("cached:", ResourceLoader.has_cached(base + "script.gd"), "|", ResourceLoader.has_cached(base + "missing.tres"))
	print("ext-all:", ResourceLoader.get_recognized_extensions_for_type(""))
	print("ext-script:", ResourceLoader.get_recognized_extensions_for_type("Script"))
	print("ext-json:", ResourceLoader.get_recognized_extensions_for_type("JSON"))
	print("ext-scene:", ResourceLoader.get_recognized_extensions_for_type("PackedScene"))
	print("ext-tex:", ResourceLoader.get_recognized_extensions_for_type("Texture2D"))
	print("ext-shader:", ResourceLoader.get_recognized_extensions_for_type("Shader"))
	print("ext-other:", ResourceLoader.get_recognized_extensions_for_type("NoSuchType"))

run()
