func run() -> void:
	var base := "res://tmp/p4-res/p335_audio_stream_direct/"
	var wav_bytes := Marshalls.base64_to_raw(FileAccess.get_file_as_string(base + "tone.wav.b64"))
	var mp3_bytes := Marshalls.base64_to_raw(FileAccess.get_file_as_string(base + "tone.mp3.b64"))
	var ogg_bytes := Marshalls.base64_to_raw(FileAccess.get_file_as_string(base + "tone.ogg.b64"))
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
	print("constants:", AudioStreamWAV.FORMAT_8_BITS, "|", AudioStreamWAV.FORMAT_16_BITS, "|", AudioStreamWAV.FORMAT_IMA_ADPCM, "|", AudioStreamWAV.FORMAT_QOA, "|", AudioStreamWAV.LOOP_DISABLED, "|", AudioStreamWAV.LOOP_FORWARD, "|", AudioStreamWAV.LOOP_PINGPONG, "|", AudioStreamWAV.LOOP_BACKWARD)
	var wav = AudioStreamWAV.load_from_buffer(wav_bytes)
	print("wavbuf:", wav != null, "|", wav.get_class(), "|", wav.is_class("AudioStream"), "|", wav.is_class("Resource"), "|", wav.get_format(), "|", wav.get_mix_rate(), "|", wav.is_stereo(), "|", wav.get_length(), "|", wav.get_data().size())
	var wav_new = AudioStreamWAV.new()
	print("wavnew:", wav_new.get_class(), "|", wav_new.is_class("AudioStream"), "|", wav_new.get_format(), "|", wav_new.get_mix_rate(), "|", wav_new.is_stereo(), "|", wav_new.get_length(), "|", wav_new.get_data().size(), "|", wav_new.get_loop_mode())
	wav_new.format = AudioStreamWAV.FORMAT_8_BITS
	wav_new.mix_rate = 11025
	wav_new.stereo = false
	wav_new.data = PackedByteArray([1, 2, 3, 4, 5])
	wav_new.loop_mode = AudioStreamWAV.LOOP_FORWARD
	wav_new.loop_begin = 1
	wav_new.loop_end = 4
	wav_new.tags = {"k": "v"}
	print("wavprops:", wav_new.format, "|", wav_new.mix_rate, "|", wav_new.stereo, "|", wav_new.data.size(), "|", wav_new.loop_mode, "|", wav_new.loop_begin, "|", wav_new.loop_end, "|", wav_new.tags, "|", wav_new.get_length())
	var save_path := base + "saved.wav"
	var save_err = wav_new.save_to_wav(save_path)
	var rf := FileAccess.open(save_path, FileAccess.READ)
	var saved_bytes = rf.get_buffer(rf.get_length())
	rf.close()
	print("wavsave:", save_err, "|", saved_bytes.size(), "|", saved_bytes.slice(0, 12).get_string_from_ascii())
	var wav_file = AudioStreamWAV.load_from_file(base + "tone.wav")
	print("wavfile:", wav_file != null, "|", wav_file.get_class(), "|", wav_file.get_format(), "|", wav_file.get_mix_rate(), "|", wav_file.get_length(), "|", wav_file.get_data().size(), "|", wav_file.get_data().hex_encode().substr(0, 24))
	var mp3 = AudioStreamMP3.load_from_buffer(mp3_bytes)
	print("mp3buf:", mp3 != null, "|", mp3.get_class(), "|", mp3.is_class("AudioStream"), "|", mp3.get_data().size(), "|", mp3.get_length())
	var mp3_new = AudioStreamMP3.new()
	print("mp3new:", mp3_new.get_class(), "|", mp3_new.get_length(), "|", mp3_new.get_data().size(), "|", mp3_new.has_loop(), "|", mp3_new.get_loop_offset(), "|", mp3_new.get_bpm(), "|", mp3_new.get_beat_count(), "|", mp3_new.get_bar_beats())
	var mp3_file = AudioStreamMP3.load_from_file(base + "tone.mp3")
	mp3_file.loop = true
	mp3_file.loop_offset = 0.125
	mp3_file.bpm = 96.0
	print("mp3file:", mp3_file != null, "|", mp3_file.get_class(), "|", mp3_file.get_length(), "|", mp3_file.get_data().size(), "|", mp3_file.loop, "|", mp3_file.loop_offset, "|", mp3_file.bpm)
	var ogg = AudioStreamOggVorbis.load_from_buffer(ogg_bytes)
	print("oggbuf:", ogg != null, "|", ogg.get_class(), "|", ogg.is_class("AudioStream"), "|", ogg.get_length(), "|", ogg.get_packet_sequence() != null)
	var ogg_new = AudioStreamOggVorbis.new()
	print("oggnew:", ogg_new.get_class(), "|", ogg_new.has_loop(), "|", ogg_new.get_loop_offset(), "|", ogg_new.get_packet_sequence() == null)
	var ogg_file = AudioStreamOggVorbis.load_from_file(base + "tone.ogg")
	ogg_file.loop = true
	ogg_file.bpm = 90.0
	ogg_file.tags = {"a": "b"}
	print("oggfile:", ogg_file != null, "|", ogg_file.get_class(), "|", ogg_file.get_length(), "|", ogg_file.loop, "|", ogg_file.bpm, "|", ogg_file.tags)

run()
