func run() -> void:
	Engine.set_print_error_messages(false)
	var p2 = NavigationPathQueryParameters2D.new()
	print("p2-class:", p2.get_class(), "|", p2.is_class("RefCounted"), "|", p2.is_class("Object"), "|", p2.has_method("set_map"), "|", p2.has_method("nope"))
	print("p2-defaults:", p2.pathfinding_algorithm, "|", p2.path_postprocessing, "|", p2.map, "|", p2.start_position, "|", p2.target_position, "|", p2.navigation_layers, "|", p2.metadata_flags, "|", p2.simplify_path, "|", p2.simplify_epsilon, "|", p2.included_regions, "|", p2.excluded_regions, "|", p2.path_return_max_length, "|", p2.path_return_max_radius, "|", p2.path_search_max_polygons, "|", p2.path_search_max_distance)
	var rid = rid_from_int64(42)
	p2.set_map(rid)
	var regions = [rid_from_int64(1), rid_from_int64(2)]
	p2.set_included_regions(regions)
	p2.set_excluded_regions([rid_from_int64(7)])
	regions.clear()
	var got_regions = p2.get_included_regions()
	got_regions.append(rid_from_int64(9))
	print("p2-regions:", p2.get_map(), "|", p2.get_included_regions(), "|", p2.excluded_regions, "|", p2.map)
	p2.set_pathfinding_algorithm(0)
	p2.set_path_postprocessing(NavigationPathQueryParameters2D.PATH_POSTPROCESSING_EDGECENTERED)
	p2.set_start_position(Vector2(1.1, 2.2))
	p2.set_target_position(Vector2(3.3, 4.4))
	p2.set_navigation_layers(5)
	p2.set_metadata_flags(NavigationPathQueryParameters2D.PATH_METADATA_INCLUDE_TYPES | NavigationPathQueryParameters2D.PATH_METADATA_INCLUDE_OWNERS)
	p2.set_simplify_path(true)
	p2.set_simplify_epsilon(0.6)
	p2.set_path_return_max_length(3.5)
	p2.set_path_return_max_radius(2.5)
	p2.set_path_search_max_polygons(123)
	p2.set_path_search_max_distance(7.5)
	print("p2-set:", p2.pathfinding_algorithm, "|", p2.path_postprocessing, "|", p2.start_position, "|", p2.target_position, "|", p2.navigation_layers, "|", p2.metadata_flags, "|", p2.simplify_path, "|", p2.simplify_epsilon, "|", p2.path_return_max_length, "|", p2.path_return_max_radius, "|", p2.path_search_max_polygons, "|", p2.path_search_max_distance)
	p2.pathfinding_algorithm = 0
	p2.path_postprocessing = 2
	p2.map = rid_from_int64(11)
	p2.start_position = Vector2(0.5, 1.5)
	p2.target_position = Vector2(2.5, 3.5)
	p2.navigation_layers = 9
	p2.metadata_flags = NavigationPathQueryParameters2D.PATH_METADATA_INCLUDE_ALL
	p2.simplify_path = false
	p2.simplify_epsilon = 0.1
	p2.included_regions = [rid_from_int64(3)]
	p2.excluded_regions = [rid_from_int64(4)]
	p2.path_return_max_length = 0.6
	p2.path_return_max_radius = 0.7
	p2.path_search_max_polygons = 2048
	p2.path_search_max_distance = 0.8
	print("p2-properties:", p2.pathfinding_algorithm, "|", p2.path_postprocessing, "|", p2.map, "|", p2.start_position, "|", p2.target_position, "|", p2.navigation_layers, "|", p2.metadata_flags, "|", p2.simplify_path, "|", p2.simplify_epsilon, "|", p2.included_regions, "|", p2.excluded_regions, "|", p2.path_return_max_length, "|", p2.path_return_max_radius, "|", p2.path_search_max_polygons, "|", p2.path_search_max_distance)
	var p3 = NavigationPathQueryParameters3D.new()
	print("p3-class:", p3.get_class(), "|", p3.is_class("RefCounted"))
	print("p3-defaults:", p3.map, "|", p3.start_position, "|", p3.target_position, "|", p3.navigation_layers, "|", p3.metadata_flags, "|", p3.path_search_max_polygons)
	p3.set_map(rid_from_int64(42))
	p3.set_start_position(Vector3(1.1, 2.2, 3.3))
	p3.set_target_position(Vector3(4.4, 5.5, 6.6))
	p3.set_navigation_layers(9)
	p3.set_simplify_epsilon(0.6)
	p3.set_included_regions([rid_from_int64(5)])
	print("p3-props:", p3.get_class(), "|", p3.map, "|", p3.start_position, "|", p3.target_position, "|", p3.navigation_layers, "|", p3.simplify_epsilon, "|", p3.included_regions)
	print("--- result 2D")
	var r2 = NavigationPathQueryResult2D.new()
	print("r2-class:", r2.get_class(), "|", r2.is_class("RefCounted"), "|", r2.has_method("reset"), "|", r2.has_method("nope"))
	print("r2-defaults:", r2.path, "|", r2.path_types, "|", r2.path_rids, "|", r2.path_owner_ids, "|", r2.path_length)
	r2.set_path(PackedVector2Array([Vector2(1, 2), Vector2(3, 4)]))
	r2.set_path_types(PackedInt32Array([NavigationPathQueryResult2D.PATH_SEGMENT_TYPE_REGION, NavigationPathQueryResult2D.PATH_SEGMENT_TYPE_LINK]))
	r2.set_path_rids([rid, rid_from_int64(7)])
	r2.set_path_owner_ids(PackedInt64Array([10000000000, 2]))
	r2.set_path_length(0.6)
	print("r2-set:", r2.path, "|", r2.path_types, "|", r2.get_path_rids(), "|", r2.path_owner_ids, "|", r2.path_length)
	r2.path = PackedVector2Array([Vector2(9, 8)])
	r2.path_types = PackedInt32Array([1])
	r2.path_rids = [rid_from_int64(3)]
	r2.path_owner_ids = PackedInt64Array([7])
	r2.path_length = 5.5
	print("r2-props:", r2.path, "|", r2.path_types, "|", r2.path_rids, "|", r2.path_owner_ids, "|", r2.path_length)
	r2.reset()
	print("r2-reset:", r2.path, "|", r2.path_types, "|", r2.path_rids, "|", r2.path_owner_ids, "|", r2.path_length)
	print("--- result 3D")
	var r3 = NavigationPathQueryResult3D.new()
	print("r3-class:", r3.get_class(), "|", r3.is_class("RefCounted"), "|", r3.has_method("reset"))
	print("r3-defaults:", r3.path, "|", r3.path_types, "|", r3.path_rids, "|", r3.path_owner_ids, "|", r3.path_length)
	r3.set_path(PackedVector3Array([Vector3(1, 2, 3), Vector3(4, 5, 6)]))
	r3.set_path_types(PackedInt32Array([1, 0]))
	r3.set_path_rids([rid_from_int64(8), rid_from_int64(9)])
	r3.set_path_owner_ids(PackedInt64Array([7, 8]))
	r3.set_path_length(8.25)
	print("r3-set:", r3.path, "|", r3.path_types, "|", r3.path_rids, "|", r3.path_owner_ids, "|", r3.path_length)
	r3.path = PackedVector3Array([Vector3(9, 8, 7)])
	r3.path_types = PackedInt32Array([0])
	r3.path_rids = []
	r3.path_owner_ids = PackedInt64Array([3])
	r3.path_length = 2.5
	print("r3-props:", r3.path, "|", r3.path_types, "|", r3.path_rids, "|", r3.path_owner_ids, "|", r3.path_length)
	r3.reset()
	print("r3-reset:", r3.path, "|", r3.path_types, "|", r3.path_rids, "|", r3.path_owner_ids, "|", r3.path_length)
	Engine.set_print_error_messages(true)

run()
