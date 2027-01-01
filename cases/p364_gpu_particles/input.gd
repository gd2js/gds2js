func run() -> void:
	Engine.set_print_error_messages(false)
	print("=== GPUParticles2D")
	var p = GPUParticles2D.new()
	print("g2-consts:", GPUParticles2D.DRAW_ORDER_INDEX, "|", GPUParticles2D.DRAW_ORDER_LIFETIME, "|", GPUParticles2D.DRAW_ORDER_REVERSE_LIFETIME, "|", GPUParticles2D.EMIT_FLAG_POSITION, "|", GPUParticles2D.EMIT_FLAG_ROTATION_SCALE, "|", GPUParticles2D.EMIT_FLAG_VELOCITY, "|", GPUParticles2D.EMIT_FLAG_COLOR, "|", GPUParticles2D.EMIT_FLAG_CUSTOM)
	print("g2-class:", p.get_class(), "|", p.is_class("GPUParticles2D"), "|", p.is_class("Node2D"), "|", p.is_class("CanvasItem"), "|", p.is_class("Node"), "|", p.has_method("set_process_material"), "|", p.has_method("capture_rect"), "|", p.has_method("nope"))
	print("g2-sig:", p.has_signal("finished"), "|", p.has_signal("timeout"))
	var hits = [0]
	var cb = func(): hits[0] += 1
	print("g2-sig1:", p.connect("finished", cb), "|", p.is_connected("finished", cb), "|", p.has_connections("finished"))
	p.emit_signal("finished")
	p.disconnect("finished", cb)
	p.emit_signal("finished")
	print("g2-sig2:", hits[0], "|", p.is_connected("finished", cb), "|", p.has_connections("finished"))
	print("g2-defaults1:", p.emitting, "|", p.amount, "|", p.amount_ratio, "|", p.sub_emitter, "|", p.texture == null, "|", p.lifetime, "|", p.interp_to_end, "|", p.one_shot, "|", p.preprocess, "|", p.speed_scale, "|", p.explosiveness, "|", p.randomness, "|", p.use_fixed_seed, "|", p.fixed_fps, "|", p.interpolate, "|", p.fract_delta, "|", p.collision_base_size, "|", p.visibility_rect, "|", p.local_coords, "|", p.draw_order, "|", p.trail_enabled, "|", p.trail_lifetime, "|", p.trail_sections, "|", p.trail_section_subdivisions, "|", p.process_material == null, "|", p.capture_rect())
	print("g2-defaults2:", p.get_amount(), "|", p.get_lifetime(), "|", p.get_one_shot(), "|", p.get_pre_process_time(), "|", p.get_explosiveness_ratio(), "|", p.get_randomness_ratio(), "|", p.get_visibility_rect(), "|", p.get_use_local_coordinates(), "|", p.get_fixed_fps(), "|", p.get_fractional_delta(), "|", p.get_interpolate(), "|", p.get_process_material() == null, "|", p.get_speed_scale(), "|", p.get_collision_base_size(), "|", p.get_interp_to_end(), "|", p.get_draw_order(), "|", p.get_texture() == null, "|", p.get_sub_emitter(), "|", p.get_trail_lifetime(), "|", p.is_trail_enabled(), "|", p.get_trail_sections(), "|", p.get_trail_section_subdivisions(), "|", p.get_amount_ratio(), "|", p.get_use_fixed_seed(), "|", p.get_seed() == p.seed, "|", p.is_emitting())
	p.position = Vector2(5, 6)
	p.visible = false
	print("g2-inherit:", p.position, "|", p.visible, "|", p.get_position(), "|", p.is_visible())
	p.position = Vector2(0, 0)
	p.visible = true
	var rect = Rect2(1, 2, 3, 4)
	var tex = GradientTexture2D.new()
	var mat = ParticleProcessMaterial.new()
	p.emitting = false
	p.amount = 12
	p.amount_ratio = 0.5
	p.sub_emitter = NodePath("Other/Particles")
	p.texture = tex
	p.lifetime = 2.5
	p.interp_to_end = 0.75
	p.one_shot = true
	p.preprocess = 0.5
	p.speed_scale = 1.5
	p.explosiveness = 0.35
	p.randomness = 0.2
	p.use_fixed_seed = true
	p.seed = 123456
	p.fixed_fps = 60
	p.interpolate = false
	p.fract_delta = false
	p.collision_base_size = 2.5
	p.visibility_rect = rect
	p.local_coords = true
	p.draw_order = GPUParticles2D.DRAW_ORDER_REVERSE_LIFETIME
	p.trail_enabled = true
	p.trail_lifetime = 1.25
	p.trail_sections = 4
	p.trail_section_subdivisions = 2
	p.process_material = mat
	print("g2-set1:", p.emitting, "|", p.amount, "|", p.amount_ratio, "|", p.sub_emitter, "|", p.texture == tex, "|", p.lifetime, "|", p.interp_to_end, "|", p.one_shot, "|", p.preprocess, "|", p.speed_scale, "|", p.explosiveness, "|", p.randomness, "|", p.use_fixed_seed, "|", p.seed, "|", p.fixed_fps, "|", p.interpolate, "|", p.fract_delta, "|", p.collision_base_size, "|", p.visibility_rect, "|", p.local_coords, "|", p.draw_order, "|", p.trail_enabled, "|", p.trail_lifetime, "|", p.trail_sections, "|", p.trail_section_subdivisions, "|", p.process_material == mat)
	print("g2-set2:", p.get_texture() == tex, "|", p.get_process_material() == mat, "|", p.process_material.get_class(), "|", p.get_visibility_rect() == rect, "|", p.get_sub_emitter() == NodePath("Other/Particles"), "|", p.get_sub_emitter(), "|", p.is_trail_enabled(), "|", p.get_trail_lifetime(), "|", p.get_trail_sections(), "|", p.get_trail_section_subdivisions(), "|", p.get_amount_ratio(), "|", p.get_interp_to_end())
	print("g2-set3:", p.get_amount(), "|", p.get_lifetime(), "|", p.get_one_shot(), "|", p.get_pre_process_time(), "|", p.get_explosiveness_ratio(), "|", p.get_randomness_ratio(), "|", p.get_use_local_coordinates(), "|", p.get_fixed_fps(), "|", p.get_fractional_delta(), "|", p.get_interpolate(), "|", p.get_speed_scale(), "|", p.get_collision_base_size(), "|", p.get_draw_order(), "|", p.get_seed(), "|", p.get_use_fixed_seed())
	var rcopy = p.visibility_rect
	rcopy.size = Vector2(9, 9)
	print("g2-copy:", p.visibility_rect)
	p.set_amount(0)
	p.set_amount(-5)
	p.set_lifetime(0)
	p.set_lifetime(-2)
	print("g2-ignore:", p.amount, "|", p.lifetime)
	p.set_amount(13.9)
	p.set_lifetime(3.5)
	p.set_interp_to_end(-1.0)
	print("g2-clamp1:", p.amount, "|", p.lifetime, "|", p.interp_to_end)
	p.set_interp_to_end(2.0)
	p.set_amount_ratio(0.3333333)
	p.set_trail_lifetime(0.15)
	print("g2-clamp2:", p.interp_to_end, "|", p.amount_ratio, "|", p.trail_lifetime)
	p.set_amount_ratio(0.5)
	p.set_trail_lifetime(1.25)
	p.set_visibility_rect(Rect2(1, 2, 3, 4))
	p.set_texture(tex)
	p.set_process_material(mat)
	p.set_sub_emitter(NodePath("Other/Particles"))
	p.set_use_fixed_seed(true)
	p.set_draw_order(GPUParticles2D.DRAW_ORDER_REVERSE_LIFETIME)
	p.set_fixed_fps(60)
	p.set_collision_base_size(2.5)
	p.set_speed_scale(1.5)
	p.set_interp_to_end(0.75)
	p.set_pre_process_time(0.5)
	p.set_explosiveness_ratio(0.35)
	p.set_randomness_ratio(0.2)
	p.set_interpolate(false)
	p.set_fractional_delta(false)
	p.set_use_local_coordinates(true)
	p.set_fixed_fps(31.9)
	p.set_draw_order(-1)
	p.set_seed(-1)
	print("g2-set4:", p.fixed_fps, "|", p.draw_order, "|", p.seed, "|", p.get_fixed_fps(), "|", p.get_draw_order(), "|", p.get_seed())
	p.set_draw_order(GPUParticles2D.DRAW_ORDER_REVERSE_LIFETIME)
	p.set_seed(123456)
	p.set_fixed_fps(60)
	p.emit_particle(Transform2D(), Vector2(1, 2), Color(1, 0, 0, 1), Color(1, 1, 1, 1), GPUParticles2D.EMIT_FLAG_POSITION)
	p.request_particles_process(0.5)
	var r = GPUParticles2D.new()
	r.set_seed(777)
	r.set_emitting(false)
	r.set_use_fixed_seed(true)
	r.restart(false)
	print("g2-restart1:", r.seed, "|", r.emitting)
	r.restart(true)
	print("g2-restart2:", r.seed, "|", r.emitting)
	r.set_use_fixed_seed(false)
	var before = r.seed
	r.restart(false)
	print("g2-restart3:", r.seed != before, "|", r.emitting)
	r.restart(true)
	print("g2-restart4:", r.get_seed() == r.seed, "|", r.emitting)
	r.free()
	var d2 = GPUParticles2D.new()
	d2.amount = 12
	d2.amount_ratio = 0.5
	d2.lifetime = 2.5
	d2.speed_scale = 1.5
	d2.interp_to_end = 0.75
	d2.use_fixed_seed = true
	d2.seed = 123456
	d2.fixed_fps = 60
	d2.interpolate = false
	d2.fract_delta = false
	d2.collision_base_size = 2.5
	d2.visibility_rect = rect
	d2.local_coords = true
	d2.draw_order = 2
	d2.trail_enabled = true
	d2.trail_lifetime = 1.25
	d2.trail_sections = 4
	d2.trail_section_subdivisions = 2
	d2.sub_emitter = NodePath("Other/Particles")
	d2.texture = tex
	d2.process_material = mat
	var dd2 = d2.duplicate()
	print("g2-dup:", dd2.amount, "|", dd2.amount_ratio, "|", dd2.lifetime, "|", dd2.speed_scale, "|", dd2.interp_to_end, "|", dd2.use_fixed_seed, "|", dd2.seed, "|", dd2.fixed_fps, "|", dd2.interpolate, "|", dd2.fract_delta, "|", dd2.collision_base_size, "|", dd2.visibility_rect == rect, "|", dd2.local_coords, "|", dd2.draw_order, "|", dd2.trail_enabled, "|", dd2.trail_lifetime, "|", dd2.trail_sections, "|", dd2.trail_section_subdivisions, "|", dd2.sub_emitter, "|", dd2.texture == tex, "|", dd2.process_material == mat)
	d2.free()
	dd2.free()
	p.free()
	print("=== GPUParticles3D")
	var q = GPUParticles3D.new()
	print("g3-consts:", GPUParticles3D.DRAW_ORDER_INDEX, "|", GPUParticles3D.DRAW_ORDER_LIFETIME, "|", GPUParticles3D.DRAW_ORDER_REVERSE_LIFETIME, "|", GPUParticles3D.DRAW_ORDER_VIEW_DEPTH, "|", GPUParticles3D.EMIT_FLAG_POSITION, "|", GPUParticles3D.EMIT_FLAG_ROTATION_SCALE, "|", GPUParticles3D.EMIT_FLAG_VELOCITY, "|", GPUParticles3D.EMIT_FLAG_COLOR, "|", GPUParticles3D.EMIT_FLAG_CUSTOM, "|", GPUParticles3D.MAX_DRAW_PASSES, "|", GPUParticles3D.TRANSFORM_ALIGN_DISABLED, "|", GPUParticles3D.TRANSFORM_ALIGN_Z_BILLBOARD, "|", GPUParticles3D.TRANSFORM_ALIGN_Y_TO_VELOCITY, "|", GPUParticles3D.TRANSFORM_ALIGN_Z_BILLBOARD_Y_TO_VELOCITY)
	print("g3-class:", q.get_class(), "|", q.is_class("GPUParticles3D"), "|", q.is_class("GeometryInstance3D"), "|", q.is_class("VisualInstance3D"), "|", q.is_class("Node3D"), "|", q.is_class("Node"), "|", q.has_method("set_draw_pass_mesh"), "|", q.has_method("set_skin"), "|", q.has_method("nope"))
	print("g3-sig:", q.has_signal("finished"), "|", q.has_signal("timeout"))
	var hits3 = [0]
	var cb3 = func(): hits3[0] += 1
	print("g3-sig1:", q.connect("finished", cb3), "|", q.is_connected("finished", cb3), "|", q.has_connections("finished"))
	q.emit_signal("finished")
	q.disconnect("finished", cb3)
	q.emit_signal("finished")
	print("g3-sig2:", hits3[0], "|", q.is_connected("finished", cb3), "|", q.has_connections("finished"))
	print("g3-defaults1:", q.emitting, "|", q.amount, "|", q.amount_ratio, "|", q.sub_emitter, "|", q.lifetime, "|", q.interp_to_end, "|", q.one_shot, "|", q.preprocess, "|", q.speed_scale, "|", q.explosiveness, "|", q.randomness, "|", q.use_fixed_seed, "|", q.fixed_fps, "|", q.interpolate, "|", q.fract_delta, "|", q.collision_base_size, "|", q.visibility_aabb, "|", q.local_coords, "|", q.draw_order, "|", q.transform_align, "|", q.trail_enabled, "|", q.trail_lifetime, "|", q.process_material == null, "|", q.draw_passes, "|", q.draw_pass_1 == null, "|", q.draw_pass_2 == null, "|", q.draw_pass_3 == null, "|", q.draw_pass_4 == null, "|", q.draw_skin == null, "|", q.capture_aabb())
	print("g3-defaults2:", q.get_amount(), "|", q.get_lifetime(), "|", q.get_one_shot(), "|", q.get_pre_process_time(), "|", q.get_explosiveness_ratio(), "|", q.get_randomness_ratio(), "|", q.get_visibility_aabb(), "|", q.get_use_local_coordinates(), "|", q.get_fixed_fps(), "|", q.get_fractional_delta(), "|", q.get_interpolate(), "|", q.get_process_material() == null, "|", q.get_speed_scale(), "|", q.get_collision_base_size(), "|", q.get_interp_to_end(), "|", q.get_draw_order(), "|", q.get_transform_align(), "|", q.is_emitting(), "|", q.is_trail_enabled(), "|", q.get_trail_lifetime(), "|", q.get_draw_passes(), "|", q.get_draw_pass_mesh(0) == null, "|", q.get_skin() == null, "|", q.get_sub_emitter(), "|", q.get_amount_ratio(), "|", q.get_use_fixed_seed(), "|", q.get_seed() == q.seed)
	print("g3-inherit:", q.name == "", "|", q.get_meta("missing", 5), "|", q.get_class())
	var box = AABB(Vector3(1, 2, 3), Vector3(4, 5, 6))
	var mesh1 = BoxMesh.new()
	var mesh2 = BoxMesh.new()
	var mat3 = ParticleProcessMaterial.new()
	var skin = Skin.new()
	q.emitting = false
	q.amount = 12
	q.amount_ratio = 0.5
	q.sub_emitter = NodePath("Other/Particles")
	q.lifetime = 2.5
	q.interp_to_end = 0.75
	q.one_shot = true
	q.preprocess = 0.5
	q.speed_scale = 1.5
	q.explosiveness = 0.35
	q.randomness = 0.2
	q.use_fixed_seed = true
	q.seed = 123456
	q.fixed_fps = 60
	q.interpolate = false
	q.fract_delta = false
	q.collision_base_size = 0.02
	q.visibility_aabb = box
	q.local_coords = true
	q.draw_order = GPUParticles3D.DRAW_ORDER_VIEW_DEPTH
	q.transform_align = GPUParticles3D.TRANSFORM_ALIGN_Y_TO_VELOCITY
	q.trail_enabled = true
	q.trail_lifetime = 1.25
	q.process_material = mat3
	q.draw_passes = 3
	q.draw_pass_1 = mesh1
	q.draw_pass_2 = mesh2
	q.draw_pass_3 = mesh1
	q.draw_skin = skin
	print("g3-set1:", q.emitting, "|", q.amount, "|", q.amount_ratio, "|", q.sub_emitter, "|", q.lifetime, "|", q.interp_to_end, "|", q.one_shot, "|", q.preprocess, "|", q.speed_scale, "|", q.explosiveness, "|", q.randomness, "|", q.use_fixed_seed, "|", q.seed, "|", q.fixed_fps, "|", q.interpolate, "|", q.fract_delta, "|", q.collision_base_size, "|", q.visibility_aabb, "|", q.local_coords, "|", q.draw_order, "|", q.transform_align, "|", q.trail_enabled, "|", q.trail_lifetime, "|", q.process_material == mat3, "|", q.draw_passes, "|", q.draw_pass_1 == mesh1, "|", q.draw_pass_2 == mesh2, "|", q.draw_pass_3 == mesh1, "|", q.draw_pass_4 == null, "|", q.draw_skin == skin)
	print("g3-set2:", q.get_visibility_aabb() == box, "|", q.get_process_material() == mat3, "|", q.get_skin() == skin, "|", q.draw_skin.get_class(), "|", q.get_draw_pass_mesh(0) == mesh1, "|", q.get_draw_pass_mesh(1) == mesh2, "|", q.get_draw_pass_mesh(2) == mesh1, "|", q.get_transform_align(), "|", q.get_amount_ratio(), "|", q.get_interp_to_end())
	print("g3-set3:", q.get_amount(), "|", q.get_lifetime(), "|", q.get_one_shot(), "|", q.get_pre_process_time(), "|", q.get_explosiveness_ratio(), "|", q.get_randomness_ratio(), "|", q.get_use_local_coordinates(), "|", q.get_fixed_fps(), "|", q.get_fractional_delta(), "|", q.get_interpolate(), "|", q.get_speed_scale(), "|", q.get_collision_base_size(), "|", q.get_draw_order(), "|", q.get_seed(), "|", q.get_use_fixed_seed(), "|", q.is_trail_enabled(), "|", q.get_trail_lifetime(), "|", q.get_draw_passes())
	var bcopy = q.visibility_aabb
	bcopy.position = Vector3(9, 9, 9)
	print("g3-copy:", q.visibility_aabb)
	q.set_amount(0)
	q.set_amount(-5)
	q.set_lifetime(0)
	q.set_lifetime(-2)
	print("g3-ignore:", q.amount, "|", q.lifetime)
	q.set_amount(13.9)
	q.set_lifetime(3.5)
	q.set_interp_to_end(-1.0)
	print("g3-clamp1:", q.amount, "|", q.lifetime, "|", q.interp_to_end)
	q.set_interp_to_end(2.0)
	q.set_amount_ratio(0.3333333)
	q.set_trail_lifetime(0.15)
	q.set_collision_base_size(0.15)
	print("g3-clamp2:", q.interp_to_end, "|", q.amount_ratio, "|", q.trail_lifetime, "|", q.collision_base_size)
	q.set_amount_ratio(0.5)
	q.set_trail_lifetime(1.25)
	q.set_collision_base_size(0.02)
	q.set_visibility_aabb(box)
	q.set_process_material(mat3)
	q.set_skin(skin)
	q.set_sub_emitter(NodePath("Other/Particles"))
	q.set_use_fixed_seed(true)
	q.set_draw_order(GPUParticles3D.DRAW_ORDER_INDEX)
	q.set_draw_order(-1)
	q.set_seed(-1)
	print("g3-set4:", q.draw_order, "|", q.seed, "|", q.get_draw_order(), "|", q.get_seed())
	q.set_draw_order(GPUParticles3D.DRAW_ORDER_VIEW_DEPTH)
	q.set_seed(123456)
	q.set_fixed_fps(31.9)
	q.set_draw_order(-1)
	q.set_seed(-1)
	print("g3-set5:", q.fixed_fps, "|", q.draw_order, "|", q.seed)
	q.set_fixed_fps(60)
	q.set_draw_order(GPUParticles3D.DRAW_ORDER_VIEW_DEPTH)
	q.set_seed(123456)
	q.emit_particle(Transform3D(), Vector3(1, 2, 3), Color(1, 0, 0, 1), Color(1, 1, 1, 1), GPUParticles3D.EMIT_FLAG_COLOR)
	q.request_particles_process(0.5)
	var shrink = GPUParticles3D.new()
	shrink.set_draw_passes(3)
	shrink.set_draw_pass_mesh(0, mesh1)
	shrink.set_draw_pass_mesh(1, mesh2)
	print("g3-passes1:", shrink.draw_passes, "|", shrink.draw_pass_1 == mesh1, "|", shrink.draw_pass_2 == mesh2, "|", shrink.get_draw_pass_mesh(2) == null)
	shrink.set_draw_passes(1)
	print("g3-passes2:", shrink.draw_passes, "|", shrink.draw_pass_1 == mesh1, "|", shrink.draw_pass_2 == null)
	shrink.set_draw_passes(0)
	print("g3-passes3:", shrink.draw_passes)
	shrink.free()
	var r3 = GPUParticles3D.new()
	r3.set_seed(777)
	r3.set_emitting(false)
	r3.set_use_fixed_seed(true)
	r3.restart(false)
	print("g3-restart1:", r3.seed, "|", r3.emitting)
	r3.restart(true)
	print("g3-restart2:", r3.seed, "|", r3.emitting)
	r3.set_use_fixed_seed(false)
	var before3 = r3.seed
	r3.restart(false)
	print("g3-restart3:", r3.seed != before3, "|", r3.emitting)
	r3.restart(true)
	print("g3-restart4:", r3.get_seed() == r3.seed, "|", r3.emitting)
	r3.free()
	var d3 = GPUParticles3D.new()
	d3.amount = 12
	d3.amount_ratio = 0.25
	d3.lifetime = 2.5
	d3.speed_scale = 1.5
	d3.interp_to_end = 0.75
	d3.use_fixed_seed = true
	d3.seed = 123456
	d3.fixed_fps = 60
	d3.interpolate = false
	d3.fract_delta = false
	d3.collision_base_size = 0.02
	d3.visibility_aabb = box
	d3.local_coords = true
	d3.draw_order = 3
	d3.transform_align = 2
	d3.trail_enabled = true
	d3.trail_lifetime = 1.25
	d3.sub_emitter = NodePath("Other/Particles")
	d3.process_material = mat3
	d3.draw_passes = 3
	d3.draw_pass_1 = mesh1
	d3.draw_pass_2 = mesh2
	d3.draw_pass_3 = mesh1
	d3.draw_skin = skin
	var dd3 = d3.duplicate()
	print("g3-dup:", dd3.amount, "|", dd3.amount_ratio, "|", dd3.lifetime, "|", dd3.speed_scale, "|", dd3.interp_to_end, "|", dd3.use_fixed_seed, "|", dd3.seed, "|", dd3.fixed_fps, "|", dd3.interpolate, "|", dd3.fract_delta, "|", dd3.collision_base_size, "|", dd3.visibility_aabb == box, "|", dd3.local_coords, "|", dd3.draw_order, "|", dd3.transform_align, "|", dd3.trail_enabled, "|", dd3.trail_lifetime, "|", dd3.sub_emitter, "|", dd3.process_material == mat3, "|", dd3.draw_passes, "|", dd3.draw_pass_1 == mesh1, "|", dd3.draw_pass_2 == mesh2, "|", dd3.draw_pass_3 == mesh1, "|", dd3.draw_skin == skin)
	d3.free()
	dd3.free()
	q.free()
	Engine.set_print_error_messages(true)

run()
