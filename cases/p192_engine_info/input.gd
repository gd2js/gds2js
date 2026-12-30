func run() -> void:
	var info := Engine.get_version_info()
	print("version:", info)
	print("keys:", info.keys(), "|types:", typeof(info["major"]), typeof(info["status"]), typeof(info["hash"]), typeof(info["string"]))
	print("fields:", info["major"], "|", info["minor"], "|", info["patch"], "|", info["hex"], "|", info["status"], "|", info["build"], "|", info["hash"], "|", info["timestamp"], "|", info["string"])
	print("state:", Engine.is_in_physics_frame(), "|", Engine.get_write_movie_path() == "")

run()
