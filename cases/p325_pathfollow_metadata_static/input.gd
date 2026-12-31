func run() -> void:
	for mode in range(5):
		var t = Transform3D(Basis(), Vector3(1, 2, 3))
		t.basis = Basis(Vector3(0, 1, 0), 0.75) * Basis(Vector3(1, 0, 0), 0.25)
		var r = ClassDB.class_call_static("PathFollow3D", "correct_posture", t, mode)
		print("m", mode, ":", r)
		var t2 = Transform3D(Basis(), Vector3(0, 0, 0))
		t2.basis = Basis(Vector3(1, 0, 0), 0.25) * Basis(Vector3(0, 0, 1), 0.5)
		print("b", mode, ":", ClassDB.class_call_static("PathFollow3D", "correct_posture", t2, mode))
	var incs = ClassDB.class_call_static("ShaderIncludeDB", "list_built_in_include_files")
	print("inc:", incs.size(), "|", ClassDB.class_call_static("ShaderIncludeDB", "has_built_in_include_file", "canvas_sdf.gdshaderinc"), "|", ClassDB.class_call_static("ShaderIncludeDB", "get_built_in_include_file", "canvas_sdf.gdshaderinc").length())
	print("meta:", ClassDB.class_has_method("PathFollow3D", "correct_posture", false), "|", ClassDB.class_get_property_list("AimModifier3D", true).size() > 0, "|", ClassDB.class_get_method_list("SkeletonModification2D", true).size() > 0, "|", ClassDB.class_get_property_list("NativeMenu", true).size() > 0, "|", ClassDB.class_get_method_list("TreeItem", true).size() > 0, "|", ClassDB.class_has_method("ShaderIncludeDB", "has_built_in_include_file", false), "|", ClassDB.class_get_property_list("UPNPDevice", true).size() > 0, "|", ClassDB.class_get_method_list("StreamPeerTLS", true).size() > 0)

run()
