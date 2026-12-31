func showm(cls: String, method: String, noinherit: bool) -> void:
	var arr = ClassDB.class_get_method_list(cls, noinherit)
	var found = false
	for item in arr:
		if item["name"] == method:
			found = true
			print("m:", cls, ".", method, "|", noinherit, "|", item["args"].size(), "|", item["default_args"].size(), "|", item["flags"], "|", item["return"]["type"], "|", item["return"]["class_name"])
	if not found:
		print("m:", cls, ".", method, "|", noinherit, "|missing")

func showp(cls: String, prop: String, noinherit: bool) -> void:
	var arr = ClassDB.class_get_property_list(cls, noinherit)
	var found = false
	for item in arr:
		if item["name"] == prop:
			found = true
			print("p:", cls, ".", prop, "|", noinherit, "|", item["type"], "|", item["hint"], "|", item["hint_string"], "|", item["usage"], "|", item["class_name"])
	if not found:
		print("p:", cls, ".", prop, "|", noinherit, "|missing")

func run() -> void:
	print("parents:", ClassDB.get_parent_class("Node3D"), "|", ClassDB.get_parent_class("Sprite2D"), "|", ClassDB.get_parent_class("Camera2D"), "|", ClassDB.get_parent_class("Tween"), "|", ClassDB.get_parent_class("Timer"))
	showm("Node3D", "look_at", false)
	showm("Node3D", "translate", false)
	showm("Node3D", "rotate_y", false)
	showp("Node3D", "position", false)
	showp("Node3D", "rotation_degrees", false)
	print("n3d:", ClassDB.class_get_property_getter("Node3D", "position"), "|", ClassDB.class_get_property_setter("Node3D", "position"), "|", ClassDB.class_get_property_default_value("Node3D", "visible"))
	showm("Sprite2D", "set_texture", false)
	showm("Sprite2D", "get_rect", false)
	showp("Sprite2D", "centered", false)
	showp("Sprite2D", "offset", false)
	print("spr:", ClassDB.class_get_property_default_value("Sprite2D", "centered"), "|", ClassDB.class_get_property_getter("Sprite2D", "offset"))
	showm("Camera2D", "make_current", false)
	showm("Camera2D", "get_screen_center_position", false)
	showp("Camera2D", "zoom", false)
	showp("Camera2D", "position_smoothing_enabled", false)
	print("cam2:", ClassDB.class_get_enum_constants("Camera2D", "AnchorMode", true), "|", ClassDB.class_has_enum("Camera2D", "AnchorMode", true))
	showm("Camera3D", "project_ray_normal", false)
	showm("Camera3D", "unproject_position", false)
	showp("Camera3D", "fov", false)
	showp("Camera3D", "projection", false)
	print("cam3:", ClassDB.class_get_integer_constant("Camera3D", "PROJECTION_PERSPECTIVE"), "|", ClassDB.class_get_enum_constants("Camera3D", "ProjectionType", true), "|", ClassDB.class_get_integer_constant_enum("Camera3D", "PROJECTION_ORTHOGONAL"))
	showm("AudioStreamPlayer", "play", false)
	showm("AudioStreamPlayer", "stop", false)
	showp("AudioStreamPlayer", "volume_db", false)
	showp("AudioStreamPlayer", "autoplay", false)
	showm("Timer", "start", false)
	showm("Timer", "stop", false)
	showp("Timer", "wait_time", false)
	showp("Timer", "one_shot", false)
	print("timer:", ClassDB.class_has_signal("Timer", "timeout"), "|", ClassDB.class_get_signal("Timer", "timeout")["args"].size(), "|", ClassDB.class_get_property_default_value("Timer", "wait_time"))
	showm("Tween", "tween_property", false)
	showm("Tween", "tween_interval", false)
	print("tween:", ClassDB.class_get_enum_constants("Tween", "TransitionType", true), "|", ClassDB.class_has_enum("Tween", "EaseType", true), "|", ClassDB.is_class_enum_bitfield("Tween", "TweenProcessMode"))
	showm("SceneTree", "change_scene_to_file", false)
	showm("SceneTree", "quit", false)
	showp("SceneTree", "root", false)
	showp("SceneTree", "paused", false)
	showm("AnimationPlayer", "play", false)
	showm("AnimationPlayer", "seek", false)
	showp("AnimationPlayer", "current_animation", false)
	showp("AnimationPlayer", "speed_scale", false)
	showm("Area2D", "get_overlapping_bodies", false)
	showm("Area2D", "set_monitoring", false)
	showp("Area2D", "monitoring", false)
	showp("Area2D", "gravity_space_override", false)
	showm("CharacterBody2D", "move_and_slide", false)
	showm("CharacterBody2D", "is_on_floor", false)
	showp("CharacterBody2D", "velocity", false)
	showp("CharacterBody2D", "floor_stop_on_slope", false)
	showm("CollisionShape2D", "set_shape", false)
	showm("CollisionShape2D", "set_disabled", false)
	showp("CollisionShape2D", "disabled", false)
	showp("CollisionShape2D", "one_way_collision", false)
	showm("CanvasLayer", "set_layer", false)
	showm("CanvasLayer", "get_layer", false)
	showp("CanvasLayer", "layer", false)
	showp("CanvasLayer", "visible", false)

run()
