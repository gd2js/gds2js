func run() -> void:
	print("data:", OS.get_data_dir())
	var pid := OS.get_process_id()
	var main_id := OS.get_main_thread_id()
	var caller_id := OS.get_thread_caller_id()
	print("pid:", typeof(pid), "|", pid > 0)
	print("thread:", typeof(main_id), "|", main_id > 0, "|", typeof(caller_id), "|", caller_id > 0, "|", main_id == caller_id)
	var e8 := OS.get_entropy(8)
	var e32 := OS.get_entropy(32)
	print("entropy:", typeof(e8), "|", e8.size(), "|", typeof(e32), "|", e32.size())
	var uid := OS.get_unique_id()
	print("unique:", typeof(uid), "|", uid.length(), "|", uid == OS.get_unique_id())

run()
