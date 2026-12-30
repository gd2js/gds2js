func run() -> void:
	print_rich("[b]bold[/b] [i]italic[/i] [u]under[/u] [s]strike[/s] [code]code[/code]")
	print_rich("[indent]indent[/indent] [center]center[/center] [right]right[/right]")
	print_rich("[url=https://example.com]link[/url] [url]auto[/url]")
	for c in ["black", "red", "green", "lime", "yellow", "blue", "magenta", "pink", "purple", "cyan", "white", "orange", "gray"]:
		print_rich("[color=" + c + "]fg[/color][bgcolor=" + c + "]bg[/bgcolor][fgcolor=" + c + "]both[/fgcolor]")
	print_rich("[color=#112233]hex[/color] [color=#80ff0000]rgba[/color] [color=invalid]bad[/color]")
	print_rich("[color=red]outer[color=blue]inner[/color]tail[/color] [b]a[i]b[/i]c[/b]")
	print_rich("[unknown]keep[/unknown] [lb]br[rb] [esc]x[/esc] [unclosed")
	print_rich("plain", 1, 2.5, true, null, [1, 2], {"a": 1})
	print_rich("line1\nline2\ttab")
	print_rich()
	print("done")

run()
