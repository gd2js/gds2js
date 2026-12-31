func show_basic(tag: String, s) -> void:
	if s == null:
		print(tag, ":null")
		return
	print(tag, ":", s.get_class(), "|", s.is_class("AudioStream"), "|", s.is_class("Resource"))

func run() -> void:
	var base := "res://tmp/p4-res/p316_classdb_audio_streams/"
	var wav_b64 := FileAccess.get_file_as_string(base + "tone.wav.b64")
	var mp3_b64 := FileAccess.get_file_as_string(base + "tone.mp3.b64")
	var ogg_b64 := FileAccess.get_file_as_string(base + "tone.ogg.b64")
	var wav_bytes := Marshalls.base64_to_raw(wav_b64)
	var mp3_bytes := Marshalls.base64_to_raw(mp3_b64)
	var ogg_bytes := Marshalls.base64_to_raw(ogg_b64)
	print("sizes:", wav_bytes.size(), "|", mp3_bytes.size(), "|", ogg_bytes.size())
	var wf := FileAccess.open(base + "tone.wav", FileAccess.WRITE)
	wf.store_buffer(wav_bytes)
	wf.close()
	var mf := FileAccess.open(base + "tone.mp3", FileAccess.WRITE)
	mf.store_buffer(mp3_bytes)
	mf.close()
	var of := FileAccess.open(base + "tone.ogg", FileAccess.WRITE)
	of.store_buffer(ogg_bytes)
	of.close()
	print("files:", ClassDB.class_call_static("FileAccess", "file_exists", base + "tone.wav"), "|", ClassDB.class_call_static("FileAccess", "file_exists", base + "missing.bin"))
	var fb = ClassDB.class_call_static("FileAccess", "get_file_as_bytes", base + "tone.mp3")
	var fe = ClassDB.class_call_static("FileAccess", "get_file_as_bytes", base + "missing.bin")
	print("staticbytes:", fb.size(), "|", fb.hex_encode().substr(0, 16), "|", fe.size())
	var wav = ClassDB.class_call_static("AudioStreamWAV", "load_from_buffer", wav_bytes)
	show_basic("wavbuf", wav)
	print("wavparse:", wav.get_length(), "|", wav.get_data().size(), "|", wav.get_data().hex_encode().substr(0, 16), "|", wav.get_format(), "|", wav.get_mix_rate(), "|", wav.is_stereo(), "|", wav.get_loop_mode(), "|", wav.get_loop_begin(), "|", wav.get_loop_end())
	wav.set_loop_mode(1)
	wav.set_loop_begin(10)
	wav.set_loop_end(100)
	wav.set_mix_rate(22050)
	wav.set_stereo(true)
	wav.set_tags({"k": "v"})
	print("wavset:", wav.get_format(), "|", wav.get_mix_rate(), "|", wav.is_stereo(), "|", wav.get_loop_mode(), "|", wav.get_loop_begin(), "|", wav.get_loop_end(), "|", wav.get_length(), "|", wav.get_tags())
	var mp3 = ClassDB.class_call_static("AudioStreamMP3", "load_from_buffer", mp3_bytes)
	show_basic("mp3buf", mp3)
	print("mp3state:", mp3.get_data().size(), "|", mp3.get_data().hex_encode().substr(0, 12), "|", mp3.has_loop(), "|", mp3.get_loop_offset(), "|", mp3.get_bpm(), "|", mp3.get_beat_count(), "|", mp3.get_bar_beats())
	mp3.set_loop(true)
	mp3.set_loop_offset(0.05)
	mp3.set_bpm(120.0)
	mp3.set_beat_count(3)
	mp3.set_bar_beats(4)
	print("mp3set:", mp3.has_loop(), "|", mp3.get_loop_offset(), "|", mp3.get_bpm(), "|", mp3.get_beat_count(), "|", mp3.get_bar_beats())
	var ogg = ClassDB.class_call_static("AudioStreamOggVorbis", "load_from_buffer", ogg_bytes)
	show_basic("oggbuf", ogg)
	print("oggstate:", ogg.get_length(), "|", ogg.has_loop(), "|", ogg.get_loop_offset(), "|", ogg.get_bpm(), "|", ogg.get_beat_count(), "|", ogg.get_bar_beats(), "|", ogg.get_packet_sequence() != null)
	ogg.set_loop(true)
	ogg.set_loop_offset(0.02)
	ogg.set_bpm(90.0)
	ogg.set_beat_count(2)
	ogg.set_bar_beats(3)
	ogg.set_tags({"x": 1})
	print("oggset:", ogg.has_loop(), "|", ogg.get_loop_offset(), "|", ogg.get_bpm(), "|", ogg.get_beat_count(), "|", ogg.get_bar_beats(), "|", ogg.get_tags())
	var wav_file = ClassDB.class_call_static("AudioStreamWAV", "load_from_file", base + "tone.wav")
	var mp3_file = ClassDB.class_call_static("AudioStreamMP3", "load_from_file", base + "tone.mp3")
	var ogg_file = ClassDB.class_call_static("AudioStreamOggVorbis", "load_from_file", base + "tone.ogg")
	print("fileload:", wav_file != null, "|", mp3_file != null, "|", ogg_file != null)
	print("filedata:", wav_file.get_data().size(), "|", mp3_file.get_data().size(), "|", wav_file.get_length(), "|", ogg_file.get_length())
	mp3.loop = false
	mp3.bpm = 100.0
	mp3.loop_offset = 0.25
	mp3.beat_count = 5
	mp3.bar_beats = 6
	print("mp3prop:", mp3.loop, "|", mp3.bpm, "|", mp3.loop_offset, "|", mp3.beat_count, "|", mp3.bar_beats)
	ogg.loop = false
	ogg.bpm = 60.0
	ogg.tags = {"a": "b"}
	print("oggprop:", ogg.loop, "|", ogg.bpm, "|", ogg.tags)
	wav.loop_mode = 2
	wav.mix_rate = 16000
	wav.tags = {"n": 2}
	print("wavprop:", wav.loop_mode, "|", wav.mix_rate, "|", wav.tags)
	print("meta:", ClassDB.class_has_method("AudioStreamMP3", "load_from_buffer", false), "|", ClassDB.class_has_method("AudioStreamOggVorbis", "load_from_file", false), "|", ClassDB.class_get_method_argument_count("AudioStreamWAV", "load_from_buffer", false), "|", ClassDB.class_get_property_list("Window", true).size() > 0, "|", ClassDB.class_get_method_list("SubViewport", true).size() > 0, "|", ClassDB.class_get_property_list("Viewport", true).size() > 0)

run()
