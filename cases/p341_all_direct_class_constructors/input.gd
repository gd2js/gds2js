func run() -> void:
	var style = StyleBoxFlat.new()
	var mesh = ArrayMesh.new()
	var key = InputEventKey.new()
	var theme = Theme.new()
	var anim = Animation.new()
	var btn = BaseButton.new()
	var box = BoxContainer.new()
	var ray = RayCast2D.new()
	var inst = MeshInstance2D.new()
	print("classes:", style.get_class(), "|", mesh.get_class(), "|", key.get_class(), "|", theme.get_class(), "|", anim.get_class(), "|", btn.get_class(), "|", box.get_class(), "|", ray.get_class(), "|", inst.get_class())
	print("hierarchy:", style.is_class("StyleBox"), "|", style.is_class("Resource"), "|", style.is_class("RefCounted"), "|", style.is_class("Node"), "|", mesh.is_class("Mesh"), "|", key.is_class("InputEventWithModifiers"), "|", key.is_class("InputEvent"), "|", anim.is_class("Resource"), "|", btn.is_class("Control"), "|", btn.is_class("BaseButton"), "|", box.is_class("Container"), "|", ray.is_class("Node2D"), "|", inst.is_class("Node2D"))
	style.bg_color = Color(1, 0, 0, 1)
	key.keycode = 65
	mesh.resource_name = "MeshRes"
	theme.default_font_size = 18
	print("props:", style.bg_color, "|", key.keycode, "|", mesh.resource_name, "|", theme.default_font_size)
	theme.set_meta("tag", "v")
	print("meta:", theme.get_meta("tag"), "|", theme.has_meta("tag"), "|", theme.get_meta("missing", "fallback"))
	print("object:", style.to_string().length() > 0, "|", style.has_method("get_class"), "|", style.get_instance_id() == style.get_instance_id())
	btn.free()
	box.free()
	ray.free()
	inst.free()

run()
