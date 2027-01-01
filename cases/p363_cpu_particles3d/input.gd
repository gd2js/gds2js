func run() -> void:
	Engine.set_print_error_messages(false)
	var p = CPUParticles3D.new()
	print("consts:", CPUParticles3D.DRAW_ORDER_INDEX, "|", CPUParticles3D.DRAW_ORDER_LIFETIME, "|", CPUParticles3D.DRAW_ORDER_VIEW_DEPTH, "|", CPUParticles3D.EMISSION_SHAPE_POINT, "|", CPUParticles3D.EMISSION_SHAPE_SPHERE, "|", CPUParticles3D.EMISSION_SHAPE_SPHERE_SURFACE, "|", CPUParticles3D.EMISSION_SHAPE_BOX, "|", CPUParticles3D.EMISSION_SHAPE_POINTS, "|", CPUParticles3D.EMISSION_SHAPE_DIRECTED_POINTS, "|", CPUParticles3D.EMISSION_SHAPE_RING, "|", CPUParticles3D.EMISSION_SHAPE_MAX, "|", CPUParticles3D.PARAM_INITIAL_LINEAR_VELOCITY, "|", CPUParticles3D.PARAM_ANGULAR_VELOCITY, "|", CPUParticles3D.PARAM_ORBIT_VELOCITY, "|", CPUParticles3D.PARAM_LINEAR_ACCEL, "|", CPUParticles3D.PARAM_RADIAL_ACCEL, "|", CPUParticles3D.PARAM_TANGENTIAL_ACCEL, "|", CPUParticles3D.PARAM_DAMPING, "|", CPUParticles3D.PARAM_ANGLE, "|", CPUParticles3D.PARAM_SCALE, "|", CPUParticles3D.PARAM_HUE_VARIATION, "|", CPUParticles3D.PARAM_ANIM_SPEED, "|", CPUParticles3D.PARAM_ANIM_OFFSET, "|", CPUParticles3D.PARAM_MAX, "|", CPUParticles3D.PARTICLE_FLAG_ALIGN_Y_TO_VELOCITY, "|", CPUParticles3D.PARTICLE_FLAG_ROTATE_Y, "|", CPUParticles3D.PARTICLE_FLAG_DISABLE_Z, "|", CPUParticles3D.PARTICLE_FLAG_MAX)
	print("class:", p.get_class(), "|", p.is_class("CPUParticles3D"), "|", p.is_class("GeometryInstance3D"), "|", p.is_class("VisualInstance3D"), "|", p.is_class("Node3D"), "|", p.is_class("Node"), "|", p.has_method("capture_aabb"), "|", p.has_method("get_emission_points"), "|", p.has_method("nope"))
	print("sig:", p.has_signal("finished"), "|", p.has_signal("timeout"))
	var hits = [0]
	var cb = func(): hits[0] += 1
	print("sig1:", p.connect("finished", cb), "|", p.is_connected("finished", cb), "|", p.has_connections("finished"))
	p.emit_signal("finished")
	print("sig2:", hits[0])
	p.disconnect("finished", cb)
	p.emit_signal("finished")
	print("sig3:", p.is_connected("finished", cb), "|", p.has_connections("finished"), "|", hits[0])
	print("defaults1:", p.emitting, "|", p.amount, "|", p.lifetime, "|", p.one_shot, "|", p.preprocess, "|", p.speed_scale, "|", p.explosiveness, "|", p.randomness, "|", p.use_fixed_seed, "|", p.lifetime_randomness, "|", p.fixed_fps, "|", p.fract_delta, "|", p.local_coords, "|", p.draw_order, "|", p.emission_shape, "|", p.emission_sphere_radius, "|", p.emission_box_extents, "|", p.emission_ring_axis, "|", p.emission_ring_height, "|", p.emission_ring_radius, "|", p.emission_ring_inner_radius, "|", p.emission_ring_cone_angle, "|", p.particle_flag_align_y, "|", p.particle_flag_rotate_y, "|", p.particle_flag_disable_z, "|", p.direction, "|", p.spread, "|", p.flatness, "|", p.gravity, "|", p.color, "|", p.split_scale, "|", p.visibility_aabb, "|", p.capture_aabb())
	print("defaults2:", p.mesh == null, "|", p.color_ramp == null, "|", p.color_initial_ramp == null, "|", p.angular_velocity_curve == null, "|", p.orbit_velocity_curve == null, "|", p.linear_accel_curve == null, "|", p.radial_accel_curve == null, "|", p.tangential_accel_curve == null, "|", p.damping_curve == null, "|", p.angle_curve == null, "|", p.scale_amount_curve == null, "|", p.hue_variation_curve == null, "|", p.anim_speed_curve == null, "|", p.anim_offset_curve == null, "|", p.scale_curve_x == null, "|", p.scale_curve_y == null, "|", p.scale_curve_z == null, "|", p.emission_points, "|", p.emission_normals, "|", p.emission_colors)
	print("defaults3:", p.initial_velocity_min, "|", p.initial_velocity_max, "|", p.angular_velocity_min, "|", p.angular_velocity_max, "|", p.orbit_velocity_min, "|", p.orbit_velocity_max, "|", p.linear_accel_min, "|", p.linear_accel_max, "|", p.radial_accel_min, "|", p.radial_accel_max, "|", p.tangential_accel_min, "|", p.tangential_accel_max, "|", p.damping_min, "|", p.damping_max, "|", p.angle_min, "|", p.angle_max, "|", p.scale_amount_min, "|", p.scale_amount_max, "|", p.hue_variation_min, "|", p.hue_variation_max, "|", p.anim_speed_min, "|", p.anim_speed_max, "|", p.anim_offset_min, "|", p.anim_offset_max)
	print("defaults4:", p.get_amount(), "|", p.get_lifetime(), "|", p.get_one_shot(), "|", p.get_pre_process_time(), "|", p.get_explosiveness_ratio(), "|", p.get_randomness_ratio(), "|", p.get_visibility_aabb(), "|", p.get_lifetime_randomness(), "|", p.get_use_local_coordinates(), "|", p.get_fixed_fps(), "|", p.get_fractional_delta(), "|", p.get_speed_scale(), "|", p.get_draw_order(), "|", p.get_mesh() == null, "|", p.get_split_scale(), "|", p.get_scale_curve_x() == null, "|", p.get_scale_curve_y() == null, "|", p.get_scale_curve_z() == null, "|", p.capture_aabb())
	p.name = "Particles3D"
	p.set_meta("tag", 7)
	print("inherit:", p.name, "|", p.get_meta("tag"), "|", p.get_class())
	print("--- properties")
	var box = AABB(Vector3(1, 2, 3), Vector3(4, 5, 6))
	var mesh = BoxMesh.new()
	p.emitting = false
	p.amount = 12
	p.lifetime = 2.5
	p.one_shot = true
	p.preprocess = 0.75
	p.speed_scale = 1.5
	p.explosiveness = 0.35
	p.randomness = 0.2
	p.use_fixed_seed = true
	p.seed = 123456
	p.lifetime_randomness = 0.15
	p.fixed_fps = 30
	p.fract_delta = false
	p.visibility_aabb = box
	p.local_coords = true
	p.draw_order = CPUParticles3D.DRAW_ORDER_VIEW_DEPTH
	p.mesh = mesh
	p.emission_shape = CPUParticles3D.EMISSION_SHAPE_RING
	p.emission_sphere_radius = 2.5
	p.emission_box_extents = Vector3(3, 4, 5)
	p.emission_points = PackedVector3Array([Vector3(1, 2, 3), Vector3(4, 5, 6)])
	p.emission_normals = PackedVector3Array([Vector3(0, 1, 0), Vector3(1, 0, 0)])
	p.emission_colors = PackedColorArray([Color(1, 0, 0, 1), Color(0, 1, 0, 0.5)])
	p.emission_ring_axis = Vector3(0, 1, 0)
	p.emission_ring_height = 2.5
	p.emission_ring_radius = 4.5
	p.emission_ring_inner_radius = 0.25
	p.emission_ring_cone_angle = 60.0
	p.particle_flag_align_y = true
	p.particle_flag_rotate_y = true
	p.particle_flag_disable_z = true
	p.direction = Vector3(3, 4, 5)
	p.spread = 30.0
	p.flatness = 0.5
	p.gravity = Vector3(0, -9.8, 0)
	p.color = Color(0.25, 0.5, 0.75, 1.0)
	p.split_scale = true
	var grad = Gradient.new()
	var grad2 = Gradient.new()
	var split_x = Curve.new()
	var split_y = Curve.new()
	var split_z = Curve.new()
	p.color_ramp = grad
	p.color_initial_ramp = grad2
	p.scale_curve_x = split_x
	p.scale_curve_y = split_y
	p.scale_curve_z = split_z
	print("set1:", p.emitting, "|", p.amount, "|", p.lifetime, "|", p.one_shot, "|", p.preprocess, "|", p.speed_scale, "|", p.explosiveness, "|", p.randomness, "|", p.use_fixed_seed, "|", p.seed, "|", p.lifetime_randomness, "|", p.fixed_fps, "|", p.fract_delta, "|", p.local_coords, "|", p.draw_order, "|", p.emission_shape, "|", p.emission_sphere_radius, "|", p.emission_box_extents, "|", p.emission_ring_axis, "|", p.emission_ring_height, "|", p.emission_ring_radius, "|", p.emission_ring_inner_radius, "|", p.emission_ring_cone_angle, "|", p.particle_flag_align_y, "|", p.particle_flag_rotate_y, "|", p.particle_flag_disable_z, "|", p.direction, "|", p.spread, "|", p.flatness, "|", p.gravity, "|", p.color, "|", p.split_scale, "|", p.visibility_aabb)
	print("set2:", p.mesh == mesh, "|", p.get_mesh() == mesh, "|", p.color_ramp == grad, "|", p.get_color_ramp() == grad, "|", p.color_initial_ramp == grad2, "|", p.get_color_initial_ramp() == grad2, "|", p.scale_curve_x == split_x, "|", p.get_scale_curve_x() == split_x, "|", p.scale_curve_y == split_y, "|", p.get_scale_curve_y() == split_y, "|", p.scale_curve_z == split_z, "|", p.get_scale_curve_z() == split_z, "|", p.get_split_scale(), "|", p.visibility_aabb == box, "|", p.get_visibility_aabb() == box)
	print("set3:", p.emission_points, "|", p.emission_normals, "|", p.emission_colors)
	print("set4:", p.get_emission_points(), "|", p.get_emission_normals(), "|", p.get_emission_colors(), "|", p.get_emission_sphere_radius(), "|", p.get_emission_box_extents(), "|", p.get_emission_ring_axis(), "|", p.get_emission_ring_height(), "|", p.get_emission_ring_radius(), "|", p.get_emission_ring_inner_radius(), "|", p.get_emission_ring_cone_angle(), "|", p.get_color(), "|", p.get_direction(), "|", p.get_spread(), "|", p.get_flatness(), "|", p.get_gravity())
	var pts = p.emission_points
	pts.append(Vector3(9, 9, 9))
	var cols = p.emission_colors
	cols.append(Color(0, 0, 1, 1))
	print("copies:", p.emission_points.size(), "|", pts.size(), "|", p.emission_colors.size(), "|", cols.size())
	p.set_amount(0)
	p.set_amount(-5)
	p.set_lifetime(0)
	p.set_lifetime(-2)
	p.set_emission_shape(99)
	p.set_emission_shape(-1)
	print("ignore:", p.amount, "|", p.lifetime, "|", p.emission_shape)
	p.set_amount(13.9)
	p.set_lifetime(3.5)
	p.set_emission_shape(CPUParticles3D.EMISSION_SHAPE_BOX)
	p.set_direction(Vector3(6, 8, 10))
	p.set_spread(-15.0)
	p.set_flatness(-1.0)
	p.set_gravity(Vector3(1, 2, 3))
	p.set_emission_sphere_radius(-4.0)
	p.set_emission_box_extents(Vector3(-2, 3, 4))
	p.set_emission_ring_axis(Vector3(0, 0, 1))
	p.set_emission_ring_height(-2.5)
	p.set_emission_ring_radius(6.25)
	p.set_emission_ring_inner_radius(-0.5)
	p.set_emission_ring_cone_angle(-30.0)
	p.set_color(Color(0.1, 0.2, 0.3, 0.4))
	p.set_split_scale(false)
	print("set5:", p.amount, "|", p.lifetime, "|", p.emission_shape, "|", p.direction, "|", p.spread, "|", p.flatness, "|", p.gravity, "|", p.emission_sphere_radius, "|", p.emission_box_extents, "|", p.emission_ring_axis, "|", p.emission_ring_height, "|", p.emission_ring_radius, "|", p.emission_ring_inner_radius, "|", p.emission_ring_cone_angle, "|", p.color, "|", p.split_scale)
	p.set_use_local_coordinates(false)
	p.set_fractional_delta(true)
	p.set_use_fixed_seed(false)
	p.set_fixed_fps(24.9)
	p.set_pre_process_time(-1.0)
	p.set_explosiveness_ratio(0.5)
	p.set_randomness_ratio(0.25)
	p.set_lifetime_randomness(0.125)
	p.set_speed_scale(2.25)
	p.set_one_shot(false)
	p.set_emitting(true)
	p.set_draw_order(CPUParticles3D.DRAW_ORDER_INDEX)
	p.set_seed(-1)
	p.set_visibility_aabb(AABB(Vector3(-1, -2, -3), Vector3(2, 3, 4)))
	var mesh2 = BoxMesh.new()
	p.set_mesh(mesh2)
	p.set_color_ramp(null)
	p.set_color_initial_ramp(null)
	p.set_scale_curve_x(null)
	p.set_scale_curve_y(null)
	p.set_scale_curve_z(null)
	print("set6:", p.local_coords, "|", p.fract_delta, "|", p.use_fixed_seed, "|", p.fixed_fps, "|", p.preprocess, "|", p.explosiveness, "|", p.randomness, "|", p.lifetime_randomness, "|", p.speed_scale, "|", p.one_shot, "|", p.emitting, "|", p.draw_order, "|", p.seed, "|", p.visibility_aabb, "|", p.mesh == mesh2)
	print("set7:", p.color_ramp == null, "|", p.color_initial_ramp == null, "|", p.scale_curve_x == null, "|", p.scale_curve_y == null, "|", p.scale_curve_z == null)
	p.set_mesh(null)
	print("set8:", p.mesh == null)
	print("--- params")
	for i in range(0, 12):
		var q = CPUParticles3D.new()
		var c = Curve.new()
		q.set_param_min(i, 2.5)
		var mn = q.get_param_min(i)
		var mx = q.get_param_max(i)
		q.set_param_max(i, 5.5)
		q.set_param_curve(i, c)
		var texok = q.get_param_curve(i) == c
		q.set_param_max(i, 1.0)
		var clamp1 = q.get_param_min(i) == q.get_param_max(i)
		q.set_param_min(i, 4.0)
		var clamp2 = q.get_param_min(i) == q.get_param_max(i)
		print("param", i, ":", mn, "|", mx, "|", q.get_param_min(i) - 4.0, "|", q.get_param_max(i) - 4.0, "|", texok, "|", clamp1, "|", clamp2)
		q.free()
	var q = CPUParticles3D.new()
	q.set_param_min(99, 3.0)
	q.set_param_max(-1, 3.0)
	q.set_param_curve(99, Curve.new())
	print("param-invalid:", q.get_param_min(99), "|", q.get_param_max(-1), "|", q.get_param_curve(99) == null)
	q.set_param_min(CPUParticles3D.PARAM_SCALE, 0.5)
	q.set_param_max(CPUParticles3D.PARAM_SCALE, 3.5)
	q.set_param_curve(CPUParticles3D.PARAM_SCALE, split_x)
	q.set_param_min(CPUParticles3D.PARAM_ANGULAR_VELOCITY, 1.5)
	q.set_param_max(CPUParticles3D.PARAM_ANGULAR_VELOCITY, 2.5)
	q.set_param_curve(CPUParticles3D.PARAM_ANGULAR_VELOCITY, split_y)
	q.set_param_min(CPUParticles3D.PARAM_HUE_VARIATION, 0.2)
	q.set_param_max(CPUParticles3D.PARAM_HUE_VARIATION, 0.8)
	q.set_param_min(CPUParticles3D.PARAM_ANIM_SPEED, 2.0)
	q.set_param_max(CPUParticles3D.PARAM_ANIM_SPEED, 4.0)
	q.set_param_min(CPUParticles3D.PARAM_ANIM_OFFSET, 0.1)
	q.set_param_max(CPUParticles3D.PARAM_ANIM_OFFSET, 0.9)
	q.initial_velocity_min = 7.0
	q.initial_velocity_max = 9.0
	print("param-map:", q.scale_amount_min, "|", q.scale_amount_max, "|", q.get_param_min(8), "|", q.get_param_max(8), "|", q.scale_amount_curve == split_x, "|", q.angular_velocity_min, "|", q.angular_velocity_max, "|", q.angular_velocity_curve == split_y, "|", q.hue_variation_min, "|", q.hue_variation_max, "|", q.anim_speed_min, "|", q.anim_speed_max, "|", q.anim_offset_min, "|", q.anim_offset_max, "|", q.initial_velocity_min, "|", q.initial_velocity_max)
	print("param-map2:", q.get_param_curve(1) == split_y, "|", q.get_param_curve(8) == split_x, "|", q.get_param_curve(0) == null, "|", q.get_param_min(0), "|", q.get_param_max(0))
	q.angular_velocity_curve = split_x
	print("param-map3:", q.get_param_curve(1) == split_x, "|", q.angular_velocity_curve == split_x)
	q.free()
	var clampq = CPUParticles3D.new()
	clampq.initial_velocity_min = 2.0
	var c1 = clampq.initial_velocity_max
	clampq.initial_velocity_max = 5.0
	var c2 = clampq.initial_velocity_min
	clampq.initial_velocity_min = 8.0
	print("prop-clamp:", c1, "|", c2, "|", clampq.initial_velocity_min, "|", clampq.initial_velocity_max)
	clampq.free()
	print("--- flags")
	for i in range(0, 4):
		var f = CPUParticles3D.new()
		f.set_particle_flag(i, true)
		print("flag", i, ":", f.get_particle_flag(i), "|", f.particle_flag_align_y, "|", f.particle_flag_rotate_y, "|", f.particle_flag_disable_z)
		f.free()
	p.particle_flag_rotate_y = false
	print("flag-prop:", p.get_particle_flag(1), "|", p.particle_flag_rotate_y)
	p.set_particle_flag(1, true)
	print("flag-prop2:", p.get_particle_flag(1), "|", p.particle_flag_rotate_y)
	print("--- restart")
	var r = CPUParticles3D.new()
	r.set_seed(777)
	r.set_emitting(false)
	r.restart(true)
	print("restart1:", r.seed, "|", r.emitting, "|", r.get_seed() == 777)
	var before = r.seed
	r.restart(false)
	print("restart2:", r.seed != before, "|", r.get_seed() == r.seed, "|", r.emitting)
	var before2 = r.seed
	r.restart()
	print("restart3:", r.seed != before2)
	r.request_particles_process(0.5)
	print("request:", r.emitting)
	r.free()
	print("--- duplicate")
	var dup = p.duplicate()
	p.amount = 99
	p.direction = Vector3(9, 9, 9)
	p.scale_amount_min = 0.5
	print("dup:", dup.amount, "|", dup.direction, "|", dup.scale_amount_min, "|", dup.emission_shape, "|", dup.color, "|", dup.emission_points.size(), "|", dup.emission_normals.size(), "|", dup.emission_colors.size(), "|", dup.visibility_aabb == p.visibility_aabb, "|", dup.seed != p.seed, "|", p.amount, "|", p.direction, "|", p.scale_amount_min)
	dup.free()
	print("methods:", p.has_method("set_emission_points"), "|", p.has_method("get_param_curve"), "|", p.has_method("get_gravity"), "|", p.has_method("set_scale_curve_z"), "|", p.has_method("get_scale_curve_w"), "|", p.capture_aabb() == AABB())
	p.free()
	Engine.set_print_error_messages(true)

run()
