func run() -> void:
	var t = Timer.new()
	print("new:", t.get_class(), "|", t.is_class("Timer"), "|", t.is_class("Node"), "|", t.is_class("RefCounted"), "|", t.name == "")
	print("defaults:", t.wait_time, "|", t.is_one_shot(), "|", t.has_autostart(), "|", t.is_paused(), "|", t.is_ignoring_time_scale(), "|", t.get_timer_process_callback(), "|", t.is_stopped(), "|", t.time_left, "|", t.is_processing())
	print("constants:", Timer.TIMER_PROCESS_PHYSICS, "|", Timer.TIMER_PROCESS_IDLE)
	t.wait_time = 2.5
	t.one_shot = true
	t.autostart = true
	t.ignore_time_scale = true
	t.process_callback = Timer.TIMER_PROCESS_PHYSICS
	print("set:", t.wait_time, "|", t.one_shot, "|", t.autostart, "|", t.ignore_time_scale, "|", t.process_callback, "|", t.get_wait_time(), "|", t.get_timer_process_callback(), "|", t.is_one_shot(), "|", t.has_autostart(), "|", t.is_ignoring_time_scale())
	t.stop()
	print("stop:", t.has_autostart(), "|", t.is_stopped(), "|", t.time_left, "|", t.is_paused(), "|", t.is_processing())
	t.set_wait_time(1.25)
	t.set_one_shot(false)
	t.set_autostart(false)
	t.set_ignore_time_scale(false)
	t.set_timer_process_callback(Timer.TIMER_PROCESS_IDLE)
	t.set_paused(true)
	print("methods:", t.wait_time, "|", t.is_one_shot(), "|", t.has_autostart(), "|", t.is_ignoring_time_scale(), "|", t.get_timer_process_callback(), "|", t.is_paused(), "|", t.paused)
	t.set_paused(false)
	t.paused = true
	print("pause:", t.is_paused(), "|", t.paused)
	t.paused = false
	var got = [0]
	var cb = func(): got[0] += 1
	print("signals:", t.has_signal("timeout"), "|", t.has_signal("script_changed"), "|", t.timeout.connect(cb), "|", t.is_connected("timeout", cb), "|", t.get_signal_connection_list("timeout").size())
	t.timeout.disconnect(cb)
	print("disc:", t.is_connected("timeout", cb))
	t.free()

run()
