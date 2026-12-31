func run() -> void:
	Engine.set_print_error_messages(false)
	var tree = Engine.get_main_loop()
	print("tree:", tree.get_class(), "|", tree.is_class("SceneTree"), "|", tree.is_class("MainLoop"), "|", tree.root != null, "|", tree.root.get_class(), "|", tree.root.name, "|", tree.root.is_inside_tree())
	var root = tree.root
	var t = Timer.new()
	t.wait_time = 2.0
	t.one_shot = true
	t.autostart = true
	root.add_child(t)
	print("added:", t.is_inside_tree(), "|", t.get_parent() == root, "|stopped=", t.is_stopped(), "|left=", t.time_left, "|wait=", t.wait_time, "|paused=", t.is_paused(), "|proc=", t.is_processing())
	print("get_tree:", root.get_tree() == tree, "|", t.get_tree() == tree, "|", root.get_tree().root == root)
	t.start(0.5)
	print("start:", t.is_stopped(), "|left=", t.time_left, "|wait=", t.wait_time, "|auto=", t.has_autostart(), "|paused=", t.is_paused(), "|proc=", t.is_processing())
	t.paused = true
	t.start()
	print("start-paused:", t.is_stopped(), "|left=", t.time_left, "|wait=", t.wait_time, "|paused=", t.is_paused())
	t.stop()
	print("stop:", t.is_stopped(), "|left=", t.time_left, "|paused=", t.is_paused(), "|auto=", t.has_autostart())
	t.set_timer_process_callback(Timer.TIMER_PROCESS_PHYSICS)
	t.start()
	root.remove_child(t)
	print("remove:", t.is_inside_tree(), "|stopped=", t.is_stopped(), "|left=", t.time_left, "|paused=", t.is_paused(), "|auto=", t.has_autostart())
	t.start()
	print("start-after-remove:", t.is_stopped(), "|left=", t.time_left, "|wait=", t.wait_time)
	Engine.set_print_error_messages(true)
	t.free()

run()
