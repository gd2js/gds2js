func run() -> void:
	var video := OS.get_video_adapter_driver_info()
	print("video:", typeof(video), "|", video.size(), "|", video.size() > 0)
	var certs := OS.get_system_ca_certificates()
	print("certs:", typeof(certs), "|", certs.length() > 100, "|", certs.contains("BEGIN CERTIFICATE"))
	var info := OS.get_memory_info()
	print("meminfo:", typeof(info), "|", info.size(), "|", info.has("physical"), "|", info.has("free"), "|", info.has("available"), "|", info.has("stack"))
	for key in ["physical", "free", "available", "stack"]:
		print(key, ":", typeof(info[key]), "|", info[key] > 0)

run()
