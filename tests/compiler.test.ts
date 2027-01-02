import { readFileSync } from "node:fs";
import { UnsupportedError } from "@gd2js/common";
import { compileGd } from "@gd2js/cli";
import { formatInvalidCastError } from "../packages/cli/src/cli/commands.ts";
import { describe, expect, it } from "vitest";

describe("compiler slices", () => {
  it("compiles print(\"hello\") into a strict module", () => {
    const source = compileGd('print("hello")\n');
    expect(source).toContain('gdPrint(host, ["hello"])');
    expect(source).toContain("type Host");
  });

  it("compiles the L0 operator slice", () => {
    const source = compileGd('print(1 + 2 * 3, 7 / 2, 7.0 / 2)\n');
    expect(source).toContain("gdIntDiv");
    expect(source).toContain("gdFormatFloat");
  });

  it("compiles containers and Variant boxing", () => {
    const source = compileGd('var a: Array[int] = [1]\nvar v: Variant = 2\nprint(a, v + 1)\n');
    expect(source).toContain("GdArray");
    expect(source).toContain("variantInt(2)");
    expect(source).toContain("variantAdd");
  });

  it("compiles GLOBAL_BUILTINS with dedicated helpers", () => {
    const source = compileGd('print(range(3), str(1), int("2"), float(3), typeof(1))\n');
    expect(source).toContain("gdRange(3, undefined, undefined)");
    expect(source).toContain('gdStringToIntCompat("2")');
    expect(source).toContain("gdFloatFromInt(3)");
    expect(source).toContain("2");
  });

  it("compiles typeof on Variant through a runtime helper", () => {
    const source = compileGd("var v: Variant = 1\nprint(typeof(v))\n");
    expect(source).toContain("gdVariantTypeCode(v)");
  });

  it("compiles String method whitelist", () => {
    const source = compileGd('var s: String = "a,b"\nprint(s.length(), s.to_upper(), s.substr(0, 1), s.replace("a", "x"), s.find(","), s.contains(","), s.split(","))\n');
    expect(source).toContain("gdStringUpper");
    expect(source).toContain("gdStringSubstr");
    expect(source).toContain("gdStringReplace");
    expect(source).toContain("gdStringFind");
    expect(source).toContain("gdStringContains");
    expect(source).toContain('.split(",")');
  });

  it("compiles Array and Dictionary method whitelist", () => {
    const source = compileGd('var a: Array[int] = [1]\nvar d: Dictionary[String, int] = {"a": 1}\nprint(a.size(), a.has(1), a.front(), a.back(), a.pop_back())\nprint(d.size(), d.has("a"), d.get("a"), d.is_empty(), d.values(), d.keys())\na.sort()\na.erase(1)\na.clear()\n');
    expect(source).toContain(".popBack()");
    expect(source).toContain(".isEmpty()");
    expect(source).toContain(".sort()");
    expect(source).toContain("new GdArray(");
  });
});

describe("unsupported inputs", () => {
  const rejected: readonly [string, string][] = [
    ["unknown function", 'oops("hello")\n'],
    ["range with no arguments", "print(range())\n"],
    ["range with non-int argument", 'print(range("3"))\n'],
    ["int with array argument", "print(int([1]))\n"],
    ["typeof with no arguments", "print(typeof())\n"],
    ["unknown String method", 'var s: String = "a"\nprint(s.oops())\n'],
    ["wrong String.substr argument", 'var s: String = "a"\nprint(s.substr("x"))\n'],
    ["unknown Array method", "var a: Array[int] = [1]\na.oops(2)\n"],
    ["unknown Dictionary method", 'var d: Dictionary[String, int] = {"a": 1}\nprint(d.fetch("a"))\n'],
    ["void method used as a value", 'var d: Dictionary[String, int] = {"a": 1}\nvar x = d.clear()\n'],
    ["unknown host namespace", 'print(Node.get_name())\n'],
    ["unknown FileAccess constant", 'var f = FileAccess.open("x", FileAccess.APPEND)\n'],
    ["wrong FileAccess.open arity", 'var f = FileAccess.open("x")\n'],
    ["unsupported FileAccess method", 'var f = FileAccess.open("x", FileAccess.READ)\nf.store_unknown(1)\n'],
    ["wrong OS.get_name arity", 'print(OS.get_name("x"))\n'],
    ["engine base class", 'class_name Bad\nextends Node\nvar x: int = 1\n'],
    ["preload", 'var x = preload("res://x.gd")\n'],
    ["load", 'var x = load("res://x.gd")\n'],
    ["unknown class type", "var x: Missing = 1\n"],
    ["unknown enum member", "enum Shade { RED }\nprint(Shade.BLUE)\n"],
    ["wrong lambda call arity", "var f = func(x: int) -> int: return x\nprint(f.call())\n"],
    ["unknown class method", 'class A:\n\tfunc f() -> void:\n\t\tpass\nvar a = A.new()\na.g()\n'],
    ["abs on String", 'print(abs("x"))\n'],
    ["clamp mixed numeric types", "print(clamp(5, 0.0, 10))\n"],
    ["lerp wrong arity", "print(lerp(0.0, 1.0))\n"],
    ["pow on String", 'print(pow("x", 2.0))\n'],
    ["sign wrong arity", "print(sign(1, 2))\n"],
    ["is_nan on String", 'print(is_nan("x"))\n'],
    ["seed with float", "seed(1.0)\n"],
    ["randi with argument", "print(randi(1))\n"],
    ["randi_range with float", "print(randi_range(0.0, 1.0))\n"],
    ["randf_range with String", 'print(randf_range("x", 1.0))\n'],
    ["randomize with argument", "randomize(1)\n"],
    ["nested typed array", "var x: Array[Array[int]] = []\n"],
    ["dictionary key mismatch", 'var d: Dictionary[int, int] = {"a": 1}\n'],
    ["typed array append mismatch", 'var a: Array[int] = [1]\na.append("x")\n'],
    ["nested function", "if true:\n\tfunc bad() -> void:\n\t\tpass\n"],
    ["const assignment", "const C = 1\nC = 2\n"],
    ["mismatched ternary", 'print(1 if true else "x")\n'],
    ["float modulo", "print(1.0 % 2.0)\n"],
    ["type-changing assignment", 'var x = 1\nx = "s"\n'],
    ["integer literal outside 64-bit range", "print(18446744073709551615)\n"],
    ["unknown packed array method", "var p := PackedInt32Array([1])\np.pop_back()\n"],
    ["packed array element type mismatch", 'var p := PackedInt32Array([1])\np.append("x")\n'],
    ["packed array constructor arity", "var p := PackedInt32Array([1], [2])\n"],
    ["PackedStringArray element mismatch", 'var q := PackedStringArray([1])\nprint(q)\n'],

    ["PackedByteArray to_byte_array", "var b := PackedByteArray([1])\nprint(b.to_byte_array())\n"],
    ["packed array ordering comparison", "var p := PackedInt32Array([1])\nprint(p < p)\n"],
    ["mixed packed array comparison", "var a := PackedInt32Array([1])\nvar b := PackedFloat32Array([1.0])\nprint(a == b)\n"],
    ["packed array parameter mismatch", "func f(p: PackedInt32Array) -> void:\n\tpass\nvar q := PackedFloat32Array([1.0])\nf(q)\n"],
    ["unknown Vector2 method", "var v := Vector2(1.0, 2.0)\nprint(v.is_same(v))\n"],
    ["unknown Vector2 member", "var v := Vector2(1.0, 2.0)\nprint(v.z)\n"],

    ["Vector3 constructor wrong arity", "print(Vector3(1.0, 2.0))\n"],
    ["Vector3 from Vector2", "print(Vector3(Vector2(1.0, 2.0)))\n"],
    ["Vector2 from Vector3", "print(Vector2(Vector3(1.0, 2.0, 3.0)))\n"],
    ["Vector3 mixed with Vector2", "print(Vector3(1.0, 2.0, 3.0) + Vector2(1.0, 2.0))\n"],
    ["Vector3i snappedi on Vector3", "print(Vector3(1.0, 2.0, 3.0).snappedi(2.0))\n"],
    ["unknown Vector3i member", "var i := Vector3i(1, 2, 3)\nprint(i.w)\n"],
    ["Vector3i clampi non-int bounds", "print(Vector3i(1, 2, 3).clampi(0, 1.0))\n"],
    ["unknown Rect2 method", "var r := Rect2(1.0, 2.0, 3.0, 4.0)\nprint(r.merge_self())\n"],
    ["unknown Rect2 member", "var r := Rect2(1.0, 2.0, 3.0, 4.0)\nprint(r.width)\n"],
    ["Rect2 arithmetic", "var r := Rect2(1.0, 2.0, 3.0, 4.0)\nprint(r + r)\n"],
    ["Rect2 ordering comparison", "var r := Rect2(1.0, 2.0, 3.0, 4.0)\nprint(r < r)\n"],
    ["Rect2 grow non-numeric", 'var r := Rect2(1.0, 2.0, 3.0, 4.0)\nprint(r.grow("x"))\n'],
    ["Rect2 has_point Vector2i", "var r := Rect2(1.0, 2.0, 3.0, 4.0)\nprint(r.has_point(Vector2i(1, 2)))\n"],
    ["Rect2 position Vector2i", "print(Rect2(Vector2i(1, 2), Vector2(3.0, 4.0)))\n"],
    ["Rect2 from Vector2", "print(Rect2(Vector2(1, 2)))\n"],
    ["Rect2 three args", "print(Rect2(1.0, 2.0, 3.0))\n"],
    ["Rect2i intersects include_borders", "print(Rect2i(0, 0, 1, 1).intersects(Rect2i(0, 0, 1, 1), true))\n"],
    ["rect method on Vector2", "print(Vector2(1.0, 2.0).merge(Vector2(3.0, 4.0)))\n"],

    ["Color ordering comparison", "var c := Color(1, 0, 0)\nprint(c < c)\n"],
    ["unknown Color method", "var c := Color(1, 0, 0)\nprint(c.gamma())\n"],
    ["unknown Color member", "var c := Color(1, 0, 0)\nprint(c.h)\n"],
    ["Color r8 member", "var c := Color(1, 0, 0)\nprint(c.r8)\n"],
    ["Color two numeric args", "print(Color(1, 2))\n"],
    ["Color five args", "print(Color(1, 2, 3, 4, 5))\n"],

    ["Color.hex non-int", 'print(Color.hex("ff0000"))\n'],
    ["Color.hex64 float", "print(Color.hex64(1.5))\n"],
    ["Color.html non-String", "print(Color.html(255))\n"],
    ["Color.from_string wrong default", 'print(Color.from_string("red", 1))\n'],
    ["Color.from_rgba8 wrong arity", "print(Color.from_rgba8(1, 2))\n"],
    ["Color.from_rgba8 float", "print(Color.from_rgba8(1, 2, 3.0))\n"],
    ["unknown Color static method", "print(Color.hsv(1.0, 0.5, 0.5))\n"],
    ["Color.blend non-Color", "print(Color(1, 0, 0).blend(1))\n"],
    ["Color.lerp wrong weight", 'print(Color(1, 0, 0).lerp(Color(0, 0, 1), "x"))\n'],
    ["Color.to_html non-bool", "print(Color(1, 0, 0).to_html(1))\n"],

    ["hex literal outside 64-bit range", "print(0x10000000000000000)\n"],
    ["hex literal without digits", "print(0x)\n"],
    ["FileAccess.get_size non-String", "print(FileAccess.get_size(1))\n"],
    ["FileAccess.seek non-int", 'var f = FileAccess.open("res://x", FileAccess.READ)\nf.seek("1")\n'],
    ["FileAccess.seek_end non-int", 'var f = FileAccess.open("res://x", FileAccess.READ)\nf.seek_end("1")\n'],
    ["FileAccess.store_line non-String", 'var f = FileAccess.open("res://x", FileAccess.READ)\nf.store_line(1)\n'],
    ["FileAccess.get_csv_line non-String", 'var f = FileAccess.open("res://x", FileAccess.READ)\nprint(f.get_csv_line(1))\n'],
    ["FileAccess.store_csv_line non-packed", 'var f = FileAccess.open("res://x", FileAccess.READ)\nvar a: Array[String] = ["a"]\nf.store_csv_line(a)\n'],
    ["FileAccess.store_csv_line wrong packed kind", 'var f = FileAccess.open("res://x", FileAccess.READ)\nf.store_csv_line(PackedInt32Array([1]))\n'],
    ["unknown FileAccess method", 'var f = FileAccess.open("res://x", FileAccess.READ)\nf.get_unknown(1)\n'],
    ["DirAccess.open non-String", "print(DirAccess.open(1))\n"],
    ["DirAccess.get_open_error with arg", "print(DirAccess.get_open_error(1))\n"],
    ["unknown DirAccess method", 'var d = DirAccess.open("res://x")\nd.unknown_method()\n'],
    ["DirAccess.rename wrong arity", 'var d = DirAccess.open("res://x")\nd.rename("a")\n'],
    ["DirAccess.get_current_dir non-bool", 'var d = DirAccess.open("res://x")\nprint(d.get_current_dir(1))\n'],
    ["dir method on file handle", 'var f = FileAccess.open("res://x", FileAccess.READ)\nprint(f.dir_exists("a"))\n'],
    ["file method on dir handle", 'var d = DirAccess.open("res://x")\nprint(d.is_open())\n'],
    ["OS unknown static", "print(OS.execute(\"x\"))\n"],
    ["OS.has_feature non-String", "print(OS.has_feature(1))\n"],
    ["OS.get_system_dir bool", "print(OS.get_system_dir(true))\n"],
    ["OS unknown constant", "print(OS.UNKNOWN_FEATURE)\n"],
    ["OS.get_version with arg", "print(OS.get_version(1))\n"],
    ["unknown OS info method", 'print(OS.alert("x"))\n'],
    ["Time int method with float", "print(Time.get_datetime_dict_from_unix_time(1.5))\n"],
    ["Time dict method wrong dict", 'var d: Dictionary[String, String] = {"year": "2024"}\nprint(Time.get_unix_time_from_datetime_dict(d))\n'],
    ["Time string method bad flag", "print(Time.get_datetime_string_from_unix_time(1, 1))\n"],
    ["Time system flag non-bool", "print(Time.get_datetime_dict_from_system(1))\n"],
    ["Time system string bad flag", "print(Time.get_datetime_string_from_system(1, 1))\n"],
    ["Time timezone with arg", "print(Time.get_time_zone_from_system(1))\n"],
    ["Time.get_unix_time_from_system with arg", "print(Time.get_unix_time_from_system(1))\n"],
    ["Time.get_ticks_usec with arg", "print(Time.get_ticks_usec(1))\n"],
    ["PackedInt64Array wrong source", "var a: Array[String] = [\"x\"]\nprint(PackedInt64Array(a))\n"],
    ["PackedFloat64Array wrong source", "print(PackedFloat64Array(PackedByteArray([1])))\n"],
    ["PackedFloat64Array to_int32_array", "print(PackedFloat64Array([1.0]).to_int32_array())\n"],
    ["PackedInt64Array codec", "print(PackedInt64Array([1]).hex_encode())\n"],
    ["PackedInt64Array to_byte_array on byte", "print(PackedByteArray([1]).to_byte_array())\n"],
    ["String.join non-packed", "var a: Array[String] = [\"a\"]\nprint(\"|\".join(a))\n"],
    ["String.join wrong packed kind", "print(\"|\".join(PackedInt64Array([1])))\n"],
    ["String.split_floats non-bool flag", "print(\"1,2\".split_floats(\",\", 1))\n"],
    ["String.hex_decode with arg", "print(\"41\".hex_decode(1))\n"],
    ["String.uri_encode with arg", "print(\"a\".uri_encode(1))\n"],
    ["Array.bsearch wrong element type", "var a: Array[int] = [1]\nprint(a.bsearch(\"x\"))\n"],
    ["Array.bsearch non-bool flag", "var a: Array[int] = [1]\nprint(a.bsearch(1, 1))\n"],
    ["Array.sort_custom non-callable", "var a: Array[int] = [1]\na.sort_custom(1)\n"],
    ["Array.sort_custom wrong arity", "var a: Array[int] = [1]\na.sort_custom(func(x: int) -> bool: return true)\n"],
    ["Array.sort_custom non-bool", "var a: Array[int] = [1]\na.sort_custom(func(x: int, y: int) -> int: return x - y)\n"],
    ["Array.bsearch_custom wrong comparator types", "var a: Array[int] = [1]\nprint(a.bsearch_custom(1, func(x: String, y: String) -> bool: return x < y))\n"],
    ["Array.pick_random with arg", "var a: Array[int] = [1]\nprint(a.pick_random(1))\n"],
    ["Array.shuffle with arg", "var a: Array[int] = [1]\na.shuffle(1)\n"],
    ["Dictionary.get_or_add missing default", "var d: Dictionary[String, int] = {\"a\": 1}\nprint(d.get_or_add(\"b\"))\n"],
    ["Dictionary.get_or_add wrong default", "var d: Dictionary[String, int] = {\"a\": 1}\nprint(d.get_or_add(\"b\", \"x\"))\n"],
    ["Dictionary.merged wrong dict type", "var d: Dictionary[String, int] = {\"a\": 1}\nvar e: Dictionary[String, String] = {\"b\": \"x\"}\nprint(d.merged(e))\n"],
    ["Dictionary.merged non-bool overwrite", "var d: Dictionary[String, int] = {\"a\": 1}\nprint(d.merged(d, 1))\n"],
    ["Dictionary.recursive_equal missing count", "var d: Dictionary[String, int] = {\"a\": 1}\nprint(d.recursive_equal(d))\n"],
    ["Dictionary.recursive_equal non-int count", "var d: Dictionary[String, int] = {\"a\": 1}\nprint(d.recursive_equal(d, \"x\"))\n"],
    ["Dictionary.duplicate_deep non-int", "var d: Dictionary[String, int] = {\"a\": 1}\nprint(d.duplicate_deep(\"x\"))\n"],
    ["Vector4 too few numeric args", "print(Vector4(1.0, 2.0))\n"],
    ["Vector4 wrong single arg", "print(Vector4(Vector2(1.0, 2.0)))\n"],
    ["Vector4 string channel", "print(Vector4(1.0, 2.0, 3.0, \"x\"))\n"],
    ["Vector4i wrong single arg", "print(Vector4i(Vector2i(1, 2)))\n"],
    ["Vector4 mixed add", "var a := Vector4()\nvar b := Vector4i()\nprint(a + b)\n"],
    ["Vector4 mixed mul", "var a := Vector4()\nvar b := Vector4i()\nprint(a * b)\n"],
    ["Vector4i clampi float", "var b := Vector4i()\nprint(b.clampi(0.0, 2.0))\n"],
    ["Vector4 unknown method", "var a := Vector4()\nprint(a.is_same(a))\n"],
    ["Vector4i unknown method", "var b := Vector4i()\nprint(b.distance_to(\"x\"))\n"],
    ["Vector4 field wrong type", "var a := Vector4()\na.x = \"x\"\n"],
    ["Plane single numeric argument", "print(Plane(1.0))\n"],
    ["Plane wrong single arg", "print(Plane(Vector2(1.0, 2.0)))\n"],
    ["Plane two-arg wrong kind", "print(Plane(Vector3(), Vector2()))\n"],
    ["Plane three-arg non-vector", "print(Plane(Vector3(), Vector3(), 1.0))\n"],
    ["Plane four-arg mixed", "print(Plane(1, 2, 3, \"x\"))\n"],
    ["Plane add rejected", "var p := Plane()\nprint(p + p)\n"],
    ["Plane scale rejected", "var p := Plane()\nprint(p * 2)\n"],
    ["Plane divide rejected", "var p := Plane()\nprint(p / 2)\n"],
    ["Plane ordering rejected", "var p := Plane()\nprint(p < p)\n"],
    ["Plane unknown method", "var p := Plane()\nprint(p.is_same(p))\n"],
    ["Plane field wrong type", "var p := Plane()\np.normal = 1.0\n"],
    ["Plane component wrong type", "var p := Plane()\np.x = \"x\"\n"],
    ["Quaternion single numeric argument", "print(Quaternion(1.0))\n"],
    ["Quaternion wrong single arg", "print(Quaternion(Vector2()))\n"],
    ["Quaternion axis-angle wrong scalar", "print(Quaternion(Vector3(), \"x\"))\n"],
    ["Quaternion three args", "print(Quaternion(1, 2, 3))\n"],
    ["Quaternion five args", "print(Quaternion(1, 2, 3, 4, 5))\n"],
    ["Quaternion divide quaternion", "var q := Quaternion()\nprint(q / q)\n"],
    ["Quaternion ordering rejected", "var q := Quaternion()\nprint(q < q)\n"],
    ["Quaternion mixed add", "var q := Quaternion()\nprint(q + Vector3())\n"],
    ["Quaternion unknown method", "var q := Quaternion()\nprint(q.is_same(q))\n"],
    ["Quaternion slerp non-numeric weight", "var q := Quaternion()\nprint(q.slerp(q, \"x\"))\n"],
    ["PackedVector2Array wrong element array", "print(PackedVector2Array([Vector3(1.0, 2.0, 3.0)]))\n"],
    ["PackedVector2Array mixed element array", "print(PackedVector2Array([Vector2(1.0, 2.0), Vector3(1.0, 2.0, 3.0)]))\n"],
    ["PackedVector2Array from wrong packed", "print(PackedVector2Array(PackedVector3Array()))\n"],
    ["PackedVector2Array from int array", "var a: Array[int] = [1]\nprint(PackedVector2Array(a))\n"],
    ["PackedColorArray wrong element array", "print(PackedColorArray([Vector2(1.0, 2.0)]))\n"],
    ["PackedVector2Array append wrong math", "var a := PackedVector2Array()\na.append(Vector3())\n"],
    ["PackedVector2Array append non-math", "var a := PackedVector2Array()\na.append(1.0)\n"],
    ["PackedVector2Array set wrong math", "var a := PackedVector2Array([Vector2(1.0, 2.0)])\na.set(0, Vector4())\n"],
    ["PackedVector2Array mixed plus", "var a := PackedVector2Array()\nvar b := PackedVector3Array()\nprint(a + b)\n"],
    ["PackedVector3Array byte method", "print(PackedVector3Array().hex_encode())\n"],
    ["PackedVector2Array int method", "print(PackedVector2Array().to_int32_array())\n"],
    ["PackedColorArray sort allowed but bsearch wrong element", "var c := PackedColorArray()\nprint(c.bsearch(Vector2()))\n"],
    ["String.md5_text with arg", "print(\"abc\".md5_text(1))\n"],
    ["String.md5_buffer with arg", "print(\"abc\".md5_buffer(1))\n"],
    ["String.sha1_text with arg", "print(\"abc\".sha1_text(1))\n"],
    ["String.sha256_buffer with arg", "print(\"abc\".sha256_buffer(1))\n"],
    ["FileAccess.get_md5 missing arg", "print(FileAccess.get_md5())\n"],
    ["FileAccess.get_md5 non-String", "print(FileAccess.get_md5(1))\n"],
    ["FileAccess.get_sha256 missing arg", "print(FileAccess.get_sha256())\n"],
    ["FileAccess.get_sha256 non-String", "print(FileAccess.get_sha256(1))\n"],
    ["String.format no args", "print(\"x\".format())\n"],
    ["String.format scalar values", "print(\"x\".format(1))\n"],
    ["String.format string values", "print(\"x\".format(\"a\"))\n"],
    ["String.format non-String placeholder", "var a: Array[String] = [\"x\"]\nprint(\"x\".format(a, 1))\n"],
    ["String.format too many args", "var a: Array[String] = [\"x\"]\nprint(\"x\".format(a, \"{}\", \"\"))\n"],
    ["String.hash with arg", "print(\"abc\".hash(1))\n"],
    ["String.to_ascii_buffer with arg", "print(\"abc\".to_ascii_buffer(1))\n"],
    ["String.to_utf16_buffer with arg", "print(\"abc\".to_utf16_buffer(1))\n"],
    ["String.hex_to_int with arg", "print(\"ff\".hex_to_int(1))\n"],
    ["String.bin_to_int with arg", "print(\"1\".bin_to_int(1))\n"],
    ["String.is_valid_hex_number non-bool", "print(\"ff\".is_valid_hex_number(1))\n"],
    ["String.is_valid_hex_number too many args", "print(\"ff\".is_valid_hex_number(true, false))\n"],
    ["Vector2i dot rejected", "var v := Vector2i()\nprint(v.dot(v))\n"],
    ["Vector3i normalized rejected", "var v := Vector3i()\nprint(v.normalized())\n"],
    ["Vector4 cross rejected", "var v := Vector4()\nprint(v.cross(v))\n"],
    ["Vector2 cross wrong type", "var v := Vector2()\nprint(v.cross(Vector3()))\n"],
    ["Vector2 normalized with arg", "var v := Vector2()\nprint(v.normalized(1))\n"],
    ["Vector2 is_equal_approx wrong type", "var v := Vector2()\nprint(v.is_equal_approx(Vector3()))\n"],
    ["Vector2 lerp non-numeric weight", "var v := Vector2()\nprint(v.lerp(v, \"x\"))\n"],
    ["Vector2 clampf non-numeric", "var v := Vector2()\nprint(v.clampf(0.0, \"x\"))\n"],
    ["Vector2 maxf non-numeric", "var v := Vector2()\nprint(v.maxf(\"x\"))\n"],
    ["Vector2i clampf rejected", "var v := Vector2i()\nprint(v.clampf(0, 1))\n"],
    ["Vector2 unknown constant", "print(Vector2.NOPE)\n"],
    ["Vector3 unknown axis constant", "print(Vector3.AXIS_W)\n"],
    ["Vector2i unknown constant", "print(Vector2i.INF)\n"],
    ["String.to_camel_case with arg", "print(\"a\".to_camel_case(1))\n"],
    ["String.to_pascal_case with arg", "print(\"a\".to_pascal_case(1))\n"],
    ["String.to_snake_case with arg", "print(\"a\".to_snake_case(1))\n"],
    ["String.to_kebab_case with arg", "print(\"a\".to_kebab_case(1))\n"],
    ["String.capitalize with arg", "print(\"a\".capitalize(1))\n"],
    ["String.is_valid_int with arg", "print(\"1\".is_valid_int(1))\n"],
    ["String.is_valid_float with arg", "print(\"1\".is_valid_float(1))\n"],
    ["String.to_wchar_buffer with arg", "print(\"a\".to_wchar_buffer(1))\n"],
    ["Vector2i floor rejected", "var v := Vector2i()\nprint(v.floor())\n"],
    ["Vector3i direction_to rejected", "var v := Vector3i()\nprint(v.direction_to(v))\n"],
    ["Vector4i posmod rejected", "var v := Vector4i()\nprint(v.posmod(v))\n"],
    ["Vector2 inverse rejected", "var v := Vector2()\nprint(v.inverse())\n"],
    ["Vector2 angle_to wrong type", "var v := Vector2()\nprint(v.angle_to(Vector3()))\n"],
    ["Vector4 angle_to rejected", "var v := Vector4()\nprint(v.angle_to(v))\n"],
    ["Vector2 rotated non-numeric", "var v := Vector2()\nprint(v.rotated(\"x\"))\n"],
    ["Vector3 rotated rejected", "var v := Vector3()\nprint(v.rotated(1.0))\n"],
    ["Vector2 signed_angle_to rejected", "var v := Vector2()\nprint(v.signed_angle_to(v, v))\n"],
    ["Vector4 reflect rejected", "var v := Vector4()\nprint(v.reflect(v))\n"],
    ["Vector2 project wrong type", "var v := Vector2()\nprint(v.project(Vector3()))\n"],
    ["Vector2 limit_length non-numeric", "var v := Vector2()\nprint(v.limit_length(\"x\"))\n"],
    ["Vector3 move_toward non-numeric delta", "var v := Vector3()\nprint(v.move_toward(v, \"x\"))\n"],
    ["Vector2 posmod non-numeric", "var v := Vector2()\nprint(v.posmod(\"x\"))\n"],
    ["Vector2 posmodv wrong type", "var v := Vector2()\nprint(v.posmodv(Vector3()))\n"],
    ["Plane unknown constant", "print(Plane.NOPE)\n"],
    ["Quaternion unknown constant", "print(Quaternion.NOPE)\n"],
    ["Quaternion.from_euler missing arg", "print(Quaternion.from_euler())\n"],
    ["Quaternion.from_euler wrong type", "print(Quaternion.from_euler(Vector2()))\n"],
    ["Quaternion unknown static method", "print(Quaternion.from_axis_angle(Vector3(), 1.0))\n"],
    ["Quaternion.log with arg", "var q := Quaternion()\nprint(q.log(1))\n"],
    ["Quaternion.exp with arg", "var q := Quaternion()\nprint(q.exp(1))\n"],
    ["Quaternion.slerpni non-numeric weight", "var q := Quaternion()\nprint(q.slerpni(q, \"x\"))\n"],
    ["Quaternion.slerpni wrong target", "var q := Quaternion()\nprint(q.slerpni(Vector3(), 0.5))\n"],
    ["Vector2 slerp wrong target", "var v := Vector2()\nprint(v.slerp(Vector3(), 0.5))\n"],
    ["Vector2 slerp non-numeric", "var v := Vector2()\nprint(v.slerp(v, \"x\"))\n"],
    ["Vector2i slerp rejected", "var v := Vector2i()\nprint(v.slerp(v, 0.5))\n"],
    ["Vector4 slerp rejected", "var v := Vector4()\nprint(v.slerp(v, 0.5))\n"],
    ["Vector4 bezier rejected", "var v := Vector4()\nprint(v.bezier_interpolate(v, v, v, 0.5))\n"],
    ["Vector2 rotated missing angle", "var v := Vector2()\nprint(v.rotated())\n"],
    ["Vector3 rotated single arg", "var v := Vector3()\nprint(v.rotated(0.5))\n"],
    ["Vector3 rotated wrong axis", "var v := Vector3()\nprint(v.rotated(Vector2(), 0.5))\n"],
    ["Vector2 cubic wrong arity", "var v := Vector2()\nprint(v.cubic_interpolate(v, v, 0.5))\n"],
    ["Vector2 cubic non-numeric", "var v := Vector2()\nprint(v.cubic_interpolate(v, v, v, \"x\"))\n"],
    ["Vector2 cubic_in_time wrong arity", "var v := Vector2()\nprint(v.cubic_interpolate_in_time(v, v, v, 0.5, 1.0, 0.0))\n"],
    ["Vector2 bezier non-numeric", "var v := Vector2()\nprint(v.bezier_interpolate(v, v, v, \"x\"))\n"],
    ["Vector2.from_angle missing arg", "print(Vector2.from_angle())\n"],
    ["Vector2.from_angle non-numeric", "print(Vector2.from_angle(\"x\"))\n"],
    ["Plane.intersect_3 missing args", "var p := Plane()\nprint(p.intersect_3(p))\n"],
    ["Plane.intersect_3 wrong type", "var p := Plane()\nprint(p.intersect_3(p, Vector3()))\n"],
    ["Plane.intersects_ray non-Vector3", "var p := Plane()\nprint(p.intersects_ray(Vector3(), Vector2()))\n"],
    ["Plane.intersects_segment missing arg", "var p := Plane()\nprint(p.intersects_segment(Vector3()))\n"],
    ["Vector3.octahedron_encode with arg", "var v := Vector3()\nprint(v.octahedron_encode(1))\n"],
    ["Vector2.octahedron_encode rejected", "var v := Vector2()\nprint(v.octahedron_encode())\n"],
    ["Vector4.octahedron_decode rejected", "print(Vector4.octahedron_decode(Vector2()))\n"],
    ["Vector3.octahedron_decode missing arg", "print(Vector3.octahedron_decode())\n"],
    ["Vector3.octahedron_decode wrong arg", "print(Vector3.octahedron_decode(Vector3()))\n"],
    ["var_to_str missing arg", "print(var_to_str())\n"],
    ["var_to_str too many args", "print(var_to_str(1, 2))\n"],
    ["var_to_str void arg", "print(var_to_str(print(1)))\n"],
    ["var_to_str too many args", "print(var_to_str(1, 2))\n"],
    ["str_to_var missing arg", "print(str_to_var())\n"],
    ["str_to_var non-String arg", "print(str_to_var(1))\n"],
    ["var_to_bytes missing arg", "print(var_to_bytes())\n"],
    ["var_to_bytes too many args", "print(var_to_bytes(1, 2))\n"],
    ["var_to_bytes void arg", "print(var_to_bytes(print(1)))\n"],
    ["var_to_bytes too many args", "print(var_to_bytes(1, 2))\n"],
    ["bytes_to_var missing arg", "print(bytes_to_var())\n"],
    ["bytes_to_var non-packed arg", "print(bytes_to_var(1))\n"],
    ["bytes_to_var wrong packed arg", "print(bytes_to_var(PackedInt32Array([1])))\n"],
    ["hash missing arg", "print(hash())\n"],
    ["hash too many args", "print(hash(1, 2))\n"],
    ["hash missing arg", "print(hash())\n"],
    ["hash too many args", "print(hash(1, 2))\n"],
    ["Quaternion.get_euler non-int", "var q := Quaternion()\nprint(q.get_euler(\"x\"))\n"],
    ["Quaternion.get_euler float", "var q := Quaternion()\nprint(q.get_euler(1.5))\n"],
    ["Quaternion.get_euler too many args", "var q := Quaternion()\nprint(q.get_euler(1, 2))\n"],
    ["unknown Euler order constant", "print(EULER_ORDER_NOPE)\n"],
    ["Quaternion.spherical_cubic_interpolate wrong arity", "var q := Quaternion()\nprint(q.spherical_cubic_interpolate(q, q, 1.0))\n"],
    ["Quaternion.spherical_cubic_interpolate non-numeric weight", "var q := Quaternion()\nprint(q.spherical_cubic_interpolate(q, q, q, \"x\"))\n"],
    ["Quaternion.spherical_cubic_interpolate wrong type", "var q := Quaternion()\nprint(q.spherical_cubic_interpolate(q, q, Vector3(), 0.5))\n"],
    ["Quaternion.spherical_cubic_interpolate_in_time wrong arity", "var q := Quaternion()\nprint(q.spherical_cubic_interpolate_in_time(q, q, q, 0.5, 1.0, 0.0))\n"],
    ["Quaternion.spherical_cubic_interpolate_in_time non-numeric time", "var q := Quaternion()\nprint(q.spherical_cubic_interpolate_in_time(q, q, q, 0.5, \"x\", 0.0, 1.0))\n"],
    ["String.c_escape with arg", "print(\"a\".c_escape(1))\n"],
    ["String.xml_escape non-bool", "print(\"a\".xml_escape(1))\n"],
    ["String.containsn non-string", "print(\"a\".containsn(1))\n"],
    ["String.findn missing arg", "print(\"a\".findn())\n"],
    ["String.findn non-int from", "print(\"a\".findn(\"a\", \"x\"))\n"],
    ["String.replacen missing arg", "print(\"a\".replacen(\"a\"))\n"],
    ["String.rsplit non-string delimiter", "print(\"a\".rsplit(1))\n"],
    ["String.rsplit non-bool allow_empty", "print(\"a\".rsplit(\",\", 1))\n"],
    ["String.rsplit non-int maxsplit", "print(\"a\".rsplit(\",\", true, \"x\"))\n"],
    ["String.rsplit too many args", "print(\"a\".rsplit(\",\", true, 1, 2))\n"],
    ["String.get_slicec missing arg", "print(\"a\".get_slicec(44))\n"],
    ["String.get_slicec non-int", "print(\"a\".get_slicec(\"a\", 0))\n"],
    ["String.erase missing arg", "print(\"a\".erase())\n"],
    ["String.erase non-int", "print(\"a\".erase(\"a\"))\n"],
    ["String.insert wrong types", "print(\"a\".insert(1, 2))\n"],
    ["String.remove_char non-int", "print(\"a\".remove_char(\"a\"))\n"],
    ["String.remove_chars non-string", "print(\"a\".remove_chars(1))\n"],
    ["String.replace_char missing arg", "print(\"a\".replace_char(97))\n"],
    ["String.replace_chars wrong types", "print(\"a\".replace_chars(\"a\", \"b\"))\n"],
    ["String.unicode_at missing arg", "print(\"a\".unicode_at())\n"],
    ["String.chr missing arg", "print(String.chr())\n"],
    ["String.chr non-int", "print(String.chr(\"a\"))\n"],
    ["String unknown static method", "print(String.chr(65), String.from_nope())\n"],
    ["String.num missing arg", "print(String.num())\n"],
    ["String.num non-numeric", "print(String.num(\"x\"))\n"],
    ["String.num non-int decimals", "print(String.num(1.0, \"x\"))\n"],
    ["String.num too many args", "print(String.num(1.0, 2, 3))\n"],
    ["String.num_int64 missing arg", "print(String.num_int64())\n"],
    ["String.num_int64 non-int", "print(String.num_int64(1.0))\n"],
    ["String.num_int64 non-int base", "print(String.num_int64(1, \"x\"))\n"],
    ["String.num_int64 non-bool capitalize", "print(String.num_int64(1, 10, 1))\n"],
    ["String.num_uint64 non-int", "print(String.num_uint64(\"x\"))\n"],
    ["String.num_scientific missing arg", "print(String.num_scientific())\n"],
    ["String.num_scientific non-numeric", "print(String.num_scientific(\"x\"))\n"],
    ["String.humanize_size missing arg", "print(String.humanize_size())\n"],
    ["String.humanize_size non-int", "print(String.humanize_size(1.0))\n"],
    ["String.match missing arg", "print(\"a\".match())\n"],
    ["String.match non-string", "print(\"a\".match(1))\n"],
    ["String.matchn non-string", "print(\"a\".matchn(1))\n"],
    ["String.bigrams with arg", "print(\"a\".bigrams(1))\n"],
    ["String.dedent with arg", "print(\"a\".dedent(1))\n"],
    ["String.indent missing arg", "print(\"a\".indent())\n"],
    ["String.indent non-string", "print(\"a\".indent(1))\n"],
    ["String.is_subsequence_of missing arg", "print(\"a\".is_subsequence_of())\n"],
    ["String.is_subsequence_of non-string", "print(\"a\".is_subsequence_of(1))\n"],
    ["String.similarity missing arg", "print(\"a\".similarity())\n"],
    ["String.similarity non-string", "print(\"a\".similarity(1))\n"],
    ["PackedByteArray.encode_float wrong offset", "var b := PackedByteArray()\nb.encode_float(1.0, 1.5)\n"],
    ["PackedByteArray.encode_float non-numeric", "var b := PackedByteArray()\nb.encode_float(0, \"x\")\n"],
    ["PackedByteArray.encode_s64 non-int", "var b := PackedByteArray()\nb.encode_s64(0, 1.5)\n"],
    ["PackedByteArray.encode_u64 missing arg", "var b := PackedByteArray()\nb.encode_u64(0)\n"],
    ["PackedByteArray.decode_float missing arg", "var b := PackedByteArray()\nprint(b.decode_float())\n"],
    ["PackedByteArray.decode_double non-int", "var b := PackedByteArray()\nprint(b.decode_double(\"x\"))\n"],
    ["PackedByteArray.decode_half missing arg", "var b := PackedByteArray()\nprint(b.decode_half())\n"],
    ["PackedByteArray.decode_s64 non-int", "var b := PackedByteArray()\nprint(b.decode_s64(\"x\"))\n"],
    ["PackedByteArray.bswap16 non-int", "var b := PackedByteArray()\nb.bswap16(\"x\")\n"],
    ["PackedByteArray.bswap32 too many args", "var b := PackedByteArray()\nb.bswap32(0, 1, 2)\n"],
    ["PackedByteArray.get_string_from_ascii with arg", "var b := PackedByteArray()\nprint(b.get_string_from_ascii(1))\n"],
    ["PackedByteArray.get_string_from_utf32 with arg", "var b := PackedByteArray()\nprint(b.get_string_from_utf32(1))\n"],
    ["PackedInt32Array.to_int64_array rejected", "var p := PackedInt32Array([1])\nprint(p.to_int64_array())\n"],
    ["PackedInt32Array.to_color_array rejected", "var p := PackedInt32Array([1])\nprint(p.to_color_array())\n"],
    ["PackedByteArray.encode_var missing args", "var b := PackedByteArray()\nprint(b.encode_var(0))\n"],
    ["PackedByteArray.encode_var non-int offset", "var b := PackedByteArray()\nprint(b.encode_var(\"x\", 1))\n"],
    ["PackedByteArray.encode_var void value", "var b := PackedByteArray()\nprint(b.encode_var(0, print(1)))\n"],
    ["PackedByteArray.encode_var non-bool allow_objects", "var b := PackedByteArray()\nprint(b.encode_var(0, 1, 1))\n"],
    ["PackedInt32Array.encode_var rejected", "var p := PackedInt32Array([1])\nprint(p.encode_var(0, 1))\n"],
    ["PackedByteArray.decode_var missing arg", "var b := PackedByteArray()\nprint(b.decode_var())\n"],
    ["PackedByteArray.decode_var non-int", "var b := PackedByteArray()\nprint(b.decode_var(\"x\"))\n"],
    ["PackedByteArray.decode_var non-bool allow_objects", "var b := PackedByteArray()\nprint(b.decode_var(0, 1))\n"],
    ["PackedByteArray.decode_var_size non-int", "var b := PackedByteArray()\nprint(b.decode_var_size(\"x\"))\n"],
    ["PackedByteArray.has_encoded_var missing arg", "var b := PackedByteArray()\nprint(b.has_encoded_var())\n"],
    ["PackedInt32Array.decode_var rejected", "var p := PackedInt32Array([1])\nprint(p.decode_var(0))\n"],
    ["String.path_join missing arg", "print(\"a\".path_join())\n"],
    ["String.path_join non-string", "print(\"a\".path_join(1))\n"],
    ["String.get_base_dir with arg", "print(\"a\".get_base_dir(1))\n"],
    ["String.get_basename with arg", "print(\"a\".get_basename(1))\n"],
    ["String.get_extension with arg", "print(\"a\".get_extension(1))\n"],
    ["String.get_file with arg", "print(\"a\".get_file(1))\n"],
    ["String.simplify_path with arg", "print(\"a\".simplify_path(1))\n"],
    ["String.validate_node_name with arg", "print(\"a\".validate_node_name(1))\n"],
    ["String.validate_filename with arg", "print(\"a\".validate_filename(1))\n"],
    ["String.uri_file_decode with arg", "print(\"a\".uri_file_decode(1))\n"],
    ["String.is_absolute_path with arg", "print(\"a\".is_absolute_path(1))\n"],
    ["String.is_relative_path with arg", "print(\"a\".is_relative_path(1))\n"],
    ["String.is_valid_filename with arg", "print(\"a\".is_valid_filename(1))\n"],
    ["String.is_valid_ascii_identifier with arg", "print(\"a\".is_valid_ascii_identifier(1))\n"],
    ["String.is_valid_identifier with arg", "print(\"a\".is_valid_identifier(1))\n"],
    ["String.is_valid_html_color with arg", "print(\"a\".is_valid_html_color(1))\n"],
    ["String.casecmp_to missing arg", "print(\"a\".casecmp_to())\n"],
    ["String.nocasecmp_to non-string", "print(\"a\".nocasecmp_to(1))\n"],
    ["String.naturalcasecmp_to missing arg", "print(\"a\".naturalcasecmp_to())\n"],
    ["String.naturalnocasecmp_to non-string", "print(\"a\".naturalnocasecmp_to(1))\n"],
    ["String.filecasecmp_to missing arg", "print(\"a\".filecasecmp_to())\n"],
    ["String.filenocasecmp_to non-string", "print(\"a\".filenocasecmp_to(1))\n"],
    ["String.is_valid_unicode_identifier with arg", "print(\"a\".is_valid_unicode_identifier(1))\n"],
    ["String.is_valid_ip_address with arg", "print(\"a\".is_valid_ip_address(1))\n"],
    ["Color.html_is_valid missing arg", "print(Color.html_is_valid())\n"],
    ["Color.html_is_valid non-string", "print(Color.html_is_valid(1))\n"],
    ["Color.from_hsv too few args", "print(Color.from_hsv(0.1, 0.2))\n"],
    ["Color.from_hsv too many args", "print(Color.from_hsv(0.1, 0.2, 0.3, 1.0, 2))\n"],
    ["Color.from_hsv non-numeric", "print(Color.from_hsv(\"a\", 0.2, 0.3))\n"],
    ["Color.from_rgbe9995 missing arg", "print(Color.from_rgbe9995())\n"],
    ["Color.from_rgbe9995 non-int", "print(Color.from_rgbe9995(1.0))\n"],
    ["Color.from_ok_hsl missing args", "print(Color.from_ok_hsl())\n"],
    ["Color.from_ok_hsl too few args", "print(Color.from_ok_hsl(0.1, 0.2))\n"],
    ["Color.from_ok_hsl too many args", "print(Color.from_ok_hsl(0.1, 0.2, 0.3, 1.0, 2))\n"],
    ["Color.from_ok_hsl non-numeric", "print(Color.from_ok_hsl(\"a\", 0.2, 0.3))\n"],
    ["Color.to_rgba32 with arg", "var c := Color(1.0, 1.0, 1.0, 1.0)\nprint(c.to_rgba32(1))\n"],
    ["Color.to_argb32 with arg", "var c := Color(1.0, 1.0, 1.0, 1.0)\nprint(c.to_argb32(1))\n"],
    ["Color.to_abgr32 with arg", "var c := Color(1.0, 1.0, 1.0, 1.0)\nprint(c.to_abgr32(1))\n"],
    ["Color.to_rgba64 with arg", "var c := Color(1.0, 1.0, 1.0, 1.0)\nprint(c.to_rgba64(1))\n"],
    ["Color.to_argb64 with arg", "var c := Color(1.0, 1.0, 1.0, 1.0)\nprint(c.to_argb64(1))\n"],
    ["Color.to_abgr64 with arg", "var c := Color(1.0, 1.0, 1.0, 1.0)\nprint(c.to_abgr64(1))\n"],
    ["Color.is_equal_approx missing arg", "var c := Color(1.0, 1.0, 1.0, 1.0)\nprint(c.is_equal_approx())\n"],
    ["Color.is_equal_approx non-color", "var c := Color(1.0, 1.0, 1.0, 1.0)\nprint(c.is_equal_approx(1))\n"],
    ["Vector2 unknown static method", "print(Vector2.from_angle(0.5), Vector2.from_other(0.5))\n"],
    ["Vector2 mixed with Vector2i", "var v := Vector2(1.0, 2.0)\nvar i := Vector2i(1, 2)\nprint(v + i)\n"],
    ["Vector2 scalar addition", "var v := Vector2(1.0, 2.0)\nprint(v + 1.0)\n"],
    ["scalar divided by Vector2", "var v := Vector2(1.0, 2.0)\nprint(1.0 / v)\n"],

    ["Vector2 clamp arity", "var v := Vector2(1.0, 2.0)\nprint(v.clamp(Vector2(0.0, 0.0)))\n"],
    ["Vector2i-only snappedi on Vector2", "var v := Vector2(1.0, 2.0)\nprint(v.snappedi(2.0))\n"],
    ["Vector2 constructor with String", 'print(Vector2("a", 2.0))\n'],
    ["Vector2 constructor with one number", "print(Vector2(1.0))\n"],
    ["Vector2 indexing", "var v := Vector2(1.0, 2.0)\nprint(v[0])\n"],
    ["Vector2 for loop", "for x in Vector2(1.0, 2.0):\n\tprint(x)\n"],
    ["byte codec on PackedInt32Array", "var p := PackedInt32Array([1])\nprint(p.hex_encode())\n"],
    ["byte encode float value", "var b := PackedByteArray([1])\nb.encode_u16(0, 1.0)\n"],
    ["to_int32_array on PackedInt32Array", "var p := PackedInt32Array([1])\nprint(p.to_int32_array())\n"],
  ];

  for (const [name, source] of rejected) {
    it(`rejects ${name}`, () => {
      expect(() => compileGd(source)).toThrow(UnsupportedError);
    });
  }
});

describe("P4 compiler slices", () => {
  it("compiles FileAccess reads and constants", () => {
    const source = compileGd('var f = FileAccess.open("x", FileAccess.READ)\nprint(f != null, f.get_as_text())\nf.close()\n');
    expect(source).toContain("gdFileMode(1)");
    expect(source).not.toContain("host.fs.open(");
    expect(source).toContain("host.fs.readAll(f)");
    expect(source).toContain("type GdFileHandle");
  });

  it("compiles FileAccess writes and directory listing", () => {
    const source = compileGd('var w = FileAccess.open("x", FileAccess.WRITE)\nw.store_string("a")\nw.close()\nprint(DirAccess.get_files_at("d"))\n');
    expect(source).toContain("gdFileMode(2)");
    expect(source).toContain("host.fs.storeString(");
    expect(source).toContain("host.fs.listFiles(");
  });

  it("compiles OS and Time white-list members", () => {
    const source = compileGd('print(OS.get_name(), OS.get_environment("K"), OS.has_environment("K"), Time.get_ticks_msec(), Time.get_unix_time_from_system())\n');
    expect(source).toContain("host.os.getName()");
    expect(source).toContain('gdOsEnvGet(host, "K")');
    expect(source).toContain('gdOsEnvHas(host, "K")');
    expect(source).toContain("host.os.ticksMsec()");
    expect(source).toContain("host.os.unixTime()");
  });
});

describe("P5 compiler slices", () => {
  it("compiles user classes across dependency files", () => {
    const deps = [
      'class_name BaseThing\nvar label: String = "base"\nfunc name() -> String:\n\treturn label\n',
      'class_name ChildThing\nextends BaseThing\nfunc name() -> String:\n\treturn label + " child"\n',
    ];
    const source = compileGd("var c = ChildThing.new()\nprint(c.name())\nprint(c is BaseThing)\n", deps);
    expect(source).toContain("class ChildThing extends BaseThing");
    expect(source).toContain("override name(");
    expect(source).toContain("new ChildThing()");
    expect(source).toContain("instanceof BaseThing");
  });

  it("compiles enum members and lambda calls", () => {
    const source = compileGd('enum Shade { RED, GREEN }\nprint(Shade.RED)\nvar f = func(x: int) -> int: return x + 1\nprint(f.call(2))\n');
    expect(source).toContain("const Shade = { RED: 0, GREEN: 1 } as const");
    expect(source).toContain("Shade.RED");
    expect(source).toContain("f(2)");
  });
});

describe("P7 compiler slices", () => {
  it("compiles deterministic numeric builtins", () => {
    const source = compileGd(
      'print(abs(-2), sign(-2.5), floor(2.7), ceil(2.1), round(-2.5), clamp(15, 0, 10), min(3, 7), max(3.5, 7.5), pow(2.0, 10.0), sqrt(9.0), lerp(0.0, 10.0, 0.25), deg_to_rad(180.0), rad_to_deg(3.141592653589793), snapped(2.3, 0.5))\n',
    );
    expect(source).toContain("Math.abs(");
    expect(source).toContain("Math.sign(");
    expect(source).toContain("Math.floor(");
    expect(source).toContain("Math.ceil(");
    expect(source).toContain("gdFloatRound(");
    expect(source).toContain("Math.min(Math.max(");
    expect(source).toContain("Math.pow(");
    expect(source).toContain("Math.PI");
  });

  it("compiles NaN and infinity predicates", () => {
    const source = compileGd("var zero: float = 0.0\nvar nan: float = zero / zero\nprint(is_nan(nan), is_inf(1.0 / zero))\n");
    expect(source).toContain("Number.isNaN(");
    expect(source).toContain("Number.isFinite(");
  });
});

describe("P8 compiler slices", () => {
  it("compiles seeded random builtins", () => {
    const source = compileGd(
      "seed(1)\nprint(randi(), randf(), randi_range(0, 10), randf_range(0.0, 1.0))\nrandomize()\n",
    );
    expect(source).toContain("gdSeed(1)");
    expect(source).toContain("gdRandi()");
    expect(source).toContain("gdRandf()");
    expect(source).toContain("gdRandiRange(0, 10)");
    expect(source).toContain("gdRandfRange(0.0, 1.0)");
    expect(source).toContain("gdRandomize()");
  });
});

describe("P13 compiler slices", () => {
  it("compiles packed array construction, printing and equality", () => {
    const source = compileGd(
      'var a: PackedInt32Array = PackedInt32Array([1, 2])\nvar b := PackedFloat32Array([1.5])\nvar s := PackedStringArray()\nprint(a, b, s, typeof(a), a == PackedInt32Array([1, 2]), a + PackedInt32Array([3]))\n',
    );
    expect(source).toContain("new GdPackedInt32Array(gdArrayValues(");
    expect(source).toContain("new GdPackedFloat32Array(gdArrayValues(");
    expect(source).toContain("new GdPackedStringArray()");
    expect(source).toContain("toPrintString()");
    expect(source).toContain("30");
    expect(source).toContain(".equals(");
    expect(source).toContain(".concat(");
  });

  it("compiles packed array methods, indices and byte encoding", () => {
    const source = compileGd(
      'var a := PackedInt32Array([1, 2])\na.append(3)\na.sort()\nvar n := a.bsearch(2)\nvar x := a[0]\na[1] = 5\nprint(n, x, a.size(), a.has(5), a.slice(1), a.duplicate(), a.to_byte_array())\n',
    );
    expect(source).toContain(".append(3)");
    expect(source).toContain(".sort()");
    expect(source).toContain(".bsearch(2)");
    expect(source).toContain(".get(0)");
    expect(source).toContain(".set(1, 5)");
    expect(source).toContain(".toByteArray()");
    expect(source).toContain("GdPackedByteArray");
  });
});

describe("P13b and P13c packed byte slices", () => {
  it("compiles packed byte methods and codec helpers", () => {
    const source = compileGd(
      'var b := PackedByteArray([1, 2, 3, 4])\nb.append(5)\nb.sort()\nprint(b.size(), b.hex_encode(), b.get_string_from_utf8(), b.decode_u32(0), b.to_int32_array())\nb.encode_u16(0, 7)\nprint(b.slice(1), b.duplicate(), b.bsearch(2), typeof(b))\n',
    );
    expect(source).toContain("new GdPackedByteArray(");
    expect(source).toContain(".append(5)");
    expect(source).toContain(".hexEncode()");
    expect(source).toContain(".getStringFromUtf8()");
    expect(source).toContain(".decodeU32(0)");
    expect(source).toContain(".toInt32Array()");
    expect(source).toContain(".encodeU16(0, 7)");
  });
});

describe("P13d math vector slices", () => {
  it("compiles Vector2 construction, fields and operations", () => {
    const source = compileGd(
      'var v := Vector2(0.1, 0.2)\nv.x = 3.5\nprint(v + Vector2(1.0, 1.0), v * 2.0, 2.0 * v, v / 2.0, -v, v == Vector2(1.0, 2.0), v < Vector2(2.0, 1.0), v.length(), typeof(v))\n',
    );
    expect(source).toContain("new GdVector2(0.1, 0.2).copy()");
    expect(source).toContain("v.x = gdFloat32(3.5)");
    expect(source).toContain(".add(new GdVector2(1.0, 1.0))");
    expect(source).toContain(".scale(2.0)");
    expect(source).toContain(".divScalar(2.0)");
    expect(source).toContain(".negate()");
    expect(source).toContain(".equals(new GdVector2(1.0, 2.0))");
    expect(source).toContain(".lessThan(new GdVector2(2.0, 1.0))");
  });

  it("compiles Vector2i construction, fields and integer operations", () => {
    const source = compileGd(
      'var i := Vector2i(3, -4)\ni.y = 5\nprint(i * 2, 2 * i, i * 2.0, i / 2.0, i / Vector2i(2, 2), i.mini(3), i.clampi(0, 2), i.snappedi(2), i.length_squared(), typeof(i))\n',
    );
    expect(source).toContain("new GdVector2i(3, (-4)).copy()");
    expect(source).toContain("i.y = gdInt32(5)");
    expect(source).toContain(".scaleInt(2)");
    expect(source).toContain(".scaleFloat(2.0)");
    expect(source).toContain(".divFloat(2.0)");
    expect(source).toContain(".divVec(new GdVector2i(2, 2))");
    expect(source).toContain(".clampi(0, 2)");
    expect(source).toContain(".snappedi(2)");
  });

  it("compiles Vector2/Vector2i conversions and copies", () => {
    const source = compileGd(
      'var a := Vector2(Vector2i(1, 2))\nvar b := Vector2(a)\nvar c := Vector2i(Vector2(1.9, -1.9))\nprint(a, b, c)\n',
    );
    expect(source).toContain("new GdVector2(new GdVector2i(1, 2))");
    expect(source).toContain("new GdVector2(a)");
    expect(source).toContain("new GdVector2i(new GdVector2(1.9, (-1.9)))");
    expect(source).toContain("new GdVector2(a).copy()");
  });
});

describe("P13e math vector3 slices", () => {
  it("compiles Vector3 and Vector3i construction and operations", () => {
    const source = compileGd(
      'var v := Vector3(1.5, 2.5, 3.5)\nv.z = 4.5\nvar i := Vector3i(1, 2, 3)\nprint(v + Vector3(1.0, 1.0, 1.0), v * 2.0, 2.0 * i, i / Vector3i(2, 2, 2), -v, v.max_axis_index(), typeof(v), typeof(i))\n',
    );
    expect(source).toContain("new GdVector3(1.5, 2.5, 3.5).copy()");
    expect(source).toContain("v.z = gdFloat32(4.5)");
    expect(source).toContain("new GdVector3i(1, 2, 3).copy()");
    expect(source).toContain(".add(new GdVector3(1.0, 1.0, 1.0))");
    expect(source).toContain(".scale(2.0)");
    expect(source).toContain(".scaleFloat(2.0)");
    expect(source).toContain(".divVec(new GdVector3i(2, 2, 2))");
    expect(source).toContain(".negate()");
  });
});

describe("P13f rect slices", () => {
  it("compiles Rect2 and Rect2i construction, members and methods", () => {
    const source = compileGd(
      'var r := Rect2(1.0, 2.0, 3.0, 4.0)\nr.position = Vector2(5.0, 6.0)\nr.size.x = 7.0\nr.end.y = 8.0\nvar i := Rect2i(Vector2i(1, 2), Vector2i(3, 4))\nprint(r, r.position, r.end, r.grow(1.0), r.intersects(Rect2(0.0, 0.0, 9.0, 9.0), true), i.get_center(), i.expand(Vector2i(9, 9)), typeof(r), i.get_area())\n',
    );
    expect(source).toContain("new GdRect2(1.0, 2.0, 3.0, 4.0).copy()");
    expect(source).toContain("r.setPosition(new GdVector2(5.0, 6.0).copy())");
    expect(source).toContain("r.setSizeX(7.0)");
    expect(source).toContain("r.setEndY(8.0)");
    expect(source).toContain("new GdRect2i(new GdVector2i(1, 2), new GdVector2i(3, 4))");
    expect(source).toContain("r.getPosition()");
    expect(source).toContain("r.getEnd()");
    expect(source).toContain(".grow(1.0)");
    expect(source).toContain(".intersects(new GdRect2(0.0, 0.0, 9.0, 9.0), true)");
    expect(source).toContain("i.getCenter()");
    expect(source).toContain("i.expand(new GdVector2i(9, 9))");
  });
});

describe("P13g color slices", () => {
  it("compiles Color constructors, fields, operators and methods", () => {
    const source = compileGd(
      'var c := Color(0.1, 0.2, 0.3, 0.4)\nc.r = 0.5\nvar d := Color("#ff0000")\nvar e := Color.from_rgba8(255, 0, 0, 128)\nvar h := Color.hex(0xff0000)\nvar h64 := Color.hex64(0x12345678)\nprint(c + d, c * 2.0, 2.0 * c, c / 2, c / d, -c, e.blend(c), c.lerp(d, 0.5), c.srgb_to_linear(), c.linear_to_srgb(), c.lightened(0.1), c.darkened(0.2), c.inverted(), c.get_luminance(), c.clamp(), c.to_html(), c.to_html(false), Color.html("#abc"), Color.from_string("red", d), typeof(c), c.r)\n',
    );
    expect(source).toContain("new GdColor(0.1, 0.2, 0.3, 0.4).copy()");
    expect(source).toContain("c.r = gdFloat32(0.5)");
    expect(source).toContain('new GdColor("#ff0000").copy()');
    expect(source).toContain("GdColor.fromRgba8(255, 0, 0, 128)");
    expect(source).toContain("GdColor.hex(16711680)");
    expect(source).toContain("GdColor.hex64(");
    expect(source).toContain('GdColor.html("#abc")');
    expect(source).toContain("GdColor.fromString(");
    expect(source).toContain(".add(");
    expect(source).toContain(".scale(2.0)");
    expect(source).toContain(".divScalar(2)");
    expect(source).toContain(".divVec(");
    expect(source).toContain(".negate()");
    expect(source).toContain(".blend(");
    expect(source).toContain(".srgbToLinear()");
    expect(source).toContain(".linearToSrgb()");
    expect(source).toContain(".toHtml()");
    expect(source).toContain(".getLuminance()");
  });
});

describe("P14 host api slices", () => {
  it("compiles extended FileAccess methods", () => {
    const source = compileGd(
      'var f = FileAccess.open("res://x.txt", FileAccess.READ)\nprint(f.is_open(), f.get_length(), f.get_position(), f.eof_reached(), f.get_error(), f.get_path(), f.get_path_absolute())\nf.seek(1)\nf.seek_end()\nf.flush()\nprint(f.get_csv_line(), f.get_csv_line(";"), f.store_line("a"), f.store_csv_line(PackedStringArray(["a"]), ";"), FileAccess.get_size("res://x.txt"))\nf.close()\n',
    );
    expect(source).toContain("host.fs.isOpen(f)");
    expect(source).toContain("host.fs.getLength(f)");
    expect(source).toContain("host.fs.getPosition(f)");
    expect(source).toContain("host.fs.eofReached(f)");
    expect(source).toContain("host.fs.getError(f)");
    expect(source).toContain("host.fs.getPath(f)");
    expect(source).toContain("host.fs.getPathAbsolute(f)");
    expect(source).toContain("host.fs.seek(f, 1)");
    expect(source).toContain("host.fs.seekEnd(f, 0)");
    expect(source).toContain("host.fs.flush(f)");
    expect(source).toContain("new GdPackedStringArray(host.fs.readCsvLine(f, \",\"))");
    expect(source).toContain("host.fs.storeCsvLine(f, new GdPackedStringArray(");
    expect(source).toContain(".values(), \";\")");
    expect(source).toContain("host.fs.getSize(");
    expect(source).toContain("GdPackedStringArray");
  });

  it("compiles DirAccess handles and directory methods", () => {
    const source = compileGd(
      'var d = DirAccess.open("res://dir")\nprint(d != null, DirAccess.get_open_error())\nif d != null:\n\tprint(d.get_current_dir(), d.get_current_dir(false), d.current_is_dir())\n\tprint(d.get_files(), d.get_directories())\n\tprint(d.dir_exists("a"), d.file_exists("a.txt"))\n\tprint(d.make_dir("x"), d.make_dir_recursive("y/z"), d.rename("a", "b"), d.remove("a"))\n',
    );
    expect(source).toContain("GdDirHandle");
    expect(source).toContain("host.fs.openDir(\"res://dir\")");
    expect(source).toContain("host.fs.getDirOpenError()");
    expect(source).toContain("host.fs.getCurrentDir(gdDirResolve(host, d), true)");
    expect(source).toContain("host.fs.getCurrentDir(gdDirResolve(host, d), false)");
    expect(source).toContain("gdDirCurrentIsDir(host, d)");
    expect(source).toContain("new GdPackedStringArray(gdDirFiles(host, d))");
    expect(source).toContain("new GdPackedStringArray(gdDirDirectories(host, d))");
    expect(source).toContain("host.fs.dirExists(gdDirResolve(host, d), \"a\")");
    expect(source).toContain("host.fs.dirFileExists(gdDirResolve(host, d), \"a.txt\")");
    expect(source).toContain("host.fs.makeDir(gdDirResolve(host, d), \"x\")");
    expect(source).toContain("host.fs.makeDirRecursive(gdDirResolve(host, d), \"y/z\")");
    expect(source).toContain("host.fs.renameEntry(gdDirResolve(host, d), \"a\", \"b\")");
    expect(source).toContain("host.fs.removeEntry(gdDirResolve(host, d), \"a\")");
  });

  it("compiles OS info and feature queries", () => {
    const source = compileGd(
      'print(OS.get_version(), OS.get_version_alias(), OS.is_debug_build(), OS.get_processor_count(), OS.get_locale(), OS.get_locale_language())\nprint(OS.get_temp_dir(), OS.get_user_data_dir(), OS.get_cache_dir(), OS.get_config_dir())\nprint(OS.get_system_dir(OS.SYSTEM_DIR_DESKTOP), OS.get_system_dir(OS.SYSTEM_DIR_DOCUMENTS, false), OS.has_feature("windows"))\n',
    );
    expect(source).toContain("host.os.getVersion()");
    expect(source).toContain("host.os.getVersionAlias()");
    expect(source).toContain("host.os.isDebugBuild()");
    expect(source).toContain("host.os.getProcessorCount()");
    expect(source).toContain("host.os.getLocale()");
    expect(source).toContain("host.os.getLocaleLanguage()");
    expect(source).toContain("host.os.getTempDir()");
    expect(source).toContain("host.os.getUserDataDir()");
    expect(source).toContain("host.os.getCacheDir()");
    expect(source).toContain("host.os.getConfigDir()");
    expect(source).toContain("host.os.getSystemDir(0, true)");
    expect(source).toContain("host.os.getSystemDir(2, false)");
    expect(source).toContain('host.os.hasFeature("windows")');
  });

  it("compiles Time conversions and system clock helpers", () => {
    const source = compileGd(
      'var d: Dictionary[String, int] = {"year": 2024, "month": 1, "day": 1}\nprint(Time.get_unix_time_from_datetime_dict(d), Time.get_datetime_dict_from_unix_time(5), Time.get_date_dict_from_unix_time(5), Time.get_time_dict_from_unix_time(5))\nprint(Time.get_date_string_from_unix_time(5), Time.get_time_string_from_unix_time(5), Time.get_datetime_string_from_unix_time(5), Time.get_datetime_string_from_unix_time(5, true))\nprint(Time.get_datetime_dict_from_system(), Time.get_date_dict_from_system(true), Time.get_time_dict_from_system())\nprint(Time.get_date_string_from_system(true), Time.get_time_string_from_system(), Time.get_datetime_string_from_system(false, true))\nprint(Time.get_time_zone_from_system(), Time.get_ticks_usec(), Time.get_unix_time_from_system())\n',
    );
    expect(source).toContain("gdTimeUnixFromDatetimeDict(d)");
    expect(source).toContain("gdTimeDatetimeDictFromUnix(5)");
    expect(source).toContain("gdTimeDateDictFromUnix(5)");
    expect(source).toContain("gdTimeTimeDictFromUnix(5)");
    expect(source).toContain("gdTimeDateStringFromUnix(5)");
    expect(source).toContain("gdTimeTimeStringFromUnix(5)");
    expect(source).toContain("gdTimeDatetimeStringFromUnix(5, false)");
    expect(source).toContain("gdTimeDatetimeStringFromUnix(5, true)");
    expect(source).toContain("gdTimeDatetimeDictFromSystem(host, false)");
    expect(source).toContain("gdTimeDateDictFromSystem(host, true)");
    expect(source).toContain("gdTimeTimeDictFromSystem(host, false)");
    expect(source).toContain("gdTimeDateStringFromSystem(host, true)");
    expect(source).toContain("gdTimeTimeStringFromSystem(host, false)");
    expect(source).toContain("gdTimeDatetimeStringFromSystem(host, false, true)");
    expect(source).toContain("gdTimeZoneFromSystem(host)");
    expect(source).toContain("host.os.ticksUsec()");
    expect(source).toContain("host.os.unixTime()");
  });
});

describe("P15 stdlib leftover slices", () => {
  it("compiles PackedInt64Array and PackedFloat64Array", () => {
    const source = compileGd(
      'var a := PackedInt64Array([1, 2])\nvar b := PackedFloat64Array([1.0, 2.5])\nprint(typeof(a), typeof(b), a.to_byte_array(), b.slice(0, 1))\na.append(3)\nprint(a.bsearch(2), b.find(2.5))\n',
    );
    expect(source).toContain("new GdPackedInt64Array(");
    expect(source).toContain("new GdPackedFloat64Array(");
    expect(source).toContain("a.toByteArray()");
    expect(source).toContain("b.slice(0, 1)");
    expect(source).toContain("a.bsearch(2)");
  });

  it("compiles String extension helpers", () => {
    const source = compileGd(
      'print("|".join(PackedStringArray(["a", "b"])))\nprint("1,2".split_floats(","), "1,,2".split_floats(",", false))\nprint("4142".hex_decode(), "hi".to_utf8_buffer(), "a b".uri_encode(), "a%20b".uri_decode())\n',
    );
    expect(source).toContain("gdStringJoin(");
    expect(source).toContain("new GdPackedFloat64Array(gdStringSplitFloats(");
    expect(source).toContain("new GdPackedByteArray(gdStringHexDecode(");
    expect(source).toContain("new GdPackedByteArray(gdStringToUtf8Buffer(");
    expect(source).toContain("gdStringUriEncode(");
    expect(source).toContain("gdStringUriDecode(");
  });

  it("compiles Array leftovers and Dictionary leftovers", () => {
    const source = compileGd(
      'var a: Array[int] = [1, 2, 3]\nprint(a.bsearch(2), a.bsearch_custom(2, func(x: int, y: int) -> bool: return x < y))\na.sort_custom(func(x: int, y: int) -> bool: return x > y)\nseed(1)\nprint(a.pick_random())\na.shuffle()\nvar d: Dictionary[String, int] = {"a": 1}\nprint(d.get_or_add("b", 2), d.merged(d, true), d.recursive_equal(d, 3), d.duplicate_deep())\n',
    );
    expect(source).toContain("a.bsearchCustom(2,");
    expect(source).toContain("a.sortCustom(");
    expect(source).toContain("a.pickRandom()");
    expect(source).toContain("a.shuffle()");
    expect(source).toContain("d.getOrAdd(\"b\", 2)");
    expect(source).toContain("d.merged(d, true)");
    expect(source).toContain("d.recursiveEqual(d, 3)");
    expect(source).toContain("d.duplicateDeep()");
  });
});

describe("P16 Vector4 slices", () => {
  it("compiles Vector4 and Vector4i", () => {
    const source = compileGd(
      'var a := Vector4(1.0, 2.0, 3.0, 4.0)\nvar b := Vector4i(1, 2, 3, 4)\nprint(a.x, a.w, a.length(), a.max_axis_index(), b.w, b.clampi(0, 2), typeof(a), typeof(b))\nprint(Vector4(b), Vector4i(a))\na.w = 9.0\nb.y = 5\nprint(a + Vector4(1.0, 1.0, 1.0, 1.0), b * 2, b * 2.0, -b)\n',
    );
    expect(source).toContain("new GdVector4(1.0, 2.0, 3.0, 4.0)");
    expect(source).toContain("new GdVector4i(1, 2, 3, 4)");
    expect(source).toContain("a.length()");
    expect(source).toContain("a.maxAxisIndex()");
    expect(source).toContain("b.clampi(0, 2)");
    expect(source).toContain("new GdVector4(b)");
    expect(source).toContain("new GdVector4i(a)");
    expect(source).toContain("a.w = gdFloat32(9.0)");
    expect(source).toContain("b.y = gdInt32(5)");
    expect(source).toContain("b.scaleFloat(2.0)");
  });
});

describe("P17 Plane and Quaternion slices", () => {
  it("compiles Plane constructors, fields and methods", () => {
    const source = compileGd(
      'var p := Plane(1, 2, 3, 4)\nvar q := Plane(Vector3(1.0, 0.0, 0.0), 2.0)\nvar r := Plane(Vector3(0.0, 1.0, 0.0), Vector3(0.0, 2.0, 0.0))\nvar s := Plane(Vector3(1.0, 0.0, 0.0), Vector3(0.0, 1.0, 0.0), Vector3(0.0, 0.0, 1.0))\np.x = 5.0\np.d = 2.0\np.normal = Vector3(1.0, 0.0, 0.0)\nprint(p.distance_to(Vector3(0.0, 0.0, 0.0)), p.get_center(), p.has_point(Vector3(0.0, 0.0, 0.0)), p.is_equal_approx(q), p.is_finite(), p.is_point_over(Vector3(0.0, 0.0, 0.0)), p.normalized(), p.project(Vector3(1.0, 2.0, 3.0)), -p, p == q, typeof(p))\n',
    );
    expect(source).toContain("new GdPlane(1, 2, 3, 4)");
    expect(source).toContain("new GdPlane(");
    expect(source).toContain("p.distanceTo(");
    expect(source).toContain("p.getCenter()");
    expect(source).toContain("p.hasPoint(");
    expect(source).toContain("p.isEqualApprox(q)");
    expect(source).toContain("p.isFinite()");
    expect(source).toContain("p.isPointOver(");
    expect(source).toContain("p.normalized()");
    expect(source).toContain("p.project(");
    expect(source).toContain("p.negate()");
    expect(source).toContain("p.x = gdFloat32(5.0)");
    expect(source).toContain("p.d = gdFloat32(2.0)");
    expect(source).toContain("p.normal = new GdVector3(1.0, 0.0, 0.0).copy()");
  });

  it("compiles Quaternion constructors, fields, operators and methods", () => {
    const source = compileGd(
      'var q := Quaternion(1.0, 2.0, 3.0, 4.0)\nvar a := Quaternion(Vector3(0.0, 1.0, 0.0), 1.0)\nvar b := Quaternion(Vector3(1.0, 0.0, 0.0), Vector3(0.0, 1.0, 0.0))\nq.w = 5.0\nprint(q.x, q.y, q.z, q.w)\nprint(q + a, q - a, q * 2, 2 * q, q / 2, -q, q * a, q * Vector3(1.0, 2.0, 3.0), Vector3(1.0, 2.0, 3.0) * q)\nprint(q.angle_to(a), q.dot(a), q.inverse(), q.length(), q.length_squared(), q.normalized(), q.is_normalized(), q.is_equal_approx(a), q.is_finite(), q.get_angle(), q.get_axis(), q.slerp(a, 0.5), q == a, typeof(q))\n',
    );
    expect(source).toContain("new GdQuaternion(1.0, 2.0, 3.0, 4.0)");
    expect(source).toContain("new GdQuaternion(");
    expect(source).toContain("q.w = gdFloat32(5.0)");
    expect(source).toContain("q.angleTo(a)");
    expect(source).toContain("q.dot(a)");
    expect(source).toContain("q.inverse()");
    expect(source).toContain("q.normalized()");
    expect(source).toContain("q.isNormalized()");
    expect(source).toContain("q.isEqualApprox(a)");
    expect(source).toContain("q.isFinite()");
    expect(source).toContain("q.getAngle()");
    expect(source).toContain("q.getAxis()");
    expect(source).toContain("q.slerp(a, 0.5)");
    expect(source).toContain("q.mulVector(");
    expect(source).toContain(".mulVectorInverse(");
  });
});

describe("P18 packed math array slices", () => {
  it("compiles PackedVector2Array and PackedVector3Array", () => {
    const source = compileGd(
      'var v2 := PackedVector2Array([Vector2(1.0, 2.0), Vector2(3.0, 4.0)])\nvar v3 := PackedVector3Array()\nv3.append(Vector3(1.0, 2.0, 3.0))\nprint(typeof(v2), v2.get(0), v2[1], v2.size(), v2.slice(0, 1), v2.to_byte_array())\nprint(v3.bsearch(Vector3(0.0, 0.0, 0.0)), v3.has(Vector3(1.0, 2.0, 3.0)), v3 + v3, v3 == v3)\n',
    );
    expect(source).toContain("new GdPackedVector2Array([new GdVector2(1.0, 2.0), new GdVector2(3.0, 4.0)])");
    expect(source).toContain("new GdPackedVector3Array()");
    expect(source).toContain("v2.get(0)");
    expect(source).toContain("v2.slice(0, 1)");
    expect(source).toContain("v2.toByteArray()");
    expect(source).toContain("v3.bsearch(");
  });

  it("compiles PackedVector4Array and PackedColorArray", () => {
    const source = compileGd(
      'var v4 := PackedVector4Array([Vector4(1.0, 2.0, 3.0, 4.0)])\nvar c := PackedColorArray([Color(1.0, 0.5, 0.0, 1.0)])\nc.sort()\nc.fill(Color(1.0, 0.0, 0.0, 1.0))\nprint(typeof(v4), typeof(c), v4.get(0), c.get(0), v4.to_byte_array(), c.to_byte_array(), c.bsearch(Color(0.0, 0.0, 0.0, 1.0)))\n',
    );
    expect(source).toContain("new GdPackedVector4Array([new GdVector4(1.0, 2.0, 3.0, 4.0)])");
    expect(source).toContain("new GdPackedColorArray([new GdColor(1.0, 0.5, 0.0, 1.0)])");
    expect(source).toContain("c.sort()");
    expect(source).toContain("c.fill(");
    expect(source).toContain("v4.toByteArray()");
    expect(source).toContain("c.bsearch(");
  });
});

describe("P19 hash slices", () => {
  it("compiles String hash methods and FileAccess hash statics", () => {
    const source = compileGd(
      'var s := "abc"\nprint(s.md5_text(), s.md5_buffer(), s.sha1_text(), s.sha1_buffer(), s.sha256_text(), s.sha256_buffer())\nprint(FileAccess.get_md5("res://a.txt"), FileAccess.get_sha256("res://a.txt"))\n',
    );
    expect(source).toContain("gdStringMd5Text(s)");
    expect(source).toContain("new GdPackedByteArray(gdStringMd5Bytes(s))");
    expect(source).toContain("gdStringSha1Text(s)");
    expect(source).toContain("new GdPackedByteArray(gdStringSha1Bytes(s))");
    expect(source).toContain("gdStringSha256Text(s)");
    expect(source).toContain("new GdPackedByteArray(gdStringSha256Bytes(s))");
    expect(source).toContain("gdFileMd5Text(host, ");
    expect(source).toContain("gdFileSha256Text(host, ");
  });
});

describe("P20 String.format slices", () => {
  it("compiles String.format with array and dictionary values", () => {
    const source = compileGd(
      'var a: Array[String] = ["x", "y"]\nprint("{} {}".format(a), "{}".format(a, "{}"), "{0}".format(a))\nvar d: Dictionary[String, int] = {"k": 3}\nprint("{k}".format(d), "{k}".format(d, "[{_}]"))\n',
    );
    expect(source).toContain('gdStringFormat("{} {}", a, "{_}")');
    expect(source).toContain('gdStringFormat("{}", a, "{}")');
    expect(source).toContain('gdStringFormat("{k}", d, "{_}")');
    expect(source).toContain('gdStringFormat("{k}", d, "[{_}]")');
  });
});

describe("P21 String encoding slices", () => {
  it("compiles hash, buffer encodings and integer parsers", () => {
    const source = compileGd(
      'print("abc".hash(), "abc".to_ascii_buffer(), "abc".to_utf16_buffer(), "abc".to_utf32_buffer())\nprint("ff".hex_to_int(), "101".bin_to_int(), "ff".is_valid_hex_number(), "0xff".is_valid_hex_number(true))\n',
    );
    expect(source).toContain("gdStringHash(");
    expect(source).toContain("new GdPackedByteArray(gdStringToAsciiBuffer(");
    expect(source).toContain("new GdPackedByteArray(gdStringToUtf16Buffer(");
    expect(source).toContain("new GdPackedByteArray(gdStringToUtf32Buffer(");
    expect(source).toContain("gdStringHexToInt(");
    expect(source).toContain("gdStringBinToInt(");
    expect(source).toContain('gdStringIsValidHexNumber("ff", false)');
    expect(source).toContain('gdStringIsValidHexNumber("0xff", true)');
  });
});

describe("P22 vector methods and constants slices", () => {
  it("compiles vector constants and higher methods", () => {
    const source = compileGd(
      'print(Vector2.ZERO, Vector2.INF, Vector2i.MIN, Vector3.FORWARD, Vector3i.MAX, Vector4.ONE, Vector4i.ZERO, Vector2.AXIS_Y, Vector3i.AXIS_Z, Vector4.AXIS_W)\nvar v := Vector3(1.0, 2.0, 3.0)\nprint(v.dot(v), v.cross(v), v.normalized(), v.is_normalized(), v.is_equal_approx(v), v.is_finite(), v.is_zero_approx(), v.lerp(v, 0.5), v.clampf(0.0, 2.0), v.maxf(2.0), v.minf(2.0), v.snappedf(0.5))\nprint(Vector2(1.0, 2.0).cross(Vector2(3.0, 4.0)))\n',
    );
    expect(source).toContain("new GdVector2(0.0, 0.0)");
    expect(source).toContain("new GdVector2(Infinity, Infinity)");
    expect(source).toContain("new GdVector2i(-2147483648, -2147483648)");
    expect(source).toContain("new GdVector3(0.0, 0.0, -1.0)");
    expect(source).toContain("new GdVector3i(2147483647, 2147483647, 2147483647)");
    expect(source).toContain("new GdVector4(1.0, 1.0, 1.0, 1.0)");
    expect(source).toContain("new GdVector4i(0, 0, 0, 0)");
    expect(source).toContain("v.dot(v)");
    expect(source).toContain("v.cross(v)");
    expect(source).toContain("v.normalized()");
    expect(source).toContain("v.isNormalized()");
    expect(source).toContain("v.isEqualApprox(v)");
    expect(source).toContain("v.isFinite()");
    expect(source).toContain("v.isZeroApprox()");
    expect(source).toContain("v.lerp(v, 0.5)");
    expect(source).toContain("v.clampf(0.0, 2.0)");
    expect(source).toContain("v.maxf(2.0)");
    expect(source).toContain("v.minf(2.0)");
    expect(source).toContain("v.snappedf(0.5)");
    expect(source).toContain("new GdVector2(1.0, 2.0).cross(new GdVector2(3.0, 4.0))");
  });
});

describe("P23 String case slices", () => {
  it("compiles case conversions, validators and wchar buffer", () => {
    const source = compileGd(
      'var s := "helloWorld"\nprint(s.to_camel_case(), s.to_pascal_case(), s.to_snake_case(), s.to_kebab_case(), s.capitalize())\nprint(s.is_valid_int(), s.is_valid_float(), s.to_wchar_buffer())\n',
    );
    expect(source).toContain("gdStringToCamelCase(s)");
    expect(source).toContain("gdStringToPascalCase(s)");
    expect(source).toContain("gdStringToSnakeCase(s)");
    expect(source).toContain("gdStringToKebabCase(s)");
    expect(source).toContain("gdStringCapitalize(s)");
    expect(source).toContain("gdStringIsValidInt(s)");
    expect(source).toContain("gdStringIsValidFloat(s)");
    expect(source).toContain("new GdPackedByteArray(gdStringToWcharBuffer(s))");
  });
});

describe("P24 vector geometry slices", () => {
  it("compiles vector geometry methods", () => {
    const source = compileGd(
      'var a := Vector2(1.0, 2.0)\nvar b := Vector3(1.0, 2.0, 3.0)\nvar c := Vector4(1.0, 2.0, 3.0, 4.0)\nprint(a.floor(), a.ceil(), a.round(), a.direction_to(Vector2(3.0, 4.0)), a.angle(), a.angle_to(a), a.angle_to_point(a), a.aspect(), a.orthogonal(), a.rotated(0.5))\nprint(a.reflect(a), a.project(a), a.slide(a), a.bounce(a), a.limit_length(), a.limit_length(2.0), a.move_toward(a, 0.5), a.posmod(1.0), a.posmodv(a))\nprint(b.floor(), b.ceil(), b.round(), b.direction_to(b), b.angle_to(b), b.signed_angle_to(b, b), b.inverse(), b.reflect(b), b.project(b), b.slide(b), b.bounce(b), b.limit_length(), b.limit_length(2.0), b.move_toward(b, 0.5), b.posmod(1.0), b.posmodv(b))\nprint(c.floor(), c.ceil(), c.round(), c.direction_to(c), c.inverse(), c.posmod(1.0), c.posmodv(c))\n',
    );
    expect(source).toContain("a.floor()");
    expect(source).toContain("a.ceil()");
    expect(source).toContain("a.round()");
    expect(source).toContain("a.directionTo(");
    expect(source).toContain("a.angle()");
    expect(source).toContain("a.angleTo(a)");
    expect(source).toContain("a.angleToPoint(a)");
    expect(source).toContain("a.aspect()");
    expect(source).toContain("a.orthogonal()");
    expect(source).toContain("a.rotated(0.5)");
    expect(source).toContain("a.reflect(a)");
    expect(source).toContain("a.project(a)");
    expect(source).toContain("a.slide(a)");
    expect(source).toContain("a.bounce(a)");
    expect(source).toContain("a.limitLength()");
    expect(source).toContain("a.limitLength(2.0)");
    expect(source).toContain("a.moveToward(a, 0.5)");
    expect(source).toContain("a.posmod(1.0)");
    expect(source).toContain("a.posmodv(a)");
    expect(source).toContain("b.signedAngleTo(b, b)");
    expect(source).toContain("b.inverse()");
    expect(source).toContain("c.inverse()");
  });
});

describe("P25 quaternion and plane misc slices", () => {
  it("compiles constants, exp/log, slerpni and from_euler", () => {
    const source = compileGd(
      'print(Plane.PLANE_YZ, Plane.PLANE_XZ, Plane.PLANE_XY, Quaternion.IDENTITY)\nvar q := Quaternion(1.0, 2.0, 3.0, 4.0).normalized()\nprint(q.log(), q.exp(), q.slerpni(q, 0.5), Quaternion.from_euler(Vector3(0.3, 0.5, 0.7)))\n',
    );
    expect(source).toContain("new GdPlane(1.0, 0.0, 0.0, 0.0)");
    expect(source).toContain("new GdPlane(0.0, 1.0, 0.0, 0.0)");
    expect(source).toContain("new GdPlane(0.0, 0.0, 1.0, 0.0)");
    expect(source).toContain("new GdQuaternion(0.0, 0.0, 0.0, 1.0)");
    expect(source).toContain("q.log()");
    expect(source).toContain("q.exp()");
    expect(source).toContain("q.slerpni(q, 0.5)");
    expect(source).toContain("gdQuaternionFromEuler(new GdVector3(0.3, 0.5, 0.7))");
  });
});

describe("P26 vector interpolation slices", () => {
  it("compiles slerp, cubic, bezier, rotated and from_angle", () => {
    const source = compileGd(
      'var a := Vector2(1.0, 0.0)\nprint(Vector2.from_angle(0.5), a.slerp(a, 0.5), a.cubic_interpolate(a, a, a, 0.5), a.cubic_interpolate_in_time(a, a, a, 0.5, 1.0, 0.0, 2.0))\nprint(a.bezier_interpolate(a, a, a, 0.5), a.bezier_derivative(a, a, a, 0.5))\nvar b := Vector3(1.0, 0.0, 0.0)\nprint(b.rotated(Vector3(0.0, 0.0, 1.0), 0.5), b.slerp(b, 0.5), b.cubic_interpolate(b, b, b, 0.5), b.bezier_interpolate(b, b, b, 0.5))\nvar c := Vector4(1.0, 2.0, 3.0, 4.0)\nprint(c.cubic_interpolate(c, c, c, 0.5), c.cubic_interpolate_in_time(c, c, c, 0.5, 1.0, 0.0, 2.0))\n',
    );
    expect(source).toContain("gdVector2FromAngle(0.5)");
    expect(source).toContain("a.slerp(a, 0.5)");
    expect(source).toContain("a.cubicInterpolate(a, a, a, 0.5)");
    expect(source).toContain("a.cubicInterpolateInTime(a, a, a, 0.5, 1.0, 0.0, 2.0)");
    expect(source).toContain("a.bezierInterpolate(a, a, a, 0.5)");
    expect(source).toContain("a.bezierDerivative(a, a, a, 0.5)");
    expect(source).toContain("b.rotated(new GdVector3(0.0, 0.0, 1.0), 0.5)");
    expect(source).toContain("b.slerp(b, 0.5)");
    expect(source).toContain("c.cubicInterpolate(c, c, c, 0.5)");
    expect(source).toContain("c.cubicInterpolateInTime(c, c, c, 0.5, 1.0, 0.0, 2.0)");
  });
});

describe("P27 plane intersection and octahedron slices", () => {
  it("compiles plane intersections, variant results and octahedron helpers", () => {
    const source = compileGd(
      'var p := Plane(1.0, 2.0, 3.0, 4.0)\nprint(p.intersect_3(p, p), typeof(p.intersect_3(p, p)))\nprint(p.intersects_ray(Vector3.ZERO, Vector3.ONE), p.intersects_segment(Vector3.ZERO, Vector3.ONE))\nprint(Vector3(1.0, 2.0, 3.0).octahedron_encode(), Vector3.octahedron_decode(Vector2(0.5, 0.5)))\n',
    );
    expect(source).toContain("p.intersect3(p, p)");
    expect(source).toContain("p.intersectsRay(new GdVector3(0.0, 0.0, 0.0), new GdVector3(1.0, 1.0, 1.0))");
    expect(source).toContain("p.intersectsSegment(new GdVector3(0.0, 0.0, 0.0), new GdVector3(1.0, 1.0, 1.0))");
    expect(source).toContain("variantToPrint(");
    expect(source).not.toContain("variantTypeCode(");
    expect(source).toContain("octahedronEncode()");
    expect(source).toContain("gdVector3OctahedronDecode(new GdVector2(0.5, 0.5))");
  });
});

describe("P28 variant text serialization slices", () => {
  it("compiles var_to_str and str_to_var", () => {
    const source = compileGd(
      'var a: Array[int] = [1, 2]\nvar d: Dictionary[String, float] = {"a": 1.5}\nprint(var_to_str(42), var_to_str(1.5), var_to_str("x"), var_to_str(true), var_to_str(null))\nprint(var_to_str(a), var_to_str(d))\nprint(str_to_var("42"), typeof(str_to_var("[1, 2]")))\n',
    );
    expect(source).toContain('gdVarToStr(42, "int")');
    expect(source).toContain('gdVarToStr(1.5, "float")');
    expect(source).toContain('gdVarToStr("x", "String")');
    expect(source).toContain('gdVarToStr(true, "bool")');
    expect(source).toContain('gdVarToStr(null, "null")');
    expect(source).toContain('gdVarToStr(a, "array:int")');
    expect(source).toContain('gdVarToStr(d, "dict:String:float")');
    expect(source).toContain('gdStrToVar("42")');
    expect(source).toContain('variantToPrint(gdStrToVar("42"))');
    expect(source).toContain('gdVariantTypeCode(gdStrToVar("[1, 2]"))');
  });
});

describe("P29 variant binary serialization slices", () => {
  it("compiles var_to_bytes and bytes_to_var", () => {
    const source = compileGd(
      'var a: Array[int] = [1, 2]\nvar d: Dictionary[String, float] = {"a": 1.5}\nprint(var_to_bytes(42), var_to_bytes(1.5), var_to_bytes("x"), var_to_bytes(true), var_to_bytes(null))\nprint(var_to_bytes(a), var_to_bytes(d))\nprint(bytes_to_var(var_to_bytes(42)), typeof(bytes_to_var(var_to_bytes(42))))\n',
    );
    expect(source).toContain('new GdPackedByteArray(gdVarToBytes(42, "int"))');
    expect(source).toContain('new GdPackedByteArray(gdVarToBytes(1.5, "float"))');
    expect(source).toContain('new GdPackedByteArray(gdVarToBytes("x", "String"))');
    expect(source).toContain('new GdPackedByteArray(gdVarToBytes(true, "bool"))');
    expect(source).toContain('new GdPackedByteArray(gdVarToBytes(null, "null"))');
    expect(source).toContain('new GdPackedByteArray(gdVarToBytes(a, "array:int"))');
    expect(source).toContain('new GdPackedByteArray(gdVarToBytes(d, "dict:String:float"))');
    expect(source).toContain("gdBytesToVar(");
    expect(source).toContain("variantToPrint(gdBytesToVar(");
    expect(source).toContain("gdVariantTypeCode(gdBytesToVar(");
  });
});

describe("P30 hash builtin slices", () => {
  it("compiles hash for primitives, math, containers and packed arrays", () => {
    const source = compileGd(
      'var ai: Array[int] = [1, 2]\nvar d: Dictionary[String, int] = {"a": 1}\nprint(hash(42), hash(1.5), hash("x"), hash(true), hash(null))\nprint(hash(Vector2(1.0, 2.0)), hash(Vector2i(1, 2)), hash(Color(1.0, 0.0, 0.0, 1.0)), hash(Plane(1.0, 2.0, 3.0, 4.0)), hash(Quaternion(0.0, 0.0, 0.0, 1.0)))\nprint(hash(ai), hash(d), hash(PackedByteArray([1, 2])), hash(PackedStringArray(["a"])))\n',
    );
    expect(source).toContain('gdHashValue(42, "int")');
    expect(source).toContain('gdHashValue(1.5, "float")');
    expect(source).toContain('gdHashValue("x", "String")');
    expect(source).toContain('gdHashValue(true, "bool")');
    expect(source).toContain('gdHashValue(null, "null")');
    expect(source).toContain('gdHashValue(new GdVector2(1.0, 2.0), "vector2")');
    expect(source).toContain('gdHashValue(new GdVector2i(1, 2), "vector2i")');
    expect(source).toContain('gdHashValue(new GdColor(1.0, 0.0, 0.0, 1.0), "color")');
    expect(source).toContain('gdHashValue(new GdPlane(1.0, 2.0, 3.0, 4.0), "plane")');
    expect(source).toContain('gdHashValue(new GdQuaternion(0.0, 0.0, 0.0, 1.0), "quaternion")');
    expect(source).toContain('gdHashValue(ai, "array:int")');
    expect(source).toContain('gdHashValue(d, "dict:String:int")');
    expect(source).toContain('gdHashValue(new GdPackedByteArray(gdArrayValues(new GdArray([1, 2], "int"))), "packed:byte")');
    expect(source).toContain('gdHashValue(new GdPackedStringArray(gdArrayValues(new GdArray(["a"], "String"))), "packed:string")');
  });
});

describe("P31 quaternion euler slices", () => {
  it("compiles EULER_ORDER constants and get_euler", () => {
    const source = compileGd(
      'print(EULER_ORDER_XYZ, EULER_ORDER_XZY, EULER_ORDER_YXZ, EULER_ORDER_YZX, EULER_ORDER_ZXY, EULER_ORDER_ZYX)\nvar q := Quaternion.from_euler(Vector3(0.3, 0.5, 0.7))\nprint(q.get_euler(), q.get_euler(EULER_ORDER_XYZ), q.get_euler(5))\n',
    );
    expect(source).toContain("gdPrint(host, [gdFormatInt(0), gdFormatInt(1), gdFormatInt(2), gdFormatInt(3), gdFormatInt(4), gdFormatInt(5)]");
    expect(source).toContain("q.getEuler()");
    expect(source).toContain("q.getEuler(0)");
    expect(source).toContain("q.getEuler(5)");
  });
});

describe("P32 quaternion spline slices", () => {
  it("compiles spherical cubic interpolation methods", () => {
    const source = compileGd(
      'var a := Quaternion(Vector3(1.0, 0.0, 0.0), 0.3)\nvar b := Quaternion(Vector3(0.0, 1.0, 0.0), 0.9)\nvar c := Quaternion(Vector3(0.0, 0.0, 1.0), 0.2)\nvar d := Quaternion(Vector3(1.0, 1.0, 0.0).normalized(), 0.5)\nprint(a.spherical_cubic_interpolate(b, c, d, 0.5))\nprint(a.spherical_cubic_interpolate_in_time(b, c, d, 0.3, 1.0, -0.5, 1.5))\n',
    );
    expect(source).toContain("a.sphericalCubicInterpolate(b, c, d, 0.5)");
    expect(source).toContain("a.sphericalCubicInterpolateInTime(b, c, d, 0.3, 1.0, (-0.5), 1.5)");
  });
});

describe("P33 string extra slices", () => {
  it("compiles escape, case-insensitive search and edit methods", () => {
    const source = compileGd(
      'var s := "a,b"\nprint(s.c_escape(), s.c_unescape(), s.json_escape(), s.xml_escape(), s.xml_escape(true), s.xml_unescape(), s.strip_escapes())\nprint(s.containsn("A"), s.findn("b"), s.findn("b", 1), s.replacen("a", "x"))\nprint(s.rsplit(","), s.rsplit(",", true, 2), s.get_slicec(44, 0))\nprint(s.erase(1), s.insert(1, "x"), s.remove_char(97), s.remove_chars("ab"), s.replace_char(97, 98), s.replace_chars("ab", 99), s.unicode_at(0), String.chr(65))\n',
    );
    expect(source).toContain("gdStringCEscape(s)");
    expect(source).toContain("gdStringCUnescape(s)");
    expect(source).toContain("gdStringJsonEscape(s)");
    expect(source).toContain('gdStringXmlEscape(s, false)');
    expect(source).toContain('gdStringXmlEscape(s, true)');
    expect(source).toContain("gdStringXmlUnescape(s)");
    expect(source).toContain("gdStringStripEscapes(s)");
    expect(source).toContain('gdStringContainsN(s, "A")');
    expect(source).toContain('gdStringFindN(s, "b", 0)');
    expect(source).toContain('gdStringFindN(s, "b", 1)');
    expect(source).toContain('gdStringReplaceN(s, "a", "x")');
    expect(source).toContain('new GdPackedStringArray(gdStringRsplit(s, ",", true, 0))');
    expect(source).toContain('new GdPackedStringArray(gdStringRsplit(s, ",", true, 2))');
    expect(source).toContain("gdStringGetSliceC(s, 44, 0)");
    expect(source).toContain("gdStringErase(s, 1, 1)");
    expect(source).toContain('gdStringInsert(s, 1, "x")');
    expect(source).toContain("gdStringRemoveChar(s, 97)");
    expect(source).toContain('gdStringRemoveChars(s, "ab")');
    expect(source).toContain("gdStringReplaceChar(s, 97, 98)");
    expect(source).toContain('gdStringReplaceChars(s, "ab", 99)');
    expect(source).toContain("gdStringUnicodeAt(s, 0)");
    expect(source).toContain("gdStringChr(65)");
  });
});

describe("P34 string numeric and match slices", () => {
  it("compiles String static numeric helpers and match helpers", () => {
    const source = compileGd(
      'var s := "abc"\nprint(String.num(3.14, 2), String.num(2.0), String.num_int64(255, 16, false), String.num_uint64(42, 10, true), String.num_scientific(0.1), String.humanize_size(1025))\nprint(s.match("a*"), s.matchn("A*"), s.bigrams(), s.dedent(), s.indent("> "), s.is_subsequence_of("abc"), s.is_subsequence_ofn("ABC"), s.similarity("abd"))\n',
    );
    expect(source).toContain("gdStringNum(3.14, 2)");
    expect(source).toContain("gdStringNum(2.0, -1)");
    expect(source).toContain("gdStringNumInt64(255, 16, false)");
    expect(source).toContain("gdStringNumUint64(42, 10, true)");
    expect(source).toContain("gdStringNumScientific(0.1)");
    expect(source).toContain("gdStringHumanizeSize(1025)");
    expect(source).toContain('gdStringMatch(s, "a*", true)');
    expect(source).toContain('gdStringMatch(s, "A*", false)');
    expect(source).toContain("new GdPackedStringArray(gdStringBigrams(s))");
    expect(source).toContain("gdStringDedent(s)");
    expect(source).toContain('gdStringIndent(s, "> ")');
    expect(source).toContain('gdStringIsSubsequenceOf(s, "abc", false)');
    expect(source).toContain('gdStringIsSubsequenceOf(s, "ABC", true)');
    expect(source).toContain('gdStringSimilarity(s, "abd")');
  });
});

describe("P35 string path and validator slices", () => {
  it("compiles path, identifier and html color helpers", () => {
    const source = compileGd(
      'var p := "res://dir/file.txt"\nprint(p.get_base_dir(), p.get_basename(), p.get_extension(), p.get_file(), p.path_join("x"), p.simplify_path(), p.is_absolute_path(), p.is_relative_path())\nprint(p.validate_node_name(), p.validate_filename(), p.is_valid_filename(), p.is_valid_ascii_identifier(), p.is_valid_identifier(), p.is_valid_html_color(), p.uri_file_decode())\n',
    );
    expect(source).toContain("gdStringGetBaseDir(p)");
    expect(source).toContain("gdStringGetBasename(p)");
    expect(source).toContain("gdStringGetExtension(p)");
    expect(source).toContain("gdStringGetFile(p)");
    expect(source).toContain('gdStringPathJoin(p, "x")');
    expect(source).toContain("gdStringSimplifyPath(p)");
    expect(source).toContain("gdStringIsAbsolutePath(p)");
    expect(source).toContain("gdStringIsRelativePath(p)");
    expect(source).toContain("gdStringValidateNodeName(p)");
    expect(source).toContain("gdStringValidateFilename(p)");
    expect(source).toContain("gdStringIsValidFilename(p)");
    expect(source).toContain("gdStringIsValidAsciiIdentifier(p)");
    expect(source).toContain("gdStringIsValidHtmlColor(p)");
    expect(source).toContain("gdStringUriFileDecode(p)");
  });
});

describe("P36 string comparison and validator slices", () => {
  it("compiles comparison and unicode/ip validators", () => {
    const source = compileGd(
      'var s := "abc"\nprint(s.casecmp_to("x"), s.nocasecmp_to("x"), s.naturalcasecmp_to("x"), s.naturalnocasecmp_to("x"), s.filecasecmp_to("x"), s.filenocasecmp_to("x"))\nprint(s.is_valid_unicode_identifier(), s.is_valid_ip_address())\n',
    );
    expect(source).toContain('gdStringCaseCompareTo(s, "x", false)');
    expect(source).toContain('gdStringCaseCompareTo(s, "x", true)');
    expect(source).toContain('gdStringNaturalCompare(s, "x", false, false)');
    expect(source).toContain('gdStringNaturalCompare(s, "x", true, false)');
    expect(source).toContain('gdStringNaturalCompare(s, "x", false, true)');
    expect(source).toContain('gdStringNaturalCompare(s, "x", true, true)');
    expect(source).toContain("gdStringIsValidUnicodeIdentifier(s)");
    expect(source).toContain("gdStringIsValidIpAddress(s)");
  });
});

describe("P37 color slices", () => {
  it("compiles Color hsv/rgbe and 32/64-bit conversions", () => {
    const source = compileGd(
      'var c := Color(0.25, 0.5, 0.75, 1.0)\nprint(Color.html_is_valid("#fff"), Color.from_hsv(0.25, 1.0, 1.0), Color.from_rgbe9995(32768))\nprint(c.to_rgba32(), c.to_argb32(), c.to_abgr32(), c.to_rgba64(), c.to_argb64(), c.to_abgr64(), c.is_equal_approx(c))\n',
    );
    expect(source).toContain('GdColor.htmlIsValid("#fff")');
    expect(source).toContain("GdColor.fromHsv(0.25, 1.0, 1.0)");
    expect(source).toContain("GdColor.fromRgbe9995(32768)");
    expect(source).toContain("c.toRgba32()");
    expect(source).toContain("c.toArgb32()");
    expect(source).toContain("c.toAbgr32()");
    expect(source).toContain("c.toRgba64()");
    expect(source).toContain("c.toArgb64()");
    expect(source).toContain("c.toAbgr64()");
    expect(source).toContain("c.isEqualApprox(c)");
  });
});

describe("P38 hash variant slices", () => {
  it("compiles hash on Variant values", () => {
    const source = compileGd(
      'print(hash(JSON.parse_string("[1]")), hash(bytes_to_var(PackedByteArray([1, 2]))), hash(str_to_var("1")))\n',
    );
    expect(source).toContain('gdHashValue(gdJsonParse("[1]"), "Variant")');
    expect(source).toContain("gdHashValue(gdBytesToVar(");
    expect(source).toContain(', "Variant")');
    expect(source).toContain('gdHashValue(gdStrToVar("1"), "Variant")');
  });
});

describe("P39 color okhsl slices", () => {
  it("compiles Color.from_ok_hsl", () => {
    const source = compileGd(
      'print(Color.from_ok_hsl(0.5, 0.5, 0.5, 0.25), Color.from_ok_hsl(0.25, 0.8, 0.6))\n',
    );
    expect(source).toContain("GdColor.fromOkHsl(0.5, 0.5, 0.5, 0.25)");
    expect(source).toContain("GdColor.fromOkHsl(0.25, 0.8, 0.6)");
  });
});

describe("P40 variant math slices", () => {
  it("compiles var_to_str/bytes and Variant math decoding", () => {
    const source = compileGd(
      'var v := Vector2(1.5, -2.25)\nprint(var_to_str(v), var_to_bytes(v))\nprint(typeof(str_to_var("Vector2(1, 2)")), typeof(bytes_to_var(var_to_bytes(v))))\n',
    );
    expect(source).toContain('gdVarToStr(v, "vector2")');
    expect(source).toContain('gdVarToBytes(v, "vector2")');
    expect(source).toContain('gdStrToVar("Vector2(1, 2)")');
    expect(source).toContain("gdBytesToVar(");
  });
});

describe("P41 variant packed slices", () => {
  it("compiles var_to_str/bytes and decoding for packed arrays", () => {
    const source = compileGd(
      'var pb := PackedByteArray([1, 2])\nvar ps := PackedStringArray(["a"])\nprint(var_to_str(pb), var_to_bytes(pb), var_to_str(ps), var_to_bytes(ps))\n',
    );
    expect(source).toContain('"packed:byte"');
    expect(source).toContain('"packed:string"');
    expect(source).toContain("gdVarToStr(pb, \"packed:byte\")");
    expect(source).toContain("gdVarToBytes(pb, \"packed:byte\")");
    expect(source).toContain("gdVarToBytes(ps, \"packed:string\")");
  });
});

describe("P42 variant top slices", () => {
  it("compiles var_to_str/bytes on top-level Variants", () => {
    const source = compileGd(
      'var j: Variant = JSON.parse_string("1")\nprint(var_to_str(j), var_to_bytes(j))\nprint(var_to_str(str_to_var("Vector2(1, 2)")))\n',
    );
    expect(source).toContain('gdVarToStr(j, "Variant")');
    expect(source).toContain('gdVarToBytes(j, "Variant")');
    expect(source).toContain('gdVarToStr(gdStrToVar("Vector2(1, 2)"), "Variant")');
  });
});

describe("P43 packed byte slices", () => {
  it("compiles remaining PackedByteArray codecs and conversions", () => {
    const source = compileGd(
      'var b := PackedByteArray()\nb.encode_float(0, 1.5)\nb.encode_double(4, 2.5)\nb.encode_half(12, 0.5)\nb.encode_s64(14, 5)\nb.encode_u64(22, 6)\nprint(b.decode_float(0), b.decode_double(4), b.decode_half(12), b.decode_s64(14), b.decode_u64(22))\nb.bswap16(0, 2)\nb.bswap32()\nb.bswap64(0)\nprint(b.get_string_from_ascii(), b.get_string_from_utf16(), b.get_string_from_utf32(), b.get_string_from_wchar())\nprint(b.to_int64_array(), b.to_float64_array(), b.to_vector2_array(), b.to_vector3_array(), b.to_vector4_array(), b.to_color_array())\n',
    );
    expect(source).toContain("b.encodeFloat(0, 1.5)");
    expect(source).toContain("b.encodeDouble(4, 2.5)");
    expect(source).toContain("b.encodeHalf(12, 0.5)");
    expect(source).toContain("b.encodeS64(14, 5)");
    expect(source).toContain("b.encodeU64(22, 6)");
    expect(source).toContain("b.decodeFloat(0)");
    expect(source).toContain("b.decodeDouble(4)");
    expect(source).toContain("b.decodeHalf(12)");
    expect(source).toContain("b.decodeS64(14)");
    expect(source).toContain("b.decodeU64(22)");
    expect(source).toContain("b.bswap16(0, 2)");
    expect(source).toContain("b.bswap32()");
    expect(source).toContain("b.bswap64(0)");
    expect(source).toContain("b.getStringFromAscii()");
    expect(source).toContain("b.getStringFromUtf16()");
    expect(source).toContain("b.getStringFromUtf32()");
    expect(source).toContain("b.getStringFromWchar()");
    expect(source).toContain("b.toInt64Array()");
    expect(source).toContain("b.toFloat64Array()");
    expect(source).toContain("b.toVector2Array()");
    expect(source).toContain("b.toVector3Array()");
    expect(source).toContain("b.toVector4Array()");
    expect(source).toContain("b.toColorArray()");
  });
});

describe("P44 packed byte variant slices", () => {
  it("compiles encode_var family", () => {
    const source = compileGd(
      'var b := PackedByteArray()\nb.resize(64)\nvar n := b.encode_var(0, Vector2(1.5, -2.25))\nvar m := b.encode_var(n, "hi")\nprint(b.decode_var(0), b.decode_var_size(0), b.has_encoded_var(0), b.decode_var(12, true))\n',
    );
    expect(source).toContain("b.encodeVar(0, ");
    expect(source).toContain(', "vector2")');
    expect(source).toContain(', "String")');
    expect(source).toContain("b.decodeVar(0)");
    expect(source).toContain("b.decodeVarSize(0)");
    expect(source).toContain("b.hasEncodedVar(0)");
    expect(source).toContain("b.decodeVar(12, true)");
  });
});

describe("CLI export invariants", () => {
  it("keeps native stdout and stderr byte-compatible with golden CRLF", () => {
    const source = readFileSync(new URL("../packages/cli/src/cli/commands.ts", import.meta.url), "utf8");
    expect(source).toContain('console.log(line + "\\\\r")');
    expect(source).toContain('console.error(line + "\\\\r")');
  });
});

describe("P10 compiler slices", () => {
  it("compiles scalar math, constants and seeded randfn", () => {
    const source = compileGd(
      'print(PI, TAU, INF, NAN, absf(-1.0), absi(-1), snappedi(7, 5), posmod(-7, 3), sin(1.0), exp(1.0), smoothstep(0.0, 1.0, 0.5), randfn(0.0, 1.0))\n',
    );
    expect(source).toContain("gdPI");
    expect(source).toContain("gdTAU");
    expect(source).toContain("gdINF");
    expect(source).toContain("gdNAN");
    expect(source).toContain("Math.abs(");
    expect(source).toContain("gdSnappedi(");
    expect(source).toContain("gdPosmod(");
    expect(source).toContain("Math.sin(");
    expect(source).toContain("Math.exp(");
    expect(source).toContain("gdSmoothstep(");
    expect(source).toContain("gdRandfn(");
  });

  it.each([
    ["absf on String", 'print(absf("x"))\n'],
    ["posmod with float", "print(posmod(1.0, 2.0))\n"],
    ["snappedi with float step", "print(snappedi(7, 5.0))\n"],
    ["randfn with String", 'print(randfn("x", 1.0))\n'],
    ["PI with argument", "print(PI(1))\n"],
  ])("rejects %s", (_name, source) => {
    expect(() => compileGd(source)).toThrow(UnsupportedError);
  });
});

describe("P11 compiler slices", () => {
  it("compiles print family and String methods", () => {
    const source = compileGd(
      'prints("a", 1)\nprintt("a", 1)\nprintraw("a", 1)\nprinterr("boom", 1)\nvar s := "abcabc"\nprint(s.begins_with("a"), s.count("a"), s.get_slice("b", 1), s.left(2), s.to_int())\n',
    );
    expect(source).toContain("gdPrints(");
    expect(source).toContain("gdPrintt(");
    expect(source).toContain("gdPrintraw(");
    expect(source).toContain("gdPrinterr(");
    expect(source).toContain("gdStringBeginsWith(");
    expect(source).toContain("gdStringCount(");
    expect(source).toContain("gdStringGetSlice(");
    expect(source).toContain("gdStringLeft(");
    expect(source).toContain("gdStringToIntCompat(");
  });

  it.each([
    ["begins_with with int", 'print("abc".begins_with(1))\n'],
    ["count with int needle", 'print("abc".count(1))\n'],
    ["left with float", 'print("abc".left(1.0))\n'],
    ["repeat with float", 'print("abc".repeat(2.0))\n'],
    ["printraw with void", "print(printraw())\n"],
  ])("rejects %s", (_name, source) => {
    expect(() => compileGd(source)).toThrow(UnsupportedError);
  });
});

describe("P12 Array compiler slices", () => {
  it("compiles Array extension methods", () => {
    const source = compileGd(
      'var a: Array[int] = [1, 2]\na.push_front(0)\na.remove_at(0)\na.fill(4)\na.resize(3)\nprint(a.pop_front(), a.insert(1, 9), a.count(4), a.rfind(4), a.slice(0, 2), a.duplicate(), a.is_empty(), a.min(), a.max())\nvar b: Array[int] = [7]\na.append_array(b)\n',
    );
    expect(source).toContain(".pushFront(");
    expect(source).toContain(".popFront(");
    expect(source).toContain(".insert(");
    expect(source).toContain(".removeAt(");
    expect(source).toContain(".fill(");
    expect(source).toContain(".resize(");
    expect(source).toContain(".count(");
    expect(source).toContain(".rfind(");
    expect(source).toContain(".slice(");
    expect(source).toContain(".duplicate(");
    expect(source).toContain(".appendArray(");
    expect(source).toContain(".isEmpty(");
    expect(source).toContain(".min(");
    expect(source).toContain(".max(");
  });

  it.each([
    ["push_front with String", 'var a: Array[int] = [1]\na.push_front("x")\n'],
    ["insert with float position", "var a: Array[int] = [1]\na.insert(1.0, 2)\n"],
    ["append_array with String", 'var a: Array[int] = [1]\na.append_array("x")\n'],
    ["resize with float", "var a: Array[int] = [1]\na.resize(2.0)\n"],
  ])("rejects %s", (_name, source) => {
    expect(() => compileGd(source)).toThrow(UnsupportedError);
  });
});

describe("P12 Dictionary compiler slices", () => {
  it("compiles Dictionary extension methods", () => {
    const source = compileGd(
      'var d := {"a": 1, "b": 2}\nd.merge({"b": 3})\nvar keys: Array[String] = ["a"]\nprint(d.has_all(keys), d.find_key(2), d.get("z", -1), d.duplicate())\nd.clear()\n',
    );
    expect(source).toContain(".merge(");
    expect(source).toContain(".hasAll(");
    expect(source).toContain(".findKey(");
    expect(source).toContain(".get(");
    expect(source).toContain(".duplicate(");
    expect(source).toContain(".clear(");
  });

  it.each([
    ["merge with int", 'var d := {"a": 1}\nd.merge(1)\n'],
    ["has_all with String", 'var d := {"a": 1}\nd.has_all("a")\n'],
    ["find_key with String", 'var d := {"a": 1}\nd.find_key("x")\n'],
    ["get with int key", 'var d := {"a": 1}\nd.get(1)\n'],
  ])("rejects %s", (_name, source) => {
    expect(() => compileGd(source)).toThrow(UnsupportedError);
  });
});

describe("P12 Array Callable compiler slices", () => {
  it("compiles Array higher-order methods", () => {
    const source = compileGd(
      'var a: Array[int] = [1, 2]\nvar even = func(x: int) -> bool: return x % 2 == 0\nvar doubled = func(x: int) -> int: return x * 2\nvar sum = func(acc: int, x: int) -> int: return acc + x\nprint(a.all(even), a.any(even), a.filter(even), a.map(doubled), a.reduce(sum, 0))\n',
    );
    expect(source).toContain(".all(");
    expect(source).toContain(".any(");
    expect(source).toContain(".filter(");
    expect(source).toContain(".map(");
    expect(source).toContain(".reduce(");
  });

  it.each([
    ["all with int return", "var a: Array[int] = [1]\nvar f = func(x: int) -> int: return x\na.all(f)\n"],
    ["filter with String parameter", 'var a: Array[int] = [1]\nvar f = func(x: String) -> bool: return true\na.filter(f)\n'],
    ["map with String parameter", 'var a: Array[int] = [1]\nvar f = func(x: String) -> int: return 1\na.map(f)\n'],
    ["reduce with wrong initial type", 'var a: Array[int] = [1]\nvar f = func(acc: int, x: int) -> int: return acc + x\na.reduce(f, "x")\n'],
  ])("rejects %s", (_name, source) => {
    expect(() => compileGd(source)).toThrow(UnsupportedError);
  });
});

describe("P12 JSON compiler slices", () => {
  it("compiles JSON stringify and parse_string", () => {
    const source = compileGd(
      'var d: Dictionary[String, int] = {"a": 1}\nvar text := JSON.stringify(d)\nvar parsed: Variant = JSON.parse_string(text)\nprint(text, parsed)\n',
    );
    expect(source).toContain("gdJsonStringifyCompat(");
    expect(source).toContain("gdJsonParse(");
  });

  it.each([
    ["parse_string with int", "print(JSON.parse_string(1))\n"],
    ["stringify with void", 'print(JSON.stringify(print("x")))\n'],
    ["stringify with int indent", 'var d: Dictionary[String, int] = {"a": 1}\nprint(JSON.stringify(d, 1))\n'],
  ])("rejects %s", (_name, source) => {
    expect(() => compileGd(source)).toThrow(UnsupportedError);
  });
});

describe("P45 syntax surface compiler slices", () => {
  it("compiles space indentation", () => {
    const source = compileGd('if true:\n    print("spaces")\n');
    expect(source).toContain('gdPrint(host, ["spaces"])');
  });

  it("compiles compound assignment through the binary operator path", () => {
    const source = compileGd("var x := 1\nx += 2\nx *= 3\nx %= 5\nprint(x)\n");
    expect(source).toContain("gdIntAdd(x, 2)");
    expect(source).toContain("gdIntMul(x, 3)");
    expect(source).toContain("x % 5");
  });

  it("compiles inline suites, trailing commas and multi-line expressions", () => {
    const source = compileGd(
      'func add(a: int, b: int = 1,) -> int: return a + b\nif true: print(add(1,))\nelse: print("no")\nvar arr := [\n\t1,\n\t2,\n]\nprint(arr.size(),)\n',
    );
    expect(source).toContain("function add(");
    expect(source).toContain("gdPrint(host, [");
  });

  it("compiles annotations, typed consts, explicit enum values and breakpoint", () => {
    const source = compileGd(
      '@warning_ignore("unused_variable")\n@export var exported := 1\nconst C: int = 3\nconst K := 2\nenum E { A = 10, B, C = 1 + 2 }\nbreakpoint\nprint(C, K, E.A, E.B, E.C, exported)\n',
    );
    expect(source).toContain("$top_C = 3;");
    expect(source).toContain("const E = { A: 10, B: 11, C: 3 } as const;");
  });

  it("compiles modern literal forms and logical aliases", () => {
    const source = compileGd(
      'print(0b1010, 0xFF_FF, 1_000, 1e3, 1.5e-2, .5, 1.)\nprint(r"a\\nb", "|", """x\ny""", "|", "\\u0041", "|", "\\a\\b\\f\\v".length())\nprint(true && false, true || false, !false)\n',
    );
    expect(source).toContain("10");
    expect(source).toContain("65535");
    expect(source).toContain("1000");
    expect(source).toContain("a\\\\nb");
    expect(source).toContain('"A"');
    expect(source).toContain("&&");
    expect(source).toContain("||");
  });

  it("compiles multi-line lambdas and line continuations", () => {
    const source = compileGd(
      'var f := func(n: int) -> int:\n\tvar total := 0\n\tfor i in range(n):\n\t\ttotal += i\n\treturn total\nprint(f.call(4))\nprint(1 + \\\n\t2)\n',
    );
    expect(source).toContain("=> {");
    expect(source).toContain("gdIntAdd(1, 2)");
  });

  it.each([
    ["mixed indentation", "if true:\n\tprint(1)\n    print(2)\n"],
    ["invalid binary literal", "print(0b102)\n"],
    ["invalid numeric suffix", "print(123abc)\n"],
    ["invalid unicode escape", 'print("\\u12")\n'],
    ["unsupported escape", 'print("\\x41")\n'],
  ])("rejects %s", (_name, source) => {
    expect(() => compileGd(source)).toThrow(UnsupportedError);
  });
});

describe("P46 operator extension compiler slices", () => {
  it("compiles exponent, shift, bitwise and membership operators", () => {
    const source = compileGd(
      'print(2 ** 3 ** 2, -2 ** 2, 2.0 ** 3, 1 << 2 + 1, 8 >> 1, 5 & 3, 5 | 2, 5 ^ 1, ~1)\nprint(1 in [1, 2], 3 not in [1, 2], "a" in "abc", "a" in {"a": 1})\n',
    );
    expect(source).toContain("gdIntFromFloat(Math.pow(");
    expect(source).toContain("Math.pow(");
    expect(source).toContain("BigInt(");
    expect(source).toContain(".has(");
    expect(source).toContain("gdStringContains(");
  });

  it("compiles compound bitwise and exponent assignments", () => {
    const source = compileGd("var b := 5\nb &= 3\nb |= 8\nb ^= 1\nb <<= 2\nb >>= 1\nb **= 2\nprint(b)\n");
    expect(source).toContain("BigInt(");
    expect(source).toContain("gdIntFromFloat(Math.pow(");
  });

  it.each([
    ["bitwise on String", 'print("a" & 1)\n'],
    ["shift with float", "print(1 << 2.0)\n"],
    ["exponent with String", 'print(2 ** "x")\n'],
    ["membership in int", "print(1 in 2)\n"],
    ["membership element mismatch", 'print("a" in [1])\n'],
    ["membership String left on String container", "print(1 in \"abc\")\n"],
  ])("rejects %s", (_name, source) => {
    expect(() => compileGd(source)).toThrow(UnsupportedError);
  });
});

describe("P47 match statement compiler slices", () => {
  it("compiles literal, wildcard, binding, array and dict patterns", () => {
    const source = compileGd(
      'var x := 2\nmatch x:\n\t1, 2:\n\t\tprint("a")\n\t_:\n\t\tprint("b")\nmatch [1, 2, 3]:\n\t[1, var b, ..]:\n\t\tprint(b)\n\t_:\n\t\tprint("no")\nmatch {"a": 1}:\n\t{"a": var v}:\n\t\tprint(v)\n\t_:\n\t\tprint("no")\n',
    );
    expect(source).toContain("if (");
    expect(source).toContain(".size()");
    expect(source).toContain(".has(");
  });

  it("compiles match guards with pattern bindings", () => {
    const source = compileGd('match 5:\n\tvar y when y > 3:\n\t\tprint(y)\n\t_:\n\t\tprint("no")\n');
    expect(source).toContain("if (");
    expect(source).toContain(">");
  });

  it.each([
    ["array pattern on int subject", "match 1:\n\t[var x]:\n\t\tpass\n"],
    ["dict pattern on int subject", 'match 1:\n\t{"a": var x}:\n\t\tpass\n'],
    ["non-bool guard", 'match 1:\n\t1 when 1:\n\t\tpass\n'],
  ])("rejects %s", (_name, source) => {
    expect(() => compileGd(source)).toThrow(UnsupportedError);
  });
});

describe("P48 static members compiler slices", () => {
  it("compiles static vars, static funcs and class-qualified access", () => {
    const source = compileGd(
      'class Counter:\n\tstatic var count: int = 0\n\tvar id: int = 0\n\tstatic func bump() -> int:\n\t\tcount += 1\n\t\treturn count\n\tfunc instance_bump() -> int:\n\t\tcount += 1\n\t\treturn count\n\tfunc set_id(v: int) -> void:\n\t\tid = v\nprint(Counter.bump(), Counter.count)\nCounter.count = 10\n',
    );
    expect(source).toContain("static count: number");
    expect(source).toContain("static bump(host: Host)");
    expect(source).toContain("Counter.bump(host)");
    expect(source).toContain("Counter.count = 10");
    expect(source).toContain("this.id = v");
  });

  it("routes static member access through an instance to the declaring class", () => {
    const source = compileGd(
      'class A:\n\tstatic var s: int = 1\n\tstatic func f() -> int:\n\t\treturn s\nvar a := A.new()\nprint(a.s, a.f())\na.s = 7\n',
    );
    expect(source).toContain("A.s");
    expect(source).toContain("A.f(host)");
    expect(source).toContain("A.s = 7");
  });

  it.each([
    ["instance method call on class", "class A:\n\tfunc f() -> void:\n\t\tpass\nA.f()\n"],
    ["instance field access on class", "class A:\n\tvar x: int = 1\nprint(A.x)\n"],
    ["instance field in static method", "class A:\n\tvar x: int = 1\n\tstatic func f() -> int:\n\t\treturn x\n"],
  ])("rejects %s", (_name, source) => {
    expect(() => compileGd(source)).toThrow(UnsupportedError);
  });
});

describe("P49 super calls compiler slices", () => {
  it("compiles super() and super.method() in instance and static methods", () => {
    const source = compileGd(
      'class Animal:\n\tfunc speak() -> String:\n\t\treturn "a"\n\tstatic func kind() -> String:\n\t\treturn "a"\nclass Dog extends Animal:\n\tfunc speak() -> String:\n\t\treturn super() + "d"\n\tfunc parent_speak() -> String:\n\t\treturn super.speak()\n\tstatic func kind() -> String:\n\t\treturn super() + "d"\n\tstatic func parent_kind() -> String:\n\t\treturn super.kind()\n',
    );
    expect(source).toContain("super.speak(host)");
    expect(source).toContain("super.kind(host)");
  });

  it.each([
    ["super outside a class", "func f() -> void:\n\treturn super()\n"],
    ["super without a base class", "class A:\n\tfunc f() -> void:\n\t\tsuper()\n"],
    ["super without a base method", "class A:\n\tfunc f() -> void:\n\t\tpass\nclass B extends A:\n\tfunc g() -> void:\n\t\tsuper()\n"],
  ])("rejects %s", (_name, source) => {
    expect(() => compileGd(source)).toThrow(UnsupportedError);
  });
});

describe("P50 typed for and assert message compiler slices", () => {
  it("compiles typed for loop variables", () => {
    const source = compileGd(
      'for i: int in range(3):\n\tprint(i)\nfor s: String in ["a", "b"]:\n\tprint(s)\nfor k: String in {"a": 1}:\n\tprint(k)\n',
    );
    expect(source).toContain("for (");
    expect(source).toContain("gdArrayValues");
  });

  it("compiles assert with a message and keeps the failure message", () => {
    const source = compileGd('assert(true, "boom")\n');
    expect(source).toContain('throw new Error("boom")');
  });

  it.each([
    ["typed for mismatch", 'for s: String in range(3):\n\tprint(s)\n'],
    ["assert with non-bool", "assert(1)\n"],
    ["assert with non-string message", "assert(true, 1)\n"],
    ["assert with no args", "assert()\n"],
  ])("rejects %s", (_name, source) => {
    expect(() => compileGd(source)).toThrow(UnsupportedError);
  });
});

describe("P51 class constants compiler slices", () => {
  it("compiles class constants and references them through the class", () => {
    const source = compileGd(
      'class Config:\n\tconst A: int = 3\n\tconst B := A + 2\n\tstatic var total: int = B\n\tvar x: int = A\n\tfunc calc() -> int:\n\t\treturn A + B + total + x\nprint(Config.A, Config.B, Config.new().calc())\n',
    );
    expect(source).toContain("static readonly A: number = 3;");
    expect(source).toContain("static readonly B: number =");
    expect(source).toContain("Config.A");
    expect(source).toContain("Config.B");
    expect(source).toContain("this.x");
  });

  it.each([
    ["assign to class const via class", "class A:\n\tconst K: int = 1\nA.K = 2\n"],
    ["assign to class const via instance", "class A:\n\tconst K: int = 1\nvar a := A.new()\na.K = 2\n"],
    ["assign to bare class const", "class A:\n\tconst K: int = 1\n\tfunc f() -> void:\n\t\tK = 2\n"],
  ])("rejects %s", (_name, source) => {
    expect(() => compileGd(source)).toThrow(UnsupportedError);
  });
});

describe("P52 property accessor compiler slices", () => {
  it("compiles getter and setter accessors and routes property reads/writes", () => {
    const source = compileGd(
      'class A:\n\tvar x: int = 1:\n\t\tget:\n\t\t\treturn x + 10\n\t\tset(value):\n\t\t\tx = value\n\tfunc f() -> void:\n\t\tx = 5\n\t\tprint(x)\nvar a := A.new()\nprint(a.x)\na.x = 7\n',
    );
    expect(source).toContain("$get_x(host: Host)");
    expect(source).toContain("$set_x(host: Host, value: number)");
    expect(source).toContain("this.$get_x(host)");
    expect(source).toContain("this.$set_x(host, 5)");
    expect(source).toContain("a.$get_x(host)");
    expect(source).toContain("a.$set_x(host, 7)");
  });

  it("compiles getter-only and setter-only properties", () => {
    const source = compileGd(
      'class A:\n\tvar x: int = 1:\n\t\tget:\n\t\t\treturn x + 10\n\tvar y: int = 1:\n\t\tset(value):\n\t\t\ty = value * 2\nvar a := A.new()\na.x = 5\na.y = 5\nprint(a.x, a.y)\n',
    );
    expect(source).toContain("$get_x(host: Host)");
    expect(source).toContain("$set_y(host: Host, value: number)");
  });

  it("compiles compound assignment through a property setter", () => {
    const source = compileGd(
      'class C:\n\tvar _v: int = 0\n\tvar v: int:\n\t\tget:\n\t\t\treturn _v * 2\n\t\tset(value):\n\t\t\t_v = value + 1\n\tfunc bump() -> void:\n\t\tv += 1\n',
    );
    expect(source).toContain("this.$get_v(host)");
    expect(source).toContain("this.$set_v(host,");
  });

  it.each([
    ["local property accessor", "func f() -> void:\n\tvar x: int:\n\t\tget:\n\t\t\treturn 1\n"],
    ["getter assignment form", "class A:\n\tvar x: int:\n\t\tget = _get_x\n"],
  ])("rejects %s", (_name, source) => {
    expect(() => compileGd(source)).toThrow(UnsupportedError);
  });
});

describe("P52 instance field assignment", () => {
  it("compiles class instance field assignment", () => {
    const source = compileGd('class C:\n\tvar x: int = 1\nvar c := C.new()\nc.x = 2\nprint(c.x)\n');
    expect(source).toContain("c.x = 2");
  });
});

describe("P53 nested classes compiler slices", () => {
  it("compiles nested classes with qualified names, static methods and inheritance", () => {
    const source = compileGd(
      'class Outer:\n\tclass Inner:\n\t\tvar x: int = 3\n\t\tfunc get_x() -> int:\n\t\t\treturn x\n\t\tstatic func make() -> Inner:\n\t\t\treturn Inner.new()\n\tclass Base:\n\t\tfunc f() -> int:\n\t\t\treturn 1\n\tclass Child extends Base:\n\t\tfunc f() -> int:\n\t\t\treturn super() + 1\nvar i := Outer.Inner.new()\nvar j: Outer.Inner = Outer.Inner.make()\nprint(i.get_x(), j is Outer.Inner, Outer.Child.new().f())\n',
    );
    expect(source).toContain("class Outer__Inner");
    expect(source).toContain("class Outer__Child extends Outer__Base");
    expect(source).toContain("new Outer__Inner()");
    expect(source).toContain("Outer__Inner.make(host)");
    expect(source).toContain("instanceof Outer__Inner");
  });

  it("rejects duplicate nested class paths", () => {
    expect(() => compileGd("class A:\n\tclass B:\n\t\tpass\n\tclass B:\n\t\tpass\n")).toThrow(UnsupportedError);
  });
});

describe("P54 built-in is/as compiler slices", () => {
  it("compiles built-in type tests and same-type casts", () => {
    const source = compileGd(
      'var i: int = 1\nvar a: Array[int] = [1]\nvar v: Variant = 2\nprint(i is int, a is Array[int], v is int, v is String)\nprint(i as int)\n',
    );
    expect(source).not.toContain("variantTypeCode(");
    expect(source).toContain("=== 2");
    expect(source).toContain("=== 4");
  });

  it.each([
    ["incompatible static is", "var i: int = 1\nprint(i is float)\n"],
    ["incompatible static array is", "var a: Array[int] = [1]\nprint(a is Array[float])\n"],
  ])("rejects %s", (_name, source) => {
    expect(() => compileGd(source)).toThrow(UnsupportedError);
  });
});

describe("P55 static property compiler slices", () => {
  it("compiles static property accessors and routes reads/writes through the class", () => {
    const source = compileGd(
      'class C:\n\tstatic var _v: int = 0\n\tstatic var v: int:\n\t\tget:\n\t\t\treturn _v * 2\n\t\tset(value):\n\t\t\t_v = value + 1\n\tstatic func bump() -> void:\n\t\tv += 1\nC.v = 4\nvar c := C.new()\nprint(C.v, c.v)\n',
    );
    expect(source).toContain("static $get_v(host: Host)");
    expect(source).toContain("static $set_v(host: Host, value: number)");
    expect(source).toContain("C.$get_v(host)");
    expect(source).toContain("C.$set_v(host, 4)");
  });
});

describe("P56 empty typed container compiler slices", () => {
  it("compiles empty typed arrays and dictionaries in declarations, returns and assignments", () => {
    const source = compileGd(
      'var a: Array[int] = []\nvar d: Dictionary[String, int] = {}\nconst C: Array[String] = []\nfunc f() -> Array[int]:\n\treturn []\nfunc g() -> Dictionary[String, int]:\n\treturn {}\na = []\nclass K:\n\tvar xs: Array[int] = []\n\tvar map: Dictionary[String, int] = {}\nprint(a, d, C, f(), g(), K.new().xs)\n',
    );
    expect(source).toContain("new GdArray([], \"int\")");
    expect(source).toContain("new GdDict([], \"int\")");
  });

  it.each([
    ["mismatched empty dictionary", "var a: Array[int] = {}\n"],
  ])("rejects %s", (_name, source) => {
    expect(() => compileGd(source)).toThrow(UnsupportedError);
  });
});

describe("P57 signal compiler slices", () => {
  it("compiles signal declarations and emit/connect/disconnect/is_connected", () => {
    const source = compileGd(
      'class Emitter:\n\tsignal fired(value: int)\n\tfunc run() -> void:\n\t\tfired.emit(7)\nvar e := Emitter.new()\nvar cb := func(v: int) -> void:\n\tprint(v)\ne.fired.connect(cb)\nprint(e.fired.is_connected(cb))\ne.run()\ne.fired.disconnect(cb)\n',
    );
    expect(source).toMatch(/import \{[^}]*\bGdSignal\b/);
    expect(source).not.toContain("class GdSignal");
    expect(source).toContain('fired: GdSignal = new GdSignal("fired", this)');
    expect(source).toContain(".emit((7 as never))");
    expect(source).toContain(".connect(cb as never)");
    expect(source).toContain(".is_connected(cb as never)");
    expect(source).toContain(".disconnect(cb as never)");
  });

  it.each([
    ["signal emit wrong arity", "class A:\n\tsignal s(v: int)\n\tfunc f() -> void:\n\t\ts.emit()\n"],
    ["signal emit wrong type", 'class A:\n\tsignal s(v: int)\n\tfunc f() -> void:\n\t\ts.emit("x")\n'],
    ["signal connect non-callable", "class A:\n\tsignal s\n\tfunc f() -> void:\n\t\ts.connect(1)\n"],
  ])("rejects %s", (_name, source) => {
    expect(() => compileGd(source)).toThrow(UnsupportedError);
  });
});

describe("P58 abstract classes compiler slices", () => {
  it("compiles abstract classes and abstract methods", () => {
    const source = compileGd(
      '@abstract\nclass Shape:\n\t@abstract func area() -> int\n\tfunc describe() -> String:\n\t\treturn "area=" + str(area())\nclass Square extends Shape:\n\tvar side: int = 3\n\tfunc area() -> int:\n\t\treturn side * side\nvar s := Square.new()\nprint(s.area(), s.describe())\n',
    );
    expect(source).toContain("abstract class Shape");
    expect(source).toContain("abstract area(host: Host): number;");
    expect(source).toContain("class Square extends Shape");
  });

  it.each([
    ["abstract class instantiation", "@abstract\nclass A:\n\t@abstract func f() -> int\nvar a := A.new()\n"],
    ["abstract method in concrete class", "class A:\n\t@abstract func f() -> int\n"],
    ["abstract method with body", "@abstract\nclass A:\n\t@abstract func f() -> int:\n\t\treturn 1\n"],
  ])("rejects %s", (_name, source) => {
    expect(() => compileGd(source)).toThrow(UnsupportedError);
  });
});

describe("P59 program-level signals compiler slices", () => {
  it("compiles top-level signals and exposes them to top-level functions and main", () => {
    const source = compileGd(
      'signal changed(value: int)\nfunc fire(v: int) -> void:\n\tchanged.emit(v)\nvar cb := func(v: int) -> void:\n\tprint(v)\nchanged.connect(cb)\nfire(5)\nprint(changed.is_connected(cb))\n',
    );
    expect(source).toContain('const changed: GdSignal = new GdSignal("changed", $scriptSelf);');
    expect(source).toContain("changed.emit((v as never))");
    expect(source).toContain("changed.connect(cb as never)");
  });
});

describe("P60 call argument empty container compiler slices", () => {
  it("infers empty container types from function and method parameter types", () => {
    const source = compileGd(
      'func takes(xs: Array[int], d: Dictionary[String, int]) -> void:\n\tprint(xs, d)\ntakes([], {})\nclass C:\n\tfunc m(xs: Array[int]) -> void:\n\t\tprint(xs)\n\tstatic func s(xs: Array[int]) -> void:\n\t\tprint(xs)\nvar c := C.new()\nc.m([])\nC.s([])\n',
    );
    expect(source).toContain('new GdArray([], "int")');
    expect(source).toContain('new GdDict([], "int")');
  });

  it("rejects empty containers that do not match parameter types", () => {
    expect(() => compileGd("func f(xs: Array[int]) -> void:\n\tpass\nf({})\n")).toThrow(UnsupportedError);
  });
});

describe("P61 StringName and NodePath compiler slices", () => {
  it("compiles StringName/NodePath literals, annotations, typeof and string methods", () => {
    const source = compileGd(
      'var s: String = &"abc"\nvar sn: StringName = &"abc"\nvar ns: StringName = "def"\nvar np: NodePath = ^"a/b"\nvar np2: NodePath = "c/d"\nprint(&"a" == "a", &"a" + "b", &"abc".length(), typeof(&"a"), typeof(^"a"), s, sn, ns, np, np2)\nprint(&"a" is StringName, ^"a" is NodePath)\n',
    );
    expect(source).toContain('let s: string = "abc"');
    expect(source).toContain('let sn: string = "abc"');
    expect(source).toContain('let np: string = "a/b"');
    expect(source).toContain("21");
    expect(source).toContain("22");
  });

  it.each([
    ["NodePath method call", 'print(^"a/b".get_name())\n'],
    ["StringName is String mismatch", 'var sn: StringName = &"a"\nprint(sn is String)\n'],
  ])("rejects %s", (_name, source) => {
    expect(() => compileGd(source)).toThrow(UnsupportedError);
  });
});

describe("P62 abstract script classes compiler slices", () => {
  const base =
    '@abstract\nclass_name AbstractThing\n@abstract func value() -> int\nfunc label() -> String:\n\treturn "v=" + str(value())\n';
  const concrete = 'class_name ConcreteThing extends AbstractThing\nfunc value() -> int:\n\treturn 7\n';

  it("compiles @abstract class_name scripts and same-line extends", () => {
    const source = compileGd('var c := ConcreteThing.new()\nprint(c.value(), c.label())\n', [base, concrete]);
    expect(source).toContain("abstract class AbstractThing");
    expect(source).toContain("abstract value(host: Host): number;");
    expect(source).toContain("class ConcreteThing extends AbstractThing");
  });

  it("rejects instantiating an abstract script class", () => {
    expect(() => compileGd("var a := AbstractThing.new()\n", [base])).toThrow(UnsupportedError);
  });
});

describe("P63 bracketed multi-statement lambda compiler slices", () => {
  it("compiles multi-statement lambdas inside parentheses and call arguments", () => {
    const source = compileGd(
      'print((func(x: int) -> int:\n\tvar y := x + 1\n\treturn y * 2).call(3))\nvar arr: Array[int] = [1, 2, 3]\nvar out := arr.map(func(x: int) -> int:\n\tvar y := x + 1\n\treturn y * 2)\nprint(out)\n',
    );
    expect(source).toContain(".map(");
    expect(source).toContain("gdIntAdd");
    expect(source).toContain("return");
  });
});

describe("P64 StringName and NodePath constructors compiler slices", () => {
  it("compiles StringName() and NodePath() constructors", () => {
    const source = compileGd('var a := StringName("hello")\nvar b := StringName()\nvar c := NodePath("a/b")\nprint(a, typeof(a), b, c, typeof(c))\n');
    expect(source).toContain('"hello"');
    expect(source).toContain('"a/b"');
    expect(source).toContain("21");
    expect(source).toContain("22");
  });

  it.each([
    ["StringName with int", "print(StringName(1))\n"],
    ["NodePath with int", "print(NodePath(1))\n"],
    ["StringName with two args", 'print(StringName("a", "b"))\n'],
    ["NodePath with two args", 'print(NodePath("a", "b"))\n'],
  ])("rejects %s", (_name, source) => {
    expect(() => compileGd(source)).toThrow(UnsupportedError);
  });
});

describe("P65 NodePath methods compiler slices", () => {
  it("compiles NodePath path and subname accessors", () => {
    const source = compileGd(
      'var p := ^"a/b/c:d:e"\nprint(p.get_name_count(), p.get_name(0), p.get_subname_count(), p.get_subname(0))\nprint(p.get_concatenated_names(), p.get_concatenated_subnames(), p.is_absolute(), p.is_empty())\nprint(p.slice(1), p.slice(1, 2), p.get_as_property_path())\n',
    );
    expect(source).toContain("gdNodePathName(");
    expect(source).toContain("gdNodePathSubname(");
    expect(source).toContain("gdNodePathSlice(");
    expect(source).toContain("gdNodePathPropertyPath(");
  });

  it.each([
    ["unknown NodePath method", 'print(^"a".unknown_method())\n'],
    ["get_name with String", 'print(^"a".get_name("x"))\n'],
    ["slice with no args", 'print(^"a".slice())\n'],
    ["is_empty with arg", 'print(^"a".is_empty(1))\n'],
  ])("rejects %s", (_name, source) => {
    expect(() => compileGd(source)).toThrow(UnsupportedError);
  });
});

describe("P66 untyped function/lambda/var compiler slices", () => {
  it("compiles untyped parameters, returns, lambdas and variable declarations", () => {
    const source = compileGd(
      'func add(a, b):\n\treturn a + b\nfunc f():\n\treturn 1\nvar x\nvar l = func(v):\n\treturn v + 1\nprint(add(2, 3), f(), l.call(4), x)\n',
    );
    expect(source).toContain("Variant");
    expect(source).toContain("variantAdd");
    expect(source).toContain("variantNull");
  });

  it("compiles untyped default parameter values", () => {
    const source = compileGd('func f(a = 1):\n\treturn a\nprint(f(), f(2))\n');
    expect(source).toContain("= variantInt(1)");
  });
});

describe("P67 String % formatting compiler slices", () => {
  it("compiles literal format strings with scalar and array arguments", () => {
    const source = compileGd(
      'print("Hello %s" % "world")\nprint("%d/%d" % [1, 2])\nprint("%.2f" % 1.234)\nprint("%05d" % 42)\nprint("%-4s" % "a")\nprint("%x %X %o %c %%" % [255, 255, 8, 65])\n',
    );
    expect(source).toContain("gdFmtInt(");
    expect(source).toContain("gdFmtFloat(");
    expect(source).toContain("gdFmtPad(");
    expect(source).toContain("Hello ");
  });

  it.each([
    ["format argument count mismatch", 'print("%d %d" % [1])\n'],
    ["format argument count mismatch scalar", 'print("%d %d" % 1)\n'],
    ["unsupported format specifier", 'print("%q" % 1)\n'],
    ["numeric conversion with String", 'print("%d" % "x")\n'],
    ["empty array with conversions", 'print("%d" % [])\n'],
  ])("rejects %s", (_name, source) => {
    expect(() => compileGd(source)).toThrow(UnsupportedError);
  });
});

describe("P68 for iterable compiler slices", () => {
  it("compiles for loops over String and packed arrays", () => {
    const source = compileGd(
      'for c in "abc":\n\tprint(c)\nfor n in PackedInt32Array([1, 2]):\n\tprint(n)\nfor v in PackedVector2Array([Vector2(1, 2)]):\n\tprint(v)\n',
    );
    expect(source).toContain("for (const c of (");
    expect(source).toContain(".values()");
  });

  it("compiles typed for variables over packed arrays", () => {
    const source = compileGd('for n: int in PackedInt32Array([1, 2]):\n\tprint(n)\nfor v: Vector2 in PackedVector2Array([Vector2(1, 2)]):\n\tprint(v)\n');
    expect(source).toContain("for (const n of");
  });
});

describe("P69 untyped Array compiler slices", () => {
  it("compiles untyped array declarations, literals, indexing, methods and iteration", () => {
    const source = compileGd(
      'var a: Array = []\nvar b = []\na.append(1)\na.append("x")\na.push_front("start")\na.insert(1, 9)\nprint(a, a.size(), a[0], typeof(a[0]), a[1])\nvar c: Array = [1, "x", true]\nprint(c)\nfor item in a:\n\tprint(typeof(item))\n',
    );
    expect(source).toContain('new GdArray([], "Variant")');
    expect(source).toContain("variantInt(1)");
    expect(source).toContain("variantString('x')".replace(/'/g, '"'));
  });

  it.each([
    ["wrong untyped Array filter arity", "var a: Array = [1, 2]\nprint(a.filter(func(x, y): return true))\n"],
  ])("rejects %s", (_name, source) => {
    expect(() => compileGd(source)).toThrow(UnsupportedError);
  });
});

describe("P70 Variant built-in cast compiler slices", () => {
  it("compiles Variant as int/float/String/bool", () => {
    const source = compileGd(
      'var v: Variant = 2\nprint(v as int, v as float)\nv = "12"\nprint(v as int, v as float)\nv = true\nprint(v as int, v as float, v as bool)\nv = "hi"\nprint(v as String)\n',
    );
    expect(source).toContain("variantAsInt(");
    expect(source).toContain("variantAsFloat(");
    expect(source).toContain("variantAsString(");
    expect(source).toContain("variantAsBool(");
  });

  it("compiles Variant as StringName and NodePath", () => {
    const source = compileGd('var v: Variant = &"a"\nprint(v as StringName, v as NodePath)\n');
    expect(source).toContain("variantAsStringName(");
    expect(source).toContain("variantAsNodePath(");
  });
});

describe("P71 self expression compiler slices", () => {
  it("compiles self field access, method call, property access and return self", () => {
    const source = compileGd(
      'class C:\n\tvar x: int = 1\n\tvar y: int = 2:\n\t\tget:\n\t\t\treturn y\n\t\tset(v):\n\t\t\ty = v\n\tfunc bump() -> int:\n\t\tself.x += 1\n\t\tself.y = self.x * 2\n\t\treturn self.x + self.y\n\tfunc me() -> C:\n\t\treturn self\nvar c := C.new()\nprint(c.bump(), c.me() == c)\n',
    );
    expect(source).toContain("this.x");
    expect(source).toContain("this.$set_y(host");
    expect(source).toContain("return this;");
  });

  it.each([
    ["self outside a class", "func f() -> void:\n\tprint(self)\n"],
    ["self in static method", "class A:\n\tstatic func f() -> void:\n\t\tprint(self)\n"],
  ])("rejects %s", (_name, source) => {
    expect(() => compileGd(source)).toThrow(UnsupportedError);
  });
});

describe("P72 dynamic String format compiler slices", () => {
  it("compiles dynamic format templates with scalar and array arguments", () => {
    const source = compileGd(
      'var fmt := "Hello %s"\nprint(fmt % "world")\nvar fmt2 := "%s=%d"\nvar pair: Array = ["a", 3]\nprint(fmt2 % pair)\nvar nums: Array[int] = [1, 2]\nvar fmt3 := "%d-%d"\nprint(fmt3 % nums)\n',
    );
    expect(source).toContain("gdFormatPercent(");
    expect(source).toContain("gdToVariantArray(");
    expect(source).not.toContain("function gdFormatPercent(");
    expect(source).not.toContain("function gdToVariantArray(");
  });
});

describe("P73 untyped Array value methods compiler slices", () => {
  it("compiles has/erase/count/rfind on untyped Arrays", () => {
    const source = compileGd(
      'var a: Array = [1, 2, 1, "x"]\nprint(a.has(2), a.count(1), a.rfind("x"))\na.erase(1)\nprint(a)\n',
    );
    expect(source).toContain("variantArrayHas(");
    expect(source).toContain("variantArrayErase(");
    expect(source).toContain("variantArrayCount(");
    expect(source).toContain("variantArrayRfind(");
    expect(source).not.toContain("function variantArrayHas(");
    expect(source).not.toContain("function variantEquals(");
  });

  it.each([
  ])("rejects %s", (_name, source) => {
    expect(() => compileGd(source)).toThrow(UnsupportedError);
  });
});

describe("P74 untyped Dictionary compiler slices", () => {
  it("compiles untyped Dictionary literals, indexing, methods and iteration", () => {
    const source = compileGd(
      'var d: Dictionary = {}\nd["a"] = 1\nd["b"] = "x"\nprint(d.size(), d.has("a"), d.get("a"), d.get("z"), d["a"])\nvar e := {}\ne["k"] = 2.5\nprint(e, e["k"])\nvar keys := d.keys()\nprint(keys.size(), keys.has("a"))\nfor k in d:\n\tprint(typeof(k), k)\nd.erase("a")\nprint(d.has("a"), d.size())\n',
    );
    expect(source).toContain("new GdDict(");
    expect(source).toContain("dictGetVariant(");
    expect(source).toContain("boxUntypedDictKey(");
    expect(source).toContain("variantInt(1)");
  });

  it.each([
    ["unsupported untyped Dictionary key", "var d: Dictionary = {[1]: 1}\n"],
  ])("rejects %s", (_name, source) => {
    expect(() => compileGd(source)).toThrow(UnsupportedError);
  });
});

describe("P75 Variant container boxing and is checks compiler slices", () => {
  it("boxes arrays, dictionaries, math values and packed arrays into Variant", () => {
    const source = compileGd(
      'var a: Array[int] = [1, 2]\nvar v: Variant = a\nprint(typeof(v), v is Array, v is Array[int], v is Array[float], v is Dictionary)\nvar d: Dictionary[String, int] = {"a": 1}\nvar w: Variant = d\nprint(w is Dictionary, w is Dictionary[String, int], w is Dictionary[String, float])\nvar m: Variant = Vector2(1, 2)\nprint(m is Vector2, m is Vector3)\nvar p: Variant = PackedInt32Array([3, 4])\nprint(p is PackedInt32Array, p is PackedFloat64Array)\n',
    );
    expect(source).toContain('kind: "array"');
    expect(source).toContain('kind: "dict"');
    expect(source).toContain('kind: "vector2"');
    expect(source).toContain('packedKind: "int32"');
    expect(source).toContain("variantIsTypedArray(");
    expect(source).toContain("variantIsTypedDict(");
  });

  it("boxes StringName and NodePath into Variant with type identity", () => {
    const source = compileGd(
      'var a: Variant = &"a"\nvar b: Variant = ^"a/b"\nprint(typeof(a), typeof(b), a is StringName, a is String, b is NodePath, b is String, a as StringName, b as NodePath)\n',
    );
    expect(source).toContain('$stringKind: "stringName"');
    expect(source).toContain('$stringKind: "nodePath"');
    expect(source).toContain("gdVariantTypeCode(");
    expect(source).toContain("variantAsStringName(");
    expect(source).toContain("variantAsNodePath(");
  });
});

describe("P76 Variant container cast compiler slices", () => {
  it("compiles Variant as Array/Array[T]/Dictionary/Dictionary[K, V]", () => {
    const source = compileGd(
      'var a: Array[int] = [1, 2]\nvar v: Variant = a\nvar u: Array[int] = v as Array[int]\nprint(u is Array[int], u)\nvar e: Array = []\nvar w: Variant = e\nvar u2: Array = w as Array\nprint(u2, u2[0])\nvar d: Dictionary = {"a": 1}\nvar x: Variant = d\nvar du: Dictionary = x as Dictionary\nprint(du["a"], du.get("b"))\nvar d2: Dictionary[String, int] = {"b": 2}\nvar y: Variant = d2\nvar du2: Dictionary[String, int] = y as Dictionary[String, int]\nprint(du2["b"], du2.size())\n',
    );
    expect(source).toContain("variantAsArray(");
    expect(source).toContain("variantAsDictionary(");
  });

});

describe("P77 untyped signals compiler slices", () => {
  it("compiles untyped signal parameters and boxes emitted arguments", () => {
    const source = compileGd(
      'class E:\n\tsignal changed(value)\n\tfunc fire() -> void:\n\t\tchanged.emit(42)\nvar e := E.new()\ne.changed.connect(func(value):\n\tprint(value, typeof(value)))\ne.fire()\n',
    );
    expect(source).toContain("variantInt(42)");
    expect(source).toContain(".emit(");
  });

  it.each([
    ["signal default parameter", 'class A:\n\tsignal s(v: int = 1)\n'],
    ["program signal default parameter", 'signal s(v: int = 1)\n'],
    ["abstract static method", '@abstract\nclass A:\n\t@abstract static func f() -> void\n'],
  ])("rejects %s", (_name, source) => {
    expect(() => compileGd(source)).toThrow(UnsupportedError);
  });
});

describe("P78 untyped Array sort/search compiler slices", () => {
  it("compiles sort/min/max/bsearch on untyped Arrays", () => {
    const source = compileGd(
      'var a: Array = [3, 1, 2]\na.sort()\nprint(a, a.min(), a.max(), a.bsearch(2), a.bsearch(2, false))\nvar b: Array = ["b", "a", "c"]\nb.sort()\nprint(b, b.min(), b.max())\n',
    );
    expect(source).toContain("variantArraySort(");
    expect(source).toContain("variantArrayMin(");
    expect(source).toContain("variantArrayBsearch(");
    expect(source).not.toContain("function variantArraySort(");
    expect(source).not.toContain("function variantCompare(");
  });
});

describe("P79 Variant comparison compiler slices", () => {
  it("compiles Variant ==/!= and ordering comparisons", () => {
    const source = compileGd(
      'var a: Variant = 2\nvar b: Variant = 3.5\nvar n: Variant = null\nprint(a == 2, a != 3, n == null, n == 0)\nprint(a < b, a <= 2, b > a, b >= 3)\nvar s: Variant = "a"\nprint(s < "b")\nvar t: Variant = true\nprint(t == true, t > false)\n',
    );
    expect(source).toContain("variantEqualsValue(");
    expect(source).toContain("variantOrder(");
  });

  it("rejects unsupported mixed Variant comparison at runtime compilation is allowed", () => {
    const source = compileGd('var a: Variant = 2\nprint(a < "3")\n');
    expect(source).toContain("variantOrder(");
  });
});

describe("P80 untyped Array callback compiler slices", () => {
  it("compiles typed callbacks for filter/map/all/any/reduce/sort_custom/bsearch_custom", () => {
    const source = compileGd(
      'var a: Array = [1, 2, 3]\nprint(a.filter(func(x: Variant) -> bool: return x > 1))\nprint(a.map(func(x: Variant) -> int: return 10))\nprint(a.all(func(x: Variant) -> bool: return x > 0), a.any(func(x: Variant) -> bool: return x > 2))\nprint(a.reduce(func(acc: int, x: Variant) -> int: return acc + (x as int), 0))\na.sort_custom(func(x: Variant, y: Variant) -> bool: return x > y)\nprint(a.bsearch_custom(2, func(x: Variant, y: Variant) -> bool: return x < y))\n',
    );
    expect(source).toContain("new GdArray(");
    expect(source).toContain(".reduce(");
    expect(source).toContain(".sortCustom(");
    expect(source).toContain(".bsearchCustom(");
  });

  it.each([
    ["filter with wrong arity", "var a: Array = [1]\nprint(a.filter(func(x, y): return true))\n"],
    ["sort_custom with wrong arity", "var a: Array = [1]\na.sort_custom(func(x): return true)\n"],
  ])("rejects %s", (_name, source) => {
    expect(() => compileGd(source)).toThrow(UnsupportedError);
  });
});

describe("P81 class constructor compiler slices", () => {
  it("compiles _init constructors, default args, inheritance and super._init", () => {
    const source = compileGd(
      'class Point:\n\tvar x: int\n\tvar y: int\n\tfunc _init(px: int, py: int = 0) -> void:\n\t\tx = px\n\t\ty = py\nclass Point3 extends Point:\n\tvar z: int\n\tfunc _init(px: int, py: int, pz: int) -> void:\n\t\tsuper._init(px, py)\n\t\tz = pz\nvar p := Point.new(3, 4)\nvar p2 := Point.new(5)\nvar p3 := Point3.new(1, 2, 3)\nprint(p.x, p.y, p2.x, p2.y, p3.x, p3.y, p3.z)\n',
    );
    expect(source).toContain("_init(host");
    expect(source).toContain("$instance._init(host");
    expect(source).toContain("super._init(host");
  });

  it.each([
    ["new with args when no _init", 'class A:\n\tvar x: int = 1\nvar a := A.new(1)\n'],
    ["new with wrong arity", 'class A:\n\tfunc _init(x: int) -> void:\n\t\tpass\nvar a := A.new()\n'],
    ["new with too many args", 'class A:\n\tfunc _init(x: int) -> void:\n\t\tpass\nvar a := A.new(1, 2)\n'],
    ["new with wrong argument type", 'class A:\n\tfunc _init(x: int) -> void:\n\t\tpass\nvar a := A.new("x")\n'],
    ["static _init", 'class A:\n\tstatic func _init() -> void:\n\t\tpass\nvar a := A.new()\n'],
    ["instantiate abstract class with constructor", '@abstract\nclass A:\n\tfunc _init(x: int) -> void:\n\t\tpass\nvar a := A.new(1)\n'],
  ])("rejects %s", (_name, source) => {
    expect(() => compileGd(source)).toThrow(UnsupportedError);
  });
});

describe("P82 dotted extends compiler slices", () => {
  it("compiles nested and top-level dotted extends names", () => {
    const source = compileGd(
      'class Base:\n\tfunc f() -> int:\n\t\treturn 1\nclass Outer:\n\tclass Inner extends Base:\n\t\tfunc g() -> int:\n\t\t\treturn super.f() + 10\n\tclass Inner2 extends Outer.Inner:\n\t\tfunc h() -> int:\n\t\t\treturn super.g() + 100\nclass Child extends Outer.Inner2:\n\tfunc k() -> int:\n\t\treturn super.h() + 1000\nvar x := Outer.Inner2.new()\nprint(x.h(), Child.new().k())\n',
    );
    expect(source).toContain("class Outer__Inner2 extends Outer__Inner");
    expect(source).toContain("class Child extends Outer__Inner2");
  });

  it("rejects unknown dotted base class", () => {
    expect(() => compileGd("class A extends Missing.Base:\n\tpass\n")).toThrow(UnsupportedError);
  });
});

describe("P83 Variant truthiness compiler slices", () => {
  it("compiles Variant if/while/ternary conditions and not", () => {
    const source = compileGd(
      'func truth(v: Variant) -> String:\n\tif v:\n\t\treturn "T"\n\treturn "F"\nvar v: Variant = 1\nprint(truth(v), not v, "yes" if v else "no")\nwhile v:\n\tv = 0\nprint(v)\n',
    );
    expect(source).toContain("variantToBool(");
    expect(source).toContain("(!variantToBool(");
  });

});

describe("P84 Variant logical operators compiler slices", () => {
  it("compiles Variant and/or with truthiness helpers", () => {
    const source = compileGd(
      'var a: Variant = 1\nvar b: Variant = 0\nprint(a and b, a or b, typeof(a and b))\nif a and b:\n\tprint("yes")\nif a or b:\n\tprint("or")\n',
    );
    expect(source).toContain("variantToBool(");
    expect(source).toContain("&&");
    expect(source).toContain("||");
  });
});

describe("P85 Variant in operator compiler slices", () => {
  it("compiles in/not in with Variant operands and containers", () => {
    const source = compileGd(
      'var arr: Array = [1, "x"]\nvar v: Variant = 1\nprint(v in arr, v not in arr)\nvar d: Variant = {"a": 1}\nprint("a" in d, "b" not in d)\nvar s: Variant = "hello"\nprint("ell" in s)\nvar boxed: Variant = [1, 2]\nprint(1 in boxed)\n',
    );
    expect(source).toContain("variantIn(");
    expect(source).not.toContain("variantInEquals(");
  });
});

describe("P86 Variant arithmetic compiler slices", () => {
  it("compiles Variant arithmetic and unary minus", () => {
    const source = compileGd(
      'var a: Variant = 7\nvar b: Variant = 2\nvar f: Variant = 2.5\nprint(a + b, a - b, a * b, a / b, a % b, -a)\nprint(a + f, typeof(a / b), typeof(f * b))\n',
    );
    expect(source).toContain("$variantSub(");
    expect(source).toContain("$variantMul(");
    expect(source).toContain("$variantDiv(");
    expect(source).toContain("$variantMod(");
    expect(source).toContain("$variantNeg(");
  });

});

describe("P87 Variant bitwise and exponent compiler slices", () => {
  it("compiles Variant bitwise, unary not and exponent operators", () => {
    const source = compileGd(
      'var a: Variant = 5\nvar b: Variant = 2\nvar f: Variant = 2.0\nprint(a & b, a | b, a ^ b, a << b, a >> b, ~a)\nprint(a ** b, f ** b, typeof(a ** b), typeof(f ** b))\n',
    );
    expect(source).toContain("$variantBitwise(");
    expect(source).toContain("$variantBitNot(");
    expect(source).toContain("$variantPow(");
  });
});

describe("P88 callable references compiler slices", () => {
  it("compiles global, static, instance, self and bare method references", () => {
    const source = compileGd(
      'func double(x: int) -> int:\n\treturn x * 2\nclass C:\n\tstatic func sd(x: int) -> int:\n\t\treturn x * 2\n\tfunc triple(x: int) -> int:\n\t\treturn x * 3\n\tfunc self_ref(x: int) -> int:\n\t\tvar f := self.triple\n\t\treturn f.call(x)\n\tfunc bare_ref(x: int) -> int:\n\t\tvar f := triple\n\t\treturn f.call(x)\nvar a: Array[int] = [1, 2]\nprint(a.map(double))\nvar c := C.new()\nprint(a.map(c.triple), c.self_ref(2), c.bare_ref(3), C.sd(4))\n',
    );
    expect(source).toContain("=> double(host");
    expect(source).toContain("$recv.triple(host");
    expect(source).toContain("C.sd(host");
  });
});

describe("P89 Callable bind/callv compiler slices", () => {
  it("compiles Callable.bind and Callable.callv", () => {
    const source = compileGd(
      'func add(a: int, b: int) -> int:\n\treturn a * 10 + b\nvar f := func(a: int, b: int) -> int: return a * 10 + b\nvar g := f.bind(1)\nprint(g.call(2))\nprint(add.callv([3, 4]))\n',
    );
    expect(source).toContain("$callable");
    expect(source).toContain("as never");
  });

  it.each([
    ["bind too many args", 'var f := func(a: int, b: int) -> int: return a + b\nvar g := f.bind(1, 2, 3)\n'],
    ["bind wrong arg type", 'var f := func(a: int, b: int) -> int: return a + b\nvar g := f.bind("x")\n'],
    ["callv with non-array", 'var f := func(a: int) -> int: return a\nprint(f.callv(1))\n'],
    ["callv with no arguments", 'var f := func(a: int) -> int: return a\nprint(f.callv())\n'],
    ["call wrong arity after bind", 'var f := func(a: int, b: int) -> int: return a + b\nvar g := f.bind(1)\nprint(g.call())\n'],
  ])("rejects %s", (_name, source) => {
    expect(() => compileGd(source)).toThrow(UnsupportedError);
  });
});

describe("P90 Variant match patterns compiler slices", () => {
  it("compiles array/dictionary patterns, bindings and guards on Variant", () => {
    const source = compileGd(
      'var a: Array = [1, 2]\nvar v: Variant = a\nmatch v:\n\t[1, 2]:\n\t\tprint("array")\n\t_:\n\t\tprint("no")\nvar d: Dictionary = {"a": 1}\nvar dv: Variant = d\nmatch dv:\n\t{"a": var x} when x == 1:\n\t\tprint(x)\n\t_:\n\t\tprint("no")\nvar guard: Variant = 1\nmatch 1:\n\t1 when guard:\n\t\tprint("guard")\n',
    );
    expect(source).toContain("variantArraySize(");
    expect(source).toContain("variantArrayElementAt(");
    expect(source).toContain("variantDictSize(");
    expect(source).toContain("variantDictHas(");
    expect(source).toContain("variantDictGet(");
  });
});

describe("P91 complex values in untyped containers compiler slices", () => {
  it("boxes arrays, dictionaries, math values and packed arrays in untyped containers", () => {
    const source = compileGd(
      'var a: Array = [1, [2, 3], Vector2(4, 5), PackedInt32Array([6])]\nprint(a, a[1], a[2], typeof(a[2]))\nvar inner: Dictionary = {"k": 1}\nvar d: Dictionary = {"arr": [6, 7], "vec": Vector3(1, 2, 3), "p": PackedInt32Array([8, 9]), "inner": inner}\nprint(d, typeof(d["vec"]))\n',
    );
    expect(source).toContain('kind: "array"');
    expect(source).toContain('kind: "dict"');
    expect(source).toContain('kind: "vector2"');
    expect(source).toContain('kind: "packed"');
    expect(source).toContain("dictGetVariant(");
  });
});

describe("P92 untyped callbacks with untyped lambdas compiler slices", () => {
  it("compiles untyped lambdas as untyped Array callbacks", () => {
    const source = compileGd(
      'var a: Array = [1, 2, 3]\nprint(a.filter(func(x): return x > 1))\nprint(a.map(func(x): return x * 2))\nprint(a.all(func(x): return x > 0), a.any(func(x): return x > 2))\na.sort_custom(func(x, y): return x > y)\nvar zero: Variant = 0\nprint(a.reduce(func(acc, x): return acc + x, zero))\n',
    );
    expect(source).toContain("variantToBool(");
  });
});

describe("P93 for over Variant compiler slices", () => {
  it("compiles for loops over Variant iterables", () => {
    const source = compileGd(
      'var n: Variant = 3\nfor i in n:\n\tprint(i)\nvar s: Variant = "ab"\nfor c in s:\n\tprint(c)\nvar a: Variant = [1, 2]\nfor x in a:\n\tprint(x)\nvar d: Variant = {"a": 1}\nfor k in d:\n\tprint(k)\n',
    );
    expect(source).toContain("variantIterable(");
    expect(source).not.toContain("variantBoxIterValue(");
  });
});

describe("P94 Array/Dictionary constructors compiler slices", () => {
  it("compiles Array()/Array(from) and Dictionary()/Dictionary(from)", () => {
    const source = compileGd(
      'var a := Array()\na.append("x")\nvar b := Array([1, 2])\nvar d := Dictionary()\nd["k"] = true\nvar e := Dictionary({"a": 1})\nvar typed: Array[int] = [3, 4]\nvar u := Array(typed)\nu.append(5)\nvar inner: Dictionary[String, int] = {"k": 1}\nvar du := Dictionary(inner)\ndu["extra"] = 2\nprint(a, b, d, e, u, du)\n',
    );
    expect(source).toContain('new GdArray([], "Variant")');
    expect(source).toContain('new GdDict([], "Variant")');
    expect(source).toContain('new GdArray(');
    expect(source).toContain('new GdDict([], "int")');
  });

  it.each([
    ["Array with non-array argument", "var a := Array(1)\n"],
    ["Dictionary with non-dictionary argument", "var d := Dictionary([])\n"],
    ["Array with too many arguments", "var a := Array([1], [2])\n"],
    ["Dictionary with too many arguments", 'var d := Dictionary({}, {})\n'],
  ])("rejects %s", (_name, source) => {
    expect(() => compileGd(source)).toThrow(UnsupportedError);
  });
});

describe("P95 type_string and is_same builtins compiler slices", () => {
  it("compiles type_string, TYPE_* constants and is_same", () => {
    const source = compileGd(
      'print(type_string(TYPE_INT), type_string(TYPE_ARRAY))\nvar a: Array = [1, 2]\nvar b := a\nprint(is_same(a, b), is_same(a, [1, 2]), is_same(1, 1.0))\nvar v1: Variant = a\nvar v2: Variant = b\nprint(is_same(v1, v2), is_same(Vector2(1, 2), Vector2(1, 2)))\n',
    );
    expect(source).toContain("typeString(");
    expect(source).toContain("isSameVariant(");
  });

  it.each([
    ["type_string with no args", "print(type_string())\n"],
    ["type_string with String", 'print(type_string("int"))\n'],
    ["is_same with one arg", "print(is_same(1))\n"],
    ["is_same with three args", "print(is_same(1, 1, 1))\n"],
  ])("rejects %s", (_name, source) => {
    expect(() => compileGd(source)).toThrow(UnsupportedError);
  });
});

describe("P96 assert Variant and is_same string-like compiler slices", () => {
  it("compiles assert with Variant condition and is_same string-like values", () => {
    const source = compileGd(
      'var v: Variant = 1\nassert(v, "ok")\nassert(true)\nprint(is_same("a", "a"), is_same(&"a", &"a"), is_same(^"a", ^"a"), is_same("a", &"a"), is_same(&"a", ^"a"))\n',
    );
    expect(source).toContain("variantToBool(");
    expect(source).toContain("=== ");
    expect(source).toContain("false");
  });

  it("still rejects non-string assert messages", () => {
    expect(() => compileGd("assert(true, 1)\n")).toThrow(UnsupportedError);
  });
});

describe("P97 packed math iteration and membership compiler slices", () => {
  it("compiles Variant iteration and in checks over packed math arrays", () => {
    const source = compileGd(
      'var p: Variant = PackedVector2Array([Vector2(1, 2), Vector2(3, 4)])\nfor v in p:\n\tprint(v, typeof(v))\nprint(Vector2(3, 4) in p, Vector2(9, 9) in p)\nvar c: Variant = PackedColorArray([Color(1, 0, 0)])\nfor col in c:\n\tprint(col, typeof(col))\nprint(Color(1, 0, 0) in c)\n',
    );
    expect(source).not.toContain("variantPackedBox(");
    expect(source).toContain("variantIterable(");
    expect(source).toContain("variantIn(");
  });
});

describe("P98 top-level property accessors compiler slices", () => {
  it("compiles top-level properties with backing storage and accessors", () => {
    const source = compileGd(
      'var x: int = 5:\n\tget:\n\t\treturn x + 10\n\tset(value):\n\t\tx = value * 2\nfunc show() -> int:\n\treturn x\nprint(x)\nx = 3\nprint(x)\nprint(show())\n',
    );
    expect(source).toContain("let $prop_x: number;");
    expect(source).toContain("function $get_x(host: Host): number");
    expect(source).toContain("function $set_x(host: Host, value: number): void");
    expect(source).toContain("$prop_x = 5;");
  });

  it("supports top-level property compound assignment", () => {
    const source = compileGd(
      'var x: int = 5:\n\tget:\n\t\treturn x\n\tset(value):\n\t\tx = value\nx += 3\nprint(x)\n',
    );
    expect(source).toContain("$set_x(host");
  });

  it("rejects assigning to a read-only top-level property", () => {
    expect(() =>
      compileGd('var x: int = 5:\n\tget:\n\t\treturn x\nx = 3\n'),
    ).toThrow(UnsupportedError);
  });
});

describe("P99 top-level globals compiler slices", () => {
  it("compiles top-level variables accessible from global functions and properties", () => {
    const source = compileGd(
      'var x := 5\nvar y := x + 1\nvar _backing := 3\nvar p: int:\n\tget:\n\t\treturn _backing\n\tset(value):\n\t\t_backing = value\nfunc f() -> int:\n\treturn x + y\nprint(f())\nx = 7\nprint(f())\nfunc bump() -> void:\n\tx += 1\nbump()\nprint(x, p)\np = 9\nprint(p)\n',
    );
    expect(source).toContain("let $top_x: number;");
    expect(source).toContain("let $top__backing: number;");
    expect(source).toContain("$top_x = 5;");
    expect(source).toContain("$top_y = gdIntAdd($top_x, 1);");
    expect(source).toContain("return gdIntAdd($top_x, $top_y)");
  });
});

describe("P100 syntax extensions compiler slices", () => {
  it("compiles is not type checks for Variant and class values", () => {
    const source = compileGd(
      'var v: Variant = 1\nprint(v is int, v is not int, v is not String, !(v is String))\nclass A:\n\tvar x := 1\nclass B extends A:\n\tvar y := 2\nvar b := B.new()\nprint(b is A, b is not A)\n',
    );
    expect(source).toContain("gdVariantTypeCode(v) === 2");
    expect(source).toContain("!(b instanceof A)");
  });

  it("compiles Lua-style dictionary keys", () => {
    const source = compileGd('var d := {key = "value", other = "two"}\nvar typed: Dictionary[String, int] = {a = 1, b = 2}\nprint(d, typed)\n');
    expect(source).toContain('"key"');
    expect(source).toContain('"other"');
    expect(source).toContain('"a"');
    expect(source).toContain('"b"');
  });

  it("compiles anonymous enums at script and class scope", () => {
    const source = compileGd(
      'enum { A, B, C = 5 }\nprint(A, B, C)\nclass Inner:\n\tenum { X, Y = 3 }\n\tstatic func show() -> int:\n\t\treturn X + Y\nprint(Inner.show(), Inner.X, Inner.Y)\n',
    );
    expect(source).toContain("gdPrint(host, [gdFormatInt(0), gdFormatInt(1), gdFormatInt(5)])");
    expect(source).toContain("static readonly X: number = 0;");
    expect(source).toContain("static readonly Y: number = 3;");
  });
});

describe("P101 property accessor assignment syntax compiler slices", () => {
  it("compiles get = and set = property accessors on classes and scripts", () => {
    const source = compileGd(
      'class Person:\n\tvar _name := ""\n\tfunc get_name() -> String:\n\t\treturn _name\n\tfunc set_name(value: String) -> void:\n\t\t_name = value\n\tvar name: String: get = get_name, set = set_name\n\tvar upper: get = get_upper\n\tfunc get_upper() -> String:\n\t\treturn _name.to_upper()\nvar p := Person.new()\np.name = "alice"\nprint(p.name, p.upper)\nvar _v := 0\nfunc get_v() -> int:\n\treturn _v + 1\nfunc set_v(value: int) -> void:\n\t_v = value * 2\nvar v: get = get_v, set = set_v\nv = 5\nprint(v)\n',
    );
    expect(source).toContain("(p.set_name(host, \"alice\") as void)");
    expect(source).toContain("(p.get_name(host) as string)");
    expect(source).toContain("(p.get_upper(host) as string)");
    expect(source).toContain("get_v(host)");
    expect(source).toContain("set_v(host, 5)");
  });

  it("compiles indented get/set assignment accessors and direct backing access", () => {
    const source = compileGd(
      'class C:\n\tvar p: int = 1:\n\t\tget = get_p, set = set_p\n\tfunc get_p() -> int:\n\t\treturn p\n\tfunc set_p(v: int) -> void:\n\t\tp = v * 2\nvar c := C.new()\nprint(c.p)\nc.p = 5\nprint(c.p)\n',
    );
    expect(source).toContain("get_p(host: Host): number");
    expect(source).toContain("return this.p;");
  });

  it.each([
    ["unknown accessor function", 'class C:\n\tvar p: int: get = missing\n'],
    ["mismatched getter type", 'class C:\n\tfunc get_p() -> String:\n\t\treturn "x"\n\tvar p: int: get = get_p\n'],
    ["mixed accessor notations", 'func set_p(v: int) -> void:\n\tpass\nvar p: int: get:\n\t\treturn 1\n\tset = set_p\n'],
  ])("rejects %s", (_name, source) => {
    expect(() => compileGd(source)).toThrow(UnsupportedError);
  });
});

describe("P102 enum type annotations and class enum access compiler slices", () => {
  it("compiles enum type annotations for variables and parameters", () => {
    const source = compileGd(
      'enum Shade { RED, GREEN }\nvar a: Shade = Shade.GREEN\nfunc f(s: Shade) -> int:\n\treturn s + 10\nprint(a, f(Shade.RED), typeof(a))\n',
    );
    expect(source).toContain("const Shade = { RED: 0, GREEN: 1 } as const;");
    expect(source).toContain("let a: number = Shade.GREEN;");
    expect(source).toContain("function f(host: Host, s: number): number");
  });

  it("compiles named class enums as static constants with qualified access", () => {
    const source = compileGd(
      'class Foo:\n\tenum E { A = 2, B = 3 }\n\tvar local: E = E.B\n\tstatic func get_a() -> int:\n\t\treturn E.A\nprint(Foo.get_a(), Foo.E.A, Foo.E.B, Foo.new().local)\n',
    );
    expect(source).toContain("static readonly E = { A: 2, B: 3 } as const;");
    expect(source).toContain("return 2;");
    expect(source).not.toContain("const E =");
  });
});

describe("P103 default arguments on lambdas, methods and callables compiler slices", () => {
  it("compiles omitted default arguments for lambdas, class methods and callable references", () => {
    const source = compileGd(
      'var f := func(x: int = 2) -> int: return x\nprint(f.call(), f.call(5))\nclass Calc:\n\tfunc add(a: int, b: int = 10) -> int:\n\t\treturn a + b\nvar c := Calc.new()\nprint(c.add(5), c.add(5, 2))\nvar add_ref := c.add\nprint(add_ref.call(3), add_ref.call(3, 4))\n',
    );
    expect(source).toContain("x: number = 2");
    expect(source).toContain("b: number = 10");
    expect(source).toContain("let add_ref: ((a: number, b?: number) => number)");
    expect(source).toContain("c.add(host, 5)");
    expect(source).toContain("add_ref(3)");
  });

  it("rejects too many callable arguments", () => {
    expect(() => compileGd('var f := func(x: int = 2) -> int: return x\nprint(f.call(1, 2))\n')).toThrow(
      UnsupportedError,
    );
  });
});

describe("P104 await expressions and class pass compiler slices", () => {
  it("compiles await on synchronous values and pass-only class bodies", () => {
    const source = compileGd(
      'class Empty:\n\tpass\nfunc get_five() -> int:\n\treturn 5\nfunc get_value() -> Variant:\n\treturn await get_five()\nfunc run() -> void:\n\tawait get_five()\nprint(Empty.new() is Empty, get_value(), await get_five())\n',
    );
    expect(source).toContain("class Empty");
    expect(source).toContain("get_five(host)");
    expect(source).toContain("return variantInt(get_five(host));");
  });

  it("rejects awaiting a signal without a scene tree", () => {
    expect(() => compileGd('signal ping\nfunc f() -> void:\n\tawait ping\n')).toThrow(UnsupportedError);
  });
});

describe("P105 named lambda compiler slices", () => {
  it("compiles named lambda expressions", () => {
    const source = compileGd('var f := func my_lambda(x: int) -> int:\n\treturn x ** 2\nprint(f.call(4))\n');
    expect(source).toContain("let f:");
    expect(source).toContain("f(4)");
  });
});

describe("P106 variadic functions compiler slices", () => {
  it("compiles variadic script functions, methods, lambdas and callable references", () => {
    const source = compileGd(
      'func my_func(a, b = 0, ...args):\n\tprint(a, b, args.size())\nmy_func(1)\nmy_func(1, 2, 3, 4)\nfunc count(...values: Array) -> int:\n\treturn values.size()\nprint(count(1, 2, 3), count())\nvar ref := count\nprint(ref.call(5, 6))\nvar lam := func(prefix: String, ...items: Array) -> String:\n\treturn prefix + str(items.size())\nprint(lam.call("x", 1, 2))\nclass Calc:\n\tstatic func total(base: int, ...xs: Array) -> int:\n\t\treturn base + xs.size()\n\tfunc add(...xs: Array) -> int:\n\t\treturn total(xs.size(), 10)\nprint(Calc.total(10, 1, 2, 3), Calc.new().add(4, 5))\n',
    );
    expect(source).toContain("...$args: Variant[]");
    expect(source).toContain('let args: GdArray = new GdArray($args, "Variant");');
    expect(source).toContain("my_func(host, variantInt(1), variantInt(2), variantInt(3), variantInt(4))");
    expect(source).toContain("...$items: Variant[]");
    expect(source).toContain("...args: Variant[]");
  });

  it.each([
    ["typed rest array", 'func f(...values: Array[int]) -> void:\n\tpass\n'],
    ["rest parameter not last", 'func f(...a, b) -> void:\n\tpass\n'],
    ["rest parameter default", 'func f(...a = []) -> void:\n\tpass\n'],
    ["signal rest parameter", 'signal changed(...args)\n'],
  ])("rejects %s", (_name, source) => {
    expect(() => compileGd(source)).toThrow(UnsupportedError);
  });
});

describe("P107 dictionary key-only match patterns compiler slices", () => {
  it("compiles dictionary match patterns that only check key existence", () => {
    const source = compileGd(
      'func check(d: Dictionary) -> String:\n\tmatch d:\n\t\t{"name", "age"}:\n\t\t\treturn "both"\n\t\t{"name"}:\n\t\t\treturn "name"\n\t\t_:\n\t\t\treturn "other"\nvar v: Variant = {"name": "D", "age": "4"}\nmatch v:\n\t{"name", ..}:\n\t\tprint(check({"name": "D", "age": "3"}))\n',
    );
    expect(source).toContain('untypedDictKey(variantString("name"))');
    expect(source).toContain('untypedDictKey(variantString("age"))');
  });
});

describe("P108 static constructors compiler slices", () => {
  it("runs class and script _static_init constructors automatically", () => {
    const source = compileGd(
      'class Counter:\n\tstatic var count: int = 0\n\tstatic func _static_init() -> void:\n\t\tcount = 5\nstatic var script_value: int = 1\nstatic func _static_init() -> void:\n\tscript_value = 2\nprint(Counter.count, script_value)\n',
    );
    expect(source).toContain("Counter._static_init(host);");
    expect(source).toContain("_static_init(host);");
  });

  it.each([
    ["non-static constructor", 'func _static_init() -> void:\n\tpass\n'],
    ["constructor with parameters", 'static func _static_init(x: int) -> void:\n\tpass\n'],
    ["constructor returning a value", 'static func _static_init() -> int:\n\treturn 1\n'],
  ])("rejects %s", (_name, source) => {
    expect(() => compileGd(source)).toThrow(UnsupportedError);
  });
});

describe("P109 Signal type annotations compiler slices", () => {
  it("compiles Signal type annotations on variables and parameters", () => {
    const source = compileGd(
      'signal changed(value: int)\nvar s: Signal = changed\nfunc connect_it(sig: Signal) -> void:\n\tsig.connect(on_changed)\nfunc on_changed(v: int) -> void:\n\tprint("got ", v)\nconnect_it(s)\nchanged.emit(7)\nvar e: Signal = changed\nprint(e is Signal)\n',
    );
    expect(source).toMatch(/import \{[^}]*\bGdSignal\b/);
    expect(source).not.toContain("class GdSignal");
    expect(source).toContain("let s: GdSignal = changed;");
    expect(source).toContain("function connect_it(host: Host, sig: GdSignal): void");
  });

  it("emits the signal helper when only Signal annotations are used", () => {
    const source = compileGd('func take(sig: Signal) -> void:\n\tpass\n');
    expect(source).toMatch(/import \{[^}]*\bGdSignal\b/);
    expect(source).not.toContain("class GdSignal");
  });
});

describe("P110 Unicode identifiers compiler slices", () => {
  it("compiles Unicode identifiers in variables, functions and parameters", () => {
    const source = compileGd('var 变量 := 1\nfunc 加一(值: int) -> int:\n\treturn 值 + 1\nprint(变量, 加一(变量))\n');
    expect(source).toContain("let 变量: number = 1;");
    expect(source).toContain("function 加一(host: Host, 值: number): number");
  });
});

describe("P111 mixed untyped container literals compiler slices", () => {
  it("compiles mixed-type untyped array and dictionary literals", () => {
    const source = compileGd('var a := [1, "x", true]\nvar d := {"key": "value", 2: 3}\nprint(a, a.size(), a[1])\nprint(d, d["key"], d[2])\n');
    expect(source).toContain('new GdArray([variantInt(1), variantString("x"), variantBool(true)], "Variant")');
    expect(source).toContain('new GdDict([[untypedDictKey(variantString("key")), variantString("value")], [untypedDictKey(variantInt(2)), variantInt(3)]], "Variant")');
    expect(source).toContain("gdValueToPrint(a)");
  });
});

describe("P112 typed string-like and Variant-key containers compiler slices", () => {
  it("compiles typed dictionaries with Variant keys and mixed Variant values", () => {
    const source = compileGd(
      'var d: Dictionary[Variant, bool] = {1: true, "x": false}\nprint(d[1], d["x"], d.has(1), d.keys())\nvar n: Dictionary[String, Variant] = {"a": 1, "b": "x"}\nprint(n["a"], n.get("b"), n.get("z"))\n',
    );
    expect(source).toContain('new GdDict([[untypedDictKey(variantInt(1)), true], [untypedDictKey(variantString("x")), false]], "bool")');
    expect(source).toContain('new GdDict([["a", variantInt(1)], ["b", variantString("x")]], "Variant")');
    expect(source).toContain("boxUntypedDictKey");
  });

  it("compiles Array[StringName] and Dictionary[String, StringName]", () => {
    const source = compileGd('var a: Array[StringName] = [&"x", &"y"]\nvar d: Dictionary[String, StringName] = {"a": &"alpha"}\nprint(a, d)\n');
    expect(source).toContain('new GdArray(["x", "y"], "String")');
    expect(source).toContain('new GdDict([["a", "alpha"]], "String")');
  });
});

describe("P113 inferred default parameters and string literals compiler slices", () => {
  it("compiles parameters with inferred types from default values", () => {
    const source = compileGd(
      'func greet(name := "Godot", count := 2) -> String:\n\treturn name.repeat(count)\nprint(greet(), greet("A", 3))\n',
    );
    expect(source).toContain('function greet(host: Host, name: string = "Godot", count: number = 2): string');
  });

  it("compiles raw string escapes and backslash line continuations", () => {
    const source = compileGd('print(r"\\tchar=\\"\\\\t\\"", "|", "a\\\nb")\n');
    expect(source).toContain(String.raw`gdPrint(host, ["\\tchar=\\\"\\\\t\\\"", "|", "ab"]);`);
  });

  it("rejects inferred rest parameters", () => {
    expect(() => compileGd("func f(...args := []):\n\tpass\n")).toThrow(UnsupportedError);
  });
});

describe("P114 Godot 4.6 expression precedence compiler slices", () => {
  it("compiles cast, power, unary and type test precedence", () => {
    const source = compileGd(
      'var v: Variant = "2"\nprint(v as int + 1)\nvar a := 2\nprint(-a ** 2)\nprint(-2 ** 2)\nprint(1 / 2 as float)\n',
    );
    expect(source).toContain('gdIntAdd(variantAsInt(v, 2, "_initialize", ""), 1)');
    expect(source).toContain("-gdIntFromFloat(Math.pow(a, 2))");
    expect(source).toContain("gdIntFromFloat(Math.pow((-2), 2))");
    expect(source).toContain("gdFloatFromInt(gdIntDiv(1, 2))");
    expect(source).toContain("gdFloatFromInt");
    expect(source).toContain("gdIntFromFloat");
  });

  it.each([
    ["mixed additive type test", "print(1 + 2 is int)\n"],
    ["power type test", "print(2 ** 3 is int)\n"],
  ])("rejects %s", (_name, source) => {
    expect(() => compileGd(source)).toThrow(UnsupportedError);
  });

  it("compiles Variant casts to math and packed array types", () => {
    const source = compileGd(
      'var v: Variant = Vector2(1, 2)\nprint(v as Vector2)\nvar p: Variant = PackedInt32Array([1])\nprint(p as PackedInt32Array)\n',
    );
    expect(source).toContain("variantAsMath_vector2");
    expect(source).toContain("variantAsPacked_int32");
  });
});

describe("P115 abstract inheritance and lambda captures compiler slices", () => {
  it("rejects concrete classes that do not implement abstract methods", () => {
    const source = "@abstract\nclass Base:\n\t@abstract func f() -> int\nclass Sub extends Base:\n\tpass\nvar s = Sub.new()\n";
    expect(() => compileGd(source)).toThrow(/does not implement abstract method/);
  });

  it("allows abstract subclasses to leave methods unimplemented", () => {
    const source =
      "@abstract\nclass Base:\n\t@abstract func f() -> int\n@abstract\nclass Mid extends Base:\n\tpass\nclass Leaf extends Mid:\n\tfunc f() -> int:\n\t\treturn 1\nprint(Leaf.new().f())\n";
    expect(compileGd(source)).toContain("abstract class Mid extends Base");
  });

  it("captures lambda outer locals by value at creation", () => {
    const source = compileGd('var x := 1\nvar f := func() -> int:\n\treturn x\nx = 2\nprint(f.call())\n');
    expect(source).toContain("((x: number) => (((): number => {");
  });

  it("rejects incompatible abstract method implementations", () => {
    const source =
      "@abstract\nclass Base:\n\t@abstract func f(x: int) -> int\nclass Sub extends Base:\n\tfunc f(x: String) -> String:\n\t\treturn x\n";
    expect(() => compileGd(source)).toThrow(/does not match abstract method signature/);
  });

  it("does not snapshot script-level variables into lambda captures", () => {
    const source = compileGd('var v := 1\nfunc read() -> int:\n\treturn v\nvar f := func() -> int:\n\treturn v\nv = 2\nprint(read(), f.call())\n');
    expect(source).toContain("return $top_v;");
    expect(source).not.toContain("(($top_v");
  });
});

describe("P116 dynamic Callable compiler slices", () => {
  it("compiles unknown Callable annotations, calls, callv and bind", () => {
    const source = compileGd(
      'func apply(cb: Callable) -> Variant:\n\treturn cb.call(2)\nfunc applyv(cb: Callable) -> Variant:\n\treturn cb.callv([3])\nfunc make() -> Callable:\n\treturn func(x: int) -> int:\n\t\treturn x + 1\nvar bound: Callable = make().bind(1)\nprint(apply(bound), applyv(bound), bound.call())\n',
    );
    expect(source).toContain("boxCallableResult");
    expect(source).toContain("never[]");
  });
});

describe("P117 default values compiler slices", () => {
  it("initializes uninitialized locals and fields with type defaults", () => {
    const source = compileGd(
      'var a: int\nvar b: Array[String]\nvar c: Dictionary[String, int]\nclass C:\n\tvar xs: Array[int]\n\tvar d: Dictionary[String, String]\n\tvar text: StringName\n',
    );
    expect(source).toContain("let a: number = 0;");
    expect(source).toContain('new GdArray([], "String")');
    expect(source).toContain("let c: GdDict = ");
    expect(source).toContain('new GdDict([], "int")');
    expect(source).toContain('new GdArray([], "int")');
    expect(source).toContain("d: GdDict = ");
    expect(source).toContain('new GdDict([], "String")');
    expect(source).toContain('text: string = "";');
  });
});

describe("P118 typed math and class containers compiler slices", () => {
  it("compiles Array and Dictionary with math, packed and class value types", () => {
    const source = compileGd(
      'class C:\n\tvar x: int = 1\nvar a: Array[Vector2] = [Vector2(1, 2)]\nvar d: Dictionary[String, Vector2] = {"a": Vector2(3, 4)}\nvar p: Array[PackedInt32Array] = [PackedInt32Array([1])]\nvar cs: Array[C] = [C.new()]\nvar dc: Dictionary[String, C] = {"c": C.new()}\nprint(a[0], d["a"], p[0].size(), cs.size(), dc.size())\n',
    );
    expect(source).toContain("variantAsMath_vector2");
    expect(source).toContain("variantAsPacked_int32");
    expect(source).toContain('new GdArray([({ kind: "vector2" as const');
  });

  it.each([
    ["math array mismatch", "var a: Array[Vector2] = [Vector3(1.0, 2.0, 3.0)]\n"],
    ["math dict mismatch", 'var d: Dictionary[String, Vector2] = {"a": Vector3(1.0, 2.0, 3.0)}\n'],
    ["nested typed array", "var a: Array[Array[int]] = []\n"],
    ["nested typed dict", "var d: Dictionary[String, Dictionary[String, int]] = {}\n"],
  ])("rejects %s", (_name, source) => {
    expect(() => compileGd(source)).toThrow(UnsupportedError);
  });

  it("compiles nested untyped Array and Dictionary annotations", () => {
    const source = compileGd(
      'var a: Array[Array] = [[1, 2]]\nvar d: Dictionary[String, Dictionary] = {"x": {"y": 1}}\na.append([4, 5])\nprint(a[0][1], d["x"]["y"])\n',
    );
    expect(source).toContain("variantAsArray");
    expect(source).toContain("variantAsDictionary");
  });
});

describe("P122 complex typed Array callbacks compiler slices", () => {
  it("compiles map/filter/reduce/sort_custom/bsearch_custom on complex element types", () => {
    const source = compileGd(
      'var a: Array[Vector2] = [Vector2(1, 2), Vector2(3, 4)]\nvar mapped := a.map(func(v: Vector2) -> Vector3: return Vector3(v.x, v.y, 0))\nprint(mapped[0].z)\nvar f := a.filter(func(v: Vector2) -> bool: return v.x > 1)\nprint(f[0].x)\nvar total := a.reduce(func(acc: Vector2, v: Vector2) -> Vector2: return acc + v, Vector2.ZERO)\nprint(total.x)\nvar cp := a.duplicate()\ncp.sort_custom(func(l: Vector2, r: Vector2) -> bool: return l.x > r.x)\nprint(cp.bsearch_custom(Vector2(3, 4), func(l: Vector2, r: Vector2) -> bool: return l.x < r.x))\nvar nums: Array[int] = [1, 2]\nvar vs := nums.map(func(n: int) -> Vector2: return Vector2(n, n))\nprint(vs[0].y)\n',
    );
    expect(source).toContain("variantAsMath_vector2");
    expect(source).toContain("variantAsMath_vector3");
    expect(source).toContain(".sortCustom(");
  });

  it.each([
    [
      "filter with wrong math container",
      "var a: Array[Vector2] = [Vector2(1, 2)]\nprint(a.filter(func(v: Vector3) -> bool: return true))\n",
    ],
    [
      "map with wrong math container",
      "var a: Array[Vector2] = [Vector2(1, 2)]\nprint(a.map(func(v: Vector3) -> Vector2: return Vector2.ZERO))\n",
    ],
    [
      "reduce with wrong accumulator container",
      "var a: Array[Vector2] = [Vector2(1, 2)]\nprint(a.reduce(func(acc: Vector3, v: Vector2) -> Vector3: return acc, Vector2.ZERO))\n",
    ],
  ])("rejects %s", (_name, source) => {
    expect(() => compileGd(source)).toThrow(UnsupportedError);
  });
});

describe("P123 object key dictionary operations compiler slices", () => {
  it("compiles duplicate, merge, merged, find_key, get_or_add, has_all and printing on object keys", () => {
    const source = compileGd(
      'signal changed(v: int)\nclass K:\n\tvar id: int\n\tfunc _init(i: int) -> void:\n\t\tid = i\nvar k1 := K.new(1)\nvar k2 := K.new(2)\nvar d: Dictionary[K, int] = {k1: 10, k2: 20}\nvar dup := d.duplicate()\nd.merge({k1: 5}, true)\nvar merged := d.merged(dup, true)\nprint(dup[k1], d[k1], merged[k1], d.find_key(20).id, d.find_key(99) == null)\nprint(dup)\nprint(d.has_all([k1, k2]))\nvar got: int = d.get_or_add(K.new(3), 7)\nprint(got)\nvar cb := func(x: int) -> int: return x + 1\nvar dc: Dictionary[Callable, int] = {cb: 1}\nprint(dc)\nvar ds: Dictionary[Signal, int] = {changed: 2}\nprint(ds)\n',
    );
    expect(source).toContain("$printObjectKeyDict_class_K_int");
    expect(source).toContain("$formatDictKey_class_K");
    expect(source).toContain("$formatDictKey_callable");
    expect(source).toContain("$formatDictKey_signal");
    expect(source).toContain(".merge(");
    expect(source).toContain(".merged(");
    expect(source).toContain(".findKey(");
  });

  it.each([
    [
      "has_all with wrong object key array",
      "class K:\n\tvar id: int\nvar k := K.new()\nvar d: Dictionary[K, int] = {k: 1}\nprint(d.has_all([k, 1]))\n",
    ],
    [
      "merge with different math key container",
      "var d: Dictionary[Vector2, int] = {}\nvar e: Dictionary[Vector2i, int] = {}\nd.merge(e)\n",
    ],
    [
      "find_key with wrong value type",
      "var d: Dictionary[Vector2, int] = {Vector2.ZERO: 1}\nprint(d.find_key(\"x\"))\n",
    ],
  ])("rejects %s", (_name, source) => {
    expect(() => compileGd(source)).toThrow(UnsupportedError);
  });
});

describe("P124 remaining Dictionary methods compiler slices", () => {
  it("compiles assign, set, sort, hash, read-only and typed introspection methods", () => {
    const source = compileGd(
      'class K:\n\tvar id: int\nconst CD: Dictionary[String, int] = {"a": 1}\nvar a := {"a": 1}\nvar b: Dictionary = {"a": 1}\nvar c: Dictionary[String, int] = {"a": 1}\nvar d: Dictionary[String, Variant] = {"a": 1}\nvar e: Dictionary[Variant, int] = {"a": 1}\nvar k: K = K.new()\nvar kd: Dictionary[K, int] = {k: 1}\nprint(CD.is_read_only(), a.is_typed(), a.is_typed_key(), a.is_typed_value())\nprint(b.is_typed(), c.is_typed(), d.is_typed(), d.is_typed_value(), e.is_typed_key())\nprint(c.is_same_typed(c), c.is_same_typed(d), c.is_same_typed_key(d), c.is_same_typed_value(d))\nprint(c.get_typed_key_builtin(), c.get_typed_key_class_name(), c.get_typed_key_script() == null)\nprint(c.get_typed_value_builtin(), d.get_typed_value_builtin(), e.get_typed_key_builtin())\nprint(kd.get_typed_key_builtin(), kd.get_typed_key_class_name())\nvar ro: Dictionary[String, int] = {"k": 1}\nro.make_read_only()\nprint(ro.is_read_only(), ro.set("z", 1), ro.erase("k"))\nvar target: Dictionary[String, float] = {}\ntarget.assign({"x": 2, "y": 3.5})\nvar untyped: Dictionary = {"x": 2}\ntarget.assign(untyped)\nvar st: Dictionary[String, int] = {}\nprint(st.set("a", 2.9), st.set("a", "x"))\nvar s: Dictionary[Vector2, int] = {Vector2(2, 0): 2, Vector2(1, 0): 1}\ns.sort()\nprint(s.size(), c.hash() == hash(c), c.erase("a"))\n',
    );
    expect(source).toContain("$readOnly");
    expect(source).toContain("$keyTyping");
    expect(source).toContain("$valueTyping");
    expect(source).toContain("variantAsFloat");
    expect(source).toContain("gdIntFromFloat");
    expect(source).toContain("gdHashValue");
    expect(source).toContain("$decodeDictKey_vector2");
    expect(source).toContain("=== undefined ? 0 : 4");
    expect(source).toContain("variantNull()");
    expect(source).toContain("return false;");
    expect(source).toContain('$meta.$keyTyping = "String"');
  });

  it.each([
    ["assign non-dictionary", 'var d: Dictionary[String, int] = {}\nvar x := 1\nd.assign(x)\n'],
    ["set missing value", 'var d: Dictionary[String, int] = {}\nd.set("a")\n'],
    ["is_same_typed non-dictionary", 'var d: Dictionary[String, int] = {}\nprint(d.is_same_typed(1))\n'],
    ["is_same_typed missing argument", 'var d: Dictionary[String, int] = {}\nprint(d.is_same_typed())\n'],
    ["is_typed with argument", 'var d: Dictionary[String, int] = {}\nprint(d.is_typed(1))\n'],
    ["hash with argument", 'var d: Dictionary[String, int] = {}\nprint(d.hash(1))\n'],
    ["sort with argument", 'var d: Dictionary[String, int] = {}\nd.sort(1)\n'],
    ["untyped set invalid key", 'var d: Dictionary = {}\nprint(d.set([1], 1))\n'],
  ])("rejects %s", (_name, source) => {
    expect(() => compileGd(source)).toThrow(UnsupportedError);
  });
});

describe("P130 match multi-pattern bindings and assert callable compiler slices", () => {
  it("compiles match alternatives with bindings including literal plus binding", () => {
    const source = compileGd(
      'func check(v: Variant) -> void:\n\tmatch v:\n\t\t1, var y:\n\t\t\tprint(y)\n\t\t[var a, 2], [1, var a]:\n\t\t\tprint(a)\n\t\t_:\n\t\t\tprint("none")\ncheck(1)\ncheck([3, 2])\ncheck([1, 4])\n',
    );
    expect(source).toContain("let y: Variant = $match0;");
    expect(source).toContain("let a: Variant =");
    expect(source).toContain(" ? ");
  });

  it("compiles assert as a Callable value and callable calls", () => {
    const source = compileGd(
      'var f = assert\nf.call(true)\nvar g: Callable = assert\ng.call(true, "ok")\nprint(typeof(f))\n',
    );
    expect(source).toContain("variantToBool(condition)");
    expect(source).toContain("throw new Error(message)");
    expect(source).toContain("=> {");
  });
});

describe("P129 Transform2D compiler slices", () => {
  it("compiles Transform2D constructors, properties, operators, methods and Variant boxing", () => {
    const source = compileGd(
      'var t := Transform2D(Vector2(2, 0), Vector2(0, 3), Vector2(5, 6))\nvar t2 := Transform2D(0.5, Vector2(3, 4))\nvar t3 := Transform2D(0.5, Vector2(2, 2), 0.25, Vector2(1, 2))\nprint(t, t.x, t.y, t.origin, t[0], t[1], t[2])\nprint(Transform2D.IDENTITY, Transform2D.FLIP_X, Transform2D.FLIP_Y)\nprint(t * Vector2(1, 2), t * t2, t * 2, t / 2, t == t2, t != t2)\nprint(t.inverse(), t.affine_inverse(), t.determinant(), t.get_rotation(), t.get_scale(), t.get_skew(), t.get_origin())\nprint(t.basis_xform(Vector2(1, 0)), t.basis_xform_inv(Vector2(2, 0)), t.orthonormalized())\nprint(t.rotated(0.5), t.rotated_local(0.5), t.scaled(Vector2(2, 3)), t.scaled_local(Vector2(2, 3)), t.translated(Vector2(1, 1)), t.translated_local(Vector2(1, 1)))\nprint(t.is_equal_approx(t2), t.is_finite(), t.is_conformal())\nprint(t * Rect2(1, 2, 3, 4), t3)\nvar arr: Array[Transform2D] = [t]\nvar d: Dictionary[String, Transform2D] = {"t": t}\nvar v: Variant = t\nprint(arr, d, arr[0], d["t"], typeof(v), v is Transform2D, v as Transform2D)\nt.x = Vector2(4, 1)\nt.origin.y = 7.0\n',
    );
    expect(source).not.toContain("class GdTransform2D");
    expect(source).toContain("new GdTransform2D");
    expect(source).toContain(".mulTransform(");
    expect(source).toContain(".xform(");
    expect(source).toContain("variantAsMath_transform2d");
    expect(source).toContain("toPrintString");
  });

  it.each([
    ["Transform2D wrong constructor arguments", "var t := Transform2D(Vector2(1, 2), 3)\n"],
    ["Transform2D addition", "var t := Transform2D()\nprint(t + t)\n"],
    ["Transform2D unary minus", "var t := Transform2D()\nprint(-t)\n"],
    ["Transform2D division by Transform2D", "var t := Transform2D()\nprint(t / t)\n"],
    ["Transform2D unknown method", "var t := Transform2D()\nprint(t.unknown_method(Vector2(1, 2)))\n"],
  ])("rejects %s", (_name, source) => {
    expect(() => compileGd(source)).toThrow(UnsupportedError);
  });
});

describe("P131 Transform3D, Basis, AABB and Projection compiler slices", () => {
  it("compiles 3D math value constructors, properties, operators and methods", () => {
    const source = compileGd(
      'var b := Basis(Vector3(2, 1, 0), Vector3(0, 3, 1), Vector3(1, 0, 4))\nvar t := Transform3D(b, Vector3(5, 6, 7))\nvar a := AABB(Vector3(1, 2, 3), Vector3(4, 5, 6))\nvar p := Projection(Vector4(1, 0, 0.5, 0), Vector4(0, 2, 0, 0), Vector4(0.25, 0, 3, 0), Vector4(4, 5, 6, 1))\nprint(b.x, b.y, b.z, b.determinant(), b.transposed(), b.inverse(), b.orthonormalized(), b.scaled(Vector3(2, 0.5, 3)), b.rotated(Vector3(1, 0, 0), 0.25))\nprint(b * Vector3(1, 2, 3), b * b, b * 2.0, Basis.IDENTITY, Basis.FLIP_X, Basis.FLIP_Y, Basis.FLIP_Z)\nprint(t.basis, t.origin, t * Vector3(1, 2, 3), t * t, t * a, t.inverse(), t.affine_inverse(), t.orthonormalized(), t.is_equal_approx(t), t.is_finite())\nprint(a.position, a.size, a.get_center(), a.get_volume(), a.has_point(Vector3(2, 3, 4)), a.encloses(a), a.intersects(a), a.intersection(a), a.merge(a), a.expand(Vector3(9, 9, 9)), a.grow(1), a.abs())\nprint(p.x, p.y, p.z, p.w, p.determinant(), p * p, p * Vector4(1, 2, 3, 1), Projection.IDENTITY, Projection.ZERO)\n',
    );
    expect(source).not.toContain("class GdBasis");
    expect(source).not.toContain("class GdTransform3D");
    expect(source).not.toContain("class GdAABB");
    expect(source).not.toContain("class GdProjection");
    expect(source).toContain(".mulBasis(");
    expect(source).toContain(".mulAabb(");
    expect(source).toContain(".mulProjection(");
  });

  it("compiles Variant boxing, casts and typed containers for 3D math values", () => {
    const source = compileGd(
      'var b := Basis(Vector3(2, 1, 0), Vector3(0, 3, 1), Vector3(1, 0, 4))\nvar t := Transform3D(b, Vector3(5, 6, 7))\nvar a := AABB(Vector3(1, 2, 3), Vector3(4, 5, 6))\nvar p := Projection()\nvar arr: Array[Basis] = [b]\nvar d: Dictionary[String, Basis] = {"a": b}\nvar kd: Dictionary[Basis, int] = {b: 1}\nvar v: Variant = b\nprint(arr, d, kd, typeof(v), v is Basis, v as Basis, v == b)\n',
    );
    expect(source).toContain("variantAsMath_basis");
    expect(source).toContain("$encodeDictKey_basis");
    expect(source).toContain("$decodeDictKey_basis");
    expect(source).toContain("toKeyString");
  });

  it("boxes math values for membership in untyped arrays", () => {
    const source = compileGd(
      'var b := Basis()\nvar arr: Array = [b]\nprint(b in arr, b not in arr)\n',
    );
    expect(source).toContain("variantIn(");
    expect(source).toContain('kind: "json"');
  });

  it.each([
    ["Basis wrong constructor arguments", "var b := Basis(Vector3(1, 0, 0))\n"],
    ["Basis rotation with non-vector axis", "var b := Basis(Vector3(0, 1, 0), Vector3(1, 0, 0))\n"],
    ["Transform3D wrong constructor arguments", "var t := Transform3D(Vector3(1, 2, 3))\n"],
    ["AABB wrong constructor arguments", "var a := AABB(Vector3(1, 2, 3))\n"],
    ["Projection wrong constructor arguments", "var p := Projection(Vector4(1, 0, 0, 0))\n"],
    ["Basis unknown method", "var b := Basis()\nprint(b.foo())\n"],
    ["AABB unknown method", "var a := AABB()\nprint(a.foo())\n"],
    ["Transform3D addition", "var t := Transform3D()\nprint(t + t)\n"],
  ])("rejects %s", (_name, source) => {
    expect(() => compileGd(source)).toThrow(UnsupportedError);
  });
});

describe("P132 inferred value-type array literals compiler slices", () => {
  it("boxes same-type math and packed array literals as untyped arrays", () => {
    const source = compileGd(
      'var a := [Vector2(1, 2), Vector2(3, 4)]\nvar b := [Basis(), Basis.FLIP_X]\nvar c := [PackedInt32Array([1]), PackedInt32Array([2])]\nprint(a, b, c, typeof(a), a.has(Vector2(1, 2)), a == [Vector2(1, 2), Vector2(3, 4)])\n',
    );
    expect(source).toContain('new GdArray([({ kind: "vector2"');
    expect(source).toContain("variantArrayHas(");
    expect(source).toContain("variantDeepEquals(");
  });

  it("compares arrays and dictionaries by value", () => {
    const source = compileGd(
      'var a: Array[int] = [1, 2]\nvar b: Array[int] = [1, 2]\nvar d1: Dictionary[String, int] = {"a": 1}\nvar d2: Dictionary[String, int] = {"a": 1}\nprint(a == b, a != b, d1 == d2, d1 != d2)\n',
    );
    expect(source).toContain("variantDeepEquals(");
    expect(source).toContain("!variantDeepEquals(");
  });

  it("keeps identity comparison for arrays of classes", () => {
    const source = compileGd(
      'class K:\n\tvar id: int\nvar a: Array[K] = [K.new()]\nvar b: Array[K] = a\nprint(a == b)\n',
    );
    expect(source).toContain("===");
    expect(source).not.toContain("variantDeepEquals(");
  });
});

describe("P133 Array find and typed introspection compiler slices", () => {
  it("compiles Array.find for primitive, untyped and boxed element arrays", () => {
    const source = compileGd(
      'var a: Array = [1, 2, 1]\nvar b: Array[int] = [1, 2, 1]\nvar vs: Array[Vector2] = [Vector2(1, 2), Vector2(3, 4)]\nprint(a.find(2), a.find(2, 1), b.find(1, 1), vs.find(Vector2(3, 4)))\n',
    );
    expect(source).toContain("variantArrayFind(");
    expect(source).toContain("if ($from < 0) return -1;");
  });

  it("compiles Array typed introspection and read-only flags", () => {
    const source = compileGd(
      'class K:\n\tvar id: int = 1\nvar a: Array = []\nvar b: Array[int] = []\nvar c: Array[K] = []\nprint(a.is_typed(), b.is_typed(), b.is_same_typed(a), b.is_same_typed(b))\nprint(b.get_typed_builtin(), c.get_typed_builtin(), c.get_typed_class_name(), typeof(c.get_typed_script()), b.get_typed_script() == null)\nprint(a.get_typed_builtin(), a.get_typed_class_name())\na.make_read_only()\nprint(a.is_read_only())\n',
    );
    expect(source).toContain('"RefCounted"');
    expect(source).toContain("typedScriptValue(");
    expect(source).toContain("$readOnly");
  });

  it.each([
    ["Array.find missing element", "var a: Array[int] = [1]\nprint(a.find())\n"],
    ["Array.find non-int start", "var a: Array[int] = [1]\nprint(a.find(1, \"x\"))\n"],
    ["Array.is_same_typed non-array", "var a: Array[int] = [1]\nprint(a.is_same_typed(1))\n"],
    ["Array.get_typed_builtin with args", "var a: Array[int] = [1]\nprint(a.get_typed_builtin(1))\n"],
    ["Array.get_typed_script with args", "var a: Array[int] = [1]\nprint(a.get_typed_script(1))\n"],
  ])("rejects %s", (_name, source) => {
    expect(() => compileGd(source)).toThrow(UnsupportedError);
  });
});

describe("P136 untyped variant-key Dictionary compiler slices", () => {
  it("compiles untyped Dictionary literals with math, class, callable and signal keys", () => {
    const source = compileGd(
      'signal changed(v: int)\nclass K:\n\tvar id: int\nvar k := K.new()\nvar cb := func(x: int) -> int: return x + 1\nvar d: Dictionary = {Vector2(1, 2): 1, k: 2, cb: 3, changed: 4}\nprint(d[Vector2(1, 2)], d.has(k), d.get(cb, 0), d.has(changed), d.keys(), d.size())\nfor key in d:\n\tprint(typeof(key))\n',
    );
    expect(source).toContain("untypedDictKey(");
    expect(source).toContain("boxUntypedDictKey(");
    expect(source).not.toContain("$untypedDictKeyCache");
    expect(source).toContain("gdFormatGodotObject");
  });

  it("compiles mixed keys including bool, null and float and supports mutations", () => {
    const source = compileGd(
      'var d: Dictionary = {true: 1, null: 2, 1.5: 3, "x": 4, Vector2i(1, 2): 5}\nprint(d, d.has(true), d.has(null), d.has(1.5), d.size())\nd[Vector2i(1, 2)] = 9\nd.erase(true)\nprint(d.get(Vector2i(1, 2)), d.find_key(9) == Vector2i(1, 2), d.has_all([null, 1.5]))\n',
    );
    expect(source).toContain("untypedDictKey(");
    expect(source).toContain("boxUntypedDictKey(");
    expect(source).toContain("untypedDictKey(variantNull())");
  });

  it("compiles inferred math-key dictionary literals with typed math key helpers", () => {
    const source = compileGd(
      'var d := {Vector2(1, 2): 1, Vector2(3, 4): 2}\nprint(d, d[Vector2(3, 4)], d.keys())\n',
    );
    expect(source).toContain("$encodeDictKey_vector2(");
    expect(source).toContain("$decodeDictKey_vector2(");
    expect(source).toContain("$printMathKeyDict_vector2_int(");
  });
});

describe("P134 named and recursive lambda compiler slices", () => {
  it("compiles named lambdas with display names and captures", () => {
    const source = compileGd(
      'var outer := 10\nvar inc := func add_outer(n: int) -> int:\n\treturn n + outer\nprint(inc.call(5), "|", inc)\n',
    );
    expect(source).toContain('$gdName = "add_outer"');
    expect(source).toContain("void outer;");
  });

  it("compiles recursive named lambda self calls with call or direct invocation", () => {
    const source = compileGd(
      'var fact := func f(n: int) -> int:\n\tif n <= 1:\n\t\treturn 1\n\treturn n * f.call(n - 1)\nvar fact2 := func f2(n: int) -> int:\n\tif n <= 1:\n\t\treturn 1\n\treturn n * f2(n - 1)\nprint(fact.call(5), fact2.call(6))\n',
    );
    expect(source).toContain('$gdName = "f"');
    expect(source).toContain('$gdName = "f2"');
    expect(source).toContain("f2(gdIntSub(n, 1))");
    expect(source).not.toContain("void f;");
  });

  it.each([
    ["duplicate lambda name and parameter", "var f := func g(g: int) -> int:\n\treturn g\n"],
    ["recursive self call wrong arity", "var f := func g(n: int) -> int:\n\treturn g.call()\n"],
  ])("rejects %s", (_name, source) => {
    expect(() => compileGd(source)).toThrow(UnsupportedError);
  });
});

describe("P128 top-level const and typed printing compiler slices", () => {
  it("compiles top-level constants visible to functions and classes", () => {
    const source = compileGd(
      'const TOP: int = 7\nconst D: Dictionary[String, int] = {"a": 1}\nfunc f() -> int:\n\treturn TOP + D["a"]\nclass C:\n\tfunc g() -> int:\n\t\treturn TOP\nprint(f(), C.new().g(), D.is_read_only())\n',
    );
    expect(source).toContain("$top_TOP");
    expect(source).toContain("$top_D");
    expect(source).toContain("$readOnly = true");
  });

  it("compiles printing for typed arrays and dictionaries with class, callable and signal values", () => {
    const source = compileGd(
      'signal changed(v: int)\nclass K:\n\tvar id: int\nvar k := K.new()\nvar cb := func(x: int) -> int: return x + 1\nvar ac: Array[K] = [k]\nvar acb: Array[Callable] = [cb]\nvar asig: Array[Signal] = [changed]\nvar dc: Dictionary[String, K] = {"a": k}\nvar dcb: Dictionary[String, Callable] = {"f": cb}\nvar dsig: Dictionary[String, Signal] = {"s": changed}\nprint(ac, acb, asig, dc, dcb, dsig, cb, changed)\n',
    );
    expect(source).toContain("$printTypedArray_class_K");
    expect(source).toContain("$printTypedArray_callable_");
    expect(source).toContain("$printTypedArray_signal_");
    expect(source).toContain("$printTypedValueDict_class");
    expect(source).toContain("$printTypedValueDict_callable");
    expect(source).toContain("$printTypedValueDict_signal");
    expect(source).toContain("gdFormatGodotObject");
    expect(source).toContain("$formatDictKey_callable");
    expect(source).toContain("$formatDictKey_signal");
  });
});

describe("P127 untyped Dictionary methods compiler slices", () => {
  it("compiles merge, merged, find_key, has_all, get_or_add, recursive_equal and deep duplication", () => {
    const source = compileGd(
      'var d: Dictionary = {"a": 1, "b": 2}\nd.merge({"b": 20, "c": 3}, true)\nvar m := d.merged({"a": 0})\nprint(d.find_key(2), d.has_all(["a", "c"]), d.get_or_add("x"), d.recursive_equal(d, 0), d.duplicate_deep(), d.duplicate(true), m)\nvar typed: Dictionary[String, int] = {"z": 9}\nd.merge(typed)\nprint(d.find_key([1, 2]), d.has_all([1, 2]), d.merged(typed))\n',
    );
    expect(source).toContain("variantDeepEquals");
    expect(source).toContain("dictRecursiveEqual");
    expect(source).toContain("copyDictDeep");
    expect(source).toContain("variantToPrint");
    expect(source).toContain("variantNull");
  });

  it.each([
    ["merge non-dictionary", 'var d: Dictionary = {}\nd.merge(1)\n'],
    ["merged missing dictionary", "var d: Dictionary = {}\nprint(d.merged())\n"],
    ["has_all non-array on untyped", 'var d: Dictionary = {}\nprint(d.has_all("a"))\n'],
    ["recursive_equal missing count", 'var d: Dictionary = {}\nprint(d.recursive_equal(d))\n'],
    ["duplicate_deep non-int", 'var d: Dictionary = {}\nprint(d.duplicate_deep("x"))\n'],
  ])("rejects %s", (_name, source) => {
    expect(() => compileGd(source)).toThrow(UnsupportedError);
  });
});

describe("P126 class Variant boxing and printing compiler slices", () => {
  it("compiles user class Variant boxing, is/as checks, typeof and printing", () => {
    const source = compileGd(
      'class Base:\n\tvar x: int\n\tfunc _init(v: int) -> void:\n\t\tx = v\nclass Child extends Base:\n\tvar y: int = 2\nvar c := Child.new(3)\nvar v: Variant = c\nvar b: Base = v as Base\nprint(v is Child, v is Base, v is int, typeof(v), typeof(c), b.x, b is Child)\nvar bad: Child = v as Child\nprint(bad == null)\nprint(str(v) == str(c), str(v).begins_with("<RefCounted#"), v == c, v == v)\nvar arr: Array = [c]\nvar d: Dictionary = {"c": c}\nprint(typeof(arr[0]), arr[0] is Base, arr[0] == v, typeof(d["c"]), d["c"] is Base, d["c"] == v)\n',
    );
    expect(source).toContain('$variantType: "object"');
    expect(source).toContain("$typeCode: 24");
    expect(source).toContain("gdFormatGodotObject");
    expect(source).toContain("instanceof Base");
    expect(source).toContain("instanceof Child");
  });
});

describe("P125 Variant callables and dictionary boundary compiler slices", () => {
  it("compiles Variant Callable boxing, casts and dynamic calls", () => {
    const source = compileGd(
      'signal changed(v: int)\nvar cb: Variant = func(x: int) -> int: return x + 1\nprint(cb is Callable, cb.call(2), cb.callv([3]), cb.bind(4).call(), cb is Signal, cb is int)\nvar c2: Callable = cb as Callable\nprint(c2.call(5), typeof(cb))\nvar sv: Variant = changed\nprint(sv is Signal, typeof(sv))\nvar ss: Signal = sv as Signal\nprint(ss is Signal)\nprint(cb)\n',
    );
    expect(source).toContain("boxCallableResult");
    expect(source).toContain("gdVariantTypeCode");
    expect(source).toContain("$callable");
    expect(source).toContain("$variantType");
  });

  it("compiles math-key dictionary hashes and typed script introspection helpers", () => {
    const source = compileGd(
      'class K:\n\tvar id: int\nvar k := K.new()\nvar kd: Dictionary[K, int] = {k: 1}\nvar ks: Variant = kd.get_typed_key_script()\nprint(typeof(ks), ks == null, ks != null, kd.get_typed_key_script() == kd.get_typed_key_script())\nvar d: Dictionary[String, int] = {}\nvar ds: Variant = d.get_typed_key_script()\nprint(typeof(ds), ds == null, ds, str(ds))\nconst MD: Dictionary[Vector2i, bool] = {Vector2i(1, 2): true}\nprint(MD.hash(), hash(MD))\n',
    );
    expect(source).toContain("typedScriptValue");
    expect(source).toContain("variantEqualsValue");
    expect(source).toContain("$decodeDictKey_vector2i");
    expect(source).toContain("gdHashValue");
  });

  it.each([
    ["Variant callv with non-array", "var cb: Variant = func() -> int: return 1\ncb.callv(1)\n"],
  ])("rejects %s", (_name, source) => {
    expect(() => compileGd(source)).toThrow(UnsupportedError);
  });
});

describe("P179 static FileAccess and DirAccess helpers compiler slices", () => {
  it("compiles static file reads, directory listings and absolute directory checks", () => {
    const source = compileGd(
      'print(FileAccess.get_file_as_string("res://a"), FileAccess.get_file_as_bytes("res://a"))\nprint(DirAccess.get_files_at("res://d"), DirAccess.get_directories_at("res://d"), DirAccess.dir_exists_absolute("res://d"))\n',
    );
    expect(source).toContain("host.fs.open(");
    expect(source).toContain("host.fs.readAll($handle)");
    expect(source).not.toContain("new GdPackedByteArray(gdStringToUtf8Buffer($text))");
    expect(source).toContain("host.fs.listFiles($handle)");
    expect(source).toContain("host.fs.listDirs($handle)");
    expect(source).toContain("new GdPackedStringArray()");
    expect(source).toContain("host.fs.openDir(");
  });

  it.each([
    ["FileAccess.get_file_as_string missing path", "print(FileAccess.get_file_as_string())\n"],
    ["FileAccess.get_file_as_string non-string", "print(FileAccess.get_file_as_string(1))\n"],
    ["FileAccess.get_file_as_bytes too many args", 'print(FileAccess.get_file_as_bytes("a", "b"))\n'],
    ["DirAccess.get_directories_at missing path", "print(DirAccess.get_directories_at())\n"],
    ["DirAccess.get_directories_at non-string", "print(DirAccess.get_directories_at(1))\n"],
    ["DirAccess.dir_exists_absolute non-string", "print(DirAccess.dir_exists_absolute(true))\n"],
  ])("rejects %s", (_name, source) => {
    expect(() => compileGd(source)).toThrow(UnsupportedError);
  });
});

describe("P182 JSON instance API compiler slices", () => {
  it("compiles JSON.new and instance parse, data and error methods", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar j = JSON.new()\n\tvar err = j.parse("[1, 2]", true)\n\tj.set_data([3])\n\tprint(typeof(j), err, j.get_data(), j.data, j.get_parsed_text(), j.get_error_line(), j.get_error_message())\n',
    );
    expect(source).toContain("let j: Variant = $gdJsonNew()");
    expect(source).toContain("function $gdJsonNew(): Variant {");
    expect(source).toContain("$gdJsonValidate(text, $state)");
    expect(source).toContain('gdJsonParse($gdJsonNormalize(text))');
    expect(source).toContain("$variantMemberCall(host, j, \"parse\", \"[1, 2]\", true)");
    expect(source).toContain("$variantMemberCall(host, j, \"get_data\")");
    expect(source).toContain("variantMemberRead(j, \"data\")");
  });

  it.each([
    ["JSON.new with argument", "var j = JSON.new(1)\n"],
  ])("rejects %s", (_name, source) => {
    expect(() => compileGd(source)).toThrow(UnsupportedError);
  });
});

describe("P183 JSON parser diagnostics compiler slices", () => {
  it("emits tokenizer, parser and normalization helpers for JSON errors", () => {
    const source = compileGd('var j = JSON.new()\nprint(j.parse("[1,] extra", true))\n');
    expect(source).toContain("function $gdJsonTokenName(type: string): string {");
    expect(source).toContain("function $gdJsonReadToken(text: string");
    expect(source).toContain("function $gdJsonParseValue(text: string");
    expect(source).toContain("function $gdJsonParseArray(text: string");
    expect(source).toContain("function $gdJsonParseObject(text: string");
    expect(source).toContain("function $gdJsonValidate(text: string");
    expect(source).toContain("function $gdJsonNormalize(text: string): string {");
    expect(source).toContain("if ($state.error === \"Expected 'EOF'\") $wrapper.data = variantNull();");
    expect(source).toContain("$wrapper.parsedText = text;");
    expect(source).toContain("$wrapper.data = value;\n      $wrapper.parsedText = \"\";");
    expect(source).toContain("return $state.error === \"JSON structure is too deep\" ? 6 : 43;");
  });
});

describe("P184 JSON native conversion compiler slices", () => {
  it("compiles JSON.from_native and JSON.to_native with runtime helpers", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar native = JSON.from_native([1, "a"], true)\n\tprint(JSON.to_native(native))\n\tprint(JSON.stringify(native))\n',
    );
    expect(source).not.toContain("function $gdJsonFromNative(value: Variant, fullObjects: boolean = false): Variant {");
    expect(source).not.toContain("function $gdJsonToNative(value: Variant, allowObjects: boolean = false): Variant {");
    expect(source).not.toContain("function $gdJsonTypeSpec(name: string): { spec: string; kind: string } | null {");
    expect(source).not.toContain("function $gdJsonPrepare(value: GdElement | GdArray | GdDict): GdElement | GdArray | GdDict {");
    expect(source).not.toContain("function $gdJsonStringifyCompat(value: GdElement | GdArray | GdDict, indent: string, sortKeys: boolean, fullPrecision: boolean): string {");
    expect(source).toContain("gdJsonFromNative(");
    expect(source).toContain("gdJsonToNative(");
    expect(source).toContain("gdJsonStringifyCompat(");
    expect(source).not.toContain("untypedDictKey(key as never as object)");
  });

  it("retags primitive typed array literals with runtime element typing metadata", () => {
    const source = compileGd(
      'var names: Array[String] = ["a", "b"]\nvar flags: Array[bool] = [true, false]\nvar paths: Array[NodePath] = [^"root/x"]\nprint(JSON.from_native(names), JSON.from_native(flags), JSON.from_native(paths))\n',
    );
    expect(source).toContain('$elementTyping = "String"');
    expect(source).toContain('$elementTyping = "bool"');
    expect(source).toContain('$elementTyping = "NodePath"');
  });

  it.each([
    ["JSON.from_native without arguments", "print(JSON.from_native())\n"],
    ["JSON.to_native without arguments", "print(JSON.to_native())\n"],
    ["JSON.from_native with non-bool flag", "print(JSON.from_native({}, 1))\n"],
    ["JSON.to_native with non-bool flag", "print(JSON.to_native({}, 1))\n"],
    ["JSON.from_native with void value", 'print(JSON.from_native(print("x")))\n'],
    ["JSON.to_native with void value", 'print(JSON.to_native(print("x")))\n'],
  ])("rejects %s", (_name, source) => {
    expect(() => compileGd(source)).toThrow(UnsupportedError);
  });
});

describe("P185 DirAccess absolute helpers compiler slices", () => {
  it("compiles static DirAccess absolute operations and instance copy", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar base := "res://x/"\n\tvar d = DirAccess.open(base)\n\tprint(DirAccess.make_dir_absolute(base + "a"), DirAccess.make_dir_recursive_absolute(base + "b/c"), DirAccess.rename_absolute(base + "f", base + "g"), DirAccess.remove_absolute(base + "g"), DirAccess.copy_absolute(base + "a", base + "b", 0), d.copy(base + "a", base + "b"))\n',
    );
    expect(source).not.toContain("function gdDirSplitPath(path: string): { parent: string; name: string } {");
    expect(source).not.toContain("function gdDirMakeDirAbsolute(host: Host, path: string): number {");
    expect(source).not.toContain("function gdDirMakeDirRecursiveAbsolute(host: Host, path: string): number {");
    expect(source).not.toContain("function gdDirRemoveAbsolute(host: Host, path: string): number {");
    expect(source).not.toContain("function gdDirRenameAbsolute(host: Host, from: string, to: string): number {");
    expect(source).not.toContain("function gdDirCopy(host: Host, from: string, to: string): number {");
    expect(source).toContain("gdDirMakeDirAbsolute(host,");
    expect(source).toContain("gdDirMakeDirRecursiveAbsolute(host,");
    expect(source).toContain("gdDirRenameAbsolute(host,");
    expect(source).toContain("gdDirRemoveAbsolute(host,");
    expect(source).toContain("gdDirCopy(host,");
  });

  it.each([
    ["make_dir_absolute missing path", "print(DirAccess.make_dir_absolute())\n"],
    ["make_dir_recursive_absolute non-string", "print(DirAccess.make_dir_recursive_absolute(1))\n"],
    ["remove_absolute extra argument", 'print(DirAccess.remove_absolute("a", "b"))\n'],
    ["rename_absolute missing target", 'print(DirAccess.rename_absolute("a"))\n'],
    ["rename_absolute non-string target", 'print(DirAccess.rename_absolute("a", 1))\n'],
    ["copy_absolute bad flag", 'print(DirAccess.copy_absolute("a", "b", true))\n'],
    ["DirAccess.copy missing target", 'var d = DirAccess.open("res://")\nd.copy("a")\n'],
    ["DirAccess.copy bad flag", 'var d = DirAccess.open("res://")\nd.copy("a", "b", "x")\n'],
  ])("rejects %s", (_name, source) => {
    expect(() => compileGd(source)).toThrow(UnsupportedError);
  });
});

describe("P186 DirAccess iteration compiler slices", () => {
  it("compiles directory iteration, flags and helper-backed listings", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar d = DirAccess.open("res://")\n\tprint(d.list_dir_begin())\n\tvar n = d.get_next()\n\tprint(n, d.current_is_dir())\n\td.list_dir_end()\n\td.set_include_hidden(true)\n\td.set_include_navigational(true)\n\tprint(d.get_include_hidden(), d.get_include_navigational(), d.get_files(), d.get_directories())\n',
    );
    expect(source).not.toContain("let gdDirStateHost: Host | null = null;");
    expect(source).not.toContain("function gdDirListBegin(host: Host, handle: number | null): number {");
    expect(source).not.toContain("function gdDirGetNext(host: Host, handle: number | null): string {");
    expect(source).not.toContain("function gdDirCurrentIsDir(host: Host, handle: number | null): boolean {");
    expect(source).not.toContain("function gdDirListEnd(host: Host, handle: number | null): void {");
    expect(source).not.toContain("function gdDirSetIncludeHidden(host: Host, handle: number | null, enable: boolean): void {");
    expect(source).not.toContain("function gdDirSetIncludeNavigational(host: Host, handle: number | null, enable: boolean): void {");
    expect(source).toContain("gdDirListBegin(host,");
    expect(source).toContain("gdDirGetNext(host,");
    expect(source).toContain("gdDirCurrentIsDir(host,");
    expect(source).toContain("gdDirListEnd(host,");
    expect(source).toContain("gdDirFiles(host,");
    expect(source).toContain("gdDirDirectories(host,");
  });

  it.each([
    ["list_dir_begin argument", 'var d = DirAccess.open("res://")\nd.list_dir_begin(1)\n'],
    ["get_next argument", 'var d = DirAccess.open("res://")\nd.get_next(1)\n'],
    ["list_dir_end argument", 'var d = DirAccess.open("res://")\nd.list_dir_end(1)\n'],
    ["get_include_hidden argument", 'var d = DirAccess.open("res://")\nd.get_include_hidden(1)\n'],
    ["set_include_hidden missing bool", 'var d = DirAccess.open("res://")\nd.set_include_hidden()\n'],
    ["set_include_navigational non-bool", 'var d = DirAccess.open("res://")\nd.set_include_navigational(1)\n'],
  ])("rejects %s", (_name, source) => {
    expect(() => compileGd(source)).toThrow(UnsupportedError);
  });
});

describe("P187 DirAccess change_dir compiler slices", () => {
  it("compiles change_dir with resolved handles and path normalization helpers", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar d = DirAccess.open("res://")\n\tprint(d.change_dir("sub"), d.get_current_dir(), d.get_files())\n',
    );
    expect(source).not.toContain("function gdDirResolve(host: Host, handle: GdDirHandle | null): GdDirHandle | null {");
    expect(source).not.toContain("function gdDirNormalizePath(path: string): string {");
    expect(source).not.toContain("function gdDirChangeDir(host: Host, handle: GdDirHandle | null, toDir: string): number {");
    expect(source).toContain('gdDirChangeDir(host, d, "sub")');
    expect(source).toContain("gdDirResolve(host, d)");
  });

  it.each([
    ["change_dir missing path", 'var d = DirAccess.open("res://")\nd.change_dir()\n'],
    ["change_dir non-string", 'var d = DirAccess.open("res://")\nd.change_dir(1)\n'],
    ["change_dir extra argument", 'var d = DirAccess.open("res://")\nd.change_dir("a", "b")\n'],
  ])("rejects %s", (_name, source) => {
    expect(() => compileGd(source)).toThrow(UnsupportedError);
  });
});

describe("P188 FileAccess binary compiler slices", () => {
  it("compiles binary integer, float, buffer and endian helpers", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar f = FileAccess.open("res://x", FileAccess.READ)\n\tprint(f.get_8(), f.get_16(), f.get_32(), f.get_64(), f.get_half(), f.get_float(), f.get_double(), f.get_real(), f.get_buffer(3), f.is_big_endian())\n\tf.set_big_endian(true)\n\tprint(f.store_8(1), f.store_16(2), f.store_32(3), f.store_64(4), f.store_half(1.5), f.store_float(2.0), f.store_double(2.0), f.store_real(2.0), f.store_buffer(PackedByteArray([1])))\n',
    );
    expect(source).not.toContain("function gdFileIsBigEndian(host: Host, handle: GdFileHandle | null): boolean {");
    expect(source).not.toContain("function gdFileSetBigEndian(host: Host, handle: GdFileHandle | null, big: boolean): void {");
    expect(source).not.toContain("function gdFileReadBytes(host: Host, handle: GdFileHandle | null, count: number): { bytes: number[]; short: boolean } {");
    expect(source).not.toContain("function gdFileWriteBytes(host: Host, handle: GdFileHandle | null, bytes: readonly number[]): boolean {");
    expect(source).not.toContain("function gdFileReadInt(host: Host, handle: GdFileHandle | null, size: number, big: boolean): number {");
    expect(source).not.toContain("function gdFileRead64(host: Host, handle: GdFileHandle | null, big: boolean): number {");
    expect(source).not.toContain("function gdFileReadFloat(host: Host, handle: GdFileHandle | null, size: number, big: boolean, kind: string): number {");
    expect(source).not.toContain("function gdFileWriteInt(host: Host, handle: GdFileHandle | null, value: number, size: number, big: boolean): boolean {");
    expect(source).not.toContain("function gdFileWriteFloat(host: Host, handle: GdFileHandle | null, value: number, size: number, big: boolean, kind: string): boolean {");
    expect(source).not.toContain("function gdFileReadBuffer(host: Host, handle: GdFileHandle | null, length: number): GdPackedByteArray {");
    expect(source).toContain("gdFileReadInt(host, f, 1,");
    expect(source).toContain("gdFileReadBuffer(host, f, 3)");
    expect(source).toContain("gdFileWriteInt(host, f, 4, 8,");
    expect(source).toContain("gdFileWriteFloat(host, f, 1.5, 2,");
    expect(source).toContain("gdFileWriteBytes(host, f,");
    expect(source).toContain("gdFileSetBigEndian(host, f, true)");
  });

  it.each([
    ["get_8 argument", 'var f = FileAccess.open("res://x", FileAccess.READ)\nprint(f.get_8(1))\n'],
    ["get_buffer missing length", 'var f = FileAccess.open("res://x", FileAccess.READ)\nprint(f.get_buffer())\n'],
    ["get_buffer non-int", 'var f = FileAccess.open("res://x", FileAccess.READ)\nprint(f.get_buffer("a"))\n'],
    ["store_8 missing value", 'var f = FileAccess.open("res://x", FileAccess.WRITE)\nf.store_8()\n'],
    ["store_16 non-int", 'var f = FileAccess.open("res://x", FileAccess.WRITE)\nf.store_16("a")\n'],
    ["store_float non-numeric", 'var f = FileAccess.open("res://x", FileAccess.WRITE)\nf.store_float("a")\n'],
    ["store_buffer non-byte-array", 'var f = FileAccess.open("res://x", FileAccess.WRITE)\nf.store_buffer(PackedInt32Array([1]))\n'],
    ["is_big_endian argument", 'var f = FileAccess.open("res://x", FileAccess.READ)\nprint(f.is_big_endian(true))\n'],
    ["set_big_endian non-bool", 'var f = FileAccess.open("res://x", FileAccess.READ)\nf.set_big_endian(1)\n'],
  ])("rejects %s", (_name, source) => {
    expect(() => compileGd(source)).toThrow(UnsupportedError);
  });
});

describe("P189 FileAccess var and pascal compiler slices", () => {
  it("compiles store_var, get_var and pascal string helpers", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar f = FileAccess.open("res://x", FileAccess.READ_WRITE)\n\tprint(f.store_var({"a": 1}, true), f.get_var(true), f.store_pascal_string("hi"), f.get_pascal_string())\n',
    );
    expect(source).not.toContain("function gdFileStoreVar(host: Host, handle: GdFileHandle | null, value: Variant, fullObjects: boolean): boolean {");
    expect(source).not.toContain("function gdFileReadVar(host: Host, handle: GdFileHandle | null, allowObjects: boolean): Variant {");
    expect(source).not.toContain("function gdFileStorePascalString(host: Host, handle: GdFileHandle | null, text: string): boolean {");
    expect(source).not.toContain("function gdFileReadPascalString(host: Host, handle: GdFileHandle | null): string {");
    expect(source).toContain("gdFileStoreVar(host, f,");
    expect(source).toContain("gdFileReadVar(host, f, true)");
    expect(source).toContain('gdFileStorePascalString(host, f, "hi")');
    expect(source).toContain("gdFileReadPascalString(host, f)");
    expect(source).not.toContain("gdVarToBytes(value, \"Variant\")");
    expect(source).not.toContain("gdBytesToVar(new GdPackedByteArray($raw.bytes))");
    expect(source).not.toContain("gdStringToUtf8Buffer(text)");
  });

  it.each([
    ["get_var non-bool flag", 'var f = FileAccess.open("res://x", FileAccess.READ)\nprint(f.get_var(1))\n'],
    ["get_var extra argument", 'var f = FileAccess.open("res://x", FileAccess.READ)\nprint(f.get_var(false, true))\n'],
    ["store_var missing value", 'var f = FileAccess.open("res://x", FileAccess.WRITE)\nf.store_var()\n'],
    ["store_var void value", 'var f = FileAccess.open("res://x", FileAccess.WRITE)\nf.store_var(print("x"))\n'],
    ["store_var non-bool flag", 'var f = FileAccess.open("res://x", FileAccess.WRITE)\nf.store_var(1, 1)\n'],
    ["get_pascal_string argument", 'var f = FileAccess.open("res://x", FileAccess.READ)\nprint(f.get_pascal_string(1))\n'],
    ["store_pascal_string missing value", 'var f = FileAccess.open("res://x", FileAccess.WRITE)\nf.store_pascal_string()\n'],
    ["store_pascal_string non-string", 'var f = FileAccess.open("res://x", FileAccess.WRITE)\nf.store_pascal_string(1)\n'],
  ])("rejects %s", (_name, source) => {
    expect(() => compileGd(source)).toThrow(UnsupportedError);
  });
});

describe("P190 OS state compiler slices", () => {
  it("compiles OS state, list and flag methods", () => {
    const source = compileGd(
      'func run() -> void:\n\tprint(OS.is_userfs_persistent(), OS.is_stdout_verbose(), OS.is_sandboxed())\n\tprint(OS.get_connected_midi_inputs(), OS.get_granted_permissions(), OS.get_cmdline_user_args())\n\tOS.set_low_processor_usage_mode(false)\n\tprint(OS.is_in_low_processor_usage_mode(), OS.get_low_processor_usage_mode_sleep_usec())\n\tOS.set_low_processor_usage_mode_sleep_usec(100)\n\tOS.set_delta_smoothing(true)\n\tprint(OS.is_delta_smoothing_enabled())\n\tOS.set_restart_on_exit(true, PackedStringArray(["a"]))\n\tprint(OS.is_restart_on_exit_set(), OS.get_restart_on_exit_arguments())\n',
    );
    expect(source).toContain('(host.os.getName() !== "Web")');
    expect(source).not.toContain("function gdOsSetLowProcessorUsageMode(host: Host, enable: boolean): void {");
    expect(source).not.toContain("function gdOsSetLowProcessorSleepUsec(host: Host, usec: number): void {");
    expect(source).not.toContain("function gdOsSetDeltaSmoothing(host: Host, enable: boolean): void {");
    expect(source).not.toContain("function gdOsSetRestartOnExit(host: Host, restart: boolean, args: GdPackedStringArray): void {");
    expect(source).toContain("new GdPackedStringArray()");
    expect(source).toContain("gdOsSetLowProcessorUsageMode(host, false)");
    expect(source).toContain("gdOsSetLowProcessorSleepUsec(host, 100)");
    expect(source).toContain("gdOsSetDeltaSmoothing(host, true)");
    expect(source).toContain("gdOsSetRestartOnExit(host, true,");
    expect(source).toContain("gdOsGetRestartArguments(host)");
  });

  it.each([
    ["is_sandboxed argument", "print(OS.is_sandboxed(1))\n"],
    ["get_granted_permissions argument", "print(OS.get_granted_permissions(1))\n"],
    ["set_low_processor_usage_mode missing", "OS.set_low_processor_usage_mode()\n"],
    ["set_low_processor_usage_mode_sleep_usec non-int", 'OS.set_low_processor_usage_mode_sleep_usec("a")\n'],
    ["set_delta_smoothing non-bool", "OS.set_delta_smoothing(1)\n"],
    ["set_restart_on_exit missing", "OS.set_restart_on_exit()\n"],
    ["set_restart_on_exit non-bool", 'OS.set_restart_on_exit("a")\n'],
    ["set_restart_on_exit non-packed args", 'OS.set_restart_on_exit(true, ["a"])\n'],
  ])("rejects %s", (_name, source) => {
    expect(() => compileGd(source)).toThrow(UnsupportedError);
  });
});

describe("P191 OS keycode compiler slices", () => {
  it("compiles keycode string, unicode, lookup and stdio type helpers", () => {
    const source = compileGd(
      'func run() -> void:\n\tprint(OS.get_keycode_string(65), OS.is_keycode_unicode(65), OS.find_keycode_from_string("A"), OS.get_stdin_type(), OS.get_stdout_type(), OS.get_stderr_type())\n',
    );
    expect(source).not.toContain("const gdOsKeycodeNames: readonly (readonly [number, string])[] = [");
    expect(source).not.toContain("function gdOsKeycodeName(");
    expect(source).not.toContain("function gdOsGetKeycodeString(");
    expect(source).not.toContain("function gdOsIsKeycodeUnicode(");
    expect(source).not.toContain("function gdOsFindKeycodeFromString(");
    expect(source).toMatch(/import \{[^}]*\bgdOsGetKeycodeString\b/);
    expect(source).toContain("gdOsGetKeycodeString(65)");
    expect(source).toContain("gdOsIsKeycodeUnicode(65)");
    expect(source).toContain('gdOsFindKeycodeFromString("A")');
  });

  it.each([
    ["get_keycode_string missing", "print(OS.get_keycode_string())\n"],
    ["get_keycode_string non-int", 'print(OS.get_keycode_string("A"))\n'],
    ["is_keycode_unicode missing", "print(OS.is_keycode_unicode())\n"],
    ["is_keycode_unicode non-int", 'print(OS.is_keycode_unicode("A"))\n'],
    ["find_keycode_from_string missing", "print(OS.find_keycode_from_string())\n"],
    ["find_keycode_from_string non-string", "print(OS.find_keycode_from_string(65))\n"],
    ["get_stdin_type argument", "print(OS.get_stdin_type(1))\n"],
    ["get_stderr_type argument", "print(OS.get_stderr_type(1))\n"],
  ])("rejects %s", (_name, source) => {
    expect(() => compileGd(source)).toThrow(UnsupportedError);
  });
});

describe("P192 Engine info compiler slices", () => {
  it("compiles Engine version info, movie path and physics frame queries", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar info := Engine.get_version_info()\n\tprint(info, info["major"], Engine.is_in_physics_frame(), Engine.get_write_movie_path())\n',
    );
    expect(source).toContain('new GdDict([["major", variantInt(4)]');
    expect(source).toContain('["hex", variantInt(263683)]');
    expect(source).toContain('["string", variantString("4.6.3-stable (official)")]');
    expect(source).toContain('["hash", variantString("7d41c59c457bd5a245092b4e7eb2d833e3b3f8c3")]');
    expect(source).toContain("gdFormatBool(false)");
    expect(source).toContain('""');
  });

  it.each([
    ["Engine.get_version_info argument", "print(Engine.get_version_info(1))\n"],
    ["Engine.get_write_movie_path argument", 'print(Engine.get_write_movie_path("x"))\n'],
    ["Engine.is_in_physics_frame argument", "print(Engine.is_in_physics_frame(true))\n"],
  ])("rejects %s", (_name, source) => {
    expect(() => compileGd(source)).toThrow(UnsupportedError);
  });
});

describe("P193 ProjectSettings compiler slices", () => {
  it("compiles setting state, order and localize helpers", () => {
    const source = compileGd(
      'func run() -> void:\n\tProjectSettings.set_setting("custom/a", 1)\n\tprint(ProjectSettings.has_setting("custom/a"), ProjectSettings.get_setting("custom/a", 7))\n\tProjectSettings.set_order("custom/a", 3)\n\tprint(ProjectSettings.get_order("custom/a"), ProjectSettings.localize_path("res://a.txt"))\n\tProjectSettings.clear("custom/a")\n',
    );
    expect(source).not.toContain("function gdProjectSettingsGet(host: Host, name: string, fallback: Variant): Variant {");
    expect(source).not.toContain("function gdProjectSettingsSet(host: Host, name: string, value: Variant): void {");
    expect(source).not.toContain("function gdProjectSettingsHas(host: Host, name: string): boolean {");
    expect(source).not.toContain("function gdProjectSettingsClear(host: Host, name: string): void {");
    expect(source).not.toContain("function gdProjectSettingsSetOrder(host: Host, name: string, position: number): void {");
    expect(source).not.toContain("function gdProjectSettingsGetOrder(host: Host, name: string): number {");
    expect(source).toContain('gdProjectSettingsSet(host, "custom/a", variantInt(1))');
    expect(source).toContain('gdProjectSettingsHas(host, "custom/a")');
    expect(source).toContain('gdProjectSettingsGet(host, "custom/a", variantInt(7))');
    expect(source).toContain('gdProjectSettingsSetOrder(host, "custom/a", 3)');
    expect(source).toContain('gdProjectSettingsGetOrder(host, "custom/a")');
    expect(source).not.toContain("function gdProjectSettingsProjectRoot(host: Host): string {");
    expect(source).not.toContain("function gdProjectSettingsLocalize(host: Host, path: string): string {");
    expect(source).toContain('gdProjectSettingsLocalize(host, "res://a.txt")');
  });

  it.each([
    ["get_setting missing name", "print(ProjectSettings.get_setting())\n"],
    ["get_setting non-string name", "print(ProjectSettings.get_setting(1))\n"],
    ["get_setting void default", 'print(ProjectSettings.get_setting("a", print("x")))\n'],
    ["set_setting missing value", 'ProjectSettings.set_setting("a")\n'],
    ["set_setting non-string name", "ProjectSettings.set_setting(1, 2)\n"],
    ["set_setting void value", 'ProjectSettings.set_setting("a", print("x"))\n'],
    ["has_setting non-string", "print(ProjectSettings.has_setting(1))\n"],
    ["clear missing name", "ProjectSettings.clear()\n"],
    ["set_order non-int", 'ProjectSettings.set_order("a", "b")\n'],
    ["get_order non-string", "print(ProjectSettings.get_order(1))\n"],
    ["localize_path non-string", "print(ProjectSettings.localize_path(1))\n"],
  ])("rejects %s", (_name, source) => {
    expect(() => compileGd(source)).toThrow(UnsupportedError);
  });
});

describe("P194 ResourceLoader compiler slices", () => {
  it("compiles existence, cache and extension query helpers", () => {
    const source = compileGd(
      'func run() -> void:\n\tprint(ResourceLoader.exists("res://a.gd"), ResourceLoader.exists("res://a.json", "JSON"), ResourceLoader.has_cached("res://a.tres"), ResourceLoader.get_recognized_extensions_for_type("Script"))\n',
    );
    expect(source).not.toContain("const gdResourceLoaderAllExtensions: readonly string[] = [");
    expect(source).not.toContain("const gdResourceLoaderTypeExtensions: Readonly<Record<string, readonly string[]>> = {");
    expect(source).not.toContain("function gdResourceLoaderExtensions(type: string): readonly string[] {");
    expect(source).not.toContain("function gdResourceLoaderPathExtension(path: string): string {");
    expect(source).not.toContain("function gdResourceLoaderExists(host: Host, path: string, hint: string): boolean {");
    expect(source).not.toContain("function gdResourceLoaderExtensionsForType(type: string): GdPackedStringArray {");
    expect(source).toContain('gdResourceLoaderExists(host, "res://a.gd", "")');
    expect(source).toContain('gdResourceLoaderExists(host, "res://a.json", "JSON")');
    expect(source).toContain('gdResourceLoaderExtensionsForType("Script")');
    expect(source).toContain('$gdResourceLoaderHasCached(host, "res://a.tres")');
  });

  it.each([
    ["exists missing path", "print(ResourceLoader.exists())\n"],
    ["exists non-string path", "print(ResourceLoader.exists(1))\n"],
    ["exists non-string hint", 'print(ResourceLoader.exists("res://a", 1))\n'],
    ["has_cached missing path", "print(ResourceLoader.has_cached())\n"],
    ["has_cached non-string", "print(ResourceLoader.has_cached(1))\n"],
    ["recognized extensions missing type", "print(ResourceLoader.get_recognized_extensions_for_type())\n"],
    ["recognized extensions non-string", "print(ResourceLoader.get_recognized_extensions_for_type(1))\n"],
  ])("rejects %s", (_name, source) => {
    expect(() => compileGd(source)).toThrow(UnsupportedError);
  });
});

describe("P195 ProjectSettings path and metadata compiler slices", () => {
  it("compiles globalize_path, override settings, class list and metadata setters", () => {
    const source = compileGd(
      'func run() -> void:\n\tProjectSettings.set_setting("custom/a", 1)\n\tprint(ProjectSettings.globalize_path("user://data.json"), ProjectSettings.get_setting_with_override("custom/a"), ProjectSettings.get_global_class_list())\n\tProjectSettings.set_as_basic("custom/a", true)\n\tProjectSettings.set_as_internal("custom/a", true)\n\tProjectSettings.set_restart_if_changed("custom/a", true)\n\tProjectSettings.add_property_info({"name": "custom/a"})\n',
    );
    expect(source).not.toContain("function gdProjectSettingsGlobalize(host: Host, path: string): string {");
    expect(source).toContain('gdProjectSettingsGlobalize(host, "user://data.json")');
    expect(source).toContain('gdProjectSettingsGet(host, "custom/a", variantNull())');
    expect(source).toContain("new GdArray([], \"Variant\")");
    expect(source).toContain('void ("custom/a");');
    expect(source).toContain("void (true);");
    expect(source).toContain('void (new GdDict(');
  });

  it.each([
    ["globalize_path missing path", "print(ProjectSettings.globalize_path())\n"],
    ["globalize_path non-string", "print(ProjectSettings.globalize_path(1))\n"],
    ["get_setting_with_override non-string", "print(ProjectSettings.get_setting_with_override(1))\n"],
    ["get_global_class_list argument", "print(ProjectSettings.get_global_class_list(1))\n"],
    ["set_as_basic non-bool", 'ProjectSettings.set_as_basic("a", 1)\n'],
    ["set_as_basic missing flag", 'ProjectSettings.set_as_basic("a")\n'],
    ["add_property_info non-dict", 'ProjectSettings.add_property_info("a")\n'],
  ])("rejects %s", (_name, source) => {
    expect(() => compileGd(source)).toThrow(UnsupportedError);
  });
});

describe("P196 OS environment compiler slices", () => {
  it("compiles environment overrides and unset tombstones", () => {
    const source = compileGd(
      'func run() -> void:\n\tOS.set_environment("K", "V")\n\tprint(OS.get_environment("K"), OS.has_environment("K"))\n\tOS.unset_environment("K")\n\tprint(OS.get_environment("K"), OS.has_environment("K"))\n',
    );
    expect(source).not.toContain("let gdOsEnvHost: Host | null = null;");
    expect(source).not.toContain("let gdOsEnvOverrides = new Map<string, string | null>();");
    expect(source).not.toContain("function gdOsEnvGet(host: Host, key: string): string {");
    expect(source).not.toContain("function gdOsEnvHas(host: Host, key: string): boolean {");
    expect(source).not.toContain("function gdOsEnvSet(host: Host, key: string, value: string): void {");
    expect(source).not.toContain("function gdOsEnvUnset(host: Host, key: string): void {");
    expect(source).toContain('gdOsEnvSet(host, "K", "V")');
    expect(source).toContain('gdOsEnvGet(host, "K")');
    expect(source).toContain('gdOsEnvHas(host, "K")');
    expect(source).toContain('gdOsEnvUnset(host, "K")');
  });

  it.each([
    ["set_environment missing value", 'OS.set_environment("K")\n'],
    ["set_environment non-string key", "OS.set_environment(1, \"V\")\n"],
    ["set_environment non-string value", 'OS.set_environment("K", 1)\n'],
    ["set_environment extra argument", 'OS.set_environment("K", "V", "X")\n'],
    ["unset_environment missing key", "OS.unset_environment()\n"],
    ["unset_environment non-string key", "OS.unset_environment(1)\n"],
  ])("rejects %s", (_name, source) => {
    expect(() => compileGd(source)).toThrow(UnsupportedError);
  });
});

describe("P197 ResourceLoader directory and UID compiler slices", () => {
  it("compiles list_directory, get_resource_uid and get_dependencies", () => {
    const source = compileGd(
      'func run() -> void:\n\tprint(ResourceLoader.list_directory("res://d"), ResourceLoader.get_resource_uid("res://a.gd"), ResourceLoader.get_dependencies("res://a.gd"))\n',
    );
    expect(source).not.toContain("function gdResourceLoaderListDirectory(host: Host, directoryPath: string): GdPackedStringArray {");
    expect(source).toContain('gdResourceLoaderListDirectory(host, "res://d")');
    expect(source).not.toContain("new GdPackedStringArray($entries)");
    expect(source).not.toContain("function gdResourceLoaderGetResourceUid(host: Host, path: string): number {");
    expect(source).toContain('gdResourceLoaderGetResourceUid(host, "res://a.gd")');
    expect(source).not.toContain("new GdPackedStringArray()");
  });

  it.each([
    ["list_directory missing path", "print(ResourceLoader.list_directory())\n"],
    ["list_directory non-string", "print(ResourceLoader.list_directory(1))\n"],
    ["get_resource_uid missing path", "print(ResourceLoader.get_resource_uid())\n"],
    ["get_resource_uid non-string", "print(ResourceLoader.get_resource_uid(1))\n"],
    ["get_dependencies missing path", "print(ResourceLoader.get_dependencies())\n"],
    ["get_dependencies non-string", "print(ResourceLoader.get_dependencies(1))\n"],
  ])("rejects %s", (_name, source) => {
    expect(() => compileGd(source)).toThrow(UnsupportedError);
  });
});

describe("P198 ResourceLoader load compiler slices", () => {
  it("compiles JSON load and cache helpers", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar r = ResourceLoader.load("res://a.json")\n\tprint(ResourceLoader.has_cached("res://a.json"), ResourceLoader.get_cached_ref("res://a.json"), r.get_data())\n',
    );
    expect(source).toContain("let $gdResourceLoaderCacheHost: Host | null = null;");
    expect(source).toContain("let $gdResourceLoaderCache = new Map<string, Variant>();");
    expect(source).toContain("function $gdResourceLoaderHasCached(host: Host, path: string): boolean {");
    expect(source).toContain("function $gdResourceLoaderGetCached(host: Host, path: string): Variant {");
    expect(source).toContain("function $gdResourceLoaderLoad(host: Host, path: string, typeHint: string, cacheMode: number): Variant {");
    expect(source).toContain('$gdResourceLoaderLoad(host, "res://a.json", "", 1)');
    expect(source).toContain('$gdResourceLoaderHasCached(host, "res://a.json")');
    expect(source).toContain('$gdResourceLoaderGetCached(host, "res://a.json")');
    expect(source).toContain("const $wrapper = $gdJsonNew();");
    expect(source).toContain('$gdResourceLoaderCache.set($localPath, $wrapper)');
  });

  it.each([
    ["load missing path", "print(ResourceLoader.load())\n"],
    ["load non-string path", "print(ResourceLoader.load(1))\n"],
    ["load non-string hint", 'print(ResourceLoader.load("res://a", 1))\n'],
    ["load non-int cache mode", 'print(ResourceLoader.load("res://a", "", "x"))\n'],
    ["load too many arguments", 'print(ResourceLoader.load("res://a", "", 1, 2))\n'],
    ["get_cached_ref missing path", "print(ResourceLoader.get_cached_ref())\n"],
    ["get_cached_ref non-string", "print(ResourceLoader.get_cached_ref(1))\n"],
  ])("rejects %s", (_name, source) => {
    expect(() => compileGd(source)).toThrow(UnsupportedError);
  });
});

describe("P199 ProjectSettings path roundtrip compiler slices", () => {
  it("compiles project root globalization and localize path reversal", () => {
    const source = compileGd(
      'func run() -> void:\n\tprint(ProjectSettings.globalize_path("res://a.txt"), ProjectSettings.localize_path("foo/../bar.txt"))\n',
    );
    expect(source).not.toContain("function gdProjectSettingsProjectRoot(host: Host): string {");
    expect(source).not.toContain("function gdProjectSettingsJoinPath(base: string, rest: string): string {");
    expect(source).not.toContain("function gdProjectSettingsGlobalize(host: Host, path: string): string {");
    expect(source).not.toContain("function gdProjectSettingsLocalize(host: Host, path: string): string {");
    expect(source).not.toContain('const $raw = host.os.getEnvironment("GD2JS_PROJECT_ROOT");');
    expect(source).not.toContain("return gdStringSimplifyPath($raw);");
    expect(source).not.toContain("const $simplified = gdStringSimplifyPath(path);");
    expect(source).not.toContain("if ($simplified.includes(\"://\")) return $simplified;");
    expect(source).not.toContain("if (gdStringIsAbsolutePath($simplified)) return $simplified;");
    expect(source).toContain('gdProjectSettingsGlobalize(host, "res://a.txt")');
    expect(source).toContain('gdProjectSettingsLocalize(host, "foo/../bar.txt")');
  });

  it("emits only path helpers when state APIs are not used", () => {
    const source = compileGd('func run() -> void:\n\tprint(ProjectSettings.globalize_path("res://"))\n');
    expect(source).not.toContain("function gdProjectSettingsGlobalize(host: Host, path: string): string {");
    expect(source).not.toContain("function gdProjectSettingsLocalize(host: Host, path: string): string {");
    expect(source).not.toContain("function gdProjectSettingsGet(host: Host, name: string, fallback: Variant): Variant {");
  });
});

describe("P200 FileAccess high-byte shadow state compiler slices", () => {
  it("compiles shadow byte state for binary operations and static reads", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar f = FileAccess.open("res://a", FileAccess.WRITE)\n\tprint(f.store_8(255), f.get_length(), f.get_position(), FileAccess.get_file_as_bytes("res://a"))\n',
    );
    expect(source).not.toContain("let gdFileHandleData = new Map<number, { path: string; bytes: number[] }>();");
    expect(source).not.toContain("let gdFileBytesByPath = new Map<string, number[]>();");
    expect(source).not.toContain("function gdFileProbeBytes(host: Host, path: string): number[] {");
    expect(source).not.toContain("function gdFileEnsure(host: Host, handle: GdFileHandle | null): { path: string; bytes: number[] } | null {");
    expect(source).not.toContain("return gdStringToUtf8Buffer($text).slice();");
    expect(source).not.toContain("void host.fs.readAll(handle);");
    expect(source).not.toContain('host.fs.storeString(handle, " ".repeat($newLength));');
    expect(source).not.toContain("gdFileBytesByPath.set($state.path, $state.bytes);");
    expect(source).not.toContain("function gdFileStaticBytes(host: Host, path: string): GdPackedByteArray {");
    expect(source).toContain('gdFileStaticBytes(host, "res://a")');
    expect(source).not.toContain("String.fromCharCode");
  });

  it("emits only binary shadow helpers when static bytes are unused", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar f = FileAccess.open("res://a", FileAccess.WRITE)\n\tprint(f.store_8(255))\n',
    );
    expect(source).not.toContain("function gdFileEnsure(host: Host, handle: GdFileHandle | null): { path: string; bytes: number[] } | null {");
    expect(source).not.toContain("function gdFileStaticBytes(host: Host, path: string): GdPackedByteArray {");
  });

  it("keeps the static-only fallback helper without shadow state", () => {
    const source = compileGd('print(FileAccess.get_file_as_bytes("res://a"))\n');
    expect(source).not.toContain("function gdFileStaticBytes(host: Host, path: string): GdPackedByteArray {");
    expect(source).not.toContain("return new GdPackedByteArray(gdStringToUtf8Buffer($text));");
    expect(source).not.toContain("let gdFileHandleData");
  });
});

describe("P201 ResourceLoader cache and threaded compiler slices", () => {
  it("compiles cache mode constants, in-place replace and threaded helpers", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar prog: Array = []\n\tprint(ResourceLoader.CACHE_MODE_REPLACE, ResourceLoader.CACHE_MODE_IGNORE_DEEP, ResourceLoader.CACHE_MODE_REPLACE_DEEP, ResourceLoader.THREAD_LOAD_LOADED)\n\tprint(ResourceLoader.load("res://a.json", "", ResourceLoader.CACHE_MODE_REPLACE))\n\tprint(ResourceLoader.load_threaded_request("res://a.json", "JSON", false, ResourceLoader.CACHE_MODE_REUSE))\n\tprint(ResourceLoader.load_threaded_get_status("res://a.json", prog), ResourceLoader.load_threaded_get("res://a.json"))\n',
    );
    expect(source).toContain("if (cacheMode === 1 && $cached !== undefined) return $cached;");
    expect(source).toContain("if ((cacheMode === 2 || cacheMode === 4) && $cached !== undefined) {");
    expect(source).toContain("if (cacheMode !== 0 && cacheMode !== 3) $gdResourceLoaderCache.set($localPath, $wrapper);");
    expect(source).toContain("let $gdResourceLoaderThreadRequests = new Map<string, { status: number; progress: number; cacheMode: number; typeHint: string }>();");
    expect(source).toContain("function $gdResourceLoaderThreadRequest(host: Host, path: string, typeHint: string, useSubThreads: boolean, cacheMode: number): number {");
    expect(source).toContain("function $gdResourceLoaderThreadStatus(host: Host, path: string, progress: { clear(): void; append(value: Variant): void } | null): number {");
    expect(source).toContain("function $gdResourceLoaderThreadGet(host: Host, path: string): Variant {");
    expect(source).toContain("progress.append(variantFloat($request === undefined ? 0 : $request.progress));");
    expect(source).toContain('$gdResourceLoaderLoad(host, "res://a.json", "", 2)');
    expect(source).toContain('$gdResourceLoaderThreadRequest(host, "res://a.json", "JSON", false, 1)');
    expect(source).toContain('$gdResourceLoaderThreadStatus(host, "res://a.json", prog)');
    expect(source).toContain('$gdResourceLoaderThreadGet(host, "res://a.json")');
  });

  it("omits threaded helpers when only synchronous cache loading is used", () => {
    const source = compileGd(
      'func run() -> void:\n\tprint(ResourceLoader.load("res://a.json", "", ResourceLoader.CACHE_MODE_REUSE))\n',
    );
    expect(source).toContain("function $gdResourceLoaderLoad(host: Host, path: string, typeHint: string, cacheMode: number): Variant {");
    expect(source).not.toContain("let $gdResourceLoaderThreadRequests");
    expect(source).not.toContain("function $gdResourceLoaderThreadRequest(");
  });

  it.each([
    ["threaded request missing path", "print(ResourceLoader.load_threaded_request())\n"],
    ["threaded request non-string path", "print(ResourceLoader.load_threaded_request(1))\n"],
    ["threaded request non-string hint", 'print(ResourceLoader.load_threaded_request("res://a", 1))\n'],
    ["threaded request non-bool subthreads", 'print(ResourceLoader.load_threaded_request("res://a", "", 1))\n'],
    ["threaded request non-int cache mode", 'print(ResourceLoader.load_threaded_request("res://a", "", false, "x"))\n'],
    ["threaded request extra argument", 'print(ResourceLoader.load_threaded_request("res://a", "", false, 1, 2))\n'],
    ["threaded status missing path", "print(ResourceLoader.load_threaded_get_status())\n"],
    ["threaded status non-string path", "print(ResourceLoader.load_threaded_get_status(1))\n"],
    ["threaded status non-array progress", 'print(ResourceLoader.load_threaded_get_status("res://a", 1))\n'],
    ["threaded get missing path", "print(ResourceLoader.load_threaded_get())\n"],
    ["threaded get non-string path", "print(ResourceLoader.load_threaded_get(1))\n"],
    ["threaded get extra argument", 'print(ResourceLoader.load_threaded_get("res://a", "JSON"))\n'],
    ["unknown ResourceLoader constant", "print(ResourceLoader.CACHE_MODE_UNKNOWN)\n"],
  ])("rejects %s", (_name, source) => {
    expect(() => compileGd(source)).toThrow(UnsupportedError);
  });
});

describe("P202 ResourceLoader dependency parser compiler slices", () => {
  it("compiles text resource dependency extraction helpers", () => {
    const source = compileGd('print(ResourceLoader.get_dependencies("res://a.tres"))\n');
    expect(source).not.toContain("function gdResourceLoaderHeaderAttribute(line: string, key: string): string {");
    expect(source).not.toContain('const $needle = key + "=\\"";');
    expect(source).not.toContain("function gdResourceLoaderDependencies(host: Host, path: string): GdPackedStringArray {");
    expect(source).not.toContain('if ($ext !== "tres" && $ext !== "tscn") return new GdPackedStringArray();');
    expect(source).not.toContain("if (!$line.startsWith(\"[ext_resource\")) continue;");
    expect(source).not.toContain("$dependencies.push($uid === \"\" ? $depPath : $uid + \"::::\" + $depPath);");
    expect(source).toContain('gdResourceLoaderDependencies(host, "res://a.tres")');
    expect(source).not.toContain("function gdResourceLoaderListDirectory");
  });
});

describe("P203 ResourceLoader text resource compiler slices", () => {
  it("compiles minimal tres and tscn resource wrappers", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar r = ResourceLoader.load("res://a.tres")\n\tprint(r.get_class(), r.resource_path, r.resource_name, r.get("resource_name"), r.get_meta("x", 7))\n\tr.set("resource_name", "x")\n\tr.set_meta("x", 5)\n',
    );
    expect(source).toContain('function $gdResourceLoaderTextResource(path: string, extension: string, classNameOverride: string = ""): Variant {');
    expect(source).toContain('const $className = classNameOverride !== "" ? classNameOverride : extension === "tscn" ? "PackedScene" : "Resource";');
    expect(source).toContain("$methods.get_class = (_host: Host): string => $className;");
    expect(source).toContain("$methods.get_path = (_host: Host): string => $resourcePath;");
    expect(source).toContain("$methods.has_method = (_host: Host, name: string): boolean =>");
    expect(source).toContain("if (!$trimmed.startsWith(\"[gd_resource\") && !$trimmed.startsWith(\"[gd_scene\")) return 43;");
    expect(source).toContain("if ($ext !== \"json\" && $ext !== \"tres\" && $ext !== \"tscn\" && $ext !== \"res\" && $ext !== \"scn\" && $ext !== \"gd\") return variantNull();");
    expect(source).toContain("const $wrapper = $gdResourceLoaderTextResource($localPath, $parseExt);");
    expect(source).toContain("const $wrapper = $gdJsonNew();");
  });
});

describe("P204 ResourceUID compiler slices", () => {
  it("compiles base-34 UID mapping, sidecar lookup and registry helpers", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar id = ResourceUID.text_to_id("uid://btnvshsgfnrmr")\n\tResourceUID.add_id(id, "res://a.tres")\n\tprint(ResourceUID.INVALID_ID, ResourceUID.id_to_text(id), ResourceUID.create_id(), ResourceUID.create_id_for_path("res://a"))\n\tprint(ResourceUID.has_id(id), ResourceUID.get_id_path(id))\n\tResourceUID.set_id(id, "res://b.tres")\n\tprint(ResourceUID.uid_to_path("uid://btnvshsgfnrmr"), ResourceUID.path_to_uid("res://a.gd"), ResourceUID.ensure_path("res://a"))\n\tResourceUID.remove_id(id)\n',
    );
    expect(source).not.toContain("const gdResourceUidExact = new Map<number, bigint>();");
    expect(source).not.toContain("function gdResourceUidEncode(value: bigint): string {");
    expect(source).not.toContain("const $digit = Number($remaining % 34n);");
    expect(source).not.toContain("function gdResourceUidDecode(text: string): bigint {");
    expect(source).not.toContain("$value = $value * 34n + BigInt($digit);");
    expect(source).not.toContain('const $sidecar = path + ".uid";');
    expect(source).toContain('gdResourceUidTextToId(host, "uid://btnvshsgfnrmr")');
    expect(source).toContain('gdResourceUidAddId(host, id, "res://a.tres")');
    expect(source).toContain("gdResourceUidCreateId(host)");
    expect(source).toContain('gdResourceUidCreateIdForPath(host, "res://a")');
    expect(source).toContain("gdResourceUidHasId(host, id)");
    expect(source).toContain("gdResourceUidGetIdPath(host, id)");
    expect(source).toContain('gdResourceUidSetId(host, id, "res://b.tres")');
    expect(source).toContain('gdResourceUidUidToPath(host, "uid://btnvshsgfnrmr")');
    expect(source).toContain('gdResourceUidPathToUid(host, "res://a.gd")');
    expect(source).toContain('gdResourceUidEnsurePath(host, "res://a")');
    expect(source).toContain("gdResourceUidRemoveId(host, id)");
    expect(source).toContain("gdFormatInt(-1)");
  });

  it.each([
    ["id_to_text missing id", "print(ResourceUID.id_to_text())\n"],
    ["id_to_text non-int", 'print(ResourceUID.id_to_text("a"))\n'],
    ["text_to_id missing text", "print(ResourceUID.text_to_id())\n"],
    ["text_to_id non-string", "print(ResourceUID.text_to_id(1))\n"],
    ["create_id argument", "print(ResourceUID.create_id(1))\n"],
    ["create_id_for_path missing path", "print(ResourceUID.create_id_for_path())\n"],
    ["create_id_for_path non-string", "print(ResourceUID.create_id_for_path(1))\n"],
    ["has_id missing id", "print(ResourceUID.has_id())\n"],
    ["has_id non-int", 'print(ResourceUID.has_id("a"))\n'],
    ["add_id missing path", "ResourceUID.add_id(1)\n"],
    ["add_id non-int id", 'ResourceUID.add_id("a", "res://a")\n'],
    ["add_id non-string path", "ResourceUID.add_id(1, 2)\n"],
    ["set_id missing args", "ResourceUID.set_id()\n"],
    ["get_id_path non-int", 'print(ResourceUID.get_id_path("a"))\n'],
    ["remove_id non-int", 'ResourceUID.remove_id("a")\n'],
    ["uid_to_path non-string", "print(ResourceUID.uid_to_path(1))\n"],
    ["path_to_uid non-string", "print(ResourceUID.path_to_uid(1))\n"],
    ["ensure_path non-string", "print(ResourceUID.ensure_path(1))\n"],
    ["unknown ResourceUID constant", "print(ResourceUID.UNKNOWN)\n"],
  ])("rejects %s", (_name, source) => {
    expect(() => compileGd(source)).toThrow(UnsupportedError);
  });
});

describe("P205 ResourceLoader UID metadata compiler slices", () => {
  it("compiles text resource header and sidecar UID lookup helpers", () => {
    const source = compileGd('print(ResourceLoader.get_resource_uid("res://a.tres"))\n');
    expect(source).not.toContain("const gdResourceUidExact = new Map<number, bigint>();");
    expect(source).not.toContain("function gdResourceUidDecode(text: string): bigint {");
    expect(source).not.toContain("function gdResourceUidMetadata(host: Host, path: string): string {");
    expect(source).not.toContain('if (($ext === "tres" || $ext === "tscn") && host.fs.exists(path)) {');
    expect(source).not.toContain('const $needle = "uid=\\"";');
    expect(source).not.toContain('const $sidecar = path + ".uid";');
    expect(source).not.toContain("function gdResourceLoaderGetResourceUid(host: Host, path: string): number {");
    expect(source).not.toContain("gdResourceUidExact.set($numberValue, $value);");
    expect(source).toContain('gdResourceLoaderGetResourceUid(host, "res://a.tres")');
    expect(source).not.toContain("function gdResourceUidEncode(value: bigint): string {");
  });

  it("reuses metadata lookup for ResourceUID path_to_uid", () => {
    const source = compileGd('print(ResourceUID.path_to_uid("res://a.tres"))\n');
    expect(source).not.toContain("function gdResourceUidMetadata(host: Host, path: string): string {");
    expect(source).not.toContain("const $uid = gdResourceUidMetadata(host, path);");
    expect(source).not.toContain("return $uid === \"\" ? path : $uid;");
    expect(source).toContain('gdResourceUidPathToUid(host, "res://a.tres")');
  });
});

describe("P206 OS query compiler slices", () => {
  it("compiles data dir, process/thread ids, entropy and unique id queries", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar pid = OS.get_process_id()\n\tprint(OS.get_data_dir(), pid, OS.get_main_thread_id(), OS.get_thread_caller_id(), OS.get_unique_id(), OS.get_entropy(8).size())\n',
    );
    expect(source).toContain('host.os.getEnvironment("APPDATA")');
    expect(source).toContain('host.os.getEnvironment("XDG_DATA_HOME")');
    expect(source).toContain('host.os.getEnvironment("GD2JS_PROCESS_ID")');
    expect(source).toContain('host.os.getEnvironment("GD2JS_THREAD_ID")');
    expect(source).toContain('host.os.getEnvironment("GD2JS_UNIQUE_ID")');
    expect(source).toContain('"0".repeat(38)');
    expect(source).toContain("new GdPackedByteArray($bytes)");
    expect(source).toContain("$bytes.push(($i * 73 + 41) & 255)");
  });

  it.each([
    ["get_data_dir argument", "print(OS.get_data_dir(1))\n"],
    ["get_process_id argument", "print(OS.get_process_id(1))\n"],
    ["get_main_thread_id argument", "print(OS.get_main_thread_id(1))\n"],
    ["get_thread_caller_id argument", "print(OS.get_thread_caller_id(1))\n"],
    ["get_unique_id argument", "print(OS.get_unique_id(1))\n"],
    ["get_entropy missing size", "print(OS.get_entropy())\n"],
    ["get_entropy non-int", 'print(OS.get_entropy("a"))\n'],
  ])("rejects %s", (_name, source) => {
    expect(() => compileGd(source)).toThrow(UnsupportedError);
  });
});

describe("P207 OS host query compiler slices", () => {
  it("compiles configurable names, executable path, process and memory queries", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar pid = OS.get_process_id()\n\tprint(OS.get_distribution_name(), OS.get_processor_name(), OS.get_model_name(), OS.get_executable_path())\n\tprint(OS.is_process_running(pid), OS.get_process_exit_code(pid), OS.get_static_memory_usage(), OS.get_static_memory_peak_usage())\n',
    );
    expect(source).toContain('host.os.getEnvironment("GD2JS_DISTRIBUTION_NAME")');
    expect(source).toContain('host.os.getEnvironment("GD2JS_PROCESSOR_NAME")');
    expect(source).toContain('host.os.getEnvironment("GD2JS_MODEL_NAME")');
    expect(source).toContain('host.os.getEnvironment("GD2JS_EXECUTABLE_PATH")');
    expect(source).toContain('"Godot_v4.6.3-stable_win64.exe"');
    expect(source).toContain("return $pid === $current;");
    expect(source).toContain("void (pid); return -1;");
    expect(source).toContain('host.os.getEnvironment("GD2JS_STATIC_MEMORY_USAGE")');
    expect(source).toContain('host.os.getEnvironment("GD2JS_STATIC_MEMORY_PEAK_USAGE")');
  });

  it.each([
    ["distribution name argument", "print(OS.get_distribution_name(1))\n"],
    ["processor name argument", "print(OS.get_processor_name(1))\n"],
    ["model name argument", "print(OS.get_model_name(1))\n"],
    ["executable path argument", "print(OS.get_executable_path(1))\n"],
    ["is_process_running missing pid", "print(OS.is_process_running())\n"],
    ["is_process_running non-int", 'print(OS.is_process_running("a"))\n'],
    ["get_process_exit_code missing pid", "print(OS.get_process_exit_code())\n"],
    ["get_process_exit_code non-int", 'print(OS.get_process_exit_code("a"))\n'],
    ["static memory usage argument", "print(OS.get_static_memory_usage(1))\n"],
    ["static memory peak argument", "print(OS.get_static_memory_peak_usage(1))\n"],
  ])("rejects %s", (_name, source) => {
    expect(() => compileGd(source)).toThrow(UnsupportedError);
  });
});

describe("P208 OS environment info compiler slices", () => {
  it("compiles video driver info, CA certificates and memory info helpers", () => {
    const source = compileGd(
      'func run() -> void:\n\tprint(OS.get_video_adapter_driver_info(), OS.get_system_ca_certificates(), OS.get_memory_info())\n',
    );
    expect(source).toContain('host.os.getEnvironment("GD2JS_VIDEO_DRIVER_INFO")');
    expect(source).toContain("new GdPackedStringArray($raw.split(\"\\n\"))");
    expect(source).toContain('host.os.getEnvironment("GD2JS_SYSTEM_CA_CERTIFICATES")');
    expect(source).toContain('"-----BEGIN CERTIFICATE-----\\n" + "A".repeat(80) + "\\n-----END CERTIFICATE-----\\n"');
    expect(source).not.toContain("function gdOsMemoryRead(host: Host, key: string, fallback: number): number {");
    expect(source).not.toContain("function gdOsMemoryInfo(host: Host): GdDict {");
    expect(source).not.toContain('["physical", variantInt(gdOsMemoryRead(host, "GD2JS_MEMORY_PHYSICAL", 4096))]');
    expect(source).not.toContain('["stack", variantInt(gdOsMemoryRead(host, "GD2JS_MEMORY_STACK", 512))]');
    expect(source).toContain("gdOsMemoryInfo(host)");
  });

  it.each([
    ["video driver info argument", "print(OS.get_video_adapter_driver_info(1))\n"],
    ["system ca certificates argument", "print(OS.get_system_ca_certificates(1))\n"],
    ["memory info argument", "print(OS.get_memory_info(1))\n"],
  ])("rejects %s", (_name, source) => {
    expect(() => compileGd(source)).toThrow(UnsupportedError);
  });
});

describe("P209 OS fonts, stdin and permissions compiler slices", () => {
  it("compiles font queries, stdin reads and permission helpers", () => {
    const source = compileGd(
      'func run() -> void:\n\tprint(OS.get_system_fonts(), OS.get_system_font_path("Arial", 400, 100, false), OS.get_system_font_path_for_text("Arial", "hello", "en", "Latn", 400, 100, false))\n\tprint(OS.read_string_from_stdin(8), OS.read_buffer_from_stdin(8).size())\n\tprint(OS.request_permission("p"), OS.request_permissions())\n\tOS.revoke_granted_permissions()\n',
    );
    expect(source).toContain('host.os.getEnvironment("GD2JS_SYSTEM_FONTS")');
    expect(source).toContain('new GdPackedStringArray(["Arial", "Sans Serif"])');
    expect(source).toContain('host.os.getEnvironment("GD2JS_SYSTEM_FONT_PATH")');
    expect(source).toContain('host.os.getEnvironment("GD2JS_SYSTEM_FONT_PATH_FOR_TEXT")');
    expect(source).toContain('host.os.getEnvironment("GD2JS_STDIN_TEXT")');
    expect(source).toContain('host.os.getEnvironment("GD2JS_STDIN_BYTES")');
    expect(source).toContain("new GdPackedByteArray([])");
    expect(source).toContain("return true;");
    expect(source).toContain("void (0)");
  });

  it.each([
    ["get_system_fonts argument", "print(OS.get_system_fonts(1))\n"],
    ["get_system_font_path missing name", "print(OS.get_system_font_path())\n"],
    ["get_system_font_path non-string name", "print(OS.get_system_font_path(1))\n"],
    ["get_system_font_path non-int weight", 'print(OS.get_system_font_path("Arial", "b"))\n'],
    ["get_system_font_path non-bool italic", 'print(OS.get_system_font_path("Arial", 400, 100, 1))\n'],
    ["get_system_font_path too many args", 'print(OS.get_system_font_path("Arial", 400, 100, false, 1))\n'],
    ["get_system_font_path_for_text missing text", 'print(OS.get_system_font_path_for_text("Arial"))\n'],
    ["get_system_font_path_for_text non-string locale", 'print(OS.get_system_font_path_for_text("Arial", "hello", 1))\n'],
    ["get_system_font_path_for_text non-int weight", 'print(OS.get_system_font_path_for_text("Arial", "hello", "", "", "w"))\n'],
    ["read_string_from_stdin non-int", 'print(OS.read_string_from_stdin("a"))\n'],
    ["read_string_from_stdin too many args", "print(OS.read_string_from_stdin(1, 2))\n"],
    ["read_buffer_from_stdin non-int", 'print(OS.read_buffer_from_stdin("a"))\n'],
    ["read_buffer_from_stdin too many args", "print(OS.read_buffer_from_stdin(1, 2))\n"],
    ["request_permission missing name", "print(OS.request_permission())\n"],
    ["request_permission non-string", "print(OS.request_permission(1))\n"],
    ["request_permissions argument", "print(OS.request_permissions(1))\n"],
    ["revoke_granted_permissions argument", "OS.revoke_granted_permissions(1)\n"],
  ])("rejects %s", (_name, source) => {
    expect(() => compileGd(source)).toThrow(UnsupportedError);
  });
});

describe("P210 OS remaining helpers compiler slices", () => {
  it("compiles cmdline args, thread name, save swap, midi and delay helpers", () => {
    const source = compileGd(
      'func run() -> void:\n\tprint(OS.get_cmdline_args(), OS.get_cmdline_user_args())\n\tprint(OS.set_thread_name("gd2js"))\n\tOS.set_use_file_access_save_and_swap(true)\n\tOS.open_midi_inputs()\n\tOS.close_midi_inputs()\n\tOS.delay_msec(0)\n\tOS.delay_usec(0)\n',
    );
    expect(source).toContain('host.os.getEnvironment("GD2JS_CMDLINE_ARGS")');
    expect(source).toContain('new GdPackedStringArray(["--headless"])');
    expect(source).toContain('void ("gd2js"); return 0;');
    expect(source).toContain("new GdPackedStringArray()");
    expect(source).toContain("void (true);");
    expect(source).toContain("void (0);");
  });

  it.each([
    ["get_cmdline_args argument", "print(OS.get_cmdline_args(1))\n"],
    ["set_thread_name missing name", "print(OS.set_thread_name())\n"],
    ["set_thread_name non-string", "print(OS.set_thread_name(1))\n"],
    ["set_use_file_access_save_and_swap missing bool", "OS.set_use_file_access_save_and_swap()\n"],
    ["set_use_file_access_save_and_swap non-bool", 'OS.set_use_file_access_save_and_swap("a")\n'],
    ["open_midi_inputs argument", "OS.open_midi_inputs(1)\n"],
    ["close_midi_inputs argument", "OS.close_midi_inputs(1)\n"],
    ["delay_msec missing amount", "OS.delay_msec()\n"],
    ["delay_msec non-int", 'OS.delay_msec("a")\n'],
    ["delay_usec missing amount", "OS.delay_usec()\n"],
    ["delay_usec non-int", 'OS.delay_usec("a")\n'],
  ])("rejects %s", (_name, source) => {
    expect(() => compileGd(source)).toThrow(UnsupportedError);
  });
});

describe("P211 text resource properties and metadata compiler slices", () => {
  it("compiles built-in resource properties and metadata listing helpers", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar r = ResourceLoader.load("res://a.tres")\n\tr.set_meta("a", 1)\n\tprint(r.resource_local_to_scene, r.resource_scene_unique_id, r.get_meta_list(), r.has_meta("a"))\n\tr.remove_meta("a")\n',
    );
    expect(source).toContain("resource_local_to_scene: boolean; resource_scene_unique_id: string");
    expect(source).toContain("resource_path: path, resource_name: \"\", resource_local_to_scene: false, resource_scene_unique_id: \"\"");
    expect(source).toContain("$methods.remove_meta = (_host: Host, name: string): void => { delete $meta[name]; };");
    expect(source).toContain("$methods.get_meta_list = (_host: Host): GdArray => new GdArray(Object.keys($meta).map");
    expect(source).toContain('if (!$allowCustom && $key !== "resource_name" && $key !== "resource_local_to_scene" && $key !== "resource_scene_unique_id" && !$key.startsWith("metadata/")) continue;');
    expect(source).toContain("$resource.resource_local_to_scene = false;");
    expect(source).toContain("$resource.resource_scene_unique_id = \"\";");
    expect(source).toContain('"remove_meta", "get_meta_list"');
  });
});

describe("P212 text resource reference compiler slices", () => {
  it("compiles ext_resource, sub_resource and script reference parsing", () => {
    const source = compileGd('print(ResourceLoader.load("res://a.tres"))\n');
    expect(source).toContain("function $gdResourceLoaderTextAttribute(line: string, key: string): string {");
    expect(source).toContain('function $gdResourceLoaderTextResource(path: string, extension: string, classNameOverride: string = ""): Variant {');
    expect(source).toContain("const $extResources = new Map<string, Variant>();");
    expect(source).toContain("const $subResources = new Map<string, Variant>();");
    expect(source).toContain("$methods.get_script = (_host: Host): object | number | string | boolean | null | undefined => $script;");
    expect(source).toContain("if ($line.startsWith(\"[ext_resource\")) {");
    expect(source).toContain("if ($line.startsWith(\"[sub_resource\")) {");
    expect(source).toContain('if ($extType === "Script") {');
    expect(source).toContain('$extScriptValue = $gdScriptResourceNew(host, $extResolved, $extScriptText);');
    expect(source).toContain('$extMap.set($extId, $extScriptValue);');
    expect(source).toContain("let $extValue = $gdResourceLoaderLoadDependency(host, $extResolved, $extType);");
    expect(source).toContain('$gdResourceLoaderTextResource(path + "::" + $subId, "tres", $subType === "" ? "Resource" : $subType)');
    expect(source).toContain('if ($rawValue.startsWith("ExtResource(") && $rawValue.endsWith(")")) {');
    expect(source).toContain('if ($rawValue.startsWith("SubResource(") && $rawValue.endsWith(")")) {');
    expect(source).toContain('if ($key === "script") { $script = $value;');
  });
});

describe("P213 text resource literal and recursive ext loading compiler slices", () => {
  it("compiles typed literal parsing and recursive ext_resource loading", () => {
    const source = compileGd('print(ResourceLoader.load("res://a.tres"))\n');
    expect(source).toContain("function $gdResourceLoaderTextSplit(raw: string): string[] {");
    expect(source).toContain("function $gdResourceLoaderTextPair(raw: string): { key: string; value: string } {");
    expect(source).toContain("function $gdResourceLoaderTextValue(raw: string): Variant {");
    expect(source).toContain("new GdVector2(Number($args[0] ?? 0), Number($args[1] ?? 0))");
    expect(source).toContain("new GdColor(Number($args[0] ?? 0), Number($args[1] ?? 0), Number($args[2] ?? 0), Number($args[3] ?? 1))");
    expect(source).toContain("new GdArray($values, \"Variant\")");
    expect(source).toContain("new GdDict($entries, \"Variant\")");
    expect(source).toContain('$stringKind: "stringName"');
    expect(source).toContain('$stringKind: "nodePath"');
    expect(source).toContain("$value = $gdResourceLoaderTextValue($rawValue);");
    expect(source).toContain("if ($extResolved !== \"\" && $extResolved !== path) {");
    expect(source).toContain("$extObject.parse(host, $extText, false);");
  });
});

describe("P214 ResourceLoader UID path loading compiler slices", () => {
  it("compiles shared UID registry resolution for load and cache queries", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar r = ResourceLoader.load("uid://cvevm0jtgbyfc")\n\tprint(ResourceLoader.has_cached("uid://cvevm0jtgbyfc"), ResourceLoader.get_cached_ref("uid://cvevm0jtgbyfc"), r)\n',
    );
    expect(source).not.toContain("const gdResourceUidExact = new Map<number, bigint>();");
    expect(source).not.toContain("let gdResourceUidPaths = new Map<string, string>();");
    expect(source).not.toContain("function gdResourceUidRegistryReset(host: Host): void {");
    expect(source).not.toContain("function gdResourceUidResolve(host: Host, uid: string): string {");
    expect(source).toContain("function $gdResourceLoaderResolvePath(host: Host, path: string): string {");
    expect(source).toContain('return path.startsWith("uid://") ? gdResourceUidResolve(host, path) : path;');
    expect(source).toContain("const $localPath = $gdResourceLoaderResolvePath(host, path);");
    expect(source).toContain("$gdResourceLoaderCache.has($gdResourceLoaderResolvePath(host, path))");
    expect(source).not.toContain("function gdResourceUidMetadata(host: Host, path: string): string {");
  });
});

describe("P215 ResourceLoader UID query compiler slices", () => {
  it("compiles uid path normalization for exists and dependency queries", () => {
    const source = compileGd(
      'func run() -> void:\n\tprint(ResourceLoader.exists("uid://btnvshsgfnrmr"), ResourceLoader.get_dependencies("uid://btnvshsgfnrmr"))\n',
    );
    expect(source).not.toContain("const gdResourceUidExact = new Map<number, bigint>();");
    expect(source).not.toContain("function gdResourceUidResolve(host: Host, uid: string): string {");
    expect(source).not.toContain('function gdResourceLoaderExists(host: Host, path: string, hint: string): boolean {');
    expect(source).not.toContain('const $localPath = path.startsWith("uid://") ? gdResourceUidResolve(host, path) : path;');
    expect(source).not.toContain("if ($localPath === \"\" || !host.fs.exists($localPath)) return false;");
    expect(source).not.toContain('function gdResourceLoaderDependencies(host: Host, path: string): GdPackedStringArray {');
    expect(source).not.toContain("if ($localPath === \"\") return new GdPackedStringArray();");
    expect(source).not.toContain("function gdResourceUidMetadata(host: Host, path: string): string {");
  });
});

describe("P216 multibyte encoding compiler slices", () => {
  it("compiles optional encoding arguments for multibyte conversions", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar s = "hi"\n\tprint(s.to_multibyte_char_buffer("UTF-8"), PackedByteArray([104, 105, 0]).get_string_from_multibyte_char("utf-8"))\n\tvar v: Variant = s\n\tvar p: Variant = PackedByteArray([104, 0])\n\tprint(v.to_multibyte_char_buffer("UTF-8"), p.get_string_from_multibyte_char("UTF-8"))\n',
    );
    expect(source).toContain("const $encoding = \"UTF-8\".toLowerCase();");
    expect(source).toContain('if ($encoding !== "" && $encoding !== "utf-8" && $encoding !== "utf8") return new GdPackedByteArray([]);');
    expect(source).toContain('if ($encoding !== "" && $encoding !== "utf-8" && $encoding !== "utf8") return "";');
    expect(source).toContain("return new GdPackedByteArray([...gdStringToUtf8Buffer($text), 0]);");
    expect(source).toContain("const $encoding = String($rawArgs[0] ?? \"\").toLowerCase();");
  });

  it.each([
    ["to_multibyte_char_buffer non-string encoding", 'print("a".to_multibyte_char_buffer(1))\n'],
    ["to_multibyte_char_buffer too many args", 'print("a".to_multibyte_char_buffer("UTF-8", "x"))\n'],
    ["get_string_from_multibyte_char non-string encoding", 'print(PackedByteArray([1]).get_string_from_multibyte_char(1))\n'],
    ["get_string_from_multibyte_char too many args", 'print(PackedByteArray([1]).get_string_from_multibyte_char("UTF-8", "x"))\n'],
  ])("rejects %s", (_name, source) => {
    expect(() => compileGd(source)).toThrow(UnsupportedError);
  });
});

describe("P217 Resource object model compiler slices", () => {
  it("compiles resource naming, local state, path, RID and duplicate methods", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar r = ResourceLoader.load("res://a.tres")\n\tr.set_name("x")\n\tr.set_local_to_scene(true)\n\tr.set_scene_unique_id("id")\n\tr.set_path("res://b.tres")\n\tr.take_over_path("res://c.tres")\n\tprint(r.get_name(), r.is_local_to_scene(), r.get_scene_unique_id(), r.is_built_in(), r.get_rid(), r.duplicate(), r.duplicate_deep())\n\tr.emit_changed()\n',
    );
    expect(source).toContain("let $resourcePath = path;");
    expect(source).toContain("$methods.get_path = (_host: Host): string => $resourcePath;");
    expect(source).toContain("$methods.get_name = (_host: Host): object | number | string | boolean | null | undefined => $resource.resource_name;");
    expect(source).toContain("$methods.set_name = (_host: Host, name: string): void => { $resource.resource_name = name; $emitChanged(); };");
    expect(source).toContain("$methods.get_scene_unique_id = (_host: Host): object | number | string | boolean | null | undefined => $resource.resource_scene_unique_id;");
    expect(source).toContain("$methods.is_local_to_scene = (_host: Host): boolean =>");
    expect(source).toContain("$methods.is_built_in = (_host: Host): boolean => $resourcePath.includes(\"::\");");
    expect(source).toContain("$methods.take_over_path = (_host: Host, nextPath: string): void =>");
    expect(source).toContain("$methods.set_path = (_host: Host, nextPath: string): void =>");
    expect(source).toContain("$methods.get_rid = (_host: Host): Variant => ({ kind: \"json\"");
    expect(source).toContain("$methods.emit_changed = (_host: Host): void => { $emitChanged(); };");
    expect(source).toContain("$methods.duplicate = (host: Host, deep: boolean = false): Variant => $methods.duplicate_state(host, deep ? 1 : -1, new Map<object, Variant>());");
    expect(source).toContain("$methods.duplicate_deep = (host: Host, mode: number = 1): Variant => { const $mode = mode === 0 ? 0 : mode === 2 ? 2 : 1; return $methods.duplicate_state(host, $mode, new Map<object, Variant>()); };");
    expect(source).toContain("$copyObject.set_meta(host, $key, $transform($value));");
  });
});

describe("P218 Resource path ids compiler slices", () => {
  it("compiles unique id generation, path id maps and local scene methods", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar r = ResourceLoader.load("res://a.tres")\n\tprint(r.generate_scene_unique_id(), r.get_id_for_path("res://foo"), r.get_local_scene())\n\tr.set_id_for_path("res://foo", "fid")\n\tr.setup_local_to_scene()\n\tr.set_path_cache("res://b.tres")\n',
    );
    expect(source).toContain("const $pathIds = new Map<string, string>();");
    expect(source).toContain("let $uniqueCounter = 1;");
    expect(source).toContain("$methods.generate_scene_unique_id = (_host: Host): string => { const $id = \"uid\" + String($uniqueCounter); $uniqueCounter += 1; return $id; };");
    expect(source).toContain("$methods.get_id_for_path = (_host: Host, pathKey: string): string => $pathIds.get(pathKey) ?? \"\";");
    expect(source).toContain("$methods.set_id_for_path = (_host: Host, pathKey: string, id: string): void => { $pathIds.set(pathKey, id); };");
    expect(source).toContain("$methods.get_local_scene = (_host: Host): Variant => variantNull();");
    expect(source).toContain("$methods.setup_local_to_scene = (_host: Host): void => { if ($blockSignals) return;");
    expect(source).toContain("$methods.set_path_cache = (_host: Host, nextPath: string): void =>");
    expect(source).toContain('"generate_scene_unique_id", "get_id_for_path", "set_id_for_path", "get_local_scene"');
  });
});

describe("P219 Resource property list compiler slices", () => {
  it("compiles property list metadata and revert helpers", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar r = ResourceLoader.load("res://a.tres")\n\tr.set_meta("m", 5)\n\tprint(r.get_property_list(), r.property_can_revert("value"), r.property_get_revert("value"))\n',
    );
    expect(source).toContain("function $gdResourceLoaderValueType(value: object | number | string | boolean | null | undefined): number {");
    expect(source).toContain("function $gdResourceLoaderPropEntry(name: string, className: string, typeCode: number, hint: number, hintString: string, usage: number): Variant {");
    expect(source).toContain("$methods.get_property_list = (_host: Host): GdArray => {");
    expect(source).toContain('$gdResourceLoaderPropEntry("RefCounted", "", 0, 0, "RefCounted", 128)');
    expect(source).toContain('$gdResourceLoaderPropEntry("resource_local_to_scene", "", 1, 0, "", 6)');
    expect(source).toContain('$gdResourceLoaderPropEntry("script", "Script", 24, 17, "Script", 1048582)');
    expect(source).toContain('$gdResourceLoaderPropEntry("metadata/" + $key, "", $gdResourceLoaderValueType($meta[$key]), 0, "", 6)');
    expect(source).toContain("$methods.property_can_revert = (_host: Host, name: string): boolean => { void name; return false; };");
    expect(source).toContain("$methods.property_get_revert = (_host: Host, name: string): Variant => { void name; return variantNull(); };");
    expect(source).toContain("$scriptPath = $scriptMeta.$object !== undefined && typeof $scriptMeta.$object.resource_path === \"string\"");
  });
});

describe("P220 Resource threaded UID and reset compiler slices", () => {
  it("compiles threaded UID resolution and resource reset_state", () => {
    const source = compileGd(
      'func run() -> void:\n\tResourceUID.add_id(ResourceUID.text_to_id("uid://btnvshsgfnrmr"), "res://a.tres")\n\tprint(ResourceLoader.load_threaded_request("uid://btnvshsgfnrmr"), ResourceLoader.load_threaded_get_status("uid://btnvshsgfnrmr"), ResourceLoader.load_threaded_get("uid://btnvshsgfnrmr"))\n\tvar r = ResourceLoader.load("uid://btnvshsgfnrmr", "", ResourceLoader.CACHE_MODE_REPLACE)\n\tr.reset_state()\n\tprint(r.has_method("reset_state"))\n',
    );
    expect(source).toContain("$methods.reset_state = (_host: Host): void => {};");
    expect(source).toContain('"emit_changed", "reset_state", "get_property_list"');
    expect(source).toContain("const $key = $gdResourceLoaderResolvePath(host, path);");
    expect(source).toContain("$gdResourceLoaderThreadRequests.set($key,");
    expect(source).toContain("const $localPath = $gdResourceLoaderResolvePath(host, path);");
    expect(source).toContain('$gdResourceLoaderThreadGet(host, "uid://btnvshsgfnrmr")');
    expect(source).toContain('$gdResourceLoaderLoad(host, "uid://btnvshsgfnrmr", "", 2)');
  });
});

describe("P221 StreamPeerBuffer compiler slices", () => {
  it("compiles StreamPeerBuffer creation and typed buffer methods", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar b := StreamPeerBuffer.new()\n\tb.put_u8(255)\n\tb.put_u16(4660)\n\tb.put_float(1.25)\n\tb.put_utf8_string("hi")\n\tb.seek(0)\n\tprint(b.get_u8(), b.get_u16(), b.get_float(), b.get_utf8_string(), b.get_size(), b.get_position(), b.get_available_bytes())\n\tvar d = b.get_data(2)\n\tprint(d, b.get_partial_data(1), b.get_data_array(), typeof(b.get_data_array()))\n\tb.set_data_array(PackedByteArray([1, 2]))\n\tb.resize(3)\n\tb.set_big_endian(true)\n\tprint(b.is_big_endian_enabled(), b.put_data(PackedByteArray([3])), b.duplicate())\n\tb.clear()\n',
    );
    expect(source).toContain("let b: Variant = $gdStreamPeerBufferNew();");
    expect(source).toContain("function $gdStreamPeerBufferNew(): Variant {");
    expect(source).toContain("function $gdSpbEncodeUtf8(text: string): number[] {");
    expect(source).toContain("function $gdSpbDecodeUtf8(bytes: readonly number[]): string {");
    expect(source).toContain("function $gdSpbFloat32Bytes(value: number): number[] {");
    expect(source).toContain("function $gdSpbHalfToFloat(half: number): number {");
    expect(source).toContain("get_data: (_host: Host, bytes: number): Variant => {");
    expect(source).toContain("get_partial_data: (_host: Host, bytes: number): Variant => {");
    expect(source).toContain("put_utf8_string: (_host: Host, value: string): void => { $writeUtf8String(value); },");
    expect(source).toContain("set_big_endian: (_host: Host, enable: boolean): void => { $state.big = Boolean(enable); },");
    expect(source).toContain("set_data_array: (_host: Host, data: GdPackedByteArray): void => { $state.data = [...data.values()]; $state.pos = 0; },");
    expect(source).toContain("resize: (_host: Host, size: number): void => {");
    expect(source).toContain("duplicate: (_host: Host): Variant => {");
    expect(source).toContain("clear: (_host: Host): void => { $state.data = []; $state.pos = 0; },");
    expect(source).toContain("new GdArray([variantInt(error), $packed(bytes)], 'Variant')");
  });

  it.each([
    ["StreamPeerBuffer.new with arguments", 'func run() -> void:\n\tvar b := StreamPeerBuffer.new(1)\n'],
  ])("rejects %s", (_name, source) => {
    expect(() => compileGd(source)).toThrow(UnsupportedError);
  });
});

describe("P222 StreamPeerBuffer variant compiler slices", () => {
  it("compiles put_var kind specs and get_var decoding", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar b := StreamPeerBuffer.new()\n\tvar ai: Array[int] = [1, 2]\n\tb.put_var(2.0)\n\tb.put_var(null)\n\tb.put_var(ai)\n\tb.put_var(Vector2i(3, -4))\n\tb.put_var({"a": 1})\n\tprint(b.get_var())\n\tprint(b.get_var(true))\n',
    );
    expect(source).toContain("function $gdStreamPeerBufferPutVar(host: Host, receiver: Variant, kindSpec: string,");
    expect(source).toContain('$gdStreamPeerBufferPutVar(host, b, "float", false, 2.0)');
    expect(source).toContain('$gdStreamPeerBufferPutVar(host, b, "null", false, null)');
    expect(source).toContain('$gdStreamPeerBufferPutVar(host, b, "array:int", false, ai)');
    expect(source).toContain('$gdStreamPeerBufferPutVar(host, b, "vector2i", false, new GdVector2i(3, (-4)))');
    expect(source).toContain('$gdStreamPeerBufferPutVar(host, b, "dict:String:int", false, new GdDict([["a", 1]], "int"))');
    expect(source).toContain("$meta.$object.put_var_data(host, gdVarToBytes(value, kindSpec));");
    expect(source).toContain("put_var_data: (_host: Host, bytes: readonly number[]): void =>");
    expect(source).toContain("get_var: (_host: Host, allowObjects: boolean = false): Variant =>");
    expect(source).toContain("return gdBytesToVar(new GdPackedByteArray($bytes));");
    expect(source).toContain("gdVarToBytes");
    expect(source).toContain("gdBytesToVar");
  });

  it.each([
    ["put_var callable value", 'func run() -> void:\n\tvar b := StreamPeerBuffer.new()\n\tvar cb := func() -> void: pass\n\tb.put_var(cb)\n'],
  ])("rejects %s", (_name, source) => {
    expect(() => compileGd(source)).toThrow(UnsupportedError);
  });
});

describe("P223 ResourceLoader dependency cache compiler slices", () => {
  it("compiles cached ext_resource dependency loading with uid fallback", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar r = ResourceLoader.load("res://a.tres")\n\tprint(r.child, ResourceLoader.has_cached("res://b.tres"), ResourceLoader.get_cached_ref("res://b.tres"))\n',
    );
    expect(source).toContain("function $gdResourceLoaderLoadDependency(host: Host, path: string, typeHint: string): Variant {");
    expect(source).toContain("const $resolved = $gdResourceLoaderResolvePath(host, path);");
    expect(source).toContain("const $cached = $gdResourceLoaderCache.get($resolved);");
    expect(source).toContain("return $gdResourceLoaderLoad(host, $resolved, typeHint, 1);");
    expect(source).toContain('const $extUid = $gdResourceLoaderTextAttribute($line, "uid");');
    expect(source).toContain("let $extValue = $gdResourceLoaderLoadDependency(host, $extResolved, $extType);");
    expect(source).toContain("const $uidPath = $gdResourceLoaderResolvePath(host, $extUid);");
    expect(source).toContain('$extScriptValue = $gdScriptResourceNew(host, $extResolved, $extScriptText);');
    expect(source).toContain('$extMap.set($extId, $extScriptValue);');
  });
});

describe("P224 Resource duplicate semantics compiler slices", () => {
  it("compiles shallow, deep and mode-controlled resource duplication", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar r = ResourceLoader.load("res://a.tres")\n\tvar s = r.duplicate()\n\tvar d = r.duplicate(true)\n\tvar m = r.duplicate_deep(2)\n\tprint(s, d, m, s.list, d.map, d.packed)\n',
    );
    expect(source).toContain("$methods.duplicate_state = (host: Host, mode: number, seen: Map<object, Variant>): Variant => {");
    expect(source).toContain("const $selfKey = $resource as never as object;");
    expect(source).toContain("const $existing = seen.get($selfKey);");
    expect(source).toContain("if (mode === 2 || (mode === 1 && $path.includes(\"::\"))) return $objectMeta.duplicate_state(host, mode, seen);");
    expect(source).toContain("if (value instanceof GdArray) return new GdArray(value.values().map((item) => $transform(item as never) as never), value.elementKind);");
    expect(source).toContain('if ($meta.kind === "packed" && $meta.value !== null');
    expect(source).toContain("$copyObject.set_script_ref(host, $script, $scriptPath);");
    expect(source).toContain("$copyObject.set_meta(host, $key, $transform($value));");
    expect(source).toContain("mode === 0 ? 0 : mode === 2 ? 2 : 1");
  });

  it("boxes raw packed arrays read from dynamic resource properties", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar r = ResourceLoader.load("res://a.tres")\n\tprint(r.packed, r.packed.size())\n',
    );
    expect(source).not.toContain('if (raw instanceof GdPackedByteArray) return ({ kind: "packed", packedKind: "byte", value: raw } as never as Variant);');
    expect(source).not.toContain('if (raw instanceof GdPackedColorArray) return ({ kind: "packed", packedKind: "color", value: raw } as never as Variant);');
  });
});

describe("P225 Engine state and StreamPeerBuffer partial data compiler slices", () => {
  it("compiles Engine state accessors, singleton queries and put_partial_data", () => {
    const source = compileGd(
      'func run() -> void:\n\tEngine.set_physics_ticks_per_second(30)\n\tEngine.set_max_physics_steps_per_frame(4)\n\tEngine.set_physics_jitter_fix(0.25)\n\tEngine.set_max_fps(120)\n\tEngine.set_time_scale(2.0)\n\tEngine.set_print_to_stdout(false)\n\tEngine.set_print_error_messages(false)\n\tprint(Engine.get_physics_ticks_per_second(), Engine.get_max_physics_steps_per_frame(), Engine.get_physics_jitter_fix(), Engine.get_physics_interpolation_fraction(), Engine.get_max_fps(), Engine.get_time_scale())\n\tprint(Engine.get_frames_drawn(), Engine.get_physics_frames(), Engine.get_process_frames(), Engine.is_embedded_in_editor(), Engine.is_printing_to_stdout(), Engine.is_printing_error_messages())\n\tprint(Engine.has_singleton("Engine"), Engine.get_singleton_list(), Engine.get_architecture_name(), Engine.get_script_language_count())\n\tvar b := StreamPeerBuffer.new()\n\tprint(b.has_method("put_partial_data"), b.put_partial_data(PackedByteArray([1, 2])))\n',
    );
    expect(source).not.toContain("function gdEngineStateGet(host: Host): { physicsTicks: number;");
    expect(source).toContain("gdEngineStateGet(host).physicsTicks = Math.trunc(30);");
    expect(source).toContain("gdEngineStateGet(host).physicsJitterFix = Number(0.25);");
    expect(source).toContain("gdEngineStateGet(host).maxFps = Math.trunc(120);");
    expect(source).toContain("gdEngineStateGet(host).timeScale = Number(2.0);");
    expect(source).toContain("gdEngineStateGet(host).printingToStdout = false;");
    expect(source).toContain("gdEngineStateGet(host).printingErrorMessages = false;");
    expect(source).toContain('const $value = host.os.getEnvironment("GD2JS_ARCHITECTURE_NAME");');
    expect(source).toContain('["Engine", "OS", "ProjectSettings", "Time", "ResourceLoader"');
    expect(source).toContain('const $names = ["Engine", "OS", "ProjectSettings"');
    expect(source).toContain("put_partial_data: (_host: Host, data: GdPackedByteArray): Variant => { const $bytes = data.values();");
    expect(source).toContain("'put_partial_data'");
  });

  it.each([
    ["Engine.set_physics_ticks_per_second missing argument", "Engine.set_physics_ticks_per_second()\n"],
    ["Engine.set_physics_ticks_per_second non-int", 'Engine.set_physics_ticks_per_second("a")\n'],
    ["Engine.set_time_scale non-numeric", 'Engine.set_time_scale("a")\n'],
    ["Engine.set_print_to_stdout non-bool", "Engine.set_print_to_stdout(1)\n"],
    ["Engine.has_singleton missing argument", "Engine.has_singleton()\n"],
    ["Engine.has_singleton non-string", "Engine.has_singleton(1)\n"],
    ["Engine.get_max_fps with argument", "Engine.get_max_fps(1)\n"],
  ])("rejects %s", (_name, source) => {
    expect(() => compileGd(source)).toThrow(UnsupportedError);
  });
});

describe("P226 text resource extended values compiler slices", () => {
  it("compiles extended math and packed array literal parsing", () => {
    const source = compileGd('print(ResourceLoader.load("res://a.tres"))\n');
    expect(source).toContain("function $gdResourceLoaderTextNumbers(text: string): number[] {");
    expect(source).toContain('if ($text.startsWith("Vector4(") && $text.endsWith(")"))');
    expect(source).toContain("new GdVector4($args[0] ?? 0, $args[1] ?? 0, $args[2] ?? 0, $args[3] ?? 0)");
    expect(source).toContain("new GdVector4i($args[0] ?? 0, $args[1] ?? 0, $args[2] ?? 0, $args[3] ?? 0)");
    expect(source).toContain("new GdRect2i($args[0] ?? 0, $args[1] ?? 0, $args[2] ?? 0, $args[3] ?? 0)");
    expect(source).toContain("new GdPlane($args[0] ?? 0, $args[1] ?? 0, $args[2] ?? 0, $args[3] ?? 0)");
    expect(source).toContain("new GdQuaternion($args[0] ?? 0, $args[1] ?? 0, $args[2] ?? 0, $args[3] ?? 1)");
    expect(source).toContain('if ($text.startsWith("PackedByteArray(") && $text.endsWith(")"))');
    expect(source).toContain('if ($text.startsWith("PackedInt32Array(") && $text.endsWith(")"))');
    expect(source).toContain('if ($text.startsWith("PackedFloat64Array(") && $text.endsWith(")"))');
    expect(source).toContain("new GdPackedStringArray($items)");
    expect(source).toContain("new GdPackedVector2Array($items)");
    expect(source).toContain("new GdPackedVector3Array($items)");
    expect(source).toContain("new GdPackedVector4Array($items)");
    expect(source).toContain("new GdPackedColorArray($items)");
  });
});

describe("P227 text resource math values compiler slices", () => {
  it("compiles transform, basis, aabb and projection literal parsing", () => {
    const source = compileGd('print(ResourceLoader.load("res://a.tres"))\n');
    expect(source).toContain('if ($text.startsWith("Transform2D(") && $text.endsWith(")"))');
    expect(source).toContain('if ($text.startsWith("Transform3D(") && $text.endsWith(")"))');
    expect(source).toContain('if ($text.startsWith("Basis(") && $text.endsWith(")"))');
    expect(source).toContain('if ($text.startsWith("AABB(") && $text.endsWith(")"))');
    expect(source).toContain('if ($text.startsWith("Projection(") && $text.endsWith(")"))');
    expect(source).toContain("new GdBasis(new GdVector3($args[0] ?? 0, $args[3] ?? 0, $args[6] ?? 0)");
    expect(source).toContain('$variantType: "transform2d", $typeCode: 11, $transform2d: $value');
    expect(source).toContain('$variantType: "transform3d", $typeCode: 18, $mathValue: $value');
    expect(source).toContain('$variantType: "basis", $typeCode: 17, $mathValue: $value');
    expect(source).toContain('$variantType: "aabb", $typeCode: 16, $mathValue: $value');
    expect(source).toContain('$variantType: "projection", $typeCode: 19, $mathValue: $value');
    expect(source).toContain('if ($meta.$variantType === "transform2d") return 11;');
    expect(source).not.toContain("class GdTransform2D {");
    expect(source).not.toContain("class GdTransform3D {");
    expect(source).not.toContain("class GdProjection {");
  });
});

describe("P228 resource subresource references compiler slices", () => {
  it("compiles shared ext and subresource maps for subresource parsing", () => {
    const source = compileGd('print(ResourceLoader.load("res://a.tres"))\n');
    expect(source).toContain("parse: (host: Host, text: string, keepText?: boolean, sharedExt?: Map<string, Variant>, sharedSub?: Map<string, Variant>) => number;");
    expect(source).toContain("const $extMap = sharedExt !== undefined ? sharedExt : $extResources;");
    expect(source).toContain("const $subMap = sharedSub !== undefined ? sharedSub : $subResources;");
    expect(source).toContain("if (sharedExt === undefined) $extResources.clear();");
    expect(source).toContain("if (sharedSub === undefined) $subResources.clear();");
    expect(source).toContain('$subObject.parse(host, "[gd_resource type=\\"Resource\\"]\\n[resource]\\n" + $subLines.join("\\n") + "\\n", false, $extMap, $subMap);');
    expect(source).toContain("$subMap.set($subId, $subWrapper);");
    expect(source).toContain("const $ref = $extMap.get($refId);");
    expect(source).toContain("const $ref = $subMap.get($refId);");
  });

  it("compiles Resource deep duplicate constants and abort flag", () => {
    const source = compileGd(
      'func run() -> void:\n\tprint(Resource.DEEP_DUPLICATE_NONE, Resource.DEEP_DUPLICATE_INTERNAL, Resource.DEEP_DUPLICATE_ALL)\n\tResourceLoader.set_abort_on_missing_resources(true)\n',
    );
    expect(source).toContain("gdFormatInt(0)");
    expect(source).toContain("gdFormatInt(1)");
    expect(source).toContain("gdFormatInt(2)");
    expect(source).toContain("void (true)");
  });

  it.each([
    ["Resource unknown constant", "print(Resource.UNKNOWN)\n"],
    ["set_abort_on_missing_resources missing bool", "ResourceLoader.set_abort_on_missing_resources()\n"],
    ["set_abort_on_missing_resources non-bool", "ResourceLoader.set_abort_on_missing_resources(1)\n"],
  ])("rejects %s", (_name, source) => {
    expect(() => compileGd(source)).toThrow(UnsupportedError);
  });
});

describe("P229 text resource typed containers compiler slices", () => {
  it("compiles typed array and multiline typed dictionary parsing", () => {
    const source = compileGd('print(ResourceLoader.load("res://a.tres"))\n');
    expect(source).toContain("function $gdResourceLoaderTextBalance(text: string): number {");
    expect(source).toContain("function $gdResourceLoaderTextTypingSpec(typeName: string): string {");
    expect(source).toContain("function $gdResourceLoaderTextCoerce(value: Variant, typeName: string): object | number | string | boolean | null {");
    expect(source).toContain('if ($text.startsWith("Array[") && $text.endsWith(")"))');
    expect(source).toContain('if ($text.startsWith("Dictionary[") && $text.endsWith(")"))');
    expect(source).toContain("($typed as never as { $elementTyping?: string }).$elementTyping = $spec;");
    expect(source).toContain("($dict as never as { $keyTyping?: string }).$keyTyping = $keySpec;");
    expect(source).toContain("($dict as never as { $valueTyping?: string }).$valueTyping = $valueSpec;");
    expect(source).toContain("let $balance = $gdResourceLoaderTextBalance($rawValue);");
    expect(source).toContain('$rawValue += "\\n" + $continuation;');
    expect(source).toContain("$balance += $gdResourceLoaderTextBalance($continuation);");
  });
});

describe("P230 Engine singleton registry compiler slices", () => {
  it("compiles singleton registration, lookup and editor queries", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar res = ResourceLoader.load("res://a.tres")\n\tEngine.register_singleton("TestCustom", res)\n\tprint(Engine.has_singleton("TestCustom"), Engine.get_singleton("TestCustom"), Engine.get_singleton_list())\n\tEngine.unregister_singleton("TestCustom")\n\tprint(Engine.is_editor_hint(), Engine.get_frames_per_second())\n',
    );
    expect(source).not.toContain("singletons: new Map<string, Variant>()");
    expect(source).toContain('gdEngineStateGet(host).singletons.set(String("TestCustom"), res);');
    expect(source).toContain("gdEngineStateGet(host).singletons.has($name)");
    expect(source).toContain("gdEngineStateGet(host).singletons.get(String(");
    expect(source).toContain("variantNull() : $value");
    expect(source).toContain("for (const $name of gdEngineStateGet(host).singletons.keys())");
    expect(source).toContain('gdEngineStateGet(host).singletons.delete(String("TestCustom"));');
    expect(source).toContain('host.os.getEnvironment("GD2JS_IS_EDITOR_HINT")');
    expect(source).toContain('host.os.getEnvironment("GD2JS_ENGINE_FPS")');
  });

  it.each([
    ["Engine.register_singleton missing value", 'Engine.register_singleton("TestCustom")\n'],
    ["Engine.register_singleton non-string name", "Engine.register_singleton(1, null)\n"],
    ["Engine.unregister_singleton missing name", "Engine.unregister_singleton()\n"],
    ["Engine.get_singleton non-string", "Engine.get_singleton(1)\n"],
    ["Engine.is_editor_hint with argument", "Engine.is_editor_hint(1)\n"],
    ["Engine.get_frames_per_second with argument", "Engine.get_frames_per_second(1)\n"],
  ])("rejects %s", (_name, source) => {
    expect(() => compileGd(source)).toThrow(UnsupportedError);
  });
});

describe("P231 DirAccess queries and FileAccess attributes compiler slices", () => {
  it("compiles directory queries and file attribute state", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar d := DirAccess.open("res://tmp/")\n\tprint(d.get_filesystem_type(), d.get_space_left(), d.is_case_sensitive("res://tmp"), d.is_equivalent("a", "b"), d.is_bundle("x"), d.is_link("x"))\n\tprint(FileAccess.get_hidden_attribute("res://f"), FileAccess.set_hidden_attribute("res://f", true), FileAccess.get_read_only_attribute("res://f"), FileAccess.set_read_only_attribute("res://f", false))\n',
    );
    expect(source).not.toContain("function gdFileAttrState(host: Host): { hidden: Map<string, boolean>; readOnly: Map<string, boolean> } {");
    expect(source).toContain('host.os.getEnvironment("GD2JS_FILESYSTEM_TYPE")');
    expect(source).toContain('host.os.getEnvironment("GD2JS_CASE_SENSITIVE")');
    expect(source).toContain("gdDirResolve(host, d)");
    expect(source).toContain("gdStringSimplifyPath($joined)");
    expect(source).toContain("gdFileAttrState(host).hidden.set($path, $value); return 0;");
    expect(source).toContain("gdFileAttrState(host).readOnly.set($path, $value); return 0;");
  });

  it.each([
    ["DirAccess.get_filesystem_type with argument", 'DirAccess.open("res://").get_filesystem_type(1)\n'],
    ["DirAccess.get_space_left with argument", 'DirAccess.open("res://").get_space_left(1)\n'],
    ["DirAccess.is_case_sensitive non-string", 'DirAccess.open("res://").is_case_sensitive(1)\n'],
    ["DirAccess.is_equivalent missing argument", 'DirAccess.open("res://").is_equivalent("a")\n'],
    ["DirAccess.is_bundle non-string", 'DirAccess.open("res://").is_bundle(1)\n'],
    ["FileAccess.get_hidden_attribute missing path", "FileAccess.get_hidden_attribute()\n"],
    ["FileAccess.get_hidden_attribute non-string", "FileAccess.get_hidden_attribute(1)\n"],
    ["FileAccess.set_hidden_attribute missing bool", 'FileAccess.set_hidden_attribute("res://f")\n'],
    ["FileAccess.set_hidden_attribute non-bool", 'FileAccess.set_hidden_attribute("res://f", 1)\n'],
    ["FileAccess.get_read_only_attribute non-string", "FileAccess.get_read_only_attribute(1)\n"],
    ["FileAccess.set_read_only_attribute missing bool", 'FileAccess.set_read_only_attribute("res://f")\n'],
  ])("rejects %s", (_name, source) => {
    expect(() => compileGd(source)).toThrow(UnsupportedError);
  });
});

describe("P232 PackedScene compiler slices", () => {
  it("compiles tscn node parsing and scene instancing helpers", () => {
    const source = compileGd('func run() -> void:\n\tvar r = ResourceLoader.load("res://a.tscn")\n\tr.label = "x"\n\tprint(r)\n');
    expect(source).toContain("class $GdSceneNode {");
    expect(source).toContain("let $sceneNodes: { name: string; type: string; parent: string; groups: string[]; props: [string, Variant][]; instance: Variant; instancePath: string }[] = [];");
    expect(source).toContain('if ($line.startsWith("[node")) {');
    expect(source).toContain("$methods.can_instantiate = (_host: Host): boolean => {");
    expect(source).toContain("$methods.get_state = (_host: Host): Variant => {");
    expect(source).toContain("$methods.instantiate = (_host: Host, editState: number = 0): Variant => {");
    expect(source).toContain('new $GdSceneNode($record.name, $record.type === "" ? "Node" : $record.type, $record.parent)');
    expect(source).toContain("$node.$gdSetProperty($key, $value as never);");
    expect(source).toContain('return $root === null ? variantNull() : ({ kind: "json", printValue: "<Node#-1>"');
    expect(source).not.toContain("const $setter = ($target as never as { $gdSetProperty?:");
  });
});

describe("P233 PackedScene pack and Node queries compiler slices", () => {
  it("compiles scene packing and node tree query methods", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar ps = ResourceLoader.load("res://a.tscn")\n\tvar root = ps.instantiate()\n\tvar n = root.get_node("Child")\n\tprint(root.get_index(), root.find_child("Grand", true, false), root.is_ancestor_of(n), root.is_inside_tree(), n.get_child_count())\n\tvar err = ps.pack(root)\n\tprint(err, ps.get_state())\n',
    );
    expect(source).toContain("pack: (host: Host, node: $GdSceneNode | null) => number;");
    expect(source).toContain("$methods.pack = (_host: Host, node: $GdSceneNode | null): number => {");
    expect(source).toContain('$visit(node, "");');
    expect(source).toContain("$sceneNodes = $records;");
    expect(source).toContain("get_index(_host: Host, includeInternal: boolean = false): number");
    expect(source).toContain("find_child(_host: Host, pattern: string, recursive: boolean = true, owned: boolean = true): $GdSceneNode | null");
    expect(source).toContain("is_ancestor_of(_host: Host, node: $GdSceneNode | null): boolean");
    expect(source).toContain("is_inside_tree(_host: Host): boolean { let $current: $GdSceneNode | null = this; while ($current !== null) { if ($current.treeAttached) return true; $current = $current.parent; } return false; }");
    expect(source).toContain("remove_child(_host: Host, node: $GdSceneNode | null): void");
    expect(source).toContain("add_child(_host: Host, node: $GdSceneNode | null");
  });
});

describe("P234 SceneState and node groups compiler slices", () => {
  it("compiles scene state metadata, connections and node groups", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar ps = ResourceLoader.load("res://a.tscn")\n\tvar st = ps.get_state()\n\tprint(st.get_path(), st.get_base_scene_state(), st.get_node_index(0), st.get_node_owner_path(0), st.get_node_groups(0))\n\tprint(st.is_node_instance_placeholder(0), st.get_node_instance_placeholder(0), st.get_node_instance(0))\n\tprint(st.get_connection_count(), st.get_connection_source(0), st.get_connection_signal(0), st.get_connection_target(0), st.get_connection_method(0), st.get_connection_flags(0), st.get_connection_binds(0), st.get_connection_unbinds(0))\n\tvar root = ps.instantiate()\n\troot.add_to_group("b", true)\n\troot.remove_from_group("a")\n\tprint(root.is_in_group("a"), root.is_in_group("b"), root.get_groups())\n',
    );
    expect(source).toContain('if ($line.startsWith("[connection")) {');
    expect(source).toContain('const $groupsStart = $line.indexOf("groups=[");');
    expect(source).toContain("$sceneConnections.push({ signal: $signal, from: $from, to: $to, method: $method, flags: $flags, binds: $binds, unbinds: $unbinds });");
    expect(source).toContain("get_path: (_h: Host): string => $resourcePath,");
    expect(source).toContain("get_connection_source: (_h: Host, index: number): string => $sceneConnections[index]?.from ?? \"\",");
    expect(source).toContain("get_connection_binds: (_h: Host, index: number): Variant => $sceneConnections[index]?.binds ?? variantNull(),");
    expect(source).toContain("get_node_groups: (_h: Host, index: number): GdPackedStringArray => new GdPackedStringArray($sceneNodes[index]?.groups ?? []),");
    expect(source).toContain("is_in_group(_host: Host, group: string): boolean { return this.groups.includes(String(group)); }");
    expect(source).toContain("$plain.groups = $record.groups.slice();");
    expect(source).toContain("groups: $current.persistentGroups.slice(), props: $props");
  });
});

describe("P235 Node constructors and tree API compiler slices", () => {
  it("compiles Node.new, PackedScene.new and extended Node methods", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar root := Node.new()\n\tvar child := Node.new()\n\troot.add_child(child)\n\troot.move_child(child, 0)\n\tchild.reparent(root, true)\n\tchild.set_owner(root)\n\tchild.set_scene_file_path("res://a.tscn")\n\tchild.set_editor_description("desc")\n\tprint(root.find_children("*", "", true, false), child.find_parent("Root"), child.get_owner(), child.get_scene_file_path(), child.get_editor_description())\n\tvar ps := PackedScene.new()\n\tprint(ps.can_instantiate(), ps.pack(root), ps.instantiate())\n',
    );
    expect(source).toContain("class $GdSceneNode {");
    expect(source).toContain('new $GdSceneNode("Node", "Node", "")');
    expect(source).toContain('$gdResourceLoaderTextResource("", "tscn", "PackedScene")');
    expect(source).toContain('find_children(_host: Host, pattern: string, typeName: string = ""');
    expect(source).toContain("find_parent(_host: Host, pattern: string): $GdSceneNode | null");
    expect(source).toContain("reparent(_host: Host, newParent: $GdSceneNode | null, keepGlobalTransform: boolean = true): void");
    expect(source).toContain("move_child(_host: Host, childNode: $GdSceneNode | null, toIndex: number): void");
    expect(source).toContain("set_owner(_host: Host, owner: $GdSceneNode | null): void");
    expect(source).toContain("get_scene_file_path(_host: Host): string { return this.sceneFilePath; }");
    expect(source).toContain("get_editor_description(_host: Host): string { return this.editorDescription; }");
    expect(source).toContain("if ($node !== $root) $node.owner = $root;");
  });

  it.each([
    ["Node.new with arguments", "Node.new(1)\n"],
    ["PackedScene.new with arguments", "PackedScene.new(1)\n"],
  ])("rejects %s", (_name, source) => {
    expect(() => compileGd(source)).toThrow(UnsupportedError);
  });
});

describe("P236 Node paths and pack owner compiler slices", () => {
  it("compiles sibling insertion, relative paths, tree strings and owner filtering", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar root := Node.new()\n\tvar child := Node.new()\n\troot.add_child(child)\n\tchild.add_sibling(Node.new())\n\troot.set_unique_name_in_owner(true)\n\tprint(root.get_path_to(child), child.get_path_to(root), root.get_tree_string(), root.is_unique_name_in_owner())\n\tvar ps := PackedScene.new()\n\tprint(ps.pack(root))\n',
    );
    expect(source).toContain("add_sibling(_host: Host, sibling: $GdSceneNode | null, forceReadableName: boolean = false): void");
    expect(source).toContain("get_path_to(_host: Host, node: $GdSceneNode | null, useUniquePath: boolean = false): string");
    expect(source).toContain("get_tree_string(_host: Host): string");
    expect(source).toContain("set_unique_name_in_owner(_host: Host, enable: boolean): void");
    expect(source).toContain("is_unique_name_in_owner(_host: Host): boolean");
    expect(source).toContain("if ($current !== node && $current.owner !== node) return;");
  });
});

describe("P237 Node query matching and duplicate compiler slices", () => {
  it("compiles wildcard queries, pretty trees, duplicate flags and selective cloning", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar root := Node.new()\n\troot.find_child("A*", true, true)\n\troot.find_children("*", "Node", true, false)\n\tprint(root.get_tree_string_pretty(), root.duplicate(), root.duplicate(Node.DUPLICATE_GROUPS), Node.DUPLICATE_SIGNALS, Node.DUPLICATE_SCRIPTS, Node.DUPLICATE_USE_INSTANTIATION)\n',
    );
    expect(source).toContain("gdStringMatch($child.name, String(pattern), true)");
    expect(source).toContain("(!owned || $child.owner !== null)");
    expect(source).toContain("get_tree_string_pretty(_host: Host): string");
    expect(source).toContain("duplicate(_host: Host, flags: number = 15): $GdSceneNode");
    expect(source).toContain("if (($copyFlags & 4) !== 0)");
    expect(source).toContain("if (($copyFlags & 2) !== 0) { $copy.groups = $source.groups.slice(); $copy.persistentGroups = $source.persistentGroups.slice(); }");
    expect(source).toContain("return $clone(this);");
    expect(source).toMatch(/import \{[^}]*gdStringMatch[^}]*\} from "@gd2js\/runtime";/);
  });

  it("rejects unknown Node constants", () => {
    expect(() => compileGd("print(Node.DUPLICATE_UNKNOWN)\n")).toThrow(UnsupportedError);
  });
});

describe("P238 Node printing and metadata compiler slices", () => {
  it("compiles tree printing, wildcard parent lookup and Object metadata methods", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar root := Node.new()\n\troot.print_tree()\n\troot.print_tree_pretty()\n\troot.find_parent("R*")\n\troot.set_meta("k", 1)\n\troot.get_meta("k", 0)\n\troot.has_meta("k")\n\troot.get_meta_list()\n\troot.remove_meta("k")\n\troot.duplicate()\n',
    );
    expect(source).toContain("print_tree(_host: Host): void { gdPrint(_host, [this.get_tree_string(_host)]); }");
    expect(source).toContain("print_tree_pretty(_host: Host): void { gdPrint(_host, [this.get_tree_string_pretty(_host)]); }");
    expect(source).toContain("if (gdStringMatch($current.name, String(pattern), true)) return $current;");
    expect(source).toContain("get_meta(_host: Host, name: string, fallback: object | number | string | boolean | null = null)");
    expect(source).toContain("set_meta(_host: Host, name: string, value: object | number | string | boolean | null): void { this.meta[name] = value; }");
    expect(source).toContain("has_meta(_host: Host, name: string): boolean { return this.meta[name] !== undefined; }");
    expect(source).toContain("remove_meta(_host: Host, name: string): void { delete this.meta[name]; }");
    expect(source).toContain("get_meta_list(_host: Host): GdArray");
    expect(source).toContain("for (const $metaKey of Object.keys($source.meta))");
    expect(source).toMatch(/import \{[^}]*gdPrint[^}]*\} from "@gd2js\/runtime";/);
    expect(source).toContain('"print_tree", "print_tree_pretty", "duplicate"');
  });
});

describe("P239 PackedScene external subscene compiler slices", () => {
  it("compiles external instance state tracking, subscene merging and repacking", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar ps = ResourceLoader.load("res://main.tscn")\n\tvar state = ps.get_state()\n\tprint(state.get_node_count(), state.get_node_instance(0), state.get_node_type(0))\n\tvar root = ps.instantiate()\n\tprint(root.get_name())\n',
    );
    expect(source).toContain("let $sceneNodes: { name: string; type: string; parent: string; groups: string[]; props: [string, Variant][]; instance: Variant; instancePath: string }[] = [];");
    expect(source).toContain('const $instanceMarker = "instance=ExtResource(\\"";');
    expect(source).toContain('type: $nodeInstancePath !== "" ? $nodeType : ($nodeType === "" ? "Node" : $nodeType)');
    expect(source).toContain("get_node_instance: (_h: Host, index: number): Variant => $sceneNodes[index]?.instance ?? variantNull(),");
    expect(source).toContain("const $collectInstance = ($node: $GdSceneNode, $basePath: string): void => {");
    expect(source).toContain("$node.instancePath = $record.instancePath;");
    expect(source).toContain("$node.instanceScene = $record.instance as never as object;");
    expect(source).toContain("if ($root !== null) { for (const $node of $linkNodes) { if ($node !== $root) $node.owner = $root; } }");
    expect(source).toContain("const $instanceScene = $current.instanceScene === undefined ? variantNull() : $current.instanceScene as never as Variant;");
    expect(source).toContain("instance: $instanceScene, instancePath: $current.instancePath");
    expect(source).toContain('if (name === "editor_description") this.editorDescription =');
    expect(source).toContain('if (name === "scene_file_path") this.sceneFilePath =');
  });
});

describe("P240 Engine metadata compiler slices", () => {
  it("compiles author, donor, copyright, license and license text metadata queries", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar authors := Engine.get_author_info()\n\tvar donors := Engine.get_donor_info()\n\tvar copyright := Engine.get_copyright_info()\n\tvar licenses := Engine.get_license_info()\n\tprint(authors["developers"].size(), donors.size(), copyright[0]["name"], licenses["Expat"].length(), Engine.get_license_text().length())\n',
    );
    expect(source).toContain("const $gdEngineMetaAuthorsJson =");
    expect(source).toContain("const $gdEngineMetaCopyrightJson =");
    expect(source).toContain("const $gdEngineMetaDonorsJson =");
    expect(source).toContain("const $gdEngineMetaLicensesJson =");
    expect(source).toContain("const $gdEngineMetaLicenseTextJson =");
    expect(source).toContain("function $gdEngineMetaGet(kind: string): GdDict | GdArray | string {");
    expect(source).toContain('if (kind === "authors") return $gdEngineMetaStringArrayDict($gdEngineMetaAuthorsJson);');
    expect(source).toContain('if (kind === "copyright") {');
    expect(source).toContain('if (kind === "licenses") return (gdJsonParse($gdEngineMetaLicensesJson) as never as { rawValue: GdDict }).rawValue;');
    expect(source).toContain('($gdEngineMetaGet("authors") as never as GdDict)');
    expect(source).toContain('($gdEngineMetaGet("copyright") as never as GdArray)');
    expect(source).toContain('($gdEngineMetaGet("donors") as never as GdDict)');
    expect(source).toContain('($gdEngineMetaGet("licenses") as never as GdDict)');
    expect(source).toContain('($gdEngineMetaGet("text") as never as string)');
    expect(source).toMatch(/import \{[^}]*gdJsonParse[^}]*\} from "@gd2js\/containers";/);
  });

  it.each([
    ["Engine.get_author_info argument", "print(Engine.get_author_info(1))\n"],
    ["Engine.get_copyright_info argument", "print(Engine.get_copyright_info(1))\n"],
    ["Engine.get_donor_info argument", "print(Engine.get_donor_info(1))\n"],
    ["Engine.get_license_info argument", "print(Engine.get_license_info(1))\n"],
    ["Engine.get_license_text argument", "print(Engine.get_license_text(1))\n"],
  ])("rejects %s", (_name, source) => {
    expect(() => compileGd(source)).toThrow(UnsupportedError);
  });
});

describe("P241 Node process flags and unique paths compiler slices", () => {
  it("compiles process state methods and owner-scoped unique name path lookup", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar root := Node.new()\n\troot.set_process(true)\n\troot.set_physics_process(true)\n\troot.set_process_input(true)\n\troot.set_process_unhandled_input(true)\n\troot.set_process_unhandled_key_input(true)\n\troot.set_process_shortcut_input(true)\n\troot.set_process_internal(true)\n\troot.set_physics_process_internal(true)\n\tprint(root.is_processing(), root.is_physics_processing(), root.is_processing_input(), root.is_processing_unhandled_input(), root.is_processing_unhandled_key_input(), root.is_processing_shortcut_input(), root.is_processing_internal(), root.is_physics_processing_internal(), root.get_node_or_null("%Alpha"), root.has_node("%Alpha"))\n',
    );
    expect(source).toContain("processing: boolean = false;");
    expect(source).toContain("set_process(_host: Host, enable: boolean): void { this.processing = Boolean(enable); }");
    expect(source).toContain("set_physics_process_internal(_host: Host, enable: boolean): void { this.physicsProcessingInternal = Boolean(enable); }");
    expect(source).toContain("is_physics_processing_internal(_host: Host): boolean { return this.physicsProcessingInternal; }");
    expect(source).toContain('if ($part.startsWith("%")) {');
    expect(source).toContain("const $scope: $GdSceneNode = $current.owner !== null ? $current.owner : $current;");
    expect(source).toContain("if ($child.uniqueNameInOwner && $child.name === $unique && (!$ownerMatch || $child.owner === $scope)) return $child;");
    expect(source).toContain("if ($foundUnique === null && $current !== $scope) $foundUnique = $findIn($current, false);");
    expect(source).toContain('"set_process", "is_processing", "set_physics_process"');
  });
});

describe("P242 Node user signals compiler slices", () => {
  it("compiles user signal registration, connections, emission and metadata queries", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar node := Node.new()\n\tnode.add_user_signal("ping")\n\tvar cb := func(x: int) -> void: print(x)\n\tnode.connect("ping", cb, CONNECT_ONE_SHOT)\n\tnode.emit_signal("ping", 7)\n\tprint(node.has_user_signal("ping"), node.has_signal("ping"), node.is_connected("ping", cb), node.get_signal_connection_list("ping").size())\n\tnode.disconnect("ping", cb)\n\tnode.remove_user_signal("ping")\n',
    );
    expect(source).toContain("signals: Map<string, GdSignal> = new Map();");
    expect(source).toContain("userSignals: Set<string> = new Set();");
    expect(source).toMatch(/import \{[^}]*\bGdSignal\b/);
    expect(source).not.toContain("class GdSignal {");
    expect(source).toContain("add_user_signal(_host: Host, signalName: string, args: object | number | string | boolean | null | undefined = undefined): void");
    expect(source).toContain("has_signal(_host: Host, signalName: string): boolean");
    expect(source).toContain("connect(_host: Host, signalName: string, callable: object | number | string | boolean | null | undefined, flags: number = 0): number");
    expect(source).toContain("emit_signal(_host: Host, signalName: string, ...args: (object | number | string | boolean | null | undefined)[]): number");
    expect(source).toContain("get_signal_connection_list(_host: Host, signalName: string): GdArray");
    expect(source).toContain('"add_user_signal", "remove_user_signal", "has_user_signal", "has_signal", "connect", "disconnect", "is_connected", "emit_signal", "get_signal_connection_list"');
    expect(source).toMatch(/import \{[^}]*GdDict[^}]*\} from "@gd2js\/containers";/);
  });
});

describe("P243 Node group persistence compiler slices", () => {
  it("compiles persistent group tracking, packing and is_class queries", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar root := Node.new()\n\troot.add_to_group("persist", true)\n\troot.remove_from_group("persist")\n\tprint(root.is_in_group("persist"), root.is_class("Node"), root.get_groups().size())\n\tvar copy := root.duplicate()\n\tvar ps := PackedScene.new()\n\tps.pack(root)\n\tvar st := ps.get_state()\n\tprint(st.get_node_groups(0), copy)\n',
    );
    expect(source).toContain("persistentGroups: string[] = [];");
    expect(source).toContain("is_class(_host: Host, className: string): boolean { return $gdSceneNodeIsClass(this.type, String(className)); }");
    expect(source).toContain("if (persistent) this.persistentGroups.push($name);");
    expect(source).toContain("const $pindex = this.persistentGroups.indexOf($name); if ($pindex >= 0) this.persistentGroups.splice($pindex, 1);");
    expect(source).toContain("$copy.persistentGroups = $source.persistentGroups.slice();");
    expect(source).toContain("$plain.persistentGroups = $record.groups.slice();");
    expect(source).toContain("if (!$node.persistentGroups.includes($group)) $node.persistentGroups.push($group);");
    expect(source).toContain("groups: $current.persistentGroups.slice(), props: $props");
    expect(source).toContain('"call_deferred", "set_deferred", "call_thread_safe", "set_thread_safe", "notify_thread_safe", "call_deferred_thread_group", "set_deferred_thread_group", "notify_deferred_thread_group", "set_block_signals", "is_blocking_signals", "notify_property_list_changed", "set_translation_domain", "get_translation_domain", "set_translation_domain_inherited", "set_message_translation", "can_translate_messages", "tr", "tr_n", "propagate_call", "get_class", "is_class", "get_indexed", "set_indexed", "has_node_and_resource", "get_node_and_resource", "get_method_list", "get_property_list", "get_signal_list", "get_name"');
  });
});

describe("P244 Node signal and property list compiler slices", () => {
  it("compiles signal metadata lists, user signal arguments and node property lists", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar node := Node.new()\n\tnode.add_user_signal("ping", [{"name": "value", "type": TYPE_INT}])\n\tnode.set_meta("m", "v")\n\tprint(node.get_signal_list().size(), node.get_property_list().size())\n',
    );
    expect(source).toContain("userSignalArgs: Map<string, { name: string; type: number }[]> = new Map();");
    expect(source).toContain("this.userSignalArgs.set($name, $defs);");
    expect(source).toContain("get_signal_list(_host: Host): GdArray");
    expect(source).toContain('this.$signalEntry("child_entered_tree", [this.$signalArgEntry("node", "Node", 24)])');
    expect(source).toContain('this.$signalEntry("property_list_changed", [])');
    expect(source).toContain("$signalEntry(name: string, args: Variant[]): Variant");
    expect(source).toContain("get_property_list(_host: Host): GdArray");
    expect(source).toContain('this.$propertyEntry("process_mode", "", 2, 2, "Inherit,Pausable,When Paused,Always,Disabled", 6)');
    expect(source).toContain('this.$propertyEntry("multiplayer", "MultiplayerAPI", 24, 17, "MultiplayerAPI", 0)');
    expect(source).toContain('this.$propertyEntry("metadata/" + $key, "", this.$metaTypeCode(this.meta[$key]), 0, "", 6)');
    expect(source).toContain('"call_deferred", "set_deferred", "call_thread_safe", "set_thread_safe", "notify_thread_safe", "call_deferred_thread_group", "set_deferred_thread_group", "notify_deferred_thread_group", "set_block_signals", "is_blocking_signals", "notify_property_list_changed", "set_translation_domain", "get_translation_domain", "set_translation_domain_inherited", "set_message_translation", "can_translate_messages", "tr", "tr_n", "propagate_call", "get_class", "is_class", "get_indexed", "set_indexed", "has_node_and_resource", "get_node_and_resource", "get_method_list", "get_property_list", "get_signal_list", "get_name"');
  });
});

describe("P245 Node deferred calls compiler slices", () => {
  it("compiles Node call_deferred and set_deferred with deferred queue flushing", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar n := Node.new()\n\tn.set_name("A")\n\tn.call_deferred("set_name", "B")\n\tn.set_deferred("name", "C")\n\tvar cb := func() -> void: print(n.get_name())\n\tcb.call_deferred()\n\tprint(n.has_method("call_deferred"), n.has_method("set_deferred"), n.get_name())\n\tn.call_deferred("free")\nrun()\n',
    );
    expect(source).toContain("call_deferred(_host: Host, method: string, ...args: (object | number | string | boolean | null | undefined)[]): void");
    expect(source).toContain('const $name = String(method); const $deferredArgs = args.slice(); $gdDeferCall(() => {');
    expect(source).toContain("set_deferred(_host: Host, property: string, value: object | number | string | boolean | null | undefined): void { const $name = String(property); $gdDeferCall(() => { this.$gdSetProperty($name, value); }); }");
    expect(source).toContain('"call_deferred", "set_deferred", "call_thread_safe", "set_thread_safe", "notify_thread_safe", "call_deferred_thread_group", "set_deferred_thread_group", "notify_deferred_thread_group", "set_block_signals", "is_blocking_signals", "notify_property_list_changed", "set_translation_domain", "get_translation_domain", "set_translation_domain_inherited", "set_message_translation", "can_translate_messages", "tr", "tr_n", "propagate_call", "get_class"');
    expect(source).toContain("function $gdDeferCall(callback: () => void): void {");
    expect(source).toContain("function $gdFlushDeferred(): void {");
    expect(source).toContain("  $gdFlushDeferred();");
  });
});

describe("P246 Node method list compiler slices", () => {
  it("compiles full Node method metadata list, negative child indexes and has_method", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar n := Node.new()\n\tvar methods := n.get_method_list()\n\tprint(methods.size(), methods[0]["name"], n.get_child(-1), n.get_child(-2), n.has_method("get_method_list"))\n',
    );
    expect(source).toContain("const $gdNodeMethodListJson =");
    expect(source).toContain("function $gdNodeMethodListBox(raw: object | number | string | boolean | null | undefined): Variant {");
    expect(source).toContain("function $gdNodeMethodList(): GdArray {");
    expect(source).toContain("get_method_list(_host: Host): GdArray { return $gdNodeMethodList(); }");
    expect(source).toContain("get_child(_host: Host, index: number, includeInternal: boolean = false): $GdSceneNode | null { void includeInternal; const $i = Math.trunc(index); const $resolved = $i < 0 ? this.children.length + $i : $i; return this.children[$resolved] ?? null; }");
    expect(source).toContain('"call_deferred", "set_deferred", "call_thread_safe", "set_thread_safe", "notify_thread_safe", "call_deferred_thread_group", "set_deferred_thread_group", "notify_deferred_thread_group", "set_block_signals", "is_blocking_signals", "notify_property_list_changed", "set_translation_domain", "get_translation_domain", "set_translation_domain_inherited", "set_message_translation", "can_translate_messages", "tr", "tr_n", "propagate_call", "get_class", "is_class", "get_indexed", "set_indexed", "has_node_and_resource", "get_node_and_resource", "get_method_list", "get_property_list", "get_signal_list", "get_name"');
  });
});

describe("P247 Resource metadata and Node propagate_call compiler slices", () => {
  it("compiles Resource signal and method metadata queries and Node tree method propagation", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar res = ResourceLoader.load("res://a.tres")\n\tprint(res.get_signal_list().size(), res.get_method_list().size(), res.has_method("get_method_list"), res.has_method("get_signal_list"))\n\tvar root := Node.new()\n\troot.propagate_call("set_process", [true])\n\troot.propagate_call("set_process", [false], true)\n\tprint(root.has_method("propagate_call"))\n',
    );
    expect(source).toContain("get_method_list: (host: Host) => GdArray;");
    expect(source).toContain("get_signal_list: (host: Host) => GdArray;");
    expect(source).toContain("$methods.get_method_list = (_host: Host): GdArray => $gdResourceMethodList();");
    expect(source).toContain("$methods.get_signal_list = (_host: Host): GdArray => {");
    expect(source).toContain("$make(\"setup_local_to_scene_requested\")");
    expect(source).toContain("const $gdResourceMethodListJson =");
    expect(source).toContain("function $gdResourceMethodList(): GdArray {");
    expect(source).toContain("propagate_call(_host: Host, method: string, args: object | number | string | boolean | null | undefined = undefined, parentFirst: boolean = false): void");
    expect(source).toContain("if (parentFirst) $invoke($node); for (const $child of $node.children) $visit($child); if (!parentFirst) $invoke($node);");
    expect(source).toContain('"get_property_list", "get_method_list", "get_signal_list", "connect", "disconnect", "is_connected", "emit_signal", "get_signal_connection_list", "has_signal", "add_user_signal", "remove_user_signal", "has_user_signal", "set_block_signals", "is_blocking_signals", "notify_property_list_changed", "property_can_revert"');
  });
});

describe("P248 Node configuration state compiler slices", () => {
  it("compiles replace_by and Node process, translation, interpolation, display and ready state methods", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar n := Node.new()\n\tvar r := Node.new()\n\tn.replace_by(r, true)\n\tn.set_process_priority(3)\n\tn.set_physics_process_priority(-2)\n\tn.set_process_mode(4)\n\tn.set_process_thread_group(2)\n\tn.set_process_thread_messages(3)\n\tn.set_process_thread_group_order(5)\n\tn.set_auto_translate_mode(2)\n\tn.set_physics_interpolation_mode(2)\n\tn.reset_physics_interpolation()\n\tn.set_display_folded(true)\n\tn.set_scene_instance_load_placeholder(true)\n\tn.request_ready()\n\tprint(n.get_process_priority(), n.get_physics_process_priority(), n.get_process_mode(), n.get_process_thread_group(), n.get_process_thread_messages(), n.get_process_thread_group_order(), n.can_auto_translate(), n.is_physics_interpolated(), n.is_physics_interpolated_and_enabled(), n.is_displayed_folded(), n.get_scene_instance_load_placeholder(), n.is_node_ready())\n\tvar copy := n.duplicate()\n\tprint(copy)\n',
    );
    expect(source).toContain("processPriority: number = 0;");
    expect(source).toContain("sceneInstanceLoadPlaceholder: boolean = false;");
    expect(source).toContain("set_process_priority(_host: Host, priority: number): void { this.processPriority = Math.trunc(priority); }");
    expect(source).toContain("can_auto_translate(_host: Host): boolean { return this.autoTranslateMode !== 2; }");
    expect(source).toContain("is_displayed_folded(_host: Host): boolean { return this.displayFolded; }");
    expect(source).toContain("is_node_ready(_host: Host): boolean { return false; }");
    expect(source).toContain("replace_by(_host: Host, node: $GdSceneNode | null, keepGroups: boolean = false): void");
    expect(source).toContain("if (keepGroups) for (const $group of this.groups)");
    expect(source).toContain("$copy.processPriority = $source.processPriority;");
    expect(source).toContain('"request_ready", "is_node_ready", "replace_by", "get_path_to"');
  });
});

describe("P249 ConfigFile compiler slices", () => {
  it("compiles ConfigFile construction, values, text encoding, parsing and file IO", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar cfg := ConfigFile.new()\n\tcfg.set_value("s", "k", "v")\n\tprint(cfg.get_value("s", "k"), cfg.has_section("s"), cfg.get_sections(), cfg.encode_to_text())\n\tcfg.parse(cfg.encode_to_text())\n\tcfg.save("res://a.cfg")\n\tcfg.load("res://a.cfg")\n\tcfg.erase_section("s")\n\tcfg.clear()\n',
    );
    expect(source).toContain("class $GdConfigFile {");
    expect(source).toContain("function $gdConfigFileNew(): Variant { return ({ kind: \"json\", printValue: \"<ConfigFile#-1>\"");
    expect(source).toContain("set_value(_host: Host, section: string, key: string, value: object | number | string | boolean | null | undefined): void");
    expect(source).toContain("get_value(_host: Host, section: string, key: string, defaultValue: object | number | string | boolean | null = null)");
    expect(source).toContain("encode_to_text(_host: Host): string");
    expect(source).toContain("this.$encodeValue($value)");
    expect(source).toContain("this.$decodeValue($raw)");
    expect(source).toMatch(/import \{[^}]*gdVarToStr[^}]*\} from "@gd2js\/containers";/);
    expect(source).toMatch(/import \{[^}]*gdStrToVar[^}]*\} from "@gd2js\/containers";/);
  });

  it("rejects ConfigFile.new with arguments", () => {
    expect(() => compileGd("var cfg := ConfigFile.new(1)\n")).toThrow(UnsupportedError);
  });
});

describe("P250 Node indexed and resource path compiler slices", () => {
  it("compiles get_indexed, set_indexed and node resource path lookup methods", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar n := Node.new()\n\tn.set_indexed("value", 3)\n\tprint(n.get_indexed("value"), n.get_indexed("item:resource_name"), n.has_node_and_resource("Child"), n.get_node_and_resource("Child:item"), n.has_method("get_node_and_resource"))\n',
    );
    expect(source).toContain("$gdIndexedProperty(name: string): object | number | string | boolean | null | undefined");
    expect(source).toContain("get_indexed(_host: Host, propertyPath: string): object | number | string | boolean | null | undefined");
    expect(source).toContain("set_indexed(_host: Host, propertyPath: string, value: object | number | string | boolean | null | undefined): void");
    expect(source).toContain("$gdIsResourceValue(value: object | number | string | boolean | null | undefined): boolean");
    expect(source).toContain("has_node_and_resource(_host: Host, path: string): boolean");
    expect(source).toContain("get_node_and_resource(_host: Host, path: string): GdArray");
    expect(source).toContain('"call_deferred", "set_deferred", "call_thread_safe", "set_thread_safe", "notify_thread_safe", "call_deferred_thread_group", "set_deferred_thread_group", "notify_deferred_thread_group", "set_block_signals", "is_blocking_signals", "notify_property_list_changed", "set_translation_domain", "get_translation_domain", "set_translation_domain_inherited", "set_message_translation", "can_translate_messages", "tr", "tr_n", "propagate_call", "get_class", "is_class", "get_indexed", "set_indexed", "has_node_and_resource", "get_node_and_resource", "get_method_list"');
  });
});

describe("P251 Node thread-safe and translation compiler slices", () => {
  it("compiles thread-safe dispatch, deferred thread group methods and translation helpers", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar n := Node.new()\n\tn.set_thread_safe("name", "B")\n\tn.call_thread_safe("set_name", "C")\n\tn.notify_thread_safe(0)\n\tn.set_translation_domain("dom")\n\tn.set_message_translation(false)\n\tprint(n.can_translate_messages(), n.get_translation_domain(), n.tr("hello"), n.tr_n("one", "many", 2), n.has_method("call_deferred_thread_group"))\n\tn.set_translation_domain_inherited()\n',
    );
    expect(source).toContain("$invokeNodeMethod(_host: Host, name: string, args: (object | number | string | boolean | null | undefined)[]): object | number | string | boolean | null | undefined");
    expect(source).toContain("call_thread_safe(_host: Host, method: string, ...args: (object | number | string | boolean | null | undefined)[]): void");
    expect(source).toContain("set_thread_safe(_host: Host, property: string, value: object | number | string | boolean | null | undefined): void");
    expect(source).toContain("call_deferred_thread_group(_host: Host, method: string, ...args: (object | number | string | boolean | null | undefined)[]): void");
    expect(source).toContain("set_deferred_thread_group(_host: Host, property: string, value: object | number | string | boolean | null | undefined): void");
    expect(source).toContain("set_translation_domain(_host: Host, domain: string): void { this.translationDomain = String(domain); }");
    expect(source).toContain("get_translation_domain(_host: Host): string { return this.translationDomain; }");
    expect(source).toContain("tr_n(_host: Host, message: string, pluralMessage: string, n: number, context: string = \"\"): string { void context; return Math.trunc(n) === 1 ? String(message) : String(pluralMessage); }");
    expect(source).toContain('"call_deferred", "set_deferred", "call_thread_safe", "set_thread_safe", "notify_thread_safe", "call_deferred_thread_group", "set_deferred_thread_group", "notify_deferred_thread_group", "set_block_signals", "is_blocking_signals", "notify_property_list_changed", "set_translation_domain"');
  });
});

describe("P252 Node signal blocking compiler slices", () => {
  it("compiles signal blocking state, blocked emission and property list changed notification", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar n := Node.new()\n\tn.add_user_signal("ping")\n\tvar cb := func() -> void: print("x")\n\tn.connect("ping", cb)\n\tn.set_block_signals(true)\n\tn.emit_signal("ping")\n\tn.notify_property_list_changed()\n\tprint(n.is_blocking_signals(), n.has_method("notify_property_list_changed"))\n\tn.set_block_signals(false)\n',
    );
    expect(source).toContain("blockSignals: boolean = false;");
    expect(source).toContain("set_block_signals(_host: Host, enable: boolean): void { this.blockSignals = Boolean(enable); }");
    expect(source).toContain("is_blocking_signals(_host: Host): boolean { return this.blockSignals; }");
    expect(source).toContain('notify_property_list_changed(_host: Host): void { this.emit_signal(_host, "property_list_changed"); }');
    expect(source).toContain("emit_signal(_host: Host, signalName: string, ...args: (object | number | string | boolean | null | undefined)[]): number { const $name = String(signalName); if (this.blockSignals) return 0;");
    expect(source).toContain('"notify_deferred_thread_group", "set_block_signals", "is_blocking_signals", "notify_property_list_changed", "set_translation_domain"');
  });
});

describe("P253 Resource signals compiler slices", () => {
  it("compiles Resource signal connections, emission, blocking and changed notifications", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar r = ResourceLoader.load("res://a.tres")\n\tvar cb := func() -> void: print("x")\n\tr.connect("changed", cb)\n\tr.emit_changed()\n\tr.set_name("Other")\n\tr.set_block_signals(true)\n\tr.notify_property_list_changed()\n\tprint(r.is_connected("changed", cb), r.is_blocking_signals(), r.get_signal_connection_list("changed").size(), r.has_signal("changed"))\n\tr.disconnect("changed", cb)\n\tr.setup_local_to_scene()\n',
    );
    expect(source).toContain("const $signals = new Map<string, GdSignal>();");
    expect(source).toContain("let $blockSignals = false;");
    expect(source).toContain("const $emitChanged = (): void => { if ($blockSignals) return; const $signal = $signals.get(\"changed\"); if ($signal !== undefined) $signal.emit(); };");
    expect(source).toContain("connect: (host: Host, signalName: string, callable: object | number | string | boolean | null | undefined, flags?: number) => number;");
    expect(source).toContain("$methods.connect = (_host: Host, signalName: string, callable: object | number | string | boolean | null | undefined, flags: number = 0): number");
    expect(source).toContain("$methods.emit_changed = (_host: Host): void => { $emitChanged(); };");
    expect(source).toContain("$methods.setup_local_to_scene = (_host: Host): void => { if ($blockSignals) return;");
    expect(source).toContain("$methods.set_block_signals = (_host: Host, enable: boolean): void => { $blockSignals = Boolean(enable); };");
    expect(source).toContain("$methods.has_signal = (_host: Host, signalName: string): boolean => { const $name = String(signalName); return $userSignals.has($name) || [\"changed\", \"setup_local_to_scene_requested\", \"script_changed\", \"property_list_changed\"].includes($name); };");
  });
});

describe("P254 Node lifecycle and editable instance compiler slices", () => {
  it("compiles editable instance flags, notification, edited scene query and delta time methods", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar root := Node.new()\n\tvar child := Node.new()\n\troot.add_child(child)\n\troot.set_editable_instance(child, true)\n\troot.notification(1000)\n\tchild.notification(1000, true)\n\tprint(root.is_editable_instance(child), root.is_part_of_edited_scene(), root.get_process_delta_time(), root.get_physics_process_delta_time(), root.has_method("set_editable_instance"))\n\troot.set_editable_instance(child, false)\n',
    );
    expect(source).toContain("editableInstances: Set<$GdSceneNode> = new Set();");
    expect(source).toContain("notification(_host: Host, what: number, reversed: boolean = false): void { void what; void reversed; }");
    expect(source).toContain("is_part_of_edited_scene(_host: Host): boolean { return false; }");
    expect(source).toContain("set_editable_instance(_host: Host, node: $GdSceneNode | null, enable: boolean): void");
    expect(source).toContain("is_editable_instance(_host: Host, node: $GdSceneNode | null): boolean");
    expect(source).toContain("get_process_delta_time(_host: Host): Variant { return variantFloat(0.0); }");
    expect(source).toContain("get_physics_process_delta_time(_host: Host): Variant { return variantFloat(0.0); }");
    expect(source).toContain('"free", "queue_free", "notification", "is_part_of_edited_scene", "set_editable_instance", "is_editable_instance", "get_process_delta_time", "get_physics_process_delta_time", "to_string", "get_instance_id", "is_queued_for_deletion", "cancel_free", "property_can_revert", "property_get_revert", "has_connections", "get_incoming_connections", "can_process", "get_window", "get_last_exclusive_window", "get_tree", "get_viewport", "get_multiplayer", "create_tween", "set_multiplayer_authority", "get_multiplayer_authority", "is_multiplayer_authority", "rpc_config", "get_node_rpc_config", "rpc", "rpc_id", "atr", "atr_n", "propagate_notification", "queue_accessibility_update", "get_accessibility_element", "update_configuration_warnings", "has_method"');
  });
});

describe("P255 RegEx compiler slices", () => {
  it("compiles RegEx construction, compilation, matching queries, search_all and substitution", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar r := RegEx.new()\n\tvar err := r.compile("(?<word>[a-z]+)-([0-9]+)")\n\tvar m = r.search("abc-12")\n\tprint(err, r.is_valid(), r.get_pattern(), r.get_group_count(), r.get_names(), m.get_string("word"), m.get_strings(), m.get_names(), m.get_start(2), m.get_end(1))\n\tprint(r.search_all("a-1 b-22").size(), r.sub("a-1 b-22", "X", true))\n\tvar r2 := RegEx.create_from_string("[0-9]+")\n\tr2.clear()\n\tprint(r2.is_valid(), r2.search("x12").get_string())\n',
    );
    expect(source).toContain("class $GdRegExMatch {");
    expect(source).toContain("class $GdRegEx {");
    expect(source).toContain("function $gdRegExNew(): Variant {");
    expect(source).toContain("function $gdRegExCreateFromString(pattern: string): Variant");
    expect(source).toContain("compile(_host: Host, pattern: string): number");
    expect(source).toContain("search(_host: Host, subject: string, offset: number = 0, end: number = -1): Variant");
    expect(source).toContain("search_all(_host: Host, subject: string, offset: number = 0, end: number = -1): GdArray");
    expect(source).toContain("get_names(_host: Host): GdPackedStringArray");
    expect(source).toContain("get_names(_host: Host): GdDict");
    expect(source).toContain("get_string(_host: Host, name: object | number | string | boolean | null | undefined = 0): string");
    expect(source).toContain("clear(_host: Host): void { this.valid = false; this.captureCount = 0; this.names = []; this.nameIndices.clear(); this.$recursionUsed = false; this.$maxRecursionDepth = 128; this.$recursionCache.clear(); this.$dynamic = null; }");
  });

  it.each([
    ["RegEx.new arguments", "var r := RegEx.new(1)\n"],
    ["RegEx.create_from_string arguments", 'var r := RegEx.create_from_string(1)\n'],
  ])("rejects %s", (_name, source) => {
    expect(() => compileGd(source)).toThrow(UnsupportedError);
  });
});

describe("P256 ResourceSaver compiler slices", () => {
  it("compiles ResourceSaver save, extension queries, flags and metadata text roundtrip", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar r = ResourceLoader.load("res://a.tres")\n\tr.resource_name = "X"\n\tr.set_meta("tag", "v")\n\tprint(ResourceSaver.save(r, "res://b.tres"))\n\tprint(ResourceSaver.save(r, "res://c.tres", ResourceSaver.FLAG_CHANGE_PATH))\n\tprint(ResourceSaver.get_recognized_extensions(r), ResourceSaver.get_resource_id_for_path("res://x.tres", false))\n\tprint(ResourceSaver.FLAG_NONE, ResourceSaver.FLAG_RELATIVE_PATHS, ResourceSaver.FLAG_BUNDLE_RESOURCES, ResourceSaver.FLAG_CHANGE_PATH, ResourceSaver.FLAG_OMIT_EDITOR_PROPERTIES, ResourceSaver.FLAG_SAVE_BIG_ENDIAN, ResourceSaver.FLAG_COMPRESS, ResourceSaver.FLAG_REPLACE_SUBRESOURCE_PATHS)\n',
    );
    expect(source).not.toContain("function gdResourceSaverSave(host: Host, resource: Variant, path: string, flags: number): number {");
    expect(source).not.toContain("function gdResourceSaverExtensions(host: Host, resource: Variant): GdPackedStringArray");
    expect(source).not.toContain("function gdResourceSaverResourceId(_path: string): number { return -1; }");
    expect(source).toContain("gdResourceSaverSave(host,");
    expect(source).toContain("gdResourceSaverExtensions(host,");
    expect(source).toContain("gdResourceSaverResourceId(");
    expect(source).toContain('if ($key.startsWith("metadata/")) { $meta[$key.slice(9)] = $value; continue; }');
    expect(source).toContain("for (const $key of Object.keys($meta)) delete $meta[$key];");
  });

  it.each([
    ["ResourceSaver.save without resource", "ResourceSaver.save()\n"],
    ["ResourceSaver.save bad path", 'ResourceSaver.save(ResourceLoader.load("res://a.tres"), 1)\n'],
    ["ResourceSaver.get_recognized_extensions without resource", "ResourceSaver.get_recognized_extensions()\n"],
    ["ResourceSaver.get_resource_id_for_path bad path", "ResourceSaver.get_resource_id_for_path(1)\n"],
    ["unknown ResourceSaver constant", "print(ResourceSaver.FLAG_UNKNOWN)\n"],
  ])("rejects %s", (_name, source) => {
    expect(() => compileGd(source)).toThrow(UnsupportedError);
  });
});

describe("P257 PackedDataContainer compiler slices", () => {
  it("compiles PackedDataContainer construction, packing, indexing and nested references", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar pdc := PackedDataContainer.new()\n\tpdc.pack({"a": 1, "b": [2, {"k": true}]})\n\tvar b = pdc["b"]\n\tprint(pdc.get_class(), pdc.is_class("Resource"), pdc.size(), pdc["a"], b.size(), b[0], b[1]["k"], b.get_class(), pdc.has_method("pack"))\n',
    );
    expect(source).toContain("class $GdPackedDataContainer {");
    expect(source).toContain("class $GdPackedDataContainerRef {");
    expect(source).toContain("function $gdPackedDataContainerNew(): Variant {");
    expect(source).toContain("function $gdPdcItem(value: object | number | string | boolean | null | undefined): Variant");
    expect(source).toContain("function $gdPdcIndex(data: GdArray | GdDict | null, index: object | number | string | boolean | null | undefined): Variant");
    expect(source).toContain("$gdIndexGet(index: object | number | string | boolean | null | undefined): Variant");
    expect(source).not.toContain("if ($meta.$object !== undefined && $meta.$object !== null && typeof $meta.$object.$gdIndexGet === \"function\") return $meta.$object.$gdIndexGet($rawIndex);");
    expect(source).toContain("pack(_host: Host, value: object | number | string | boolean | null | undefined): number");
  });

  it("rejects PackedDataContainer.new with arguments", () => {
    expect(() => compileGd("var pdc := PackedDataContainer.new(1)\n")).toThrow(UnsupportedError);
  });
});

describe("P258 RandomNumberGenerator compiler slices", () => {
  it("compiles RandomNumberGenerator construction, seed and state properties, integer random methods and class queries", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar r := RandomNumberGenerator.new()\n\tr.seed = 42\n\tprint(r.seed, r.randi(), r.randi_range(1, 10), r.rand_weighted(PackedFloat32Array([0.0, 1.0])))\n\tr.set_seed(1)\n\tr.set_state(12345)\n\tprint(r.get_seed(), r.get_state(), r.randi(), r.randf(), r.randf_range(0.0, 1.0), r.randfn(0.0, 1.0))\n\tprint(r.get_class(), r.is_class("RefCounted"), r.has_method("randi"), r.has_method("set_seed"))\n\tr.randomize()\n',
    );
    expect(source).toContain("class $GdRandomNumberGenerator {");
    expect(source).toContain("function $gdRandomNumberGeneratorNew(): Variant {");
    expect(source).toContain("$gdSetProperty(name: string, value: object | number | string | boolean | null | undefined): void");
    expect(source).toContain("$applySeed(value: object | number | string | boolean | null | undefined): void");
    expect(source).toContain("set_seed(_host: Host, value: object | number | string | boolean | null | undefined): void { this.$applySeed(value); }");
    expect(source).toContain("randi(_host: Host): number { return this.$nextUint32(); }");
    expect(source).toContain("randi_range(_host: Host, from: number, to: number): number");
    expect(source).toContain("rand_weighted(_host: Host, weights: object | number | string | boolean | null | undefined): number");
    expect(source).toContain("get_class(_host: Host): string { return \"RandomNumberGenerator\"; }");
  });

  it("rejects RandomNumberGenerator.new with arguments", () => {
    expect(() => compileGd("var r := RandomNumberGenerator.new(1)\n")).toThrow(UnsupportedError);
  });
});

describe("P259 PackedScene ResourceSaver compiler slices", () => {
  it("compiles PackedScene text serialization and ResourceSaver scene save branch", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar root := Node.new()\n\troot.set_name("Root")\n\troot.set_editor_description("desc")\n\tvar ps := PackedScene.new()\n\tps.pack(root)\n\tprint(ResourceSaver.save(ps, "res://a.tscn"))\n\tvar loaded = ResourceLoader.load("res://a.tscn")\n\tprint(loaded.get_state().get_node_count())\n',
    );
    expect(source).toContain("serialize_text: (host: Host) => string;");
    expect(source).toContain("$methods.serialize_text = (_host: Host): string =>");
    expect(source).toContain('return $header + $blocks.join("\\n") + ($connectionBlocks.length === 0 ? "" : "\\n" + $connectionBlocks.join("\\n") + "\\n");');
    expect(source).not.toContain('if ($className === "PackedScene") {');
    expect(source).not.toContain("const $serializeText = $object.serialize_text as never as ((host: Host) => string) | undefined;");
    expect(source).not.toContain("host.fs.storeString($sceneHandle, $sceneText);");
    expect(source).toContain('set_editor_description(_host: Host, text: string): void { this.$gdSetProperty("editor_description", String(text)); }');
    expect(source).toMatch(/import \{[^}]*gdVarToStr[^}]*\} from "@gd2js\/containers";/);
  });
});

describe("P260 PackedScene resource saver compiler slices", () => {
  it("compiles external resource and subresource scene serialization helpers", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar ps = ResourceLoader.load("res://main.tscn")\n\tprint(ResourceSaver.save(ps, "res://saved.tscn"))\n\tvar loaded = ResourceLoader.load("res://saved.tscn")\n\tprint(loaded.instantiate())\n',
    );
    expect(source).toContain("const $extEntries: { key: string; type: string; path: string; id: string }[] = [];");
    expect(source).toContain("const $subEntries: { id: string; type: string; body: string }[] = [];");
    expect(source).toContain("const $resourceInfo = (value: object | number | string | boolean | null | undefined): { obj: object; cls: string; path: string } | null =>");
    expect(source).toContain("const $registerResource = ($info: { obj: object; cls: string; path: string }): string =>");
    expect(source).toContain("if ($info.path.includes(\"::\"))");
    expect(source).toContain('const $token = "SubResource(\\"" + $id + "\\")";');
    expect(source).toContain('const $token = "ExtResource(\\"" + $extId + "\\")";');
    expect(source).toContain('for (const $entry of $extEntries) $header += "[ext_resource type=\\""');
    expect(source).toContain('for (const $entry of $subEntries) $header += "[sub_resource type=\\""');
    expect(source).toContain("if ($record.instancePath !== \"\") { const $info = $resourceInfo($record.instance as never); if ($info !== null) $block += \" instance=\" + ($resourceRefs.get($info.obj) ?? \"\"); }");
    expect(source).toContain('$block += $key + " = " + $rendered + "\\n";');
  });
});

describe("P365 BitMap opaque polygon runtime compiler slices", () => {
  it("compiles BitMap opaque_to_polygons with marching squares RDP reduction and rect clipping", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar bm = BitMap.new()\n\tbm.create(Vector2i(4, 4))\n\tbm.set_bit(1, 1, true)\n\tprint(bm.opaque_to_polygons(Rect2i(0, 0, 4, 4), 1.0))\n',
    );
    expect(source).toContain('let bm: Variant = $gdGenericObjectNew("BitMap");');
    expect(source).toContain('$variantMemberCall(host, bm, "opaque_to_polygons", new GdRect2i(0, 0, 4, 4), 1.0)');
    expect(source).not.toContain("$gdBitmapPerpendicular(point: { x: number; y: number }, start: { x: number; y: number }, end: { x: number; y: number }): number {");
    expect(source).not.toContain("$gdBitmapRdp(points: { x: number; y: number }[], optimization: number): { x: number; y: number }[] {");
    expect(source).not.toContain("$gdBitmapReduce(points: { x: number; y: number }[], rect: { x: number; y: number; w: number; h: number }, epsilon: number): { x: number; y: number }[] {");
    expect(source).not.toContain("$gdBitmapMarchSquare(rect: { x: number; y: number; w: number; h: number }, start: { x: number; y: number }): { x: number; y: number }[][] {");
    expect(source).not.toContain("if (points.length < 9) return points.slice();");
    expect(source).not.toContain("const $ep = Math.max(0, Math.min(epsilon, $maxEp / 2));");
    expect(source).not.toContain("if ($last.y > $first.y && Math.hypot($last.x - $first.x, $last.y - $first.y) < $ep * 0.5) {");
    expect(source).not.toContain("if ($sv === 6 || $sv === 9) {");
    expect(source).not.toContain("switch ($sv) {");
    expect(source).not.toContain("return [$points].concat($extra);");
    expect(source).not.toContain("if ($count > 2 * (this.bitmapWidth * this.bitmapHeight + 1)) return [];");
    expect(source).not.toContain("$reduced = this.$gdBitmapReduce($polygon, $r, epsilon);");
  });
});

describe("P364 GPU particle runtime compiler slices", () => {
  it("compiles GPUParticles2D and GPUParticles3D specializations properties methods draw passes skin materials trails and constants", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar p = GPUParticles2D.new()\n\tp.amount = 12\n\tp.visibility_rect = Rect2(1, 2, 3, 4)\n\tp.sub_emitter = NodePath("Other/Particles")\n\tp.set_amount_ratio(0.5)\n\tp.set_process_material(ParticleProcessMaterial.new())\n\tp.restart(true)\n\tprint(p.amount, p.get_visibility_rect(), p.get_sub_emitter(), p.capture_rect(), GPUParticles2D.EMIT_FLAG_COLOR)\n\tvar q = GPUParticles3D.new()\n\tq.visibility_aabb = AABB(Vector3(-4, -4, -4), Vector3(8, 8, 8))\n\tq.draw_passes = 3\n\tq.set_draw_pass_mesh(1, BoxMesh.new())\n\tq.set_draw_pass_mesh(0, BoxMesh.new())\n\tq.set_skin(Skin.new())\n\tq.emit_particle(Transform3D(), Vector3(1, 2, 3), Color(1, 0, 0, 1), Color(1, 1, 1, 1), GPUParticles3D.EMIT_FLAG_POSITION)\n\tprint(q.capture_aabb(), q.get_draw_passes(), q.get_draw_pass_mesh(0) != null)\n',
    );
    expect(source).toContain("class $GdGPUParticles2D extends $GdNode2D {");
    expect(source).toContain('$name === "GPUParticles2D" ? new $GdGPUParticles2D("", $name, "")');
    expect(source).toContain('let p: Variant = $gdSceneNodeNew("GPUParticles2D");');
    expect(source).toContain("function $gdGpu2DParticlesNextSeed(): number {");
    expect(source).toContain("if (!keepSeed && !this.cpuUseFixedSeed) {");
    expect(source).toContain("set_visibility_rect(_host: Host, rect:");
    expect(source).toContain("get_visibility_rect(_host: Host): GdRect2");
    expect(source).toContain("capture_rect(_host: Host): GdRect2 { return new GdRect2(0, 0, 0, 0); }");
    expect(source).toContain("set_sub_emitter(_host: Host, path:");
    expect(source).toContain("get_sub_emitter(_host: Host): Variant");
    expect(source).toContain("set_process_material(_host: Host, material:");
    expect(source).toContain("set_trail_lifetime(_host: Host, secs: number): void {");
    expect(source).toContain("$gdGpu2DRect2(value: object");
    expect(source).toContain("void $gdGpu2DParticlesNextSeed;");
    expect(source).toContain("class $GdGPUParticles3D extends $GdSceneNode {");
    expect(source).toContain('$name === "GPUParticles3D" ? new $GdGPUParticles3D("", $name, "")');
    expect(source).toContain('let q: Variant = $gdSceneNodeNew("GPUParticles3D");');
    expect(source).toContain("function $gdGpu3DParticlesNextSeed(): number {");
    expect(source).toContain("set_visibility_aabb(_host: Host, aabb:");
    expect(source).toContain("capture_aabb(_host: Host): GdAABB { return new GdAABB(); }");
    expect(source).toContain("set_draw_passes(_host: Host, passes: number): void {");
    expect(source).toContain("set_draw_pass_mesh(_host: Host, pass: number, mesh:");
    expect(source).toContain("get_draw_pass_mesh(_host: Host, pass: number): object | null");
    expect(source).toContain("set_skin(_host: Host, skin:");
    expect(source).toContain("get_skin(_host: Host): object | null");
    expect(source).toContain("set_transform_align(_host: Host, align: number): void");
    expect(source).toContain("void $gdGpu3DParticlesNextSeed;");
    expect(source).not.toContain("class GdAABB {");
    expect(source).toContain('variantMemberWrite(p, "amount", variantInt(12));');
    expect(source).toContain('variantMemberWrite(p, "visibility_rect", ({ kind: "rect2" as const, value: new GdRect2(1, 2, 3, 4) }));');
    expect(source).toContain('variantMemberWrite(p, "sub_emitter", ({ kind: "string" as const, value: "Other/Particles", $stringKind: "nodePath" } as never));');
    expect(source).toContain('$variantMemberCall(host, p, "set_amount_ratio", 0.5);');
    expect(source).toContain('$variantMemberCall(host, p, "set_process_material", $gdGenericObjectNew("ParticleProcessMaterial"));');
    expect(source).toContain('$variantMemberCall(host, p, "restart", true);');
    expect(source).toContain('$variantMemberCall(host, q, "set_draw_pass_mesh", 1, $gdGenericObjectNew("BoxMesh"));');
    expect(source).toContain('$variantMemberCall(host, q, "set_skin", $gdGenericObjectNew("Skin"));');
    expect(source).toContain('$variantMemberCall(host, q, "emit_particle", new GdTransform3D()');
  });
});

describe("P363 CPUParticles3D runtime compiler slices", () => {
  it("compiles CPUParticles3D node specialization AABB mesh properties methods parameters flags signals and constants", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar p = CPUParticles3D.new()\n\tp.amount = 12\n\tp.direction = Vector3(3, 4, 5)\n\tp.visibility_aabb = AABB(Vector3(1, 2, 3), Vector3(4, 5, 6))\n\tp.emission_points = PackedVector3Array([Vector3(1, 2, 3)])\n\tp.emission_colors = PackedColorArray([Color(1, 0, 0, 1)])\n\tp.set_param_min(CPUParticles3D.PARAM_SCALE, 0.5)\n\tp.set_particle_flag(CPUParticles3D.PARTICLE_FLAG_ROTATE_Y, true)\n\tp.restart(true)\n\tprint(p.amount, p.capture_aabb(), p.get_direction(), p.scale_amount_min, p.get_param_curve(8) == null, p.seed)\n',
    );
    expect(source).toContain("class $GdCPUParticles3D extends $GdSceneNode {");
    expect(source).toContain('$name === "CPUParticles3D" ? new $GdCPUParticles3D("", $name, "")');
    expect(source).toContain('let p: Variant = $gdSceneNodeNew("CPUParticles3D");');
    expect(source).toContain("const $gdCpu3DParamMinProps:");
    expect(source).toContain("const $gdCpu3DParamMaxProps:");
    expect(source).toContain("const $gdCpu3DParamCurveProps:");
    expect(source).not.toContain("class GdAABB {");
    expect(source).toContain("set_visibility_aabb(_host: Host, aabb:");
    expect(source).toContain("get_visibility_aabb(_host: Host): GdAABB");
    expect(source).toContain("capture_aabb(_host: Host): GdAABB { return new GdAABB(); }");
    expect(source).toContain("set_mesh(_host: Host, mesh:");
    expect(source).toContain("get_mesh(_host: Host): object | null");
    expect(source).toContain("set_flatness(_host: Host, amount: number): void");
    expect(source).toContain("set_emission_points(_host: Host, array:");
    expect(source).toContain("get_emission_box_extents(_host: Host): GdVector3");
    expect(source).toContain("get_emission_colors(_host: Host): GdPackedColorArray");
    expect(source).toContain("set_particle_flag(_host: Host, flag: number, enable: boolean): void {");
    expect(source).toContain("void $gdCpu3DParticlesNextSeed;");
    expect(source).toContain("void $gdCpu3DParamMinProps;");
    expect(source).toContain("void $gdCpu3DParamMaxProps;");
    expect(source).toContain("void $gdCpu3DParamCurveProps;");
    expect(source).toContain('variantMemberWrite(p, "amount", variantInt(12));');
    expect(source).toContain('variantMemberWrite(p, "direction", ({ kind: "vector3" as const, value: new GdVector3(3, 4, 5) }));');
    expect(source).toContain('variantMemberWrite(p, "visibility_aabb", ({ kind: "json", printValue: (new GdAABB(new GdVector3(1, 2, 3), new GdVector3(4, 5, 6))).toPrintString(), jsonValue: "null", rawValue: null, $variantType: "aabb", $typeCode: 16, $mathValue: new GdAABB(new GdVector3(1, 2, 3), new GdVector3(4, 5, 6)) } as never));');
    expect(source).toContain('variantMemberWrite(p, "emission_points", ({ kind: "packed" as const, packedKind: "vector3", value: new GdPackedVector3Array([new GdVector3(1, 2, 3)]) }));');
    expect(source).toContain('variantMemberWrite(p, "emission_colors", ({ kind: "packed" as const, packedKind: "color", value: new GdPackedColorArray([new GdColor(1, 0, 0, 1)]) }));');
    expect(source).toContain('$variantMemberCall(host, p, "set_param_min", 8, 0.5);');
    expect(source).toContain('$variantMemberCall(host, p, "set_particle_flag", 1, true);');
    expect(source).toContain('$variantMemberCall(host, p, "restart", true);');
    expect(source).toContain('$variantMemberCall(host, p, "capture_aabb")');
  });
});

describe("P362 CPUParticles2D runtime compiler slices", () => {
  it("compiles CPUParticles2D node specialization properties methods parameters flags signals and constants", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar p = CPUParticles2D.new()\n\tp.amount = 12\n\tp.direction = Vector2(3, 4)\n\tp.particle_flag_align_y = true\n\tp.emission_points = PackedVector2Array([Vector2(1, 2)])\n\tp.set_param_min(CPUParticles2D.PARAM_SCALE, 0.5)\n\tp.set_particle_flag(CPUParticles2D.PARTICLE_FLAG_ALIGN_Y_TO_VELOCITY, true)\n\tp.restart(true)\n\tprint(p.amount, p.get_amount(), p.direction, p.scale_amount_min, p.get_param_curve(8) == null, p.seed)\n',
    );
    expect(source).toContain("class $GdCPUParticles2D extends $GdNode2D {");
    expect(source).toContain('$name === "CPUParticles2D" ? new $GdCPUParticles2D("", $name, "")');
    expect(source).toContain('let p: Variant = $gdSceneNodeNew("CPUParticles2D");');
    expect(source).toContain("const $gdCpuParamMinProps:");
    expect(source).toContain("const $gdCpuParamMaxProps:");
    expect(source).toContain("const $gdCpuParamCurveProps:");
    expect(source).toContain("set_emitting(_host: Host, emitting: boolean): void");
    expect(source).toContain("set_amount(_host: Host, amount: number): void {");
    expect(source).toContain("if ($value <= 0) return;");
    expect(source).toContain("set_lifetime(_host: Host, secs: number): void {");
    expect(source).toContain("set_lifetime_randomness(_host: Host, random: number): void { this.cpuLifetimeRandomness = $gdNode2DNumber(random); }");
    expect(source).toContain("restart(_host: Host, keepSeed: boolean = false): void {");
    expect(source).toContain("if (!keepSeed && !this.cpuUseFixedSeed) {");
    expect(source).toContain("set_param_min(_host: Host, param: number, value: number): void {");
    expect(source).toContain("$gdCpuSetParamMin(index: number, value: number): void {");
    expect(source).toContain("set_emission_points(_host: Host, array:");
    expect(source).toContain("get_emission_colors(_host: Host): GdPackedColorArray");
    expect(source).toContain("set_particle_flag(_host: Host, flag: number, enable: boolean): void {");
    expect(source).toContain("get_gravity(_host: Host): GdVector2 { return this.cpuGravity.copy(); }");
    expect(source).toContain("override $gdClassSignals(): string[] {");
    expect(source).toContain('return ["finished"];');
    expect(source).toContain("override duplicate(_host: Host, flags: number = 15): $GdSceneNode {");
    expect(source).toContain("void $gdCpuParticlesNextSeed;");
    expect(source).toContain("void $gdCpuParamMinProps;");
    expect(source).toContain("void $gdCpuParamMaxProps;");
    expect(source).toContain("void $gdCpuParamCurveProps;");
    expect(source).toContain('variantMemberWrite(p, "amount", variantInt(12));');
    expect(source).toContain('variantMemberWrite(p, "direction", ({ kind: "vector2" as const, value: new GdVector2(3, 4) }));');
    expect(source).toContain('variantMemberWrite(p, "particle_flag_align_y", variantBool(true));');
    expect(source).toContain('variantMemberWrite(p, "emission_points", ({ kind: "packed" as const, packedKind: "vector2", value: new GdPackedVector2Array([new GdVector2(1, 2)]) }));');
    expect(source).toContain('$variantMemberCall(host, p, "set_param_min", 8, 0.5);');
    expect(source).toContain('$variantMemberCall(host, p, "set_particle_flag", 0, true);');
    expect(source).toContain('$variantMemberCall(host, p, "restart", true);');
    expect(source).toContain('$variantMemberCall(host, p, "get_param_curve", 8)');
  });
});

describe("P361 particle process material runtime compiler slices", () => {
  it("compiles ParticleProcessMaterial defaults properties parameter vector clamping curves flags and constants", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar pm = ParticleProcessMaterial.new()\n\tpm.set_direction(Vector3(0, -1, 0))\n\tpm.set_param(ParticleProcessMaterial.PARAM_SCALE, Vector2(0.5, 2.0))\n\tpm.set_param_min(8, 0.25)\n\tpm.set_param_max(8, 3.5)\n\tpm.set_param_texture(8, CurveTexture.new())\n\tpm.set_particle_flag(ParticleProcessMaterial.PARTICLE_FLAG_ALIGN_Y_TO_VELOCITY, true)\n\tpm.initial_velocity_min = 1.5\n\tpm.turbulence_enabled = true\n\tprint(pm.direction, pm.get_param(1), pm.get_particle_flag(0), pm.get_collision_mode(), ParticleProcessMaterial.EMISSION_SHAPE_SPHERE)\n',
    );
    expect(source).not.toContain("class GdParticleProcessMaterial extends GdMaterial {");
    expect(source).not.toContain("const gdParticleDefaults:");
    expect(source).not.toContain("const gdParticleKinds:");
    expect(source).not.toContain("const gdParticleParamProps:");
    expect(source).not.toContain("const gdParticleParamCurves:");
    expect(source).not.toContain("const gdParticleVectorProps:");
    expect(source).not.toContain("const gdParticleFlagProps:");
    expect(source).toContain('$name === "ParticleProcessMaterial" ? new GdParticleProcessMaterial($name)');
    expect(source).toContain('let pm: Variant = $gdGenericObjectNew("ParticleProcessMaterial");');
    expect(source).not.toContain("set_direction(_host: Host, value: object | number | string | boolean | null | undefined): void { this.$gdParticleSetProp(\"direction\", value); }");
    expect(source).not.toContain("get_direction(_host: Host): Variant { return this.$gdParticleGet(\"direction\"); }");
    expect(source).not.toContain("set_turbulence_enabled(_host: Host, value: object | number | string | boolean | null | undefined): void { this.$gdParticleSetProp(\"turbulence_enabled\", value); }");
    expect(source).not.toContain("get_collision_mode(_host: Host): Variant { return this.$gdParticleGet(\"collision_mode\"); }");
    expect(source).not.toContain("set_param(_host: Host, param: number, value: object | number | string | boolean | null | undefined): void {");
    expect(source).not.toContain("get_param(_host: Host, param: number): Variant {");
    expect(source).not.toContain("set_param_min(_host: Host, param: number, value: number): void {");
    expect(source).not.toContain("set_param_max(_host: Host, param: number, value: number): void {");
    expect(source).not.toContain("set_param_texture(_host: Host, param: number, texture: object | number | string | boolean | null | undefined): void {");
    expect(source).not.toContain("get_param_texture(_host: Host, param: number): Variant {");
    expect(source).not.toContain("set_particle_flag(_host: Host, flag: number, enable: boolean): void {");
    expect(source).not.toContain("get_particle_flag(_host: Host, flag: number): Variant {");
    expect(source).not.toContain("$gdParticleWritePair(base: string, minValue: number, maxValue: number): void {");
    expect(source).not.toContain("$gdParticleSetProp(prop: string, value: object | number | string | boolean | null | undefined): void {");
    expect(source).not.toContain("particleParam12Min: number = 0.0;");
    expect(source).toContain('$variantMemberCall(host, pm, "set_direction", new GdVector3(0, (-1), 0));');
    expect(source).toContain('$variantMemberCall(host, pm, "set_param", 8, new GdVector2(0.5, 2.0));');
    expect(source).toContain('$variantMemberCall(host, pm, "set_param_min", 8, 0.25);');
    expect(source).toContain('$variantMemberCall(host, pm, "set_param_max", 8, 3.5);');
    expect(source).toContain('$variantMemberCall(host, pm, "set_param_texture", 8, gdTextureClassNew("CurveTexture"));');
    expect(source).toContain('$variantMemberCall(host, pm, "set_particle_flag", 0, true);');
    expect(source).toContain('variantMemberWrite(pm, "initial_velocity_min", variantFloat(1.5));');
    expect(source).toContain('variantMemberWrite(pm, "turbulence_enabled", variantBool(true));');
    expect(source).not.toContain("void gdParticleDefaults;");
    expect(source).not.toContain("void gdParticleKinds;");
    expect(source).not.toContain("void gdParticleParamProps;");
    expect(source).not.toContain("void gdParticleParamCurves;");
    expect(source).not.toContain("void gdParticleVectorProps;");
    expect(source).not.toContain("void gdParticleFlagProps;");
  });
});

describe("P360 material resource runtime compiler slices", () => {
  it("compiles Material ShaderMaterial BaseMaterial3D StandardMaterial3D ORMMaterial3D and CanvasItemMaterial with property and method semantics", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar m = Material.new()\n\tm.render_priority = 5\n\tvar sm = ShaderMaterial.new()\n\tsm.set_shader_parameter("foo", 5.0)\n\tvar std = StandardMaterial3D.new()\n\tstd.set_albedo(Color(1, 0, 0, 1))\n\tstd.set_flag(StandardMaterial3D.FLAG_USE_POINT_SIZE, true)\n\tstd.texture_filter = StandardMaterial3D.TEXTURE_FILTER_NEAREST\n\tstd.set_texture(StandardMaterial3D.TEXTURE_ALBEDO, ImageTexture.new())\n\tvar cim = CanvasItemMaterial.new()\n\tcim.blend_mode = CanvasItemMaterial.BLEND_MODE_ADD\n\tprint(m.render_priority, sm.get_shader_parameter("foo"), std.get_albedo(), std.albedo_color, std.get_flag(3), std.texture_filter, std.get_texture(0) != null, cim.blend_mode)\n',
    );
    expect(source).not.toContain("class GdMaterial extends GdGenericObject {");
    expect(source).not.toContain("class GdShaderMaterial extends GdMaterial {");
    expect(source).not.toContain("class GdCanvasItemMaterial extends GdMaterial {");
    expect(source).not.toContain("class GdBaseMaterial3D extends GdMaterial {");
    expect(source).toContain('$name === "Material" ? new GdMaterial($name)');
    expect(source).toContain('$name === "ShaderMaterial" ? new GdShaderMaterial($name)');
    expect(source).toContain('$name === "CanvasItemMaterial" ? new GdCanvasItemMaterial($name)');
    expect(source).toContain('$name === "StandardMaterial3D" ? new GdBaseMaterial3D($name)');
    expect(source).toContain('$name === "ORMMaterial3D" ? new GdBaseMaterial3D($name)');
    expect(source).not.toContain("const gdBaseMaterialDefaults:");
    expect(source).not.toContain("const gdBaseMaterialKinds:");
    expect(source).not.toContain("set_albedo(_host: Host, value: object | number | string | boolean | null | undefined): void { this.$gdBaseMaterialSet(\"albedo_color\", value); }");
    expect(source).not.toContain("get_albedo(_host: Host): Variant { return this.$gdBaseMaterialGet(\"albedo_color\"); }");
    expect(source).not.toContain("set_flag(_host: Host, flag: number, enable: boolean): void {");
    expect(source).not.toContain("set_feature(_host: Host, feature: number, enable: boolean): void {");
    expect(source).not.toContain("set_texture(_host: Host, param: number, texture: object | number | string | boolean | null | undefined): void {");
    expect(source).not.toContain("set_shader_parameter(_host: Host, paramArg: object | number | string | boolean | null | undefined, valueArg: object | number | string | boolean | null | undefined): void {");
    expect(source).not.toContain("get_shader_parameter(_host: Host, paramArg: object | number | string | boolean | null | undefined): Variant {");
    expect(source).not.toContain("set_render_priority(_host: Host, value: object | number | string | boolean | null | undefined): void {");
    expect(source).not.toContain("set_blend_mode(_host: Host, value: number): void { this.cimBlendMode = Math.trunc(Number(value ?? 0)); }");
    expect(source).toContain('let sm: Variant = $gdGenericObjectNew("ShaderMaterial");');
    expect(source).toContain('$variantMemberCall(host, sm, "set_shader_parameter", variantString("foo"), variantFloat(5.0));');
    expect(source).toContain('$variantMemberCall(host, std, "set_albedo", new GdColor(1, 0, 0, 1));');
    expect(source).toContain('$variantMemberCall(host, std, "set_flag", 3, true);');
    expect(source).toContain('variantMemberWrite(std, "texture_filter", variantInt(0));');
  });
});

describe("P359 physics test motion runtime compiler slices", () => {
  it("compiles dedicated physics test motion parameter and result classes with excludes transforms properties and 3D indexed queries", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar p2 = PhysicsTestMotionParameters2D.new()\n\tp2.set_from(Transform2D(0.5, Vector2(2, 3)))\n\tp2.set_motion(Vector2(0.5, 0.75))\n\tp2.set_margin(0.6)\n\tp2.set_exclude_bodies([rid_from_int64(4)])\n\tp2.set_exclude_objects([2001])\n\tvar r2 = PhysicsTestMotionResult2D.new()\n\tvar p3 = PhysicsTestMotionParameters3D.new()\n\tp3.max_collisions = 5\n\tvar r3 = PhysicsTestMotionResult3D.new()\n\tprint(p2.get_from(), p2.get_motion(), p2.get_margin(), p2.get_exclude_bodies(), p2.get_exclude_objects(), r2.get_travel(), r2.get_collider_rid(), r3.get_collision_count(), p3.get_max_collisions())\n',
    );
    expect(source).not.toContain("class GdPhysicsTestMotionParameters extends GdGenericObject {");
    expect(source).not.toContain("class GdPhysicsTestMotionResult extends GdGenericObject {");
    expect(source).toContain('$name === "PhysicsTestMotionParameters2D" ? new GdPhysicsTestMotionParameters($name)');
    expect(source).toContain('$name === "PhysicsTestMotionParameters3D" ? new GdPhysicsTestMotionParameters($name)');
    expect(source).toContain('$name === "PhysicsTestMotionResult2D" ? new GdPhysicsTestMotionResult($name)');
    expect(source).toContain('$name === "PhysicsTestMotionResult3D" ? new GdPhysicsTestMotionResult($name)');
    expect(source).toContain('let p2: Variant = $gdGenericObjectNew("PhysicsTestMotionParameters2D");');
    expect(source).toContain('let r3: Variant = $gdGenericObjectNew("PhysicsTestMotionResult3D");');
    expect(source).not.toContain("set_from(_host: Host, value: object | number | string | boolean | null | undefined): void {");
    expect(source).not.toContain("set_exclude_bodies(_host: Host, value: object | number | string | boolean | null | undefined): void {");
    expect(source).not.toContain("get_exclude_objects(_host: Host): GdArray {");
    expect(source).not.toContain("set_max_collisions(_host: Host, value: number): void {");
    expect(source).not.toContain("$gdTmRidList(value: object | number | string | boolean | null | undefined): number[] {");
    expect(source).not.toContain("get_travel(_host: Host): object { return this.$gdTrZeroVector(); }");
    expect(source).not.toContain("get_collider_rid(_host: Host, collisionIndex: number = 0): Variant { void collisionIndex; return this.$gdTrRidZero(); }");
    expect(source).not.toContain("get_collision_count(_host: Host): number { return 0; }");
    expect(source).not.toContain("this.tmMargin = this.$gdTm2D() ? Math.fround(0.08) : Math.fround(0.001);");
    expect(source).toContain('$variantMemberCall(host, p2, "set_from", new GdTransform2D(0.5, new GdVector2(2, 3)));');
    expect(source).toContain('$variantMemberCall(host, p2, "set_exclude_bodies", new GdArray([gdRidFromInt64(4)], "Variant"));');
    expect(source).toContain('$variantMemberCall(host, p2, "set_exclude_objects", new GdArray([2001], "int"));');
  });
});

describe("P358 physics point and shape query runtime compiler slices", () => {
  it("compiles dedicated physics point and shape query parameter classes with RID excludes transforms and properties", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar q = PhysicsPointQueryParameters2D.new()\n\tq.set_position(Vector2(1, 2))\n\tq.set_exclude([rid_from_int64(5)])\n\tq.set_collide_with_areas(true)\n\tvar q3 = PhysicsPointQueryParameters3D.new()\n\tq3.position = Vector3(1, 2, 3)\n\tvar s = PhysicsShapeQueryParameters2D.new()\n\ts.set_shape(RectangleShape2D.new())\n\ts.set_shape_rid(rid_from_int64(3))\n\ts.set_transform(Transform2D(0.5, Vector2(2, 3)))\n\ts.set_motion(Vector2(0.5, 0.75))\n\ts.set_margin(0.6)\n\tvar s3 = PhysicsShapeQueryParameters3D.new()\n\ts3.transform = Transform3D(Basis(), Vector3(1, 2, 3))\n\tprint(q.get_position(), q.get_exclude(), q.is_collide_with_areas_enabled(), q3.position, s.get_shape() == null, s.get_shape_rid(), s.get_transform(), s.get_motion(), s.get_margin(), s3.transform)\n',
    );
    expect(source).not.toContain("class GdPhysicsQueryData extends GdGenericObject {");
    expect(source).not.toContain("class GdPhysicsPointQueryParameters extends GdPhysicsQueryData {");
    expect(source).not.toContain("class GdPhysicsShapeQueryParameters extends GdPhysicsQueryData {");
    expect(source).toContain('$name === "PhysicsPointQueryParameters2D" ? new GdPhysicsPointQueryParameters($name)');
    expect(source).toContain('$name === "PhysicsPointQueryParameters3D" ? new GdPhysicsPointQueryParameters($name)');
    expect(source).toContain('$name === "PhysicsShapeQueryParameters2D" ? new GdPhysicsShapeQueryParameters($name)');
    expect(source).toContain('$name === "PhysicsShapeQueryParameters3D" ? new GdPhysicsShapeQueryParameters($name)');
    expect(source).toContain('let q: Variant = $gdGenericObjectNew("PhysicsPointQueryParameters2D");');
    expect(source).toContain('let s: Variant = $gdGenericObjectNew("PhysicsShapeQueryParameters2D");');
    expect(source).not.toContain("class GdTransform2D {");
    expect(source).not.toContain("class GdTransform3D {");
    expect(source).not.toContain("set_position(_host: Host, value: object | number | string | boolean | null | undefined): void {");
    expect(source).not.toContain("set_canvas_instance_id(_host: Host, value: number): void {");
    expect(source).not.toContain("set_shape(host: Host, value: object | number | string | boolean | null | undefined): void {");
    expect(source).not.toContain("set_shape_rid(_host: Host, value: object | number | string | boolean | null | undefined): void {");
    expect(source).not.toContain("set_transform(_host: Host, value: object | number | string | boolean | null | undefined): void {");
    expect(source).not.toContain("set_motion(_host: Host, value: object | number | string | boolean | null | undefined): void {");
    expect(source).not.toContain("set_margin(_host: Host, value: number): void {");
    expect(source).toContain('$variantMemberCall(host, q, "set_exclude", new GdArray([gdRidFromInt64(5)], "Variant"));');
    expect(source).toContain('$variantMemberCall(host, s, "set_transform", new GdTransform2D(0.5, new GdVector2(2, 3)));');
    expect(source).toContain('$variantMemberCall(host, s, "set_margin", 0.6);');
  });
});

describe("P357 navigation path query runtime compiler slices", () => {
  it("compiles dedicated NavigationPathQuery parameter and result classes with RID arrays constants and properties", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar p2 = NavigationPathQueryParameters2D.new()\n\tp2.set_map(rid_from_int64(42))\n\tp2.set_included_regions([rid_from_int64(1)])\n\tp2.set_start_position(Vector2(1.0, 2.0))\n\tp2.set_simplify_epsilon(0.6)\n\tp2.set_metadata_flags(NavigationPathQueryParameters2D.PATH_METADATA_INCLUDE_ALL)\n\tvar r2 = NavigationPathQueryResult2D.new()\n\tr2.set_path(PackedVector2Array([Vector2(0, 0), Vector2(1, 1)]))\n\tr2.set_path_rids([rid_from_int64(3)])\n\tr2.set_path_owner_ids(PackedInt64Array([10000000000]))\n\tr2.reset()\n\tprint(p2.map, p2.included_regions, p2.start_position, p2.simplify_epsilon, r2.path, r2.path_rids, r2.path_owner_ids, r2.path_length, NavigationPathQueryResult2D.PATH_SEGMENT_TYPE_LINK)\n',
    );
    expect(source).not.toContain("class GdNavigationPathQueryParameters extends GdGenericObject {");
    expect(source).not.toContain("class GdNavigationPathQueryResult {");
    expect(source).toContain('$name === "NavigationPathQueryParameters2D" ? new GdNavigationPathQueryParameters($name)');
    expect(source).toContain('$name === "NavigationPathQueryParameters3D" ? new GdNavigationPathQueryParameters($name)');
    expect(source).toContain('$name === "NavigationPathQueryResult2D" ? new GdNavigationPathQueryResult($name)');
    expect(source).toContain('$name === "NavigationPathQueryResult3D" ? new GdNavigationPathQueryResult($name)');
    expect(source).toContain('let p2: Variant = $gdGenericObjectNew("NavigationPathQueryParameters2D");');
    expect(source).toContain('let r2: Variant = $gdGenericObjectNew("NavigationPathQueryResult2D");');
    expect(source).not.toContain("set_map(_host: Host, mapArg: object | number | string | boolean | null | undefined): void {");
    expect(source).not.toContain("get_start_position(_host: Host): object {");
    expect(source).not.toContain("set_path(_host: Host, pathArg: object | number | string | boolean | null | undefined): void {");
    expect(source).not.toContain("set_path_owner_ids(_host: Host, idsArg: object | number | string | boolean | null | undefined): void {");
    expect(source).not.toContain("get_path_owner_ids(_host: Host): GdPackedInt64Array {");
    expect(source).not.toContain("reset(_host: Host): void {");
    expect(source).toContain('$variantMemberCall(host, p2, "set_map", gdRidFromInt64(42));');
    expect(source).toContain('$variantMemberCall(host, p2, "set_metadata_flags", 7);');
    expect(source).toContain('$variantMemberCall(host, r2, "set_path", new GdPackedVector2Array([new GdVector2(0, 0), new GdVector2(1, 1)]));');
    expect(source).toContain('$variantMemberCall(host, r2, "reset");');
    expect(source).not.toContain('if ($meta.$variantType === "rid") return value as never as object;');
  });
});

describe("P356 navigation resource runtime compiler slices", () => {
  it("compiles dedicated NavigationPolygon and NavigationMesh runtime geometry masks AABB properties and constants", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar np = NavigationPolygon.new()\n\tnp.set_cell_size(0.5)\n\tnp.add_outline(PackedVector2Array([Vector2(0, 0), Vector2(4, 0), Vector2(4, 4), Vector2(0, 4)]))\n\tnp.make_polygons_from_outlines()\n\tnp.set_parsed_collision_mask_value(2, false)\n\tvar nm = np.get_navigation_mesh()\n\tvar nm2 = NavigationMesh.new()\n\tnm2.set_vertices(PackedVector3Array([Vector3(0, 0, 0), Vector3(1, 0, 0), Vector3(0, 0, 1)]))\n\tnm2.add_polygon(PackedInt32Array([0, 1, 2]))\n\tnm2.set_collision_mask_value(2, false)\n\tnm2.set_filter_baking_aabb(AABB(Vector3(0, 0, 0), Vector3(1, 2, 3)))\n\tnm2.set_agent_radius(0.6)\n\tnm2.set_sample_partition_type(NavigationMesh.SAMPLE_PARTITION_LAYERS)\n\tnp.set_sample_partition_type(NavigationPolygon.SAMPLE_PARTITION_TRIANGULATE)\n\tprint(np.vertices, np.polygons, np.outlines, np.agent_radius, nm.get_class(), nm2.get_agent_radius(), NavigationMesh.SOURCE_GEOMETRY_GROUPS_EXPLICIT)\n',
    );
    expect(source).not.toContain("class GdAABB {");
    expect(source).not.toContain("class GdNavigationData extends GdGenericObject {");
    expect(source).not.toContain("class GdNavigationPolygon extends GdNavigationData {");
    expect(source).not.toContain("class GdNavigationMesh extends GdNavigationData {");
    expect(source).toContain('$name === "NavigationPolygon" ? new GdNavigationPolygon($name)');
    expect(source).toContain('$name === "NavigationMesh" ? new GdNavigationMesh($name)');
    expect(source).toContain('let np: Variant = $gdGenericObjectNew("NavigationPolygon");');
    expect(source).toContain('let nm2: Variant = $gdGenericObjectNew("NavigationMesh");');
    expect(source).not.toContain("get_navigation_mesh(_host: Host): Variant {");
    expect(source).not.toContain("make_polygons_from_outlines(_host: Host): void {");
    expect(source).not.toContain("add_outline_at_index(_host: Host, outlineArg: object | number | string | boolean | null | undefined, indexArg: number): void {");
    expect(source).not.toContain("_set_outlines(_host: Host, outlinesArg: object | number | string | boolean | null | undefined): void {");
    expect(source).not.toContain("set_parsed_collision_mask_value(_host: Host, layerNumber: number, value: boolean): void {");
    expect(source).not.toContain("set_collision_mask_value(_host: Host, layerNumber: number, value: boolean): void {");
    expect(source).not.toContain("set_filter_baking_aabb(_host: Host, value: object | number | string | boolean | null | undefined): void {");
    expect(source).not.toContain("override $gdCreateCopy(): GdGenericObject { return new GdNavigationPolygon(this.className); }");
    expect(source).not.toContain("override $gdCreateCopy(): GdGenericObject { return new GdNavigationMesh(this.className); }");
    expect(source).toContain('$variantMemberCall(host, np, "make_polygons_from_outlines");');
    expect(source).toContain('$variantMemberCall(host, np, "set_sample_partition_type", 1);');
    expect(source).toContain('$variantMemberCall(host, nm2, "set_sample_partition_type", 2);');
    expect(source).toContain('$variantMemberCall(host, nm2, "set_filter_baking_aabb", new GdAABB(new GdVector3(0, 0, 0), new GdVector3(1, 2, 3)));');
  });
});

describe("P355 BitMap runtime compiler slices", () => {
  it("compiles dedicated BitMap bit operations image conversion resizing grow mask and polygons", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar bm = BitMap.new()\n\tbm.create(Vector2i(4, 3))\n\tbm.set_bitv(Vector2i(1, 1), true)\n\tbm.set_bit(1, 0, false)\n\tbm.set_bit_rect(Rect2i(0, 0, 2, 2), true)\n\tvar img = bm.convert_to_image()\n\tvar alpha = Image.create(2, 1, false, Image.FORMAT_RGBA8)\n\tbm.create_from_image_alpha(alpha, 0.25)\n\tbm.resize(Vector2i(6, 5))\n\tbm.grow_mask(1, Rect2i(0, 0, 6, 5))\n\tvar polys = bm.opaque_to_polygons(Rect2i(0, 0, 6, 5), 0.0)\n\tprint(bm.get_true_bit_count(), bm.get_size(), bm.get_bitv(Vector2i(1, 1)), bm.data, bm._get_data(), img.get_pixel(0, 0), polys.size())\n',
    );
    expect(source).not.toContain("class GdBitMap extends GdGenericObject {");
    expect(source).toContain('$name === "BitMap" ? new GdBitMap($name)');
    expect(source).toContain('let bm: Variant = $gdGenericObjectNew("BitMap");');
    expect(source).not.toContain("class GdImage extends GdTextureBase {");
    expect(source).not.toContain("create(_host: Host, sizeArg: object | number | string | boolean | null | undefined): void {");
    expect(source).not.toContain("create_from_image_alpha(_host: Host, imageArg: object | number | string | boolean | null | undefined, thresholdArg: number = 0.1): void {");
    expect(source).not.toContain("set_bitv(_host: Host, positionArg: object | number | string | boolean | null | undefined, bit: boolean): void {");
    expect(source).not.toContain("get_bitv(_host: Host, positionArg: object | number | string | boolean | null | undefined): boolean {");
    expect(source).not.toContain("set_bit_rect(_host: Host, rectArg: object | number | string | boolean | null | undefined, bit: boolean): void {");
    expect(source).not.toContain("get_true_bit_count(_host: Host): number {");
    expect(source).not.toContain("resize(_host: Host, sizeArg: object | number | string | boolean | null | undefined): void {");
    expect(source).not.toContain("_set_data(_host: Host, data: object | number | string | boolean | null | undefined): void {");
    expect(source).not.toContain("_get_data(_host: Host): Variant {");
    expect(source).not.toContain("grow_mask(_host: Host, pixelsArg: number, rectArg: object | number | string | boolean | null | undefined): void {");
    expect(source).not.toContain("convert_to_image(_host: Host): Variant {");
    expect(source).not.toContain("opaque_to_polygons(_host: Host, rectArg: object | number | string | boolean | null | undefined, epsilonArg: number = 2.0): GdArray {");
    expect(source).not.toContain("$gdBitmapPolygons(rect: { x: number; y: number; w: number; h: number }, epsilon: number): GdArray {");
    expect(source).not.toContain('if (name === "data") return this.$gdBitmapDataDictionary();');
    expect(source).not.toContain("override duplicate(_host: Host, subresources: boolean = false): object {");
    expect(source).toContain('$variantMemberCall(host, bm, "set_bitv", new GdVector2i(1, 1), true);');
    expect(source).toContain('$variantMemberCall(host, bm, "resize", new GdVector2i(6, 5));');
    expect(source).toContain('$variantMemberCall(host, bm, "opaque_to_polygons", new GdRect2i(0, 0, 6, 5), 0.0);');
  });
});

describe("P354 SpriteFrames runtime compiler slices", () => {
  it("compiles dedicated SpriteFrames animation frames animations property duplicate and dict member access", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar sf = SpriteFrames.new()\n\tsf.add_animation("walk")\n\tsf.add_frame("walk", ImageTexture.new(), 1.5, 0)\n\tsf.set_animation_loop("walk", false)\n\tsf.duplicate_animation("walk", "run")\n\tvar anims = sf.animations\n\tanims[0].speed = 8.0\n\tsf.animations = anims\n\tprint(anims[0].speed, sf.get_animation_names(), sf.get_frame_duration("walk", 0), sf.get_frame_texture("walk", 0) == null)\n',
    );
    expect(source).not.toContain("class GdSpriteFrames extends GdGenericObject {");
    expect(source).toContain('$name === "SpriteFrames" ? new GdSpriteFrames($name)');
    expect(source).toContain('let sf: Variant = $gdGenericObjectNew("SpriteFrames");');
    expect(source).not.toContain("add_animation(_host: Host, anim: string): void {");
    expect(source).not.toContain("add_frame(_host: Host, anim: string, texture: object | number | string | boolean | null | undefined, duration: number = 1.0, atPosition: number = -1): void {");
    expect(source).not.toContain("duplicate_animation(_host: Host, animFrom: string, animTo: string): void {");
    expect(source).not.toContain("get_animation_names(_host: Host): GdPackedStringArray {");
    expect(source).not.toContain("get_animation_speed(_host: Host, anim: string): Variant {");
    expect(source).not.toContain("get_frame_texture(_host: Host, anim: string, idx: number): object | null {");
    expect(source).not.toContain("get_frame_duration(_host: Host, anim: string, idx: number): Variant {");
    expect(source).not.toContain("$gdSpriteFramesAnimationsDictionaries(): Variant {");
    expect(source).not.toContain("$gdSpriteFramesSetAnimations(value: object | number | string | boolean | null | undefined): void {");
    expect(source).not.toContain('if (name === "animations") return this.$gdSpriteFramesAnimationsDictionaries();');
    expect(source).not.toContain('if (name === "animations") {');
    expect(source).not.toContain("override duplicate(_host: Host, subresources: boolean = false): object {");
    expect(source).not.toContain('if (receiver.kind === "dict") return gdVariantBoxRaw(receiver.value.get(name) as never);');
    expect(source).not.toContain('if (receiver.kind === "dict") { receiver.value.set(name, value as never); return; }');
    expect(source).toContain('$variantMemberCall(host, sf, "add_animation", "walk");');
    expect(source).toContain('$variantMemberCall(host, sf, "duplicate_animation", "walk", "run");');
    expect(source).toContain('variantMemberWrite(variantIndexGet(anims, 0), "speed", variantFloat(8.0));');
  });
});

describe("P353 Tween runtime compiler slices", () => {
  it("compiles dedicated Tween and Tweener runtime with boxed variant arguments chaining and constants", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar n = Node2D.new()\n\tvar t = n.create_tween()\n\tt.set_loops(2)\n\tt.tween_property(n, "position", Vector2(10, 0), 1.0).set_trans(Tween.TRANS_CUBIC).set_ease(Tween.EASE_OUT)\n\tt.tween_method(func(v): print(v), 0.0, 10.0, 1.0)\n\tt.tween_callback(func(): print("done"))\n\tt.custom_step(0.25)\n\tvar p = t.tween_property(n, "scale", Vector2(2, 2), 1.0).from_current().as_relative()\n\tp.set_delay(0.5)\n\tp.set_custom_interpolator(func(w): return w * 2.0)\n\tprint(t.get_total_elapsed_time(), t.get_loops_left(), Tween.TWEEN_PROCESS_IDLE)\n',
    );
    expect(source).not.toContain("class GdTween {");
    expect(source).not.toContain("class GdTweener {");
    expect(source).toContain("create_tween(_host: Host): Variant { return gdTweenCreate(this); }");
    expect(source).toContain("const $keepArgs = ($meta.$object as never as { $gdKeepVariantArgs?: boolean }).$gdKeepVariantArgs === true;");
    expect(source).not.toContain("tween_property(_host: Host, objectArg: object | number | string | boolean | null | undefined, propertyArg: object | number | string | boolean | null | undefined, finalArg: object | number | string | boolean | null | undefined, durationArg: object | number | string | boolean | null | undefined): Variant {");
    expect(source).not.toContain("tween_callback(_host: Host, callbackArg: object | number | string | boolean | null | undefined): Variant {");
    expect(source).not.toContain("tween_method(_host: Host, methodArg: object | number | string | boolean | null | undefined, fromArg: object | number | string | boolean | null | undefined, toArg: object | number | string | boolean | null | undefined, durationArg: object | number | string | boolean | null | undefined): Variant {");
    expect(source).not.toContain("custom_step(_host: Host, deltaArg: object | number | string | boolean | null | undefined): boolean {");
    expect(source).not.toContain("set_delay(_host: Host, delay: object | number | string | boolean | null | undefined): Variant {");
    expect(source).not.toContain("from_current(_host: Host): Variant {");
    expect(source).not.toContain("as_relative(_host: Host): Variant {");
    expect(source).not.toContain("set_custom_interpolator(_host: Host, callable: object | number | string | boolean | null | undefined): Variant {");
    expect(source).not.toContain("function gdTweenInterpolateRaw(");
    expect(source).not.toContain("function gdTweenApplyEase(");
    expect(source).not.toContain("function gdTweenCreate(boundNode: object | null): Variant {");
    expect(source).toContain('$variantMemberCall(host, t, "set_loops", variantInt(2));');
    expect(source).toContain('$variantMemberCall(host, $variantMemberCall(host, $variantMemberCall(host, t, "tween_property", n, variantString("position"), ({ kind: "vector2" as const, value: new GdVector2(10, 0) }), variantFloat(1.0)), "set_trans", variantInt(7)), "set_ease", variantInt(1));');
    expect(source).toContain('$variantMemberCall(host, t, "custom_step", variantFloat(0.25));');
    expect(source).toContain('$variantMemberCall(host, p, "set_delay", variantFloat(0.5));');
    expect(source).toContain('$variantMemberCall(host, $variantMemberCall(host, $variantMemberCall(host, t, "tween_property", n, variantString("scale"), ({ kind: "vector2" as const, value: new GdVector2(2, 2) }), variantFloat(1.0)), "from_current"), "as_relative");');
  });
});

describe("P352 StyleBox family runtime compiler slices", () => {
  it("compiles dedicated StyleBox classes with margins geometry flat line texture properties and duplicate", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar sb = StyleBoxFlat.new()\n\tsb.set_bg_color(Color(1, 0, 0, 1))\n\tsb.set_border_width_all(3)\n\tsb.set_content_margin_all(8.0)\n\tvar line = StyleBoxLine.new()\n\tline.thickness = 4\n\tvar tex = StyleBoxTexture.new()\n\ttex.set_region_rect(Rect2(1, 2, 3, 4))\n\tvar dup = sb.duplicate()\n\tprint(sb.get_minimum_size(), line.is_vertical(), tex.get_h_axis_stretch_mode(), dup.get_border_width_min())\n',
    );
    expect(source).not.toContain("class GdStyleBox extends GdGenericObject {");
    expect(source).toContain('$name === "StyleBoxFlat" ? new GdStyleBox("StyleBoxFlat")');
    expect(source).toContain('$name === "StyleBoxTexture" ? new GdStyleBox("StyleBoxTexture")');
    expect(source).toContain('$name === "StyleBoxLine" ? new GdStyleBox("StyleBoxLine")');
    expect(source).not.toContain("set_content_margin(_host: Host, margin: number, offset: number): void {");
    expect(source).not.toContain("get_minimum_size(_host: Host): GdVector2 {");
    expect(source).not.toContain("set_border_width_all(_host: Host, width: number): void {");
    expect(source).not.toContain("get_border_width_min(_host: Host): number {");
    expect(source).not.toContain("set_skew(_host: Host, skew: object | number | string | boolean | null | undefined): void");
    expect(source).not.toContain("set_region_rect(_host: Host, rect: object | number | string | boolean | null | undefined): void");
    expect(source).not.toContain("set_h_axis_stretch_mode(_host: Host, mode: number): void");
    expect(source).not.toContain("override duplicate(_host: Host, subresources: boolean = false): object {");
    expect(source).not.toContain("override $gdCreateCopy(): GdGenericObject { return new GdStyleBox(this.className); }");
    expect(source).not.toContain('if (name === "content_margin_left") return variantFloat(this.contentMargins[0] ?? -1.0);');
    expect(source).not.toContain('if (name === "bg_color") { this.bgColor = this.$gdStyleBoxColor(value, this.bgColor); return; }');
  });
});

describe("P351 InputEvent and InputMap runtime compiler slices", () => {
  it("compiles input event classes InputMap static actions and keycode constants", () => {
    const source = compileGd(
      'func run() -> void:\n\tInputMap.add_action("jump", 0.25)\n\tvar k = InputEventKey.new()\n\tk.keycode = KEY_A\n\tk.pressed = true\n\tInputMap.action_add_event("jump", k)\n\tvar mb = InputEventMouseButton.new()\n\tmb.button_index = MOUSE_BUTTON_LEFT\n\tprint(k.as_text(), k.is_action("jump"), mb.is_pressed(), KEY_A, InputMap.has_action("jump"))\n',
    );
    expect(source).not.toContain("class GdInputEvent extends GdGenericObject {");
    expect(source).toContain('$name === "InputEventKey" ? new GdInputEvent("InputEventKey")');
    expect(source).toContain('$name === "InputEventMouseButton" ? new GdInputEvent("InputEventMouseButton")');
    expect(source).not.toContain("function gdInputMapAddAction(name: string, deadzone: number = 0.5): void {");
    expect(source).not.toContain("is_action(_host: Host, action: string, exactMatch: boolean = false): boolean");
    expect(source).not.toContain("is_action_pressed(_host: Host, action: string, allowEcho: boolean = false, exactMatch: boolean = false): boolean {");
    expect(source).not.toContain("as_text_keycode(_host: Host): string");
    expect(source).not.toContain("get_modifiers_mask(_host: Host): number { return this.$gdInputEventMask(); }");
    expect(source).not.toContain("set_canceled(_host: Host, canceled: boolean): void { this.canceledFlag = Boolean(canceled); if (this.canceledFlag) this.pressedFlag = false; }");
    expect(source).not.toContain("is_released(_host: Host): boolean { return !this.canceledFlag && !this.is_pressed(_host); }");
    expect(source).toContain('gdInputMapAddAction(String("jump"), Number(0.25))');
    expect(source).toContain('gdInputMapActionAddEvent(String("jump"), k)');
    expect(source).toContain("gdInputMapHasAction");
    expect(source).not.toContain("KEY_A");
    expect(source).toContain("gdOsKeycodeName");
  });
});

describe("P350 AnimationPlayer runtime method compiler slices", () => {
  it("compiles dedicated AnimationPlayer node class playback libraries playback modes and factory selection", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar p = AnimationPlayer.new()\n\tvar lib = AnimationLibrary.new()\n\tvar a = Animation.new()\n\ta.set_length(2.0)\n\tlib.add_animation("run", a)\n\tp.add_animation_library("", lib)\n\tp.play("run")\n\tp.advance(0.5)\n\tprint(p.get_class(), p.has_animation("run"), p.is_playing(), p.get_current_animation(), p.get_current_animation_length(), p.has_signal("animation_finished"))\n',
    );
    expect(source).toContain("class $GdAnimationPlayer extends $GdSceneNode {");
    expect(source).not.toContain("class GdAnimation extends GdGenericObject {");
    expect(source).not.toContain("class GdAnimationLibrary extends GdGenericObject {");
    expect(source).toContain('$gdSceneNodeNew("AnimationPlayer")');
    expect(source).toContain('$name === "AnimationPlayer" ? new $GdAnimationPlayer("", $name, "")');
    expect(source).toContain("add_animation_library(_host: Host, name: string, library: object | number | string | boolean | null | undefined): number {");
    expect(source).toContain("play(_host: Host, name: string, customBlend: number = -1.0, customSpeed: number = 1.0, fromEnd: boolean = false): void {");
    expect(source).toContain("advance(_host: Host, delta: number): void {");
    expect(source).toContain("queue(_host: Host, name: string): void { if (!this.playing) return; this.queuedAnimations.push(String(name)); }");
    expect(source).toContain("get_animation_library_list(_host: Host): GdArray {");
    expect(source).toContain("get_current_animation_position(_host: Host): Variant { return variantFloat(this.playbackPosition); }");
    expect(source).toContain("override $gdGetProperty(name: string): object | number | string | boolean | null | undefined {");
    expect(source).toContain('if (name === "current_animation_length") return variantFloat(this.$gdAnimPlayerCurrentLength());');
    expect(source).toContain("override has_method(_host: Host, name: string): boolean {");
    expect(source).toContain('return ["add_animation_library", "remove_animation_library"');
    expect(source).toContain('animation_finished');
  });
});

describe("P349 dynamic recursive RegEx lookaround backreference conditional compiler slices", () => {
  it("compiles conditionals lookaround assertions and backreferences into the dynamic RegEx VM", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar p = RegEx.create_from_string("(?<paren>\\\\\\\\((?:[^()]|(?&paren))*\\\\\\\\))(?(paren)!)")\n\tvar m = p.search("x((a))!y")\n\tvar q = RegEx.create_from_string("(?<paren>\\\\\\\\((?:[^()]|(?&paren))*\\\\\\\\))(?=(?<tail>!))\\\\k<tail>")\n\tprint(m.get_string(), q.search("x(a)!y").get_string("tail"))\n',
    );
    expect(source).toContain("class $GdDynInst {");
    expect(source).toContain("c: number = 0;");
    expect(source).toContain("condKind: number = 0;");
    expect(source).toContain("condGroup: number = 0;");
    expect(source).toContain("condNode: $GdDynNode | null = null;");
    expect(source).toContain("lookBlocks: { inst: $GdDynInst; child: $GdDynNode }[] = [];");
    expect(source).toContain("$parseLook(positive: boolean, behind: boolean): $GdDynNode | null {");
    expect(source).toContain("$parseConditional(): $GdDynNode | null {");
    expect(source).toContain("$captureSet(caps: number[], group: number): boolean {");
    expect(source).toContain("$evalLook(subject: string, targetPc: number, mode: number, pos: number, caps: number[], rec: number): number[] | null {");
    expect(source).toContain("$runSub(subject: string, startPc: number, startPos: number, initialCaps: number[], expectedEnd: number, initialRec: number = 0): number[] | null {");
    expect(source).toContain('if (node.kind === "look") {');
    expect(source).toContain('if (node.kind === "backref") {');
    expect(source).toContain('if (node.kind === "cond") {');
    expect(source).toContain('const $node = new $GdDynNode("backref");');
    expect(source).toContain('if ($c === "k" && (this.$peek() === "<" || this.$peek() === "\'")) {');
    expect(source).toContain('if ($c === "=") { this.pos += 1; return this.$parseLook(true, false); }');
    expect(source).toContain("if ($op === 10) {");
    expect(source).toContain("if ($op === 11) {");
    expect(source).toContain("if ($op === 14) {");
    expect(source).toContain("if ($op === 15) {");
  });
});

describe("P348 generic Resource and Object runtime compiler slices", () => {
  it("compiles shared Object and Resource semantics into generic resource classes and specialized duplicates", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar sb = StyleBoxFlat.new()\n\tsb.resource_name = "R"\n\tsb.bg_color = Color(1, 0, 0, 1)\n\tvar d = sb.duplicate()\n\tvar th = Theme.new()\n\tth.resource_name = "T"\n\tvar td = th.duplicate()\n\tprint(sb.get_path(), d.get_name(), th.get_name(), td.has_color("x", "Y"), sb.has_signal("changed"), sb.call("get_class"))\n',
    );
    expect(source).not.toContain("class GdGenericObject {");
    expect(source).not.toContain("resourceName: string = \"\";");
    expect(source).not.toContain("resourcePath: string = \"\";");
    expect(source).not.toContain("resourceLocalToScene: boolean = false;");
    expect(source).not.toContain("resourceSceneUniqueId: string = \"\";");
    expect(source).not.toContain("scriptValue: object | number | string | boolean | null | undefined = undefined;");
    expect(source).not.toContain("genericSignals: Map<string, { listeners: { callback: (...args: never[]) => void; flags: number }[] }> = new Map();");
    expect(source).not.toContain('if (name === "resource_name") return this.resourceName;');
    expect(source).not.toContain('if (name === "resource_local_to_scene") { this.resourceLocalToScene = Boolean(value); return; }');
    expect(source).not.toContain("get_path(_host: Host): string { return this.resourcePath; }");
    expect(source).not.toContain("set_path(_host: Host, path: string): void { this.resourcePath = String(path); }");
    expect(source).not.toContain("emit_changed(_host: Host): void { this.$gdGenericEmit(\"changed\", []); }");
    expect(source).not.toContain("duplicate(_host: Host, subresources: boolean = false): object { const $copy = this.$gdCreateCopy();");
    expect(source).not.toContain("call(_host: Host, method: string, ...args: (object | number | string | boolean | null | undefined)[]): object | number | string | boolean | null | undefined {");
    expect(source).not.toContain("callv(_host: Host, method: string, argArray: object | number | string | boolean | null | undefined): object | number | string | boolean | null | undefined {");
    expect(source).not.toContain("get_property_list(_host: Host): GdArray {");
    expect(source).not.toContain("get_method_list(_host: Host): GdArray {");
    expect(source).not.toContain("get_signal_list(_host: Host): GdArray {");
    expect(source).not.toContain("connect(_host: Host, signalName: string, callable: object | number | string | boolean | null | undefined, flags: number = 0): number {");
    expect(source).not.toContain("override duplicate(_host: Host, subresources: boolean = false): object {");
    expect(source).not.toContain("const $copy = new GdTheme(this.className);");
  });
});

describe("P347 Animation runtime method compiler slices", () => {
  it("compiles dedicated Animation and AnimationLibrary classes with tracks keys interpolation markers and constants", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar a = Animation.new()\n\tvar t = a.add_track(Animation.TYPE_VALUE)\n\ta.track_insert_key(t, 0.0, 1.0)\n\ta.set_length(2.0)\n\ta.set_loop_mode(Animation.LOOP_PINGPONG)\n\ta.add_marker("m", 0.0)\n\tvar lib = AnimationLibrary.new()\n\tlib.add_animation("run", a)\n\tprint(a.get_track_count(), a.length, a.loop_mode, a.has_marker("m"), lib.has_animation("run"), Animation.TYPE_METHOD, Animation.FIND_MODE_EXACT)\n',
    );
    expect(source).not.toContain("class GdAnimation extends GdGenericObject {");
    expect(source).not.toContain("class GdAnimationLibrary extends GdGenericObject {");
    expect(source).not.toContain("class GdAnimationTrack {");
    expect(source).not.toContain("class GdAnimationKey {");
    expect(source).toContain('const $object = $name === "Animation" ? new GdAnimation($name) : $name === "AnimationLibrary" ? new GdAnimationLibrary($name) : new GdGenericObject($name);');
    expect(source).not.toContain("add_track(_host: Host, type: number, atPosition: number = -1): number {");
    expect(source).not.toContain("track_insert_key(_host: Host, trackIdx: number, time: number, key: object | number | string | boolean | null | undefined, transition: number = 1.0): number {");
    expect(source).not.toContain("value_track_interpolate(_host: Host, trackIdx: number, timeSec: number, backward: boolean = false): Variant {");
    expect(source).not.toContain("position_track_interpolate(_host: Host, trackIdx: number, timeSec: number, backward: boolean = false): GdVector3 {");
    expect(source).not.toContain("add_marker(_host: Host, name: string, time: number): void {");
    expect(source).not.toContain("clear(_host: Host): void { this.animationTracks = []; this.animationLength = 1.0; this.animationLoopMode = 0; }");
    expect(source).not.toContain('if (name === "length") return variantFloat(this.animationLength);');
    expect(source).not.toContain("get_animation_list(_host: Host): GdArray {");
    expect(source).not.toContain('override has_method(_host: Host, name: string): boolean { return ["add_track"');
    expect(source).not.toContain("Animation.TYPE_VALUE");
    expect(source).not.toContain("Animation.FIND_MODE_EXACT");
  });
});

describe("P346 Theme runtime method compiler slices", () => {
  it("compiles dedicated Theme class with item maps type variations defaults merge and constants", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar th = Theme.new()\n\tth.set_color("font_color", "Label", Color(1, 0, 0, 1))\n\tth.set_type_variation("Header", "Label")\n\tth.set_theme_item(Theme.DATA_TYPE_CONSTANT, "c", "Label", 2)\n\tprint(th.has_color("font_color", "Label"), th.get_color("font_color", "Label"), th.get_type_variation_base("Header"), Theme.DATA_TYPE_COLOR, Theme.DATA_TYPE_STYLEBOX)\n',
    );
    expect(source).not.toContain("class GdTheme extends GdGenericObject {");
    expect(source).toContain('const $object = $name === "Theme" ? new GdTheme($name) : new GdGenericObject($name);');
    expect(source).not.toContain('gdThemeDefaultFont = new GdGenericObject("FontFile");');
    expect(source).not.toContain("set_color(_host: Host, name: string, themeType: string, color: object | number | string | boolean | null | undefined): void { this.set_theme_item(_host, 0, name, themeType, color); }");
    expect(source).not.toContain("get_color_list(_host: Host, themeType: string): GdPackedStringArray { return this.get_theme_item_list(_host, 0, themeType); }");
    expect(source).not.toContain("set_type_variation(_host: Host, themeType: string, baseType: string): void { const $type = String(themeType); this.themeVariations.set($type, String(baseType)); this.$gdThemeEnsureType($type); }");
    expect(source).not.toContain("merge_with(_host: Host, other: object | number | string | boolean | null | undefined): void { if (!(other instanceof GdTheme)) return;");
    expect(source).not.toContain("clear(_host: Host): void { this.themeTypes = []; this.themeVariations.clear(); this.themeItems.clear(); }");
    expect(source).not.toContain("override has_method(_host: Host, name: string): boolean { return [\"set_icon\"");
    expect(source).not.toContain('if (name === "default_base_scale") return variantFloat(this.themeDefaultBaseScale);');
    expect(source).not.toContain('if (name === "default_font_size") { this.themeDefaultFontSize = Math.trunc(Number(value)); return; }');
    expect(source).not.toContain("Theme.DATA_TYPE_COLOR");
    expect(source).not.toContain("Theme.DATA_TYPE_STYLEBOX");
  });
});

describe("P345 SceneTree root integration and in-tree Timer compiler slices", () => {
  it("compiles Engine.get_main_loop SceneTree root queries and in-tree Timer lifecycle", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar tree = Engine.get_main_loop()\n\tvar root = tree.root\n\tvar t = Timer.new()\n\tt.autostart = true\n\troot.add_child(t)\n\tprint(tree.get_class(), tree.is_class("SceneTree"), root.get_tree() == tree, t.is_inside_tree(), t.is_stopped(), t.get_tree() == tree)\n\tt.start()\n\tt.stop()\n',
    );
    expect(source).toContain("$gdSceneTreeGet()");
    expect(source).toContain("let $gdSceneTreeRoot: $GdSceneNode | null = null;");
    expect(source).toContain("let $gdSceneTreeObject: object | null = null;");
    expect(source).toContain("function $gdSceneTreeGet(): Variant {");
    expect(source).toContain("$gdSceneTreeRoot.treeAttached = true;");
    expect(source).toContain('get_class: (_host: Host): string => "SceneTree"');
    expect(source).toContain("root: $root,");
    expect(source).toContain('$gdGetProperty: (name: string): object | number | string | boolean | null | undefined => { if (name === "root") return $root; return undefined; },');
    expect(source).toContain("get_tree(_host: Host): Variant { return this.is_inside_tree(_host) ? $gdSceneTreeGet() : variantNull(); }");
    expect(source).toContain("override $gdOnEnterTree(): void { if (this.timerAutostart) { this.timerAutostart = false; this.$gdTimerStart(-1); } }");
  });
});

describe("P344 Node scene tree state and Timer guard compiler slices", () => {
  it("compiles tree attachment propagation and Godot-compatible Timer start/stop guards", () => {
    const source = compileGd(
      'func run() -> void:\n\tEngine.set_print_error_messages(false)\n\tvar root = Node.new()\n\tvar child = Node.new()\n\troot.add_child(child)\n\tchild.reparent(root, true)\n\tchild.add_sibling(Node.new())\n\troot.remove_child(child)\n\tvar t = Timer.new()\n\tt.autostart = true\n\tt.start(0.5)\n\tt.paused = true\n\tt.stop()\n\tprint(root.is_inside_tree(), child.is_inside_tree(), t.is_stopped(), t.time_left, t.is_paused(), t.has_autostart())\n',
    );
    expect(source).toContain("treeAttached: boolean = false;");
    expect(source).toContain("if ($current.treeAttached) return true;");
    expect(source).toContain("$gdSetTreeAttached(_host: Host, attached: boolean): void { const $wasInside = this.is_inside_tree(_host); this.treeAttached = Boolean(attached); const $nowInside = this.is_inside_tree(_host); if ($wasInside === $nowInside) return; if ($nowInside) this.$gdEnterTree(); else this.$gdExitTree(); }");
    expect(source).toContain("$gdEnterTree(): void { this.$gdOnEnterTree(); for (const $child of this.children) $child.$gdEnterTree(); }");
    expect(source).toContain("$gdExitTree(): void { this.$gdOnExitTree(); for (const $child of this.children) $child.$gdExitTree(); }");
    expect(source).toContain("if (!$wasInside && $nowInside) node.$gdEnterTree(); else if ($wasInside && !$nowInside) node.$gdExitTree();");
    expect(source).toContain("if ($wasInside && !node.is_inside_tree(_host)) node.$gdExitTree();");
    expect(source).toContain("if (!$wasInside && $nowInside) this.$gdEnterTree(); else if ($wasInside && !$nowInside) this.$gdExitTree();");
    expect(source).toContain("if (!$wasInside && $nowInside) sibling.$gdEnterTree(); else if ($wasInside && !$nowInside) sibling.$gdExitTree();");
    expect(source).toContain("$gdTimerStart(timeSec: number): void { const $time = Number(timeSec); if ($time > 0) this.timerWaitTime = $time; this.timerTimeLeft = $time > 0 ? $time : this.timerWaitTime; this.timerStopped = false; }");
    expect(source).toContain("override $gdOnEnterTree(): void { if (this.timerAutostart) { this.timerAutostart = false; this.$gdTimerStart(-1); } }");
    expect(source).toContain("start(_host: Host, timeSec: number = -1): void { if (!this.is_inside_tree(_host)) return; this.$gdTimerStart(timeSec); }");
    expect(source).toContain("stop(_host: Host): void { this.timerStopped = true; this.timerAutostart = false; this.timerTimeLeft = 0.0; }");
  });
});

describe("P343 Timer node semantics compiler slices", () => {
  it("compiles Timer state properties methods constants and timeout signal connectivity", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar t = Timer.new()\n\tt.wait_time = 2.5\n\tt.one_shot = true\n\tt.autostart = true\n\tt.ignore_time_scale = true\n\tt.process_callback = Timer.TIMER_PROCESS_PHYSICS\n\tt.stop()\n\tt.set_paused(true)\n\tprint(t.wait_time, t.is_one_shot(), t.has_autostart(), t.is_paused(), t.is_ignoring_time_scale(), t.get_timer_process_callback(), t.is_stopped(), t.time_left)\n\tvar cb = func(): pass\n\tt.timeout.connect(cb)\n\tprint(t.has_signal("timeout"), t.timeout.is_connected(cb), t.get_signal_connection_list("timeout").size(), Timer.TIMER_PROCESS_IDLE)\n\tt.timeout.disconnect(cb)\n\tt.free()\n',
    );
    expect(source).toContain("class $GdTimer extends $GdSceneNode {");
    expect(source).toContain("override $gdClassSignals(): string[] { return [\"timeout\"]; }");
    expect(source).toContain("set_wait_time(_host: Host, value: number): void { this.timerWaitTime = Number(value); }");
    expect(source).toContain("is_stopped(_host: Host): boolean { return this.timerStopped; }");
    expect(source).toContain("set_timer_process_callback(_host: Host, callback: number): void { this.timerProcessCallback = Math.trunc(Number(callback)); }");
    expect(source).toContain("$gdSignalProperty(name: string): object | null {");
    expect(source).toContain('$name === "Timer" ? new $GdTimer("", $name, "")');
    expect(source).toContain("if (name === \"connect\") { const $cb = $rawArgs[0];");
    expect(source).toContain("get_signal_connection_list");
  });
});

describe("P342 dynamic recursive RegEx compiler slices", () => {
  it("compiles dynamic recursive matcher classes for recursive RegEx patterns", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar r = RegEx.new()\n\tr.compile("a(?R)?b")\n\tvar m = r.search("aaabbb")\n\tprint(m.get_string(), m.get_start(), m.get_end())\n\tvar p = RegEx.create_from_string("(?<paren>\\\\((?:[^()]|(?&paren))*\\\\))")\n\tprint(p.search("x(a(b)c)y").get_string("paren"), p.sub("x(a)y", "OK", false), p.search_all("(a)-(b)").size())\n',
    );
    expect(source).toContain("class $GdDynInst {");
    expect(source).toContain("class $GdDynNode {");
    expect(source).toContain("class $GdDynMatch {");
    expect(source).toContain("class $GdDynParser {");
    expect(source).toContain("class $GdDynProgram {");
    expect(source).toContain("compile(pattern: string): boolean {");
    expect(source).toContain("$execAt(subject: string, start: number): $GdDynMatch | null {");
    expect(source).toContain("search(subject: string, offset: number = 0): $GdDynMatch | null {");
    expect(source).toContain("$dynamic: $GdDynProgram | null = null;");
    expect(source).toContain("if ($dynProgram.compile(this.pattern) && $dynProgram.recursive) this.$dynamic = $dynProgram;");
    expect(source).toContain("if (this.$dynamic !== null) return this.$dynamicSearch(subject, offset, end);");
    expect(source).toContain("if (this.$dynamic !== null) return this.$dynamicSearchAll(subject, offset, end);");
    expect(source).toContain("if (this.$dynamic !== null) return this.$dynamicSub(subject, replacement, all, offset, end);");
    expect(source).toContain("$dynamicMatch(subject: string, match: $GdDynMatch): Variant {");
    expect(source).toContain("$dynamicReplaceResult(match: $GdDynMatch):");
    expect(source).toContain("this.code.push(new $GdDynInst(7, 0, 1));");
    expect(source).toContain("this.pendingCalls.push({ inst: $call, group: node.targetGroup });");
  });
});

describe("P341 full direct class constructor compiler slices", () => {
  it("compiles all remaining generic class constructors and extra node classes", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar style = StyleBoxFlat.new()\n\tvar mesh = ArrayMesh.new()\n\tvar key = InputEventKey.new()\n\tvar theme = Theme.new()\n\tvar btn = BaseButton.new()\n\tvar box = BoxContainer.new()\n\tstyle.bg_color = Color(1, 0, 0, 1)\n\tprint(style.is_class("StyleBox"), mesh.is_class("Resource"), key.is_class("InputEvent"), theme.get_class(), btn.is_class("Control"), box.get_class())\n',
    );
    expect(source).toContain('$gdGenericObjectNew("StyleBoxFlat")');
    expect(source).toContain('$gdGenericObjectNew("ArrayMesh")');
    expect(source).toContain('$gdGenericObjectNew("InputEventKey")');
    expect(source).toContain('$gdGenericObjectNew("Theme")');
    expect(source).toContain('$gdSceneNodeNew("BaseButton")');
    expect(source).toContain('$gdSceneNodeNew("BoxContainer")');
    expect(source).not.toContain("class GdGenericObject {");
    expect(source).toContain("function $gdGenericObjectNew(className: string): Variant {");
    expect(source).not.toContain("const gdGenericParents: { [key: string]: string } = {");
    expect(source).not.toContain("function gdGenericClassIsClass(type: string, target: string): boolean {");
    expect(source).not.toContain("is_class(_host: Host, className: string): boolean { return gdGenericClassIsClass(this.className, String(className)); }");
    expect(source).toContain("$gdGetProperty(name: string): object | number | string | boolean | null | undefined {");
    expect(source).toContain("$gdSetProperty(name: string, value: object | number | string | boolean | null | undefined): void {");
    expect(source).not.toContain("new StyleBoxFlat()");
    expect(source).not.toContain("new BaseButton()");
  });
});

describe("P340 direct node constructor compiler slices", () => {
  it("compiles common Node Control Node2D and Node3D direct constructors with hierarchy", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar timer = Timer.new()\n\tvar label = Label.new()\n\tvar button = Button.new()\n\tvar camera = Camera2D.new()\n\tvar area = Area3D.new()\n\tvar window = Window.new()\n\tvar stream = AudioStreamPlayer.new()\n\tprint(timer.get_class(), label.is_class("Control"), button.is_class("BaseButton"), camera.is_class("Node2D"), area.is_class("Node3D"), window.is_class("Viewport"), stream.get_class())\n',
    );
    expect(source).toContain('$gdSceneNodeNew("Timer")');
    expect(source).toContain('$gdSceneNodeNew("Label")');
    expect(source).toContain('$gdSceneNodeNew("Button")');
    expect(source).toContain('$gdSceneNodeNew("Camera2D")');
    expect(source).toContain('$gdSceneNodeNew("Area3D")');
    expect(source).toContain('$gdSceneNodeNew("Window")');
    expect(source).toContain('$gdSceneNodeNew("AudioStreamPlayer")');
    expect(source).toContain("function $gdSceneNodeNew(className: string): Variant {");
    expect(source).toContain("const $gdSceneNodeParents: { [key: string]: string } = {");
    expect(source).toContain("function $gdSceneNodeIsClass(type: string, target: string): boolean {");
    expect(source).toContain('if ($current === target) return true;');
    expect(source).toContain('return $gdSceneNodeIsClass(this.type, String(className));');
    expect(source).toContain('const $node: $GdSceneNode = $name === "Timer" ? new $GdTimer("", $name, "") : ($is2D ? new $GdNode2D("", $name, "") : new $GdSceneNode("", $name, ""));');
    expect(source).toContain("class $GdSceneNode {");
    expect(source).toContain("class $GdNode2D extends $GdSceneNode {");
    expect(source).not.toContain("new Timer()");
    expect(source).not.toContain("new Label()");
  });
});

describe("P339 X509 certificate compiler slices", () => {
  it("compiles self-signed certificate generation and X509Certificate PEM IO", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar c = Crypto.new()\n\tvar k = c.generate_rsa(1024)\n\tvar cert = c.generate_self_signed_certificate(k, "CN=Test, O=Example", "20231114221320", "20270101000000")\n\tvar x = X509Certificate.new()\n\tvar err = x.load_from_string(cert.save_to_string())\n\tprint(cert != null, x.get_class(), err)\n',
    );
    expect(source).not.toContain("generate_self_signed_certificate(_host: Host, key: object | number | string | boolean | null | undefined, issuerName: string = \"CN=myserver,O=myorganisation,C=IT\", notBefore: string = \"20140101000000\", notAfter: string = \"20340101000000\"): Variant {");
    expect(source).not.toContain("class GdX509Certificate {");
    expect(source).not.toContain("function gdX509CertificateNew(): Variant {");
    expect(source).not.toContain("function gdCryptoGenerateSelfSignedCertificate(key: GdCryptoKey | null, issuerName: string, notBefore: string, notAfter: string): number[] | null {");
    expect(source).not.toContain("function gdCryptoEncodeName(text: string): number[] {");
    expect(source).not.toContain("function gdCryptoTimeTlv(text: string): number[] | null {");
    expect(source).not.toContain("function gdCryptoCertValid(der: readonly number[]): boolean {");
    expect(source).not.toContain("save_to_string(_host: Host): string {");
    expect(source).not.toContain("load_from_string(_host: Host, stringKey: string): number {");
    expect(source).not.toContain('return gdCryptoPemEncode("CERTIFICATE", this.der);');
    expect(source).not.toContain("const $extensions = [0xa3, 0x16, 0x30, 0x14, 0x30, 0x12, 0x06, 0x03, 0x55, 0x1d, 0x13, 0x01, 0x01, 0xff, 0x04, 0x08, 0x30, 0x06, 0x01, 0x01, 0xff, 0x02, 0x01, 0x00];");
    expect(source).not.toContain("const $hash = gdEncSha256($tbs);");
    expect(source).toContain("gdX509CertificateNew()");
    expect(source).toContain('"generate_self_signed_certificate"');
  });
});

describe("P338 RSA key generation compiler slices", () => {
  it("compiles Crypto.generate_rsa and key serialization helpers", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar c = Crypto.new()\n\tvar k = c.generate_rsa(1024)\n\tvar priv = k.save_to_string(false)\n\tvar pub = k.save_to_string(true)\n\tprint(k != null, k.is_public_only(), priv.begins_with("-----BEGIN"), pub.begins_with("-----BEGIN"))\n',
    );
    expect(source).not.toContain("generate_rsa(_host: Host, size: number): Variant {");
    expect(source).not.toContain("if ($bits < 1024 || $bits % 8 !== 0) return variantNull();");
    expect(source).not.toContain("const $key = gdCryptoGenerateRsaKey($bits);");
    expect(source).not.toContain("function gdCryptoGenerateRsaKey(bits: number): GdCryptoKey | null {");
    expect(source).not.toContain("function gdCryptoGenPrime(bits: number): bigint {");
    expect(source).not.toContain("function gdCryptoIsProbablePrime(n: bigint): boolean {");
    expect(source).not.toContain("function gdCryptoModInverse(a: bigint, modulus: bigint): bigint {");
    expect(source).not.toContain("function gdCryptoRandomBits(bits: number): bigint {");
    expect(source).not.toContain("function gdCryptoPrivateDer(n: bigint, e: bigint, d: bigint, p: bigint, q: bigint, dP: bigint, dQ: bigint, qInv: bigint): number[] {");
    expect(source).not.toContain("const $e = 65537n;");
    expect(source).not.toContain("if ($n.toString(2).length !== bits) continue;");
    expect(source).not.toContain("$key.privateDer = gdCryptoPrivateDer($n, $e, $d, $p, $q, $dP, $dQ, $qInv);");
    expect(source).toContain('"generate_rsa"');
  });
});

describe("P337 asymmetric crypto compiler slices", () => {
  it("compiles CryptoKey pem loading and Crypto rsa operations", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar c = Crypto.new()\n\tvar k = CryptoKey.new()\n\tvar priv = "-----BEGIN RSA PRIVATE KEY-----\\nabc\\n-----END RSA PRIVATE KEY-----\\n"\n\tprint(k.load_from_string(priv, false), k.is_public_only(), k.save_to_string())\n\tvar plain = "hi".to_utf8_buffer()\n\tvar enc = c.encrypt(k, plain)\n\tvar sig = c.sign(HashingContext.HASH_SHA256, "hi".sha256_buffer(), k)\n\tprint(c.decrypt(k, enc).hex_encode(), c.verify(HashingContext.HASH_SHA256, "hi".sha256_buffer(), sig, k))\n',
    );
    expect(source).toContain('gdCryptoKeyNew()');
    expect(source).not.toContain("class GdCryptoKey {");
    expect(source).not.toContain("function gdCryptoKeyNew(): Variant {");
    expect(source).not.toContain("load_from_string(_host: Host, stringKey: string, publicOnlyArg: boolean = true): number {");
    expect(source).not.toContain("save_to_string(_host: Host, publicOnlyArg: boolean = true): string {");
    expect(source).not.toContain("sign(_host: Host, hashType: number, hash: object | number | string | boolean | null | undefined, key: object | number | string | boolean | null | undefined): GdPackedByteArray {");
    expect(source).not.toContain("verify(_host: Host, hashType: number, hash: object | number | string | boolean | null | undefined, signature: object | number | string | boolean | null | undefined, key: object | number | string | boolean | null | undefined): boolean {");
    expect(source).not.toContain("encrypt(_host: Host, key: object | number | string | boolean | null | undefined, plaintext: object | number | string | boolean | null | undefined): GdPackedByteArray {");
    expect(source).not.toContain("decrypt(_host: Host, key: object | number | string | boolean | null | undefined, ciphertext: object | number | string | boolean | null | undefined): GdPackedByteArray {");
    expect(source).not.toContain("function gdCryptoModPow(base: bigint, exponent: bigint, modulus: bigint): bigint {");
    expect(source).not.toContain("function gdCryptoPemDecode(text: string): GdCryptoPem | null {");
    expect(source).not.toContain("function gdCryptoPublicDerFromKey(n: bigint, e: bigint): number[] {");
    expect(source).not.toContain("function gdCryptoDigestInfo(type: number): number[] | null {");
    expect(source).not.toContain('if ($label === "RSA PRIVATE KEY" || $label === "PRIVATE KEY") {');
    expect(source).not.toContain("gdCryptoModPow(gdCryptoBytesToBig($em), $k.d, $k.n)");
    expect(source).not.toContain('return gdCryptoPemEncode("PUBLIC KEY", $der);');
  });
});

describe("P336 expression class compiler slices", () => {
  it("compiles Expression parsing execution and error reporting", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar e = Expression.new()\n\tvar err = e.parse("a * 2 + b", PackedStringArray(["a", "b"]))\n\tvar result = e.execute([3, 4], null, false)\n\tprint(err, result, e.has_execute_failed(), e.get_error_text(), e.get_class())\n',
    );
    expect(source).toContain('gdExpressionNew()');
    expect(source).not.toContain("class GdExprNode {");
    expect(source).not.toContain("class GdExprParser {");
    expect(source).not.toContain("class GdExpression {");
    expect(source).not.toContain("function gdExpressionNew(): Variant {");
    expect(source).not.toContain("parse(_host: Host, expression: string, inputNames: object | number | string | boolean | null | undefined = null): number {");
    expect(source).not.toContain("execute(_host: Host, inputs: object | number | string | boolean | null | undefined = null, baseInstance: object | number | string | boolean | null | undefined = null, showError: boolean = true, constCallsOnly: boolean = false): Variant {");
    expect(source).not.toContain("has_execute_failed(_host: Host): boolean { return this.executeFailed; }");
    expect(source).not.toContain("get_error_text(_host: Host): string { return this.errorText; }");
    expect(source).not.toContain("$parseOr(): GdExprNode | null {");
    expect(source).not.toContain("$evalBinary(op: string, left: Variant, right: Variant): Variant {");
    expect(source).not.toContain("$evalCall(name: string, args: Variant[]): Variant {");
    expect(source).not.toContain("$evalMethod(target: Variant, name: string, args: Variant[]): Variant {");
    expect(source).not.toContain('if (node.name === "PI") return variantFloat(Math.PI);');
    expect(source).not.toContain('if (name === "Vector2" || name === "Vector2i" || name === "Vector3" || name === "Vector3i" || name === "Vector4" || name === "Vector4i") {');
    expect(source).not.toContain('const $env = new Map<string, Variant>();');
    expect(source).not.toContain("Expression.new()");
  });
});

describe("P335 direct audio stream compiler slices", () => {
  it("compiles direct audio stream constructors static loaders constants and properties", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar wav = AudioStreamWAV.new()\n\twav.format = AudioStreamWAV.FORMAT_16_BITS\n\twav.mix_rate = 22050\n\tvar bytes = PackedByteArray([1, 2])\n\tvar wav2 = AudioStreamWAV.load_from_buffer(bytes)\n\tvar mp3 = AudioStreamMP3.load_from_file("res://tone.mp3")\n\tvar ogg = AudioStreamOggVorbis.new()\n\tprint(wav2.get_class(), mp3.get_class(), ogg.get_class(), wav.get_length())\n',
    );
    expect(source).not.toContain("function gdAudioStreamNew(className: string): Variant {");
    expect(source).not.toContain("function gdAudioStreamArgBytes(value: object | number | string | boolean | null | undefined): GdPackedByteArray {");
    expect(source).not.toContain("function gdAudioStreamLoadFromBytes(className: string, value: object | number | string | boolean | null | undefined): Variant {");
    expect(source).not.toContain("function gdAudioStreamLoadFromFile(host: Host, className: string, path: string): Variant {");
    expect(source).not.toContain("class GdClassDbAudioStream {");
    expect(source).toContain('gdAudioStreamNew("AudioStreamWAV")');
    expect(source).toContain('gdAudioStreamNew("AudioStreamOggVorbis")');
    expect(source).toContain('gdAudioStreamLoadFromBytes("AudioStreamWAV", bytes)');
    expect(source).toContain('gdAudioStreamLoadFromFile(host, "AudioStreamMP3", "res://tone.mp3")');
    expect(source).not.toContain('if (data.values().length > 0) {');
    expect(source).not.toContain("get_packet_sequence(_host: Host): object | null { return this.packetSequence; }");
    expect(source).not.toContain("AudioStreamWAV.FORMAT_16_BITS");
    expect(source).toContain("variantMemberWrite(wav, \"format\", variantInt(1));");
    expect(source).toContain('variantMemberWrite(wav, "mix_rate", variantInt(22050));');
  });
});

describe("P334 crypto context compiler slices", () => {
  it("compiles hashing hmac aes and crypto contexts with constants", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar h = HashingContext.new()\n\tvar kind = HashingContext.HASH_SHA256\n\th.start(kind)\n\th.update("abc".to_utf8_buffer())\n\tprint(h.finish().hex_encode())\n\tvar m = HMACContext.new()\n\tm.start(HashingContext.HASH_SHA1, "key".to_utf8_buffer())\n\tprint(m.finish().hex_encode())\n\tvar a = AESContext.new()\n\ta.start(AESContext.MODE_CBC_ENCRYPT, PackedByteArray([1, 2]), PackedByteArray([3, 4]))\n\tprint(a.update(PackedByteArray([5, 6])).hex_encode())\n\tvar c = Crypto.new()\n\tprint(c.hmac_digest(HashingContext.HASH_SHA256, PackedByteArray([1]), PackedByteArray([2])).hex_encode())\n\tprint(c.constant_time_compare(PackedByteArray([1]), PackedByteArray([1])))\n\tprint(c.generate_random_bytes(4).size())\n',
    );
    expect(source).not.toContain("function gdHashingContextNew(): Variant {");
    expect(source).not.toContain("function gdHmacContextNew(): Variant {");
    expect(source).not.toContain("function gdAesContextNew(): Variant {");
    expect(source).not.toContain("function gdCryptoNew(): Variant {");
    expect(source).not.toContain("class GdHashingContext {");
    expect(source).not.toContain("class GdHMACContext {");
    expect(source).not.toContain("class GdAESContext {");
    expect(source).not.toContain("class GdCrypto {");
    expect(source).not.toContain("function $gdEncSha1(");
    expect(source).not.toContain("function $gdEncSha256(");
    expect(source).not.toContain("function $gdCryptoHash(");
    expect(source).not.toContain("function $gdCryptoHmac(");
    expect(source).not.toContain("function $gdAesGeneralExpandKey(");
    expect(source).not.toContain("function $gdAesGeneralEncryptBlock(");
    expect(source).not.toContain("function $gdAesDecryptBlock(");
    expect(source).not.toContain("const $result = gdCryptoHash(this.kind, this.chunks);");
    expect(source).not.toContain("const $result = gdCryptoHmac(this.kind, this.key, this.chunks);");
    expect(source).not.toContain("this.words = gdAesGeneralExpandKey($keyBytes);");
    expect(source).not.toContain('if (this.active) return 22;');
    expect(source).not.toContain('const $type = Math.trunc(Number(hashType));');
    expect(source).not.toContain('if ($type !== 1 && $type !== 2) return 31;');
    expect(source).not.toContain('if ($mode < 0 || $mode > 3) return 31;');
    expect(source).not.toContain('if ($keyBytes.length !== 16 && $keyBytes.length !== 32) return 31;');
    expect(source).not.toContain('const $decrypt = this.mode === 1 || this.mode === 3;');
    expect(source).not.toContain("for (let $i = 0; $i < $left.length; $i += 1) $diff |= ($left[$i] ?? 0) ^ ($right[$i] ?? 0);");
    expect(source).toContain("gdHashingContextNew()");
    expect(source).toContain("gdHmacContextNew()");
    expect(source).toContain("gdAesContextNew()");
    expect(source).toContain("gdCryptoNew()");
    expect(source).not.toContain("HashingContext.HASH_SHA256");
    expect(source).not.toContain("AESContext.MODE_CBC_ENCRYPT");
  });
});

describe("P333 complex native RSRC PackedScene compiler slices", () => {
  it("compiles external resource subresource and connection scene bundles", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar ps = ResourceLoader.load("res://main.tscn")\n\tvar err = ResourceSaver.save(ps, "res://out.scn")\n\tvar loaded = ResourceLoader.load("res://out.scn")\n\tprint(err, loaded.get_state().get_connection_count())\n',
    );
    expect(source).toContain("get_native_scene_package: (host: Host) => object | null;");
    expect(source).toContain("$methods.get_native_scene_package = (_host: Host): object | null => {");
    expect(source).toContain("const $externals: { type: string; path: string }[] = [];");
    expect(source).toContain("const $subresources: { type: string; id: string; properties: [string, Variant][] }[] = [];");
    expect(source).toContain("return { bundle: $bundle, externals: $externals, subresources: $subresources };");
    expect(source).not.toContain("function gdResourceSaverBuildNativeScene(host: Host, object: { [key: string]: object | number | string | boolean | null | undefined }, className: string, name: string, local: boolean): number[] {");
    expect(source).not.toContain("function gdResourceSaverPatchU64(out: number[], offset: number, value: number): void {");
    expect(source).not.toContain('if ($kind === "objectRef") {');
    expect(source).not.toContain("gdResourceSaverPushU32($out, 24);");
    expect(source).not.toContain("const $nativeSceneBytes = gdResourceSaverBuildNativeScene(host, $object, $className, \"\", false);");
    expect(source).toContain("function $gdResourceLoaderNativeSceneText(bundle: Variant, externals: readonly { type: string; path: string }[], subresources: readonly { id: string; type: string; properties: { name: string; value: Variant }[] }[]): string | null {");
    expect(source).toContain("const $renderValue =");
    expect(source).toContain("if ($type === 22) {");
    expect(source).toContain("if ($type === 24) {");
    expect(source).toContain("if ($objectType === 2 || $objectType === 3) {");
    expect(source).toContain("const $resolveConnNode = ($rawValue: number): number => {");
    expect(source).toContain('if ($root.type === "PackedScene") {');
    expect(source).toContain("const $subresources: { id: string; type: string; properties: { name: string; value: Variant }[] }[] = [];");
  });
});

describe("P332 native RSRC PackedScene binary compiler slices", () => {
  it("compiles native scene bundle serialization and parsing", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar root = Node.new()\n\troot.set_name("Root")\n\troot.set_editor_description("native")\n\troot.add_to_group("root_group", true)\n\tvar ps = PackedScene.new()\n\tps.pack(root)\n\troot.free()\n\tvar err = ResourceSaver.save(ps, "res://scene.scn")\n\tvar loaded = ResourceLoader.load("res://scene.scn")\n\tprint(err, loaded.get_state().get_node_count())\n',
    );
    expect(source).toContain("get_native_scene_bundle: (host: Host) => Variant;");
    expect(source).toContain("$methods.get_native_scene_bundle = (_host: Host): Variant => {");
    expect(source).toContain('["names", ({ kind: "packed", packedKind: "string", value: new GdPackedStringArray($names) } as never as Variant)],');
    expect(source).toContain('["nodes", ({ kind: "packed", packedKind: "int32", value: new GdPackedInt32Array($nodeInts) } as never as Variant)],');
    expect(source).toContain('if ($sceneConnections.length > 0) return variantNull();');
    expect(source).toContain('if ($root.type === "PackedScene") {');
    expect(source).toContain("function $gdResourceLoaderNativeSceneText(bundle: Variant, externals: readonly { type: string; path: string }[], subresources: readonly { id: string; type: string; properties: { name: string; value: Variant }[] }[]): string | null {");
    expect(source).toContain("if ($type === 32) {");
    expect(source).toContain("if ($type === 34) {");
    expect(source).not.toContain("if (gdResourceSaverNativeResPath($sceneTarget)) {");
    expect(source).not.toContain("const $nativeSceneBytes = gdResourceSaverBuildNativeScene(host, $object, $className, \"\", false);");
    expect(source).not.toContain("if ($isScene && $sceneBundle !== null) $properties.push({ name: \"_bundled\", bytes: gdResourceSaverVariantBytes($sceneBundle as never) });");
    expect(source).not.toContain("const $packedKind = String($variant.packedKind ?? \"byte\");");
    expect(source).not.toContain('if ($packedKind === "int32") {');
    expect(source).not.toContain('if ($packedKind === "string") {');
  });
});

describe("P331 adaptive RegEx recursion compiler slices", () => {
  it("compiles subject-adaptive recursion depth and budget selection", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar r = RegEx.new()\n\tr.compile("(?<paren>\\\\((?:[^()]|(?&paren))*\\\\))")\n\tvar m = r.search("x(a)y")\n\tprint(m.get_string().length(), r.sub("x(a)y", "OK", false))\n',
    );
    expect(source).toContain("$recursionUsed: boolean = false;");
    expect(source).toContain("$maxRecursionDepth: number = 128;");
    expect(source).toContain("$recursionCache: Map<number, string> = new Map();");
    expect(source).toContain("$translateRecursionDepth(depth: number): string {");
    expect(source).toContain("$translatedForSubject(length: number): string {");
    expect(source).toContain("const $tiers = [192, 256, 384, 512, 768, 1024];");
    expect(source).toContain("$probe.test(\"\");");
    expect(source).toContain("if (callDepth >= this.$maxRecursionDepth || this.$recursionBudget <= 0) { $pushAtom(\"(?!)\"); return; }");
    expect(source).toContain("this.$recursionBudget = Math.max(4000, depth * 64);");
    expect(source).toContain("this.$translatedForSubject($source.length)");
    expect(source).toContain("this.$translatedForSubject($slice.length)");
  });
});

describe("P330 native binary RSRC resource saver and loader compiler slices", () => {
  it("compiles native RSRC resource saving and parsing", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar r = Resource.new()\n\tr.resource_name = "BinRes"\n\tr.set_scene_unique_id("fixed123")\n\tr.set_meta("tag", "meta")\n\tvar err = ResourceSaver.save(r, "res://a.res")\n\tvar r2 = ResourceLoader.load("res://a.res")\n\tprint(err, r2.resource_name, r2.get_meta("tag"))\n',
    );
    expect(source).not.toContain("function gdResourceSaverPushU32(out: number[], value: number): void {");
    expect(source).not.toContain("function gdResourceSaverPushUnicode(out: number[], text: string): void {");
    expect(source).not.toContain("function gdResourceSaverVariantBytes(value: object | number | string | boolean | null | undefined): number[] {");
    expect(source).not.toContain("function gdResourceSaverNativeResPath(path: string): boolean {");
    expect(source).not.toContain("function gdResourceSaverBuildNativeRes(host: Host, object: { [key: string]: object | number | string | boolean | null | undefined }, className: string, name: string, local: boolean): number[] {");
    expect(source).not.toContain("const $out: number[] = [0x52, 0x53, 0x52, 0x43];");
    expect(source).not.toContain('if ($className === "Resource" && gdResourceSaverNativeResPath($target)) {');
    expect(source).not.toContain("gdFileBytesByPath.set($target, $nativeBytes.slice());");
    expect(source).toContain("function $gdResourceLoaderNativeString(bytes: readonly number[], state: { pos: number }): string | null {");
    expect(source).toContain("function $gdResourceLoaderNativeVariant(bytes: readonly number[], state: { pos: number }, real64: boolean, strings: readonly string[] = []): Variant | null {");
    expect(source).toContain("function $gdResourceLoaderDecodeNativeRes(bytes: readonly number[]): string | null {");
    expect(source).toContain("if (!$customResourceMagic) $nativeResText = $gdResourceLoaderDecodeNativeRes($resourceBytes);");
    expect(source).toContain("$text = $nativeResText !== null ? $nativeResText : $gdResourceLoaderDecodeText($text);");
    expect(source).toContain("$gdResourceLoaderNativeU32(bytes, $state)");
  });
});

describe("P329 FileAccess ConfigFile native GDEC encryption compiler slices", () => {
  it("compiles native AES-256-CFB GDEC packaging and encrypted ConfigFile persistence", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar key = PackedByteArray()\n\tvar f = ClassDB.class_call_static("FileAccess", "open_encrypted", "res://a.enc", 2, key, PackedByteArray())\n\tf.store_string("hi")\n\tf.close()\n\tvar g = ClassDB.class_call_static("FileAccess", "open_encrypted_with_pass", "res://b.enc", 1, "pw")\n\tg.close()\n\tvar cf = ConfigFile.new()\n\tcf.set_value("s", "k", "v")\n\tcf.save_encrypted("res://c.cfg", key)\n\tcf.load_encrypted_pass("res://c.cfg", "pw")\n',
    );
    expect(source).not.toContain("const $gdAesSbox: readonly number[] = [");
    expect(source).not.toContain("function $gdEncMd5(");
    expect(source).not.toContain("function $gdEncHex(");
    expect(source).not.toContain("function $gdEncPasswordKey(");
    expect(source).not.toContain("function $gdAesExpandKey(");
    expect(source).not.toContain("function $gdAesEncryptBlock(");
    expect(source).not.toContain("function $gdEncCfb(");
    expect(source).not.toContain("function $gdEncPackage(");
    expect(source).not.toContain("function $gdEncUnpackage(");
    expect(source).toContain("const $encodedBytes = this.virtualKind === \"enc\" ? gdEncPackage(this.virtualBytes, this.virtualKey, this.virtualIV) : $gdGcpfCompress(this.virtualBytes, this.virtualCompression);");
    expect(source).toContain("const $nativeMagic = $rawBytes.length >= 4 && ($rawBytes[0] ?? 0) === 0x47");
    expect(source).toContain("const $decrypted = gdEncUnpackage($rawBytes, key);");
    expect(source).toContain('if ($key.length !== 32) return variantNull(); return $gdClassCallCodedFileObject(host, $stringArg(0), $flag, "enc", $key, $iv, 0);');
    expect(source).toContain("function $gdCodedPassKey(password: string): number[] {");
    expect(source).toContain("return gdEncPasswordKey(password);");
    expect(source).toContain("$deriveKey(password: string): number[] { return gdEncPasswordKey(String(password)); }");
    expect(source).toContain("const $bytes = gdEncPackage(gdStringToUtf8Buffer(this.encode_to_text(host)), key, []);");
    expect(source).toContain("const $decrypted = gdEncUnpackage($rawBytes, key);");
    expect(source).toContain("gdFileBytesByPath.set($target, $bytes.slice());");
    expect(source).not.toContain("void $gdEncPackage;");
    expect(source).not.toContain("void $gdEncUnpackage;");
  });
});

describe("P328 FileAccess native GCPF compression compiler slices", () => {
  it("compiles native GCPF block compression decompression and virtual binary buffers", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar f = ClassDB.class_call_static("FileAccess", "open_compressed", "res://a.cmp", 2, 1)\n\tf.store_buffer(PackedByteArray([1, 2, 3]))\n\tf.close()\n\tvar r = ClassDB.class_call_static("FileAccess", "open_compressed", "res://a.cmp", 1, 1)\n\tprint(r.get_buffer(3).hex_encode(), r.get_length())\n\tr.close()\n',
    );
    expect(source).toContain("function $gdGcpfU32(bytes: readonly number[], offset: number): number {");
    expect(source).toContain("function $gdGcpfPushU32(out: number[], value: number): void {");
    expect(source).toContain("function $gdGcpfCompress(plain: readonly number[], mode: number): number[] {");
    expect(source).toContain("function $gdGcpfDecompress(bytes: readonly number[]): number[] | null {");
    expect(source).toContain("const $count = plain.length === 0 ? 1 : Math.ceil(plain.length / $blockSize);");
    expect(source).toContain("for (const $block of $blocks) $gdGcpfPushU32($out, $block.length);");
    expect(source).toContain("const $encodedBytes = this.virtualKind === \"enc\" ? gdEncPackage(this.virtualBytes, this.virtualKey, this.virtualIV) : $gdGcpfCompress(this.virtualBytes, this.virtualCompression);");
    expect(source).toContain("gdFileBytesByPath.set(this.virtualPath, $encodedBytes.slice());");
    expect(source).toContain("const $native = $gdGcpfDecompress($rawBytes);");
    expect(source).toContain("const $compressed = gdCompressBytes($chunk, $m);");
    expect(source).toContain("if ($mode === 0) $plain = gdFastlzDecompress($chunk, $expected);");
    expect(source).not.toContain("function $gdCompressBytes");
    expect(source).not.toContain("function $gdFastlzDecompress");
    expect(source).not.toContain("function $gdZstdDecompress");
    expect(source).toContain("store_buffer(_host: Host, buffer: object | number | string | boolean | null | undefined): boolean {");
    expect(source).toContain("get_buffer(_host: Host, length: number): GdPackedByteArray {");
    expect(source).toContain('if (methodName === "open_compressed") { const $flag = args.size() > 1 ? $intArg(1, 1) : 1; return $gdClassCallCodedFileObject(host, $stringArg(0), $flag, "cmp", [], [], $intArg(2, 0)); }');
  });
});

describe("P327 SVG image loader and complete ClassDB metadata compiler slices", () => {
  it("compiles SVG Image.load_from_file rasterization and full metadata classes", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar img = ClassDB.class_call_static("Image", "load_from_file", "res://a.svg")\n\tprint(img.get_width(), img.get_height(), img.get_format())\n\tprint(ClassDB.class_has_method("DisplayServer", "window_set_title", false), ClassDB.class_get_property_list("VisualShader", true).size() > 0, ClassDB.class_get_method_list("OpenXRInterface", true).size() > 0, ClassDB.class_has_method("RenderingServer", "get_rendering_device", false), ClassDB.class_get_property_list("EditorInterface", true).size() > 0)\n',
    );
    const extraStart = source.indexOf("const $gdClassDbExtraJson = ");
    const extraEnd = source.indexOf("let $gdClassDbParsed", extraStart);
    const extraText = source.slice(extraStart, extraEnd);
    expect(extraText).toContain('\\"DisplayServer\\":{');
    expect(extraText).toContain('\\"VisualShader\\":{');
    expect(extraText).toContain('\\"VisualShaderNodeFloatOp\\":{');
    expect(extraText).toContain('\\"OpenXRInterface\\":{');
    expect(extraText).toContain('\\"RenderingServer\\":{');
    expect(extraText).toContain('\\"EditorInterface\\":{');
    expect(extraText).toContain('\\"TextServerManager\\":{');
    expect(extraText).toContain('\\"XRVRS\\":{');
    expect(source).toContain("function $gdSvgParseColor(value: string | null): [number, number, number, number] | null {");
    expect(source).toContain("function $gdSvgLoadImage($raw: readonly number[]): Variant | null {");
    expect(source).toContain("const $svgImage = $gdSvgLoadImage($raw);");
    expect(source).toContain('const $style = $parseStyle($attrs["style"] ?? "");');
    expect(source).toContain('const $alpha = $color[3] * $parseOpacity($style["fill-opacity"] ?? $attrs["fill-opacity"], 1) * $parseOpacity($style["opacity"] ?? $attrs["opacity"], 1);');
    expect(source).toContain("const $image = GdImage.createFromData($outW, $outH, false, 5, new GdPackedByteArray($buf));");
    expect(source).toContain('$gdClassDbHasMethod("DisplayServer", "window_set_title", false)');
    expect(source).toContain('$gdClassDbPropertyList("VisualShader", true)');
    expect(source).toContain('$gdClassDbMethodList("OpenXRInterface", true)');
  });
});

describe("P326 Image TGA loader and expanded metadata compiler slices", () => {
  it("compiles TGA Image.load_from_file decoding and new metadata classes", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar img = ClassDB.class_call_static("Image", "load_from_file", "res://a.tga")\n\tprint(img.get_width(), img.get_height(), img.get_format())\n\tprint(ClassDB.class_get_property_list("ENetConnection", true).size() > 0, ClassDB.class_get_method_list("GLTFDocument", true).size() > 0, ClassDB.class_has_method("ResourceImporterTexture", "import", false), ClassDB.class_get_method_list("MovieWriter", true).size() > 0)\n',
    );
    const extraStart = source.indexOf("const $gdClassDbExtraJson = ");
    const extraEnd = source.indexOf("let $gdClassDbParsed", extraStart);
    const extraText = source.slice(extraStart, extraEnd);
    expect(extraText).toContain('\\"ENetConnection\\":{');
    expect(extraText).toContain('\\"ENetMultiplayerPeer\\":{');
    expect(extraText).toContain('\\"WebRTCPeerConnection\\":{');
    expect(extraText).toContain('\\"GLTFDocument\\":{');
    expect(extraText).toContain('\\"GLTFState\\":{');
    expect(extraText).toContain('\\"ResourceImporterTexture\\":{');
    expect(extraText).toContain('\\"ResourceFormatLoader\\":{');
    expect(extraText).toContain('\\"MovieWriter\\":{');
    expect(source).toContain("function $gdClassCallImageLoadFile(host: Host, path: string): Variant {");
    expect(source).toContain("const $imageType = $raw[2] ?? 0;");
    expect(source).toContain("if ($colorMapType !== 0 || ($imageType !== 2 && $imageType !== 3)) return variantNull();");
    expect(source).toContain("const $topOrigin = ($descriptor & 0x20) !== 0;");
    expect(source).toContain("const $rightOrigin = ($descriptor & 0x10) !== 0;");
    expect(source).toContain('if (methodName === "load_from_file") return $gdClassCallImageLoadFile(host, $stringArg(0));');
    expect(source).toContain('$gdClassDbPropertyList("ENetConnection", true)');
    expect(source).toContain('$gdClassDbMethodList("GLTFDocument", true)');
    expect(source).toContain('$gdClassDbHasMethod("ResourceImporterTexture", "import", false)');
    expect(source).toContain('$gdClassDbMethodList("MovieWriter", true)');
  });
});

describe("P325 PathFollow3D posture ShaderIncludeDB and expanded metadata compiler slices", () => {
  it("compiles PathFollow3D correct_posture ShaderIncludeDB static dispatch and new metadata classes", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar t = Transform3D(Basis(), Vector3(1, 2, 3))\n\tprint(ClassDB.class_call_static("PathFollow3D", "correct_posture", t, 1))\n\tprint(ClassDB.class_call_static("ShaderIncludeDB", "list_built_in_include_files").size(), ClassDB.class_call_static("ShaderIncludeDB", "has_built_in_include_file", "x"), ClassDB.class_call_static("ShaderIncludeDB", "get_built_in_include_file", "x"))\n\tprint(ClassDB.class_get_property_list("AimModifier3D", true).size() > 0, ClassDB.class_get_method_list("TreeItem", true).size() > 0, ClassDB.class_get_property_list("UPNPDevice", true).size() > 0)\n',
    );
    const extraStart = source.indexOf("const $gdClassDbExtraJson = ");
    const extraEnd = source.indexOf("let $gdClassDbParsed", extraStart);
    const extraText = source.slice(extraStart, extraEnd);
    expect(extraText).toContain('\\"AimModifier3D\\":{');
    expect(extraText).toContain('\\"CSGPrimitive3D\\":{');
    expect(extraText).toContain('\\"GDScript\\":{');
    expect(extraText).toContain('\\"Lightmapper\\":{');
    expect(extraText).toContain('\\"NativeMenu\\":{');
    expect(extraText).toContain('\\"SkeletonModification2D\\":{');
    expect(extraText).toContain('\\"TreeItem\\":{');
    expect(extraText).toContain('\\"UPNP\\":{');
    expect(extraText).toContain('\\"ShaderIncludeDB\\":{');
    expect(source).toContain("function $gdPathFollowTransform(value: object | number | string | boolean | null | undefined): GdTransform3D | null {");
    expect(source).toContain("function $gdClassCallPathFollowCorrectPosture(transformArg: object | number | string | boolean | null | undefined, mode: number): Variant {");
    expect(source).toContain('if (className === "PathFollow3D" && methodName === "correct_posture") return $gdClassCallPathFollowCorrectPosture($arg(0), $intArg(1, 0));');
    expect(source).toContain('if (className === "ShaderIncludeDB") {');
    expect(source).toContain('if (methodName === "list_built_in_include_files") return $packedString(new GdPackedStringArray([]));');
    expect(source).toContain('if (methodName === "has_built_in_include_file") return variantBool(false);');
    expect(source).toContain('if (methodName === "get_built_in_include_file") return variantString("");');
    expect(source).toContain("void $gdPathFollowTransform;");
    expect(source).toContain("void $gdClassCallPathFollowCorrectPosture;");
    expect(source).toContain('$gdClassDbPropertyList("AimModifier3D", true)');
    expect(source).toContain('$gdClassDbMethodList("TreeItem", true)');
    expect(source).toContain('$gdClassDbPropertyList("UPNPDevice", true)');
  });
});

describe("P324 TLS PortableCompressed Multiplayer static and expanded metadata compiler slices", () => {
  it("compiles TLSOptions PortableCompressedTexture2D MultiplayerAPI static dispatch and new metadata classes", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar c = ClassDB.class_call_static("TLSOptions", "client", null, "example.com")\n\tprint(c.get_common_name_override())\n\tvar u = ClassDB.class_call_static("TLSOptions", "client_unsafe")\n\tClassDB.class_call_static("PortableCompressedTexture2D", "set_keep_all_compressed_buffers", true)\n\tprint(ClassDB.class_call_static("PortableCompressedTexture2D", "is_keeping_all_compressed_buffers"), u.is_unsafe_client())\n\tvar m = ClassDB.class_call_static("MultiplayerAPI", "create_default_interface")\n\tprint(ClassDB.class_call_static("MultiplayerAPI", "get_default_interface"), m.get_class())\n\tprint(ClassDB.class_get_property_list("AnimatableBody2D", true).size() > 0, ClassDB.class_get_method_list("Shape3D", true).size() > 0, ClassDB.class_get_property_list("X509Certificate", true).size() > 0)\n',
    );
    const extraStart = source.indexOf("const $gdClassDbExtraJson = ");
    const extraEnd = source.indexOf("let $gdClassDbParsed", extraStart);
    const extraText = source.slice(extraStart, extraEnd);
    expect(extraText).toContain('\\"TLSOptions\\":{');
    expect(extraText).toContain('\\"AnimatableBody2D\\":{');
    expect(extraText).toContain('\\"Shape3D\\":{');
    expect(extraText).toContain('\\"X509Certificate\\":{');
    expect(extraText).toContain('\\"GDScript\\":{');
    expect(extraText).toContain('\\"StreamPeerTLS\\":{');
    expect(extraText).toContain('\\"Compositor\\":{');
    expect(source).toContain("class $GdTLSOptions {");
    expect(source).toContain("function $gdClassCallTLSOptionsObject(options: $GdTLSOptions): Variant {");
    expect(source).toContain("function $gdClassCallSceneMultiplayerObject(): Variant {");
    expect(source).toContain("function $gdPortableCompressedKeepReset(host: Host): boolean {");
    expect(source).toContain("function $gdMultiplayerDefaultReset(host: Host): string {");
    expect(source).toContain('if (className === "TLSOptions") {');
    expect(source).toContain('if (methodName === "client" || methodName === "client_unsafe") {');
    expect(source).toContain('if (className === "PortableCompressedTexture2D") {');
    expect(source).toContain('if (methodName === "is_keeping_all_compressed_buffers") return variantBool($gdPortableCompressedKeepReset(host));');
    expect(source).toContain('if (className === "MultiplayerAPI") {');
    expect(source).toContain('if (methodName === "create_default_interface") return $gdClassCallSceneMultiplayerObject();');
    expect(source).toContain("void $gdClassCallTLSOptionsObject;");
    expect(source).toContain("void $gdPortableCompressedKeepReset;");
    expect(source).toContain("void $gdMultiplayerDefaultReset;");
    expect(source).toContain("void $gdClassCallSceneMultiplayerObject;");
    expect(source).toContain('$gdClassDbPropertyList("AnimatableBody2D", true)');
    expect(source).toContain('$gdClassDbMethodList("Shape3D", true)');
    expect(source).toContain('$gdClassDbPropertyList("X509Certificate", true)');
  });
});

describe("P323 Image BMP Ogg importer static and expanded metadata compiler slices", () => {
  it("compiles Image.load_from_file ResourceImporterOggVorbis dispatch and new metadata classes", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar img = ClassDB.class_call_static("Image", "load_from_file", "res://a.bmp")\n\tprint(img.get_width())\n\tvar b = Marshalls.base64_to_raw("T2dnUw==")\n\tvar s = ClassDB.class_call_static("ResourceImporterOggVorbis", "load_from_buffer", b)\n\tvar f = ClassDB.class_call_static("ResourceImporterOggVorbis", "load_from_file", "res://a.ogg")\n\tprint(s != null, f != null)\n\tprint(ClassDB.class_get_property_list("AnimationNode", true).size() > 0, ClassDB.class_get_method_list("Input", true).size() > 0, ClassDB.class_has_method("ZIPReader", "read_file", false))\n',
    );
    const extraStart = source.indexOf("const $gdClassDbExtraJson = ");
    const extraEnd = source.indexOf("let $gdClassDbParsed", extraStart);
    const extraText = source.slice(extraStart, extraEnd);
    expect(extraText).toContain('\\"AnimationNode\\":{');
    expect(extraText).toContain('\\"AudioEffect\\":{');
    expect(extraText).toContain('\\"Geometry2D\\":{');
    expect(extraText).toContain('\\"Input\\":{');
    expect(extraText).toContain('\\"HTTPClient\\":{');
    expect(extraText).toContain('\\"MultiplayerSpawner\\":{');
    expect(extraText).toContain('\\"ZIPReader\\":{');
    expect(extraText).toContain('\\"ResourceImporterOggVorbis\\":{');
    expect(source).toContain("function $gdClassCallImageLoadFile(host: Host, path: string): Variant {");
    expect(source).toContain('if (methodName === "load_from_file") return $gdClassCallImageLoadFile(host, $stringArg(0));');
    expect(source).toContain('if (className === "ResourceImporterOggVorbis") {');
    expect(source).toContain('if (methodName === "load_from_buffer") { const $raw = gdClassCallRaw($arg(0)); const $bytes = $raw instanceof GdPackedByteArray ? $raw : new GdPackedByteArray([]); return gdClassCallAudioStreamObject("AudioStreamOggVorbis", $bytes); }');
    expect(source).toContain('if (methodName === "load_from_file") return gdClassCallAudioStreamObject("AudioStreamOggVorbis", gdFileStaticBytes(host, $stringArg(0)));');
    expect(source).toContain("void $gdClassCallImageLoadFile;");
    expect(source).toContain('$gdClassCallStatic(host, "Image", "load_from_file", new GdArray([variantString("res://a.bmp")], "Variant"))');
    expect(source).toContain('$gdClassDbPropertyList("AnimationNode", true)');
    expect(source).toContain('$gdClassDbMethodList("Input", true)');
    expect(source).toContain('$gdClassDbHasMethod("ZIPReader", "read_file", false)');
  });
});

describe("P322 DPITexture FileDialog and expanded metadata compiler slices", () => {
  it("compiles DPITexture create_from_string FileDialog lists and new metadata classes", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar t = ClassDB.class_call_static("DPITexture", "create_from_string", "<svg></svg>", 2.0)\n\tprint(t.get_size())\n\tClassDB.class_call_static("FileDialog", "set_favorite_list", PackedStringArray(["res://a"]))\n\tprint(ClassDB.class_call_static("FileDialog", "get_favorite_list"))\n\tClassDB.class_call_static("FileDialog", "set_recent_list", PackedStringArray(["res://b"]))\n\tprint(ClassDB.class_call_static("FileDialog", "get_recent_list"))\n\tprint(ClassDB.class_get_property_list("Font", true).size() > 0, ClassDB.class_get_method_list("SurfaceTool", true).size() > 0, ClassDB.class_has_method("Crypto", "generate_rsa", false))\n',
    );
    const extraStart = source.indexOf("const $gdClassDbExtraJson = ");
    const extraEnd = source.indexOf("let $gdClassDbParsed", extraStart);
    const extraText = source.slice(extraStart, extraEnd);
    expect(extraText).toContain('\\"DPITexture\\":{');
    expect(extraText).toContain('\\"Font\\":{');
    expect(extraText).toContain('\\"FastNoiseLite\\":{');
    expect(extraText).toContain('\\"StyleBoxEmpty\\":{');
    expect(extraText).toContain('\\"SurfaceTool\\":{');
    expect(extraText).toContain('\\"Crypto\\":{');
    expect(extraText).toContain('\\"PhysicsShapeQueryParameters2D\\":{');
    expect(extraText).toContain('\\"NavigationPathQueryParameters3D\\":{');
    expect(source).toContain("class $GdDPITexture {");
    expect(source).toContain("function $gdClassCallDPITextureObject(source: string, scale: number): Variant {");
    expect(source).toContain("function $gdFileDialogSetList(host: Host, kind: string, value: object | number | string | boolean | null | undefined): void {");
    expect(source).toContain("if (className === \"DPITexture\") {");
    expect(source).toContain('if (methodName === "create_from_string") { const $scale = args.size() > 1 ? Number(gdClassCallRaw($arg(1)) ?? 1) : 1; return $gdClassCallDPITextureObject($stringArg(0), $scale); }');
    expect(source).toContain('if (methodName === "set_favorite_list") { $gdFileDialogSetList(host, "fav", $arg(0)); return variantNull(); }');
    expect(source).toContain('if (methodName === "get_favorite_list") return $packedString($gdFileDialogGetList(host, "fav"));');
    expect(source).toContain('if (methodName === "set_recent_list") { $gdFileDialogSetList(host, "recent", $arg(0)); return variantNull(); }');
    expect(source).toContain('if (methodName === "get_recent_list") return $packedString($gdFileDialogGetList(host, "recent"));');
    expect(source).toContain("void $gdClassCallDPITextureObject;");
    expect(source).toContain("void $gdFileDialogSetList;");
    expect(source).toContain('$gdClassDbPropertyList("Font", true)');
    expect(source).toContain('$gdClassDbMethodList("SurfaceTool", true)');
    expect(source).toContain('$gdClassDbHasMethod("Crypto", "generate_rsa", false)');
  });
});

describe("P321 Physics ray query static and expanded metadata compiler slices", () => {
  it("compiles PhysicsRayQueryParameters create dispatch Window focus and new metadata classes", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar q = ClassDB.class_call_static("PhysicsRayQueryParameters2D", "create", Vector2(1, 2), Vector2(3, 4), 7)\n\tq.collision_mask = 5\n\tprint(q.get_class(), q.from, q.to, q.collision_mask, q.collide_with_areas, q.hit_from_inside)\n\tprint(ClassDB.class_call_static("PhysicsRayQueryParameters3D", "create", Vector3(0, 0, 0), Vector3(1, 1, 1)).get_class())\n\tprint(ClassDB.class_call_static("Window", "get_focused_window") == null)\n\tprint(ClassDB.class_get_property_list("BoxShape3D", true).size() > 0, ClassDB.class_has_method("InputEventKey", "is_pressed", false))\n',
    );
    const extraStart = source.indexOf("const $gdClassDbExtraJson = ");
    const extraEnd = source.indexOf("let $gdClassDbParsed", extraStart);
    const extraText = source.slice(extraStart, extraEnd);
    expect(extraText).toContain('\\"PhysicsDirectSpaceState2D\\":{');
    expect(extraText).toContain('\\"BoxShape3D\\":{');
    expect(extraText).toContain('\\"SphereMesh\\":{');
    expect(extraText).toContain('\\"StyleBoxFlat\\":{');
    expect(extraText).toContain('\\"InputEvent\\":{');
    expect(extraText).toContain('\\"InputEventWithModifiers\\":{');
    expect(extraText).toContain('\\"InputEventKey\\":{');
    expect(extraText).toContain('\\"ShaderMaterial\\":{');
    expect(extraText).toContain('\\"Theme\\":{');
    expect(source).toContain("class $GdPhysicsRayQuery {");
    expect(source).toContain("function $gdClassCallRayQueryObject(className: string, from: object, to: object, collisionMask: number, exclude: GdArray): Variant {");
    expect(source).toContain('if ((className === "PhysicsRayQueryParameters2D" || className === "PhysicsRayQueryParameters3D") && methodName === "create") {');
    expect(source).toContain('return $gdClassCallRayQueryObject(className, $from, $to, $mask, $exclude);');
    expect(source).toContain('if (className === "Window" && methodName === "get_focused_window") return variantNull();');
    expect(source).toContain("void $gdClassCallRayQueryObject;");
    expect(source).toContain('variantMemberWrite(q, "collision_mask", variantInt(5))');
    expect(source).toContain('$variantMemberCall(host, q, "get_class")');
    expect(source).toContain('$gdClassDbHasMethod("InputEventKey", "is_pressed", false)');
  });
});

describe("P320 Tween static interpolation and expanded metadata compiler slices", () => {
  it("compiles Tween interpolate_value easing dispatch Thread static methods and new metadata classes", () => {
    const source = compileGd(
      'func run() -> void:\n\tprint(ClassDB.class_call_static("Tween", "interpolate_value", 0.0, 10.0, 0.25, 1.0, 2, 2))\n\tprint(ClassDB.class_call_static("Tween", "interpolate_value", Vector2(0, 0), Vector2(1, 1), 0.5, 1.0, 1, 1))\n\tprint(ClassDB.class_call_static("Thread", "is_main_thread"))\n\tprint(ClassDB.class_has_method("Thread", "is_main_thread", false), ClassDB.class_get_method_list("GridMap", true).size() > 0)\n',
    );
    const extraStart = source.indexOf("const $gdClassDbExtraJson = ");
    const extraEnd = source.indexOf("let $gdClassDbParsed", extraStart);
    const extraText = source.slice(extraStart, extraEnd);
    expect(extraText).toContain('\\"Thread\\":{');
    expect(extraText).toContain('\\"PhysicsRayQueryParameters2D\\":{\\"constants\\"');
    expect(extraText).toContain('\\"CSGBox3D\\":{\\"constants\\"');
    expect(extraText).toContain('\\"NavigationLink3D\\":{\\"constants\\"');
    expect(extraText).toContain('\\"AnimationNodeBlendSpace2D\\":{\\"constants\\"');
    expect(extraText).toContain('\\"VehicleWheel3D\\":{\\"constants\\"');
    expect(extraText).toContain('\\"GridMap\\":{\\"constants\\"');
    expect(source).not.toContain("function gdTweenEase(trans: number, ease: number, time: number, b: number, c: number, d: number): number {");
    expect(source).not.toContain("function gdTweenInterpolateValue(initialArg: object | number | string | boolean | null | undefined, deltaArg: object | number | string | boolean | null | undefined, elapsed: number, duration: number, trans: number, ease: number): Variant {");
    expect(source).toContain('if (className === "Tween" && methodName === "interpolate_value") return gdTweenInterpolateValue($arg(0), $arg(1), Number(gdClassCallRaw($arg(2)) ?? 0), Number(gdClassCallRaw($arg(3)) ?? 0), $intArg(4, 0), $intArg(5, 0));');
    expect(source).toContain('if (className === "Thread" && methodName === "is_main_thread") return variantBool(true);');
    expect(source).toContain("void gdTweenInterpolateValue;");
    expect(source).not.toContain("void gdTweenEase;");
    expect(source).toContain('$gdClassDbHasMethod("Thread", "is_main_thread", false)');
    expect(source).toContain('$gdClassDbMethodList("GridMap", true)');
  });
});

describe("P319 FileAccess coded static and expanded metadata compiler slices", () => {
  it("compiles encrypted compressed FileAccess static dispatch and new metadata classes", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar key = PackedByteArray()\n\tvar f = ClassDB.class_call_static("FileAccess", "open_encrypted", "res://a.enc", 2, key, PackedByteArray())\n\tf.store_string("hi")\n\tf.close()\n\tvar g = ClassDB.class_call_static("FileAccess", "open_encrypted_with_pass", "res://b.enc", 1, "pw")\n\tprint(g.get_as_text())\n\tvar h = ClassDB.class_call_static("FileAccess", "open_compressed", "res://c.dat", 2, 1)\n\th.close()\n\tprint(ClassDB.class_has_method("PopupMenu", "add_item", false), ClassDB.class_get_method_list("CodeEdit", true).size() > 0)\n',
    );
    const extraStart = source.indexOf("const $gdClassDbExtraJson = ");
    const extraEnd = source.indexOf("let $gdClassDbParsed", extraStart);
    const extraText = source.slice(extraStart, extraEnd);
    expect(extraText).toContain('\\"PopupMenu\\":{\\"constants\\"');
    expect(extraText).toContain('\\"FileDialog\\":{\\"constants\\"');
    expect(extraText).toContain('\\"GraphEdit\\":{\\"constants\\"');
    expect(extraText).toContain('\\"CodeEdit\\":{\\"constants\\"');
    expect(extraText).toContain('\\"NavigationMesh\\":{\\"constants\\"');
    expect(extraText).toContain('\\"RayCast2D\\":{\\"constants\\"');
    expect(extraText).toContain('\\"CollisionPolygon2D\\":{\\"constants\\"');
    expect(source).toContain("function $gdCodedEncrypt(text: string, key: readonly number[], iv: readonly number[]): string {");
    expect(source).toContain("function $gdCodedDecrypt(raw: string, key: readonly number[], iv: readonly number[]): string {");
    expect(source).toContain("function $gdCodedCompress(text: string, compressionMode: number): string {");
    expect(source).toContain("function $gdCodedDecompress(raw: string): string {");
    expect(source).toContain("function $gdClassCallCodedFileObject(host: Host, path: string, flag: number, kind: string, key: number[], iv: number[], compression: number): Variant {");
    expect(source).toContain('if (methodName === "open_encrypted") { const $flag = args.size() > 1 ? $intArg(1, 1) : 1;');
    expect(source).toContain('return $gdClassCallCodedFileObject(host, $stringArg(0), $flag, "enc", $key, $iv, 0);');
    expect(source).toContain('return $gdClassCallCodedFileObject(host, $stringArg(0), $flag, "enc", $gdCodedPassKey($stringArg(2)), [], 0);');
    expect(source).toContain('return $gdClassCallCodedFileObject(host, $stringArg(0), $flag, "cmp", [], [], $intArg(2, 0));');
    expect(source).toContain('$variantMemberCall(host, f, "store_string", "hi")');
    expect(source).toContain('$variantMemberCall(host, f, "close")');
    expect(source).toContain('$variantMemberCall(host, g, "get_as_text")');
    expect(source).toContain('$gdClassDbHasMethod("PopupMenu", "add_item", false)');
    expect(source).toContain('$gdClassDbMethodList("CodeEdit", true)');
  });
});

describe("P318 AudioServer singleton compiler slices", () => {
  it("compiles AudioServer bus volume effects layout dispatch and AudioEffect constructors", () => {
    const source = compileGd(
      'func run() -> void:\n\tprint(AudioServer.get_bus_count(), AudioServer.get_bus_name(0))\n\tAudioServer.set_bus_volume_db(0, -6.0)\n\tprint(AudioServer.get_bus_volume_linear(0))\n\tAudioServer.add_bus(1)\n\tAudioServer.set_bus_name(1, "Ambience")\n\tAudioServer.set_bus_send(1, "Master")\n\tAudioServer.set_bus_mute(1, true)\n\tAudioServer.move_bus(1, -1)\n\tAudioServer.remove_bus(1)\n\tvar fx = AudioEffectAmplify.new()\n\tAudioServer.add_bus_effect(0, fx)\n\tprint(AudioServer.get_bus_effect_count(0), AudioServer.is_bus_effect_enabled(0, 0))\n\tAudioServer.swap_bus_effects(0, 0, 1)\n\tAudioServer.remove_bus_effect(0, 0)\n\tvar layout = AudioServer.generate_bus_layout()\n\tAudioServer.set_bus_layout(layout)\n\tprint(layout.get_class(), AudioServer.get_bus_count())\n',
    );
    expect(source).not.toContain("class $GdAudioServer {");
    expect(source).not.toContain("class $GdAudioBus {");
    expect(source).not.toContain("class $GdAudioEffect {");
    expect(source).not.toContain("function gdAudioEffectNew(className: string): Variant {");
    expect(source).not.toContain("function gdAudioServerGet(host: Host): $GdAudioServer {");
    expect(source).toContain("gdAudioServerGet(host).get_bus_count()");
    expect(source).toContain("gdAudioServerGet(host).get_bus_name(0)");
    expect(source).toContain("gdAudioServerGet(host).set_bus_volume_db(0, (-6.0))");
    expect(source).toContain("gdAudioServerGet(host).get_bus_volume_linear(0)");
    expect(source).toContain("gdAudioServerGet(host).add_bus(1)");
    expect(source).toContain("gdAudioServerGet(host).move_bus(1, (-1))");
    expect(source).toContain("gdAudioServerGet(host).add_bus_effect(0, fx, -1)");
    expect(source).toContain('gdAudioEffectNew("AudioEffectAmplify")');
    expect(source).toContain("gdAudioServerGet(host).generate_bus_layout()");
    expect(source).toContain("gdAudioServerGet(host).set_bus_layout(layout)");
    expect(source).toContain("void gdAudioEffectNew;");
    expect(source).toContain("void gdAudioServerGet;");
    expect(() => compileGd("AudioServer.set_bus_mute(0)\n")).toThrow();
  });
});

describe("P317 AudioStream MP3 length WAV save and AudioServer metadata compiler slices", () => {
  it("compiles MP3 duration parsing, canonical WAV saving, audio unique IDs and expanded audio metadata", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar m = ClassDB.class_call_static("AudioStreamMP3", "load_from_buffer", Marshalls.base64_to_raw("SUQz"))\n\tprint(m.get_length())\n\tvar w = ClassDB.class_call_static("AudioStreamWAV", "load_from_buffer", PackedByteArray())\n\tprint(w.save_to_wav("res://x.wav"))\n\tprint(ClassDB.class_call_static("AudioStreamWAV", "generate_scene_unique_id"))\n\tprint(ClassDB.class_has_method("AudioServer", "set_bus_volume_db", false), ClassDB.class_get_property_list("AudioEffectReverb", true).size())\n',
    );
    const extraStart = source.indexOf("const $gdClassDbExtraJson = ");
    const extraEnd = source.indexOf("let $gdClassDbParsed", extraStart);
    const extraText = source.slice(extraStart, extraEnd);
    expect(extraText).toContain('\\"AudioServer\\":{\\"constants\\"');
    expect(extraText).toContain('\\"AudioEffectCompressor\\":{\\"constants\\"');
    expect(extraText).toContain('\\"AudioEffectReverb\\":{\\"constants\\"');
    expect(extraText).toContain('\\"AudioStreamGenerator\\":{\\"constants\\"');
    expect(extraText).toContain('\\"AudioStreamRandomizer\\":{\\"constants\\"');
    expect(source).not.toContain("function gdAudioMp3Header(bytes: readonly number[], offset: number): { sampleRate: number; frameLength: number; samples: number; sideLen: number } | null {");
    expect(source).not.toContain("function gdAudioMp3Length(bytes: GdPackedByteArray): number {");
    expect(source).not.toContain("function gdAudioEncodeWav(data: GdPackedByteArray, format: number, mixRate: number, stereo: boolean): number[] {");
    expect(source).not.toContain("save_to_wav(host: Host, path: string): number {");
    expect(source).not.toContain("const $bytes = gdAudioEncodeWav(this.data, this.format, this.mixRate, this.stereo);");
    expect(source).toContain('if (methodName === "generate_scene_unique_id" && (className === "AudioStream" || className === "AudioStreamWAV" || className === "AudioStreamMP3" || className === "AudioStreamOggVorbis"))');
    expect(source).toContain('$variantMemberCall(host, m, "get_length")');
    expect(source).toContain('$variantMemberCall(host, w, "save_to_wav", "res://x.wav")');
    expect(source).toContain('$gdClassDbHasMethod("AudioServer", "set_bus_volume_db", false)');
    expect(source).toContain('$gdClassDbPropertyList("AudioEffectReverb", true)');
  });
});

describe("P316 ClassDB audio streams and FileAccess static compiler slices", () => {
  it("compiles audio stream factories, FileAccess static bytes and expanded metadata", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar b = Marshalls.base64_to_raw("UklGRg==")\n\tvar w = ClassDB.class_call_static("AudioStreamWAV", "load_from_buffer", b)\n\tvar m = ClassDB.class_call_static("AudioStreamMP3", "load_from_file", "res://a.mp3")\n\tvar o = ClassDB.class_call_static("AudioStreamOggVorbis", "load_from_file", "res://a.ogg")\n\tprint(w.get_length(), m.get_bpm(), o.get_tags())\n\tprint(ClassDB.class_call_static("FileAccess", "get_file_as_bytes", "res://a.mp3"))\n\tprint(ClassDB.class_call_static("FileAccess", "file_exists", "res://a.mp3"))\n\tprint(ClassDB.class_has_method("AudioStreamMP3", "load_from_buffer", false), ClassDB.class_has_method("AudioStreamOggVorbis", "load_from_file", false), ClassDB.class_get_method_list("Window", false).size(), ClassDB.class_get_property_list("Viewport", true).size())\n',
    );
    const extraStart = source.indexOf("const $gdClassDbExtraJson = ");
    const extraEnd = source.indexOf("let $gdClassDbParsed", extraStart);
    const extraText = source.slice(extraStart, extraEnd);
    expect(extraText).toContain('\\"AudioStreamMP3\\":{\\"constants\\"');
    expect(extraText).toContain('\\"AudioStreamOggVorbis\\":{\\"constants\\"');
    expect(extraText).toContain('\\"Window\\":{\\"constants\\"');
    expect(extraText).toContain('\\"Viewport\\":{\\"constants\\"');
    expect(extraText).toContain('\\"SubViewport\\":{\\"constants\\"');
    expect(source).not.toContain("function gdAudioWavData(bytes: GdPackedByteArray): { format: number; mixRate: number; stereo: boolean; data: GdPackedByteArray } | null {");
    expect(source).not.toContain("function gdAudioOggLength(bytes: GdPackedByteArray): number {");
    expect(source).not.toContain("class GdClassDbAudioStream {");
    expect(source).not.toContain("function gdClassCallAudioStreamObject(className: string, bytes: GdPackedByteArray): Variant {");
    expect(source).toContain('if (className === "AudioStreamWAV" || className === "AudioStreamMP3" || className === "AudioStreamOggVorbis") {');
    expect(source).toContain('if (methodName === "load_from_buffer") { const $raw = gdClassCallRaw($arg(0)); const $bytes = $raw instanceof GdPackedByteArray ? $raw : new GdPackedByteArray([]); return gdClassCallAudioStreamObject(className, $bytes); }');
    expect(source).toContain('if (methodName === "load_from_file") return gdClassCallAudioStreamObject(className, gdFileStaticBytes(host, $stringArg(0)));');
    expect(source).toContain('if (methodName === "get_file_as_bytes") return $packedByte(gdFileStaticBytes(host, $stringArg(0)));');
    expect(source).not.toContain("function gdFileStaticBytes(host: Host, path: string): GdPackedByteArray {");
    expect(source).toContain('$variantMemberCall(host, w, "get_length")');
    expect(source).toContain('$variantMemberCall(host, m, "get_bpm")');
    expect(source).toContain('$variantMemberCall(host, o, "get_tags")');
    expect(source).toContain('$gdClassDbMethodList("Window", false)');
    expect(source).toContain('$gdClassDbPropertyList("Viewport", true)');
  });
});

describe("P315 ClassDB extra metadata and ImageTexture compiler slices", () => {
  it("compiles expanded physics text navigation tile particle environment metadata and ImageTexture factory", () => {
    const source = compileGd(
      'func run() -> void:\n\tprint(ClassDB.class_get_method_list("TextEdit", false).size())\n\tprint(ClassDB.class_get_property_list("RigidBody2D", false).size())\n\tvar img = ClassDB.class_call_static("Image", "create", 2, 3, false, 5)\n\tvar tex = ClassDB.class_call_static("ImageTexture", "create_from_image", img)\n\ttex.update(img)\n\ttex.set_image(img)\n\tprint(tex != null, tex.get_width(), tex.get_height(), tex.has_alpha())\n',
    );
    const extraStart = source.indexOf("const $gdClassDbExtraJson = ");
    const extraEnd = source.indexOf("let $gdClassDbParsed", extraStart);
    const extraText = source.slice(extraStart, extraEnd);
    expect(extraText).toContain('\\"TextEdit\\":{\\"constants\\"');
    expect(extraText).toContain('\\"RigidBody2D\\":{\\"constants\\"');
    expect(extraText).toContain('\\"StaticBody2D\\":{\\"constants\\"');
    expect(extraText).toContain('\\"NavigationAgent2D\\":{\\"constants\\"');
    expect(extraText).toContain('\\"NavigationAgent3D\\":{\\"constants\\"');
    expect(extraText).toContain('\\"TileMap\\":{\\"constants\\"');
    expect(extraText).toContain('\\"TileSet\\":{\\"constants\\"');
    expect(extraText).toContain('\\"CPUParticles2D\\":{\\"constants\\"');
    expect(extraText).toContain('\\"CPUParticles3D\\":{\\"constants\\"');
    expect(extraText).toContain('\\"Environment\\":{\\"constants\\"');
    expect(source).toContain("class $GdClassDbImageTexture {");
    expect(source).toContain("function $gdClassCallImageTextureObject(image: GdImage | null): Variant {");
    expect(source).toContain('if (className === "ImageTexture") {');
    expect(source).toContain('if (methodName === "create_from_image") { const $raw = gdClassCallRaw($arg(0)); return $gdClassCallImageTextureObject($raw instanceof GdImage ? $raw : null); }');
    expect(source).toContain('$variantMemberCall(host, tex, "update", img)');
    expect(source).toContain('$variantMemberCall(host, tex, "set_image", img)');
    expect(source).toContain('$gdClassDbMethodList("TextEdit", false)');
    expect(source).toContain('$gdClassDbPropertyList("RigidBody2D", false)');
  });
});

describe("P314 deep RegEx recursion compiler slices", () => {
  it("compiles recursion expansion up to one hundred and twenty-eight levels", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar r = RegEx.new()\n\tr.compile("a(?R)?b")\n\tprint(r.search("aaaaaaaaabbbbbbbbb").get_string())\n\tr.compile("(?<paren>\\\\((?:[^()]|(?&paren))*\\\\))")\n\tprint(r.search("x((((((((((a))))))))))y").get_string("paren"))\n',
    );
    expect(source).toContain("$recursionBudget: number = 4000;");
    expect(source).toContain("this.$recursionBudget = 4000;");
    expect(source).toContain("if (callDepth >= this.$maxRecursionDepth || this.$recursionBudget <= 0) { $pushAtom(\"(?!)\"); return; }");
    expect(source).toContain("this.$recursionBudget -= 1;");
    expect(source).toContain('$variantMemberCall(host, r, "compile", "a(?R)?b")');
    expect(source).toContain('$variantMemberCall(host, r, "compile", "(?<paren>\\\\((?:[^()]|(?&paren))*\\\\))"');
  });
});

describe("P313 ClassDB extra metadata and FileAccess temp compiler slices", () => {
  it("compiles expanded audio animation UI path particle metadata and FileAccess temp arguments", () => {
    const source = compileGd(
      'func run() -> void:\n\tprint(ClassDB.class_get_method_list("Animation", false).size())\n\tprint(ClassDB.class_get_property_list("AudioStreamPlayer2D", false).size())\n\tprint(ClassDB.class_get_property_list("TileMapLayer", false).size())\n\tprint(ClassDB.class_get_method_list("GPUParticles3D", false).size())\n\tvar t = ClassDB.class_call_static("FileAccess", "create_temp", 3, "pre_", "txt", true)\n\tvar d = FileAccess.create_temp(FileAccess.READ_WRITE, "dir_", "dat", false)\n\tprint(t != null, d != null)\n',
    );
    const extraStart = source.indexOf("const $gdClassDbExtraJson = ");
    const extraEnd = source.indexOf("let $gdClassDbParsed", extraStart);
    const extraText = source.slice(extraStart, extraEnd);
    expect(extraText).toContain('\\"Animation\\":{\\"constants\\"');
    expect(extraText).toContain('\\"AnimationTree\\":{\\"constants\\"');
    expect(extraText).toContain('\\"AudioStreamPlayer2D\\":{\\"constants\\"');
    expect(extraText).toContain('\\"ProgressBar\\":{\\"constants\\"');
    expect(extraText).toContain('\\"TileMapLayer\\":{\\"constants\\"');
    expect(extraText).toContain('\\"GPUParticles3D\\":{\\"constants\\"');
    expect(extraText).toContain('\\"Slider\\":{\\"constants\\"');
    expect(source).not.toContain('function gdFileCreateTemp(host: Host, mode: number, prefix: string = "", extension: string = "", keep: boolean = false): number | null {');
    expect(source).toContain('if (methodName === "create_temp") { const $flag = args.size() > 0 ? $intArg(0, 3) : 3;');
    expect(source).toContain('gdFileCreateTemp(host, $mode, $stringArg(1), $stringArg(2), $boolArg(3, false))');
    expect(source).toContain('gdFileCreateTemp(host, 3, "dir_", "dat", false)');
    expect(source).toContain('$gdClassDbMethodList("Animation", false)');
    expect(source).toContain('$gdClassDbPropertyList("AudioStreamPlayer2D", false)');
    expect(source).toContain('$gdClassDbPropertyList("TileMapLayer", false)');
    expect(source).toContain('$gdClassDbMethodList("GPUParticles3D", false)');
  });
});

describe("P312 ConfigFile native text compiler slices", () => {
  it("compiles native ConfigFile key value encoding parsing and save validation", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar c = ConfigFile.new()\n\tc.set_value("s", "key with space", "v")\n\tc.set_value("s", "sn", StringName("name"))\n\tc.set_value("s", "np", NodePath("a/b:c"))\n\tvar err = c.save("res://tmp/x.cfg")\n\tprint(err, c.encode_to_text(), c.parse(c.encode_to_text()))\n',
    );
    expect(source).toContain("$decodeValue(raw: string): Variant {");
    expect(source).toContain("$encodeKey(key: string): string {");
    expect(source).toContain("$encodeValue(value: Variant): string {");
    expect(source).toContain("$writeText(host: Host, path: string, text: string): number {");
    expect(source).toContain('if ($marker.$cfStringKind === "stringName" || $marker.$cfStringKind === "nodePath")');
    expect(source).toContain('if ($trimmed.startsWith("[")) {');
    expect(source).toContain('if ($currentName === null) $currentName = "";');
    expect(source).toContain('if ($parent !== "res://") {');
    expect(source).toContain('return this.$writeText(host, path, this.encode_to_text(host));');
    expect(source).toContain('$variantMemberCall(host, c, "set_value", "s", "sn", ({ $cfStringKind: "stringName", value: "name" } as never as object))');
    expect(source).toContain('$variantMemberCall(host, c, "set_value", "s", "np", ({ $cfStringKind: "nodePath", value: "a/b:c" } as never as object))');
  });
});

describe("P311 ClassDB DirAccess static call compiler slices", () => {
  it("compiles DirAccess open and create_temp static dispatch with a directory object wrapper", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar d = ClassDB.class_call_static("DirAccess", "open", "res://tmp")\n\tprint(d.get_current_dir(), d.get_files(), d.get_directories())\n\td.list_dir_begin()\n\tprint(d.get_next(), d.current_is_dir())\n\td.list_dir_end()\n\tprint(d.dir_exists("sub"), d.make_dir("x"), d.remove("x"))\n\td.change_dir("sub")\n\tvar t = ClassDB.class_call_static("DirAccess", "create_temp", "tmp_", false)\n\tprint(t != null)\n',
    );
    expect(source).toContain("class $GdClassDbDir {");
    expect(source).toContain("function $gdClassCallDirObject(handle: number | null): Variant {");
    expect(source).toContain('if (methodName === "open") return $gdClassCallDirObject(host.fs.openDir($stringArg(0)));');
    expect(source).toContain('if (methodName === "create_temp") return $gdClassCallDirObject(gdDirCreateTemp(host, $stringArg(0), $boolArg(1, false)));');
    expect(source).toContain("change_dir(host: Host, toDir: string): number { return gdDirChangeDir(host, this.handle, String(toDir)); }");
    expect(source).toContain("get_files(host: Host): GdPackedStringArray { return new GdPackedStringArray(gdDirFiles(host, this.handle)); }");
    expect(source).toContain("list_dir_begin(host: Host): number { return gdDirListBegin(host, this.handle); }");
    expect(source).toContain("current_is_dir(host: Host): boolean { return gdDirCurrentIsDir(host, this.handle); }");
    expect(source).toContain("copy(host: Host, from: string, to: string): number { return gdDirCopy(host, String(from), String(to)); }");
    expect(source).toContain('$gdClassCallStatic(host, "DirAccess", "open", new GdArray([variantString("res://tmp")], "Variant"))');
    expect(source).toContain('$gdClassCallStatic(host, "DirAccess", "create_temp", new GdArray([variantString("tmp_"), variantBool(false)], "Variant"))');
  });
});

describe("P310 ClassDB FileAccess static call compiler slices", () => {
  it("compiles FileAccess open and create_temp static dispatch with a file object wrapper", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar w = ClassDB.class_call_static("FileAccess", "open", "res://x.txt", 2)\n\tw.store_string("hi")\n\tw.close()\n\tvar r = ClassDB.class_call_static("FileAccess", "open", "res://x.txt", 1)\n\tprint(r.get_as_text())\n\tr.close()\n\tvar t = ClassDB.class_call_static("FileAccess", "create_temp", 3)\n\tt.close()\n',
    );
    expect(source).toContain("class $GdClassDbFile {");
    expect(source).toContain("function $gdClassCallFileObject(handle: number | null): Variant {");
    expect(source).toContain('if (methodName === "open") { const $flag = args.size() > 1 ? $intArg(1, 1) : 1;');
    expect(source).toContain('if (methodName === "create_temp") { const $flag = args.size() > 0 ? $intArg(0, 3) : 3;');
    expect(source).toContain('return $gdClassCallFileObject(gdFileOpen(host, $stringArg(0), gdFileMode($mode)));');
    expect(source).toContain('return $gdClassCallFileObject(gdFileCreateTemp(host, $mode, $stringArg(1), $stringArg(2), $boolArg(3, false)));');
    expect(source).toContain("get_as_text(host: Host): string {");
    expect(source).toContain('return this.handle === null ? "" : host.fs.readAll(this.handle);');
    expect(source).toContain("store_csv_line(host: Host, values: object | number | string | boolean | null | undefined, delim: string = \",\"): boolean");
    expect(source).toContain('$gdClassCallStatic(host, "FileAccess", "open", new GdArray([variantString("res://x.txt"), variantInt(2)], "Variant"))');
    expect(source).toContain('$gdClassCallStatic(host, "FileAccess", "open", new GdArray([variantString("res://x.txt"), variantInt(1)], "Variant"))');
    expect(source).toContain('$gdClassCallStatic(host, "FileAccess", "create_temp", new GdArray([variantInt(3)], "Variant"))');
  });
});

describe("P309 ClassDB UI and 3D metadata compiler slices", () => {
  it("compiles expanded UI container 3D physics light and material metadata", () => {
    const source = compileGd(
      'func run() -> void:\n\tprint(ClassDB.class_get_property_list("Label", false).size())\n\tprint(ClassDB.class_get_method_list("Button", false).size())\n\tprint(ClassDB.class_get_enum_constants("LineEdit", "VirtualKeyboardType", true))\n\tprint(ClassDB.class_get_property_list("MeshInstance3D", false).size())\n\tprint(ClassDB.class_get_method_list("CharacterBody3D", false).size())\n\tprint(ClassDB.class_get_property_list("StandardMaterial3D", false).size())\n\tprint(ClassDB.class_get_property_getter("BaseMaterial3D", "albedo_color"))\n',
    );
    const extraStart = source.indexOf("const $gdClassDbExtraJson = ");
    const extraEnd = source.indexOf("let $gdClassDbParsed", extraStart);
    expect(extraStart).toBeGreaterThan(-1);
    expect(extraEnd).toBeGreaterThan(extraStart);
    const extraText = source.slice(extraStart, extraEnd);
    expect(extraText).toContain('\\"Label\\":{\\"constants\\"');
    expect(extraText).toContain('\\"Button\\":{\\"constants\\"');
    expect(extraText).toContain('\\"LineEdit\\":{\\"constants\\"');
    expect(extraText).toContain('\\"Container\\":{\\"constants\\"');
    expect(extraText).toContain('\\"MeshInstance3D\\":{\\"constants\\"');
    expect(extraText).toContain('\\"CharacterBody3D\\":{\\"constants\\"');
    expect(extraText).toContain('\\"BaseMaterial3D\\":{\\"constants\\"');
    expect(extraText).toContain('\\"StandardMaterial3D\\":{\\"constants\\"');
    expect(source).toContain('$gdClassDbPropertyList("Label", false)');
    expect(source).toContain('$gdClassDbMethodList("Button", false)');
    expect(source).toContain('$gdClassDbEnumConstants("LineEdit", "VirtualKeyboardType", true)');
    expect(source).toContain('$gdClassDbPropertyList("MeshInstance3D", false)');
    expect(source).toContain('$gdClassDbMethodList("CharacterBody3D", false)');
    expect(source).toContain('$gdClassDbPropertyMeta("BaseMaterial3D", "albedo_color", "getters")');
  });
});

describe("P308 ClassDB high-use metadata compiler slices", () => {
  it("compiles expanded Node3D Sprite2D Camera2D metadata and float property defaults", () => {
    const source = compileGd(
      'func run() -> void:\n\tprint(ClassDB.class_get_property_list("Node3D", false).size())\n\tprint(ClassDB.class_get_method_list("Sprite2D", false).size())\n\tprint(ClassDB.class_get_enum_constants("Camera2D", "AnchorMode", true))\n\tprint(ClassDB.class_get_property_default_value("Timer", "wait_time"))\n\tprint(ClassDB.class_get_property_getter("Node3D", "position"))\n',
    );
    const extraStart = source.indexOf("const $gdClassDbExtraJson = ");
    const extraEnd = source.indexOf("let $gdClassDbParsed", extraStart);
    expect(extraStart).toBeGreaterThan(-1);
    expect(extraEnd).toBeGreaterThan(extraStart);
    const extraText = source.slice(extraStart, extraEnd);
    expect(extraText).toContain('\\"Node3D\\":{\\"constants\\"');
    expect(extraText).toContain('\\"Sprite2D\\":{\\"constants\\"');
    expect(extraText).toContain('\\"Camera2D\\":{\\"constants\\"');
    expect(source).toContain("function $gdClassDbPropertyType(cls: string, property: string): number {");
    expect(source).toContain("if ($gdClassDbPropertyType(cls, property) === 3) {");
    expect(source).toContain('if (($meta.kind === "float" || $meta.kind === "int") && typeof $meta.value === "number") return variantFloat($meta.value);');
    expect(source).toContain('$gdClassDbPropertyList("Node3D", false)');
    expect(source).toContain('$gdClassDbMethodList("Sprite2D", false)');
    expect(source).toContain('$gdClassDbEnumConstants("Camera2D", "AnchorMode", true)');
    expect(source).toContain('$gdClassDbPropertyDefault("Timer", "wait_time")');
    expect(source).toContain('$gdClassDbPropertyMeta("Node3D", "position", "getters")');
  });
});

describe("P307 ClassDB Image static call compiler slices", () => {
  it("compiles ClassDB.class_call_static Image creation dispatch and texture runtime", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar img = ClassDB.class_call_static("Image", "create", 2, 2, false, 5)\n\tprint(img.get_width(), img.get_height(), img.get_format())\n\tvar data = PackedByteArray([10, 20, 30, 40])\n\tvar img2 = ClassDB.class_call_static("Image", "create_from_data", 1, 1, false, 5, data)\n\tprint(img2.get_pixel(0, 0))\n',
    );
    expect(source).toContain('if (className === "Image") {');
    expect(source).toContain('if (methodName === "new") return gdTextureClassNew("Image");');
    expect(source).toContain('if (methodName === "create" || methodName === "create_empty") { const $image = GdImage.create(');
    expect(source).toContain('if (methodName === "create_from_data") { const $rawData = gdClassCallRaw($arg(4));');
    expect(source).toContain("const $image = GdImage.createFromData($intArg(0), $intArg(1), $boolArg(2, false), $intArg(3, 0), $bytes);");
    expect(source).not.toContain('class GdImage extends GdTextureBase {');
    expect(source).toContain('$gdClassCallStatic(host, "Image", "create", new GdArray([variantInt(2), variantInt(2), variantBool(false), variantInt(5)], "Variant"))');
    expect(source).toContain('$gdClassCallStatic(host, "Image", "create_from_data", new GdArray([variantInt(1), variantInt(1), variantBool(false), variantInt(5)');
  });
});

describe("P306 ClassDB metadata compiler slices", () => {
  it("compiles expanded ClassDB metadata, enum order overrides and default node properties", () => {
    const source = compileGd(
      'func run() -> void:\n\tprint(ClassDB.class_get_property_list("Node2D", false).size())\n\tprint(ClassDB.class_get_enum_constants("Node", "ProcessMode", true))\n\tvar n = ClassDB.instantiate("Node")\n\tprint(ClassDB.class_get_property(n, "editor_description"))\n\tn.free()\nrun()\n',
    );
    expect(source).toContain("const $gdClassDbExtraJson = ");
    expect(source).toContain("const $extraRoot = (gdJsonParse($gdClassDbExtraJson) as never as { rawValue: GdDict }).rawValue;");
    expect(source).toContain("for (const $cls of $extraMeta.keys()) $meta.set(String($cls), $extraMeta.get($cls));");
    expect(source).toContain('if ($entry instanceof GdDict) $entry.set("enums", $extraEnums.get($cls));');
    expect(source).toContain('if (name === "editor_description") return this.editorDescription;');
    expect(source).toContain('$gdClassDbPropertyList("Node2D", false)');
    expect(source).toContain('$gdClassDbEnumConstants("Node", "ProcessMode", true)');
    expect(source).toContain('variantMemberRead(n, "editor_description")');
  });
});

describe("P305 RegEx deep recursion compiler slices", () => {
  it("compiles deep recursive subroutines with a shared expansion budget", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar r = RegEx.new()\n\tr.compile("a(?R)?b")\n\tprint(r.search("aaaaaaaaabbbbbbbbb").get_string())\n\tr.compile("(?<paren>\\\\((?:[^()]|(?&paren))*\\\\))")\n\tprint(r.search("x((((((((((a))))))))))y").get_string("paren"))\n\tr.compile("(\\\\((?:[^()]|(?1))*\\\\))")\n\tprint(r.search("((((((((((a))))))))))").get_string())\n',
    );
    expect(source).toContain("$recursionBudget: number = 4000;");
    expect(source).toContain("this.$recursionBudget = 4000;");
    expect(source).toContain("if (callDepth >= this.$maxRecursionDepth || this.$recursionBudget <= 0) { $pushAtom(\"(?!)\"); return; }");
    expect(source).toContain("this.$recursionBudget -= 1;");
    expect(source).toContain('$variantMemberCall(host, r, "compile", "a(?R)?b")');
    expect(source).toContain('$variantMemberCall(host, r, "compile", "(?<paren>\\\\((?:[^()]|(?&paren))*\\\\))"');
  });
});

describe("P304 int64 literal compiler slices", () => {
  it("compiles exact int64 literals with bigint helpers and variant support", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar x = 9007199254740993\n\tvar y = 0x123456789abcdef0\n\tvar v: Variant = x\n\tprint(x + 1, x == 9007199254740993, abs(-x), v + 1, v == x, float(x), str(y))\n\tvar r = RandomNumberGenerator.new()\n\tr.seed = 1234567890123456789\n\tprint(r.seed, typeof(x))\n',
    );
    expect(source).toContain("let x: number = (9007199254740993n as never as number);");
    expect(source).toContain("let y: number = (1311768467463790320n as never as number);");
    expect(source).toContain("function $gdIntToBig(value: number): bigint {");
    expect(source).toContain("function $gdIntFromBig(value: bigint): number {");
    expect(source).toContain("function $gdIntAdd(left: number, right: number): number {");
    expect(source).toContain("function $gdIntBitwise(left: number, right: number, operator: string): number {");
    expect(source).toContain("function $gdIntCompare(left: number, right: number): number {");
    expect(source).toContain("function $gdIntAbs(value: number): number {");
    expect(source).toContain("function $gdIntToFloat(value: number): number {");
    expect(source).toContain("function $gdVariantAdd(left: Variant, right: Variant): Variant {");
    expect(source).toContain("function $gdExactValueToPrint(");
    expect(source).toContain("return variantInt($gdIntAdd(left.value as never as number, right.value as never as number));");
    expect(source).toContain("$gdIntAdd(x, 1)");
    expect(source).toContain("$gdIntEquals(x, (9007199254740993n as never as number))");
    expect(source).toContain("$gdIntAbs($gdIntNeg(x))");
    expect(source).toContain("$gdVariantAdd(v, variantInt(1))");
    expect(source).toContain("$gdIntToFloat(x)");
    expect(source).toContain("void $gdIntAdd;");
    expect(source).toContain('variantMemberWrite(r, "seed", variantInt((1234567890123456789n as never as number)))');
  });
});

describe("P303 RegEx non-adjacent capture conditional compiler slices", () => {
  it("compiles non-adjacent capture conditionals with intermediate captures and branch aliases", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar r = RegEx.new()\n\tr.compile("(a)?x(?(1)b|c)")\n\tprint(r.search("axb").get_string(), r.search("xc").get_string())\n\tr.compile("(a)?(d)(?(1)b|c)")\n\tprint(r.search("dc").get_string(2))\n\tr.compile("(?<g>a)?x(?(<g>)b|c)")\n\tprint(r.search("xc").get_string())\n\tr.compile("(a)?x(?(1)b|c)y")\n\tprint(r.search("axcy").get_start())\n',
    );
    expect(source).toContain("const $atomRecords: { start: number; end: number; captures: number[]; quantifier: string; depth: number }[] = [];");
    expect(source).toContain("let $condAltCount = 0;");
    expect(source).toContain("const $renamedMiddle: string[] = [];");
    expect(source).toContain('const $combined = "(?:" + $yesSource + "|" + $noSource + ")";');
    expect(source).toContain('$pushAtom("(?:" + $yes + "|" + $no + ")");');
    expect(source).toContain("if (!$aliases.includes($target)) $aliases.push($target);");
    expect(source).toContain('$variantMemberCall(host, r, "compile", "(a)?x(?(1)b|c)")');
    expect(source).toContain('$variantMemberCall(host, r, "compile", "(a)?(d)(?(1)b|c)")');
  });
});

describe("P302 RegEx capture conditional compiler slices", () => {
  it("compiles exact optional and mandatory capture conditional rewrites", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar r = RegEx.new()\n\tr.compile("(a)?(?(1)b|c)")\n\tvar m = r.search("ac")\n\tprint(m.get_string(), m.get_start(), m.get_string(1))\n\tr.compile("(?<x>a)?(?(<x>)b|c)")\n\tprint(r.search("ab").get_string("x"))\n\tr.compile("(a)*(?(1)b|c)")\n\tprint(r.search("aab").get_string())\n\tr.compile("x(a)?(?(1)b|c)y")\n\tprint(r.search("xcy").get_string())\n',
    );
    expect(source).toContain("const $baseQuant = $quant;");
    expect(source).toContain("const $inner = $condText.slice(1, -1).trim();");
    expect(source).toContain("const $recQuant = $rec.quantifier;");
    expect(source).toContain('let $requiredSource = $bodyTokens.join("");');
    expect(source).toContain('const $combined = "(?:" + $yesSource + "|" + $noSource + ")";');
    expect(source).toContain("const $atomRecords: { start: number; end: number; captures: number[]; quantifier: string; depth: number }[] = [];");
    expect(source).toContain('$variantMemberCall(host, r, "compile", "(a)?(?(1)b|c)")');
    expect(source).toContain('$variantMemberCall(host, r, "compile", "x(a)?(?(1)b|c)y")');
  });
});

describe("P301 RandomNumberGenerator int64 state compiler slices", () => {
  it("compiles exact int64 RNG seed and state variants and comparisons", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar r = RandomNumberGenerator.new()\n\tr.seed = 12345\n\tvar s = r.state\n\tprint(s, r.get_state(), r.state == s, typeof(s), str(s))\n\tr.set_state(s)\n\tr.seed = r.get_state()\n\tprint(r.seed, r.get_seed())\n',
    );
    expect(source).toContain("seedBig: bigint = 0n;");
    expect(source).toContain("$toBigInt(value: object | number | string | boolean | null | undefined): bigint {");
    expect(source).toContain("$intVariant(value: bigint): Variant {");
    expect(source).toContain('$variantType: "int64"');
    expect(source).toContain("get_seed(_host: Host): Variant { return this.$intVariant(this.seedBig); }");
    expect(source).toContain("get_state(_host: Host): Variant { return this.$intVariant(this.pcgState); }");
    expect(source).toContain('$gdGetProperty(name: string): object | number | string | boolean | null | undefined { if (name === "seed")');
    expect(source).not.toContain('if ($meta.$variantType === "int64") return value;');
    expect(source).not.toContain("const leftBig = leftMeta.$int64;");
    expect(source).toContain('$variantMemberCall(host, r, "get_state")');
    expect(source).toContain('$variantMemberCall(host, r, "set_state", s)');
  });
});

describe("P300 RegEx recursion and conditional compiler slices", () => {
  it("compiles recursion, subroutine calls and conditional groups", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar r = RegEx.new()\n\tr.compile("a(?R)?b")\n\tprint(r.search("aaabbb").get_string())\n\tr.compile("(?<paren>[(](?:[^()]|(?&paren))*[)])")\n\tprint(r.search("(a(b)c)").get_string("paren"))\n\tr.compile("([(](?:[^()]|(?1))*[)])")\n\tprint(r.get_group_count())\n\tr.compile("(?(?=a)a|b)")\n\tprint(r.search("a").get_string())\n\tr.compile("(a)?(?(1)b|c)")\n\tprint(r.search("ab").get_string())\n',
    );
    expect(source).toContain("$matchingParen(pattern: string, open: number): number {");
    expect(source).toContain("$extractGroups(pattern: string): { bodies: Map<number, string>; names: Map<string, number> } {");
    expect(source).toContain("$splitConditional(pattern: string, start: number): { condition: string; yes: string; no: string; end: number } | null {");
    expect(source).toContain("$suffixInternalNames(source: string, suffix: string): string {");
    expect(source).toContain("const $emitSubroutine = (target: string): void => {");
    expect(source).toContain("if (callDepth >= this.$maxRecursionDepth || this.$recursionBudget <= 0) { $pushAtom(\"(?!)\"); return; }");
    expect(source).toContain("const $root = rootPattern === \"\" ? pattern : rootPattern;");
    expect(source).toContain("const $cond = this.$splitConditional(pattern, $i);");
    expect(source).toContain('$variantMemberCall(host, r, "compile", "a(?R)?b")');
    expect(source).toContain('$variantMemberCall(host, r, "compile", "(?(?=a)a|b)")');
    expect(source).toContain('$variantMemberCall(host, r, "compile", "(a)?(?(1)b|c)")');
  });
});

describe("P299 ResourceSaver binary resource compiler slices", () => {
  it("compiles binary res and scn serialization and loader decoding", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar r = Resource.new()\n\tr.set_meta("tag", "meta")\n\tvar path = "res://saved.res"\n\tprint(ResourceSaver.save(r, path), ResourceLoader.load(path).get_class())\n\tvar root = Node.new()\n\troot.set_name("Root")\n\tvar ps = PackedScene.new()\n\tps.pack(root)\n\troot.free()\n\tvar spath = "res://saved.scn"\n\tprint(ResourceSaver.save(ps, spath), ResourceLoader.load(spath).get_class())\n',
    );
    expect(source).not.toContain("function gdResourceSaverBinary(text: string): string {");
    expect(source).not.toContain("function gdResourceSaverBinaryPath(path: string): boolean {");
    expect(source).not.toContain("const $sceneText = gdResourceSaverBinaryPath($sceneTarget) ? gdResourceSaverBinary($serializeText(host)) : $serializeText(host);");
    expect(source).not.toContain("host.fs.storeString($handle, gdResourceSaverBinaryPath($target) ? gdResourceSaverBinary($text) : $text);");
    expect(source).toContain("function $gdResourceLoaderDecodeText(text: string): string {");
    expect(source).toContain("let $text = host.fs.readAll($handle);");
    expect(source).toContain("$text = $nativeResText !== null ? $nativeResText : $gdResourceLoaderDecodeText($text);");
    expect(source).toContain('$ext !== "res" && $ext !== "scn"');
    expect(source).toContain('const $parseExt = $trimmedText.startsWith("[gd_scene")');
    expect(source).toContain('"RSRC" + String.fromCharCode(0, 0, 0, 0');
    expect(source).toContain('gdResourceSaverSave(host, r, path, 0)');
    expect(source).toContain('$gdResourceLoaderLoad(host, path, "", 1)');
    expect(source).toContain('gdResourceSaverSave(host, ps, spath, 0)');
  });
});

describe("P298 RegEx branch reset compiler slices", () => {
  it("compiles branch reset alternatives, nested aliases and repeated capture groups", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar r = RegEx.new()\n\tr.compile("(?|(a)|(b))")\n\tvar m = r.search("b")\n\tprint(m.get_string(1))\n\tr.compile("(?|(?<x>a)|(?<x>b))(c)")\n\tprint(r.get_names(), r.sub("a b", "<$1>", true))\n\tr.compile("(?|(a)(b)|(c))(d)")\n\tprint(r.search("cd").get_group_count())\n',
    );
    expect(source).toContain("$splitBranchReset(pattern: string, start: number): { branches: string[]; end: number } | null {");
    expect(source).toContain("$renameBranchAlias(alias: string, baseOffset: number, branchIndex: number): string {");
    expect(source).toContain("$renameBranchSource(source: string, baseOffset: number, branchIndex: number): string {");
    expect(source).toContain("repeatedGroups: number[] = [];");
    expect(source).toContain("this.repeatedGroups = $result.repeatedGroups;");
    expect(source).toContain("const $repeated = regex.repeatedGroups.includes($i);");
    expect(source).toContain('$variantMemberCall(host, r, "compile", "(?|(a)|(b))")');
    expect(source).toContain('$variantMemberCall(host, r, "sub", "a b", "<$1>", true)');
  });
});

describe("P297 RegEx atomic groups and possessive quantifiers compiler slices", () => {
  it("compiles atomic groups, possessive quantifiers and internal backreferences", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar r = RegEx.new()\n\tr.compile("(?>a+)b")\n\tr.compile("a++a")\n\tr.compile("(a)(b)\\\\2\\\\1")\n\tvar m = r.search("abba")\n\tprint(m.get_string(), m.get_string(1), m.get_string(2))\n\tr.compile("(?<w>[a-z]++)")\n\tprint(r.sub("ab12 cd34", "<$1>", true))\n',
    );
    expect(source).toContain("const $openCapture = (userName: string | undefined, len: number): void => {");
    expect(source).toContain("const $openAtomic = (len: number): void => {");
    expect(source).toContain("const $pushAtom = (text: string): void => {");
    expect(source).toContain("let $lastAtomStart = 0;");
    expect(source).toContain('const $atomText = $out.slice($lastAtomStart).join("");');
    expect(source).toContain('const $aliases = regex.groupAliases[$i] ?? [];');
    expect(source).toContain('const $aliases = this.groupAliases[$index] ?? [];');
    expect(source).toContain('$variantMemberCall(host, r, "compile", "(?>a+)b")');
    expect(source).toContain('$variantMemberCall(host, r, "compile", "a++a")');
    expect(source).toContain('$variantMemberCall(host, r, "sub", "ab12 cd34", "<$1>", true)');
  });
});

describe("P296 RegEx advanced PCRE syntax compiler slices", () => {
  it("compiles PCRE translation, POSIX classes, named groups and replacement expansion", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar r = RegEx.new()\n\tr.compile("(?i)HELLO(?P<w>[a-z]+)")\n\tvar m = r.search("helloWorld")\n\tprint(m.get_string(), m.get_string("w"), r.get_names())\n\tprint(r.sub("item-42 and x-7", "[$1:$2]", true))\n\tr.compile("[[:alpha:]]+\\\\h+\\\\Qa+b\\\\E")\n\tprint(r.search("abc \\ta+b").get_string())\n',
    );
    expect(source).toContain("$translatePattern(pattern: string, initialExt: boolean = false, callDepth: number = 0, rootPattern: string = \"\"): { source: string; flags: string; captureCount: number; names: string[]; nameIndices: Map<string, number>; groupAliases: string[][]; repeatedGroups: number[] } {");
    expect(source).toContain("$translateClass(pattern: string, start: number): { text: string; end: number } {");
    expect(source).toContain("$posixRange(name: string): string | null {");
    expect(source).toContain("$posixNegRange(name: string): string | null {");
    expect(source).toContain("$modifierOf(flagText: string, allowed: string): string {");
    expect(source).toContain("$applyFlags(flagText: string, currentExt: boolean): boolean {");
    expect(source).toContain("$expandReplacement(replacement: string, result:");
    expect(source).toContain("$replacementToken(token: string, result:");
    expect(source).toContain('translated: string = "";');
    expect(source).toContain('flags: string = "";');
    expect(source).toContain("const $result = this.$translatePattern(this.pattern);");
    expect(source).toContain("this.$translatedForSubject($source.length)");
    expect(source).toContain("new GdPackedStringArray(this.names.slice().sort())");
    expect(source).toContain('$variantMemberCall(host, r, "compile", "(?i)HELLO(?P<w>[a-z]+)")');
    expect(source).toContain('$variantMemberCall(host, r, "sub", "item-42 and x-7", "[$1:$2]", true)');
  });
});

describe("P295 RandomNumberGenerator precision compiler slices", () => {
  it("compiles precise PCG32 randf, range, weighted and randfn helpers", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar r = RandomNumberGenerator.new()\n\tr.seed = 12345\n\tprint(r.randi(), r.randf(), r.randf_range(-5.0, 5.0), r.randi_range(0, 10), r.randfn(0.0, 1.0))\n\tvar weights = PackedFloat32Array([1.0, 2.0])\n\tprint(r.rand_weighted(weights))\n\tr.set_state(42)\n\tprint(r.get_state(), r.get_seed(), ClassDB.instantiate("RandomNumberGenerator").get_class())\n',
    );
    expect(source).toContain("$clz32(value: number): number {");
    expect(source).toContain("$randfValue(): number { const $proto = this.$nextUint32();");
    expect(source).toContain("Math.fround($significand) * Math.pow(2, -32 - this.$clz32($proto))");
    expect(source).toContain("randf(_host: Host): Variant { return variantFloat(this.$randfValue()); }");
    expect(source).toContain("randf_range(_host: Host, from: number, to: number): Variant {");
    expect(source).toContain("randfn(_host: Host, mean: number = 0.0, deviation: number = 1.0): Variant {");
    expect(source).toContain("rand_weighted(_host: Host, weights: object | number | string | boolean | null | undefined): number { if (!(weights instanceof GdPackedFloat32Array)) return -1;");
    expect(source).toContain("Math.fround($remaining - Math.fround(Number($values[$i] ?? 0)))");
    expect(source).toContain('$variantMemberCall(host, r, "randf")');
    expect(source).toContain('$variantMemberCall(host, r, "randfn", 0.0, 1.0)');
    expect(source).toContain('$variantMemberCall(host, r, "rand_weighted", weights)');
  });
});

describe("P294 ConfigFile encrypted save and load compiler slices", () => {
  it("compiles ConfigFile encrypted key and password save and load methods", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar key = "0123456789abcdef0123456789abcdef".to_utf8_buffer()\n\tvar cfg = ConfigFile.new()\n\tcfg.set_value("a", "b", 1)\n\tvar path = "res://saved.cfg"\n\tprint(cfg.save_encrypted(path, key), cfg.load_encrypted(path, key))\n\tprint(cfg.save_encrypted_pass(path, "pw"), cfg.load_encrypted_pass(path, "pw"))\n\tprint(cfg.has_method("save_encrypted"), cfg.has_method("load_encrypted_pass"))\n',
    );
    expect(source).toContain("$configKeyBytes(key: object | number | string | boolean | null | undefined): number[] | null {");
    expect(source).toContain("$deriveKey(password: string): number[] {");
    expect(source).toContain("$encryptText(text: string, key: number[]): string {");
    expect(source).toContain("$decryptText(text: string, key: number[]): string | null {");
    expect(source).toContain("$saveEncryptedKey(host: Host, path: string, key: number[]): number {");
    expect(source).toContain("$loadEncryptedKey(host: Host, path: string, key: number[]): number {");
    expect(source).toContain("load_encrypted(host: Host, path: string, key: object | number | string | boolean | null | undefined): number {");
    expect(source).toContain("load_encrypted_pass(host: Host, path: string, password: string): number {");
    expect(source).toContain("save_encrypted(host: Host, path: string, key: object | number | string | boolean | null | undefined): number {");
    expect(source).toContain("save_encrypted_pass(host: Host, path: string, password: string): number {");
    expect(source).toContain('"load_encrypted", "load_encrypted_pass", "save_encrypted", "save_encrypted_pass"');
    expect(source).toContain('$variantMemberCall(host, cfg, "save_encrypted", path, key)');
    expect(source).toContain('$variantMemberCall(host, cfg, "load_encrypted_pass", path, "pw")');
  });
});

describe("P293 Image operations compiler slices", () => {
  it("compiles Image resize, transforms, blits, blends and mipmaps", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar img = Image.create(2, 2, false, Image.FORMAT_RGBA8)\n\timg.resize(4, 4, Image.INTERPOLATE_NEAREST)\n\timg.crop(1, 1)\n\timg.flip_x()\n\timg.flip_y()\n\timg.rotate_90(1)\n\timg.rotate_180()\n\timg.blit_rect(Image.create(1, 1, false, Image.FORMAT_RGBA8), Rect2i(0, 0, 1, 1), Vector2i(1, 1))\n\tvar mask = Image.create(1, 1, false, Image.FORMAT_RGBA8)\n\timg.blit_rect_mask(img, mask, Rect2i(0, 0, 1, 1), Vector2i(0, 0))\n\timg.blend_rect(img, Rect2i(0, 0, 1, 1), Vector2i(0, 0))\n\timg.blend_rect_mask(img, mask, Rect2i(0, 0, 1, 1), Vector2i(0, 0))\n\tprint(img.generate_mipmaps(), img.get_mipmap_count())\n',
    );
    expect(source).not.toContain("resize(_host: Host, width: number, height: number, interpolation: number = 1): void {");
    expect(source).not.toContain("crop(_host: Host, width: number, height: number): void {");
    expect(source).not.toContain("flip_x(_host: Host): void {");
    expect(source).not.toContain("flip_y(_host: Host): void {");
    expect(source).not.toContain("rotate_90(_host: Host, _direction: number): void {");
    expect(source).not.toContain("rotate_180(_host: Host): void {");
    expect(source).not.toContain("blit_rect(_host: Host, src: object | number | string | boolean | null | undefined, srcRect: GdRect2i, dst: GdVector2i): void {");
    expect(source).not.toContain("blit_rect_mask(_host: Host, src: object | number | string | boolean | null | undefined, mask: object | number | string | boolean | null | undefined, srcRect: GdRect2i, dst: GdVector2i): void {");
    expect(source).not.toContain("blend_rect(_host: Host, src: object | number | string | boolean | null | undefined, srcRect: GdRect2i, dst: GdVector2i): void {");
    expect(source).not.toContain("blend_rect_mask(_host: Host, src: object | number | string | boolean | null | undefined, mask: object | number | string | boolean | null | undefined, srcRect: GdRect2i, dst: GdVector2i): void {");
    expect(source).not.toContain("generate_mipmaps(_host: Host, _renormalize: boolean = false): number {");
    expect(source).not.toContain("$setPixelAt(offset: number, format: number, color: GdColor): void {");
    expect(source).not.toContain("$getPixelAt(offset: number, format: number): GdColor {");
    expect(source).not.toContain("$blendPixel(dst: GdColor, src: GdColor): GdColor {");
    expect(source).not.toContain("$mipmapOffset(target: number): number {");
    expect(source).toContain('$variantMemberCall(host, img, "resize", 4, 4, 0)');
    expect(source).toContain('$variantMemberCall(host, img, "generate_mipmaps")');
    expect(source).not.toContain('"blend_rect_mask", "generate_mipmaps"');
  });
});

describe("P292 Image pixels and texture image compiler slices", () => {
  it("compiles Image construction, pixels, mipmaps and texture get_image", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar img = Image.create(2, 2, false, Image.FORMAT_RGBA8)\n\timg.fill(Color(0, 0, 0, 1))\n\timg.set_pixel(1, 0, Color(1, 0.5, 0.25, 1))\n\tprint(img.get_size(), img.get_format(), img.get_pixelv(Vector2i(1, 0)), img.get_data().slice(0, 4))\n\tvar img2 = Image.create_empty(1, 1, false, Image.FORMAT_RF)\n\tvar img3 = Image.create_from_data(1, 1, false, Image.FORMAT_RGB8, PackedByteArray([1, 2, 3]))\n\timg3.convert(Image.FORMAT_RGBA8)\n\tprint(img2.get_class(), img3.get_mipmap_count())\n\tvar img4 = Image.new()\n\tprint(img4.is_empty(), ClassDB.instantiate("Image").get_class())\n\tvar g = GradientTexture1D.new()\n\tg.gradient = Gradient.new()\n\tprint(g.get_image().get_format())\n\tvar ct = CurveTexture.new()\n\tprint(ct.get_image() == null)\n\tprint(Image.FORMAT_RGBAF, Image.INTERPOLATE_BILINEAR)\n',
    );
    expect(source).not.toContain("class GdImage extends GdTextureBase {");
    expect(source).not.toContain("static create(width: number, height: number, mipmaps: boolean, format: number): GdImage");
    expect(source).not.toContain("static createEmpty(width: number, height: number, mipmaps: boolean, format: number): GdImage");
    expect(source).not.toContain("static createFromData(width: number, height: number, mipmaps: boolean, format: number, data: GdPackedByteArray): GdImage");
    expect(source).not.toContain("$mipmapSizeFor(width: number, height: number, format: number, mipmaps: boolean): number");
    expect(source).not.toContain("get_pixelv(_host: Host, pos: GdVector2i): GdColor");
    expect(source).not.toContain("convert(_host: Host, format: number): void {");
    expect(source).not.toContain("get_image(_host: Host): GdImage | null { return null; }");
    expect(source).not.toContain("this.useHdr ? 11 : 5");
    expect(source).toContain('gdTextureClassNew("Image")');
    expect(source).toContain("GdImage.create(2, 2, false, 5)");
    expect(source).toContain("GdImage.createFromData(1, 1, false, 4,");
    expect(source).toContain("new GdVector2i(1, 0)");
  });

  it("rejects invalid Image constructors and factories", () => {
    expect(() => compileGd("var img = Image.new(1)\n")).toThrow(UnsupportedError);
    expect(() => compileGd("var img = Image.create(2, 2, false)\n")).toThrow(UnsupportedError);
    expect(() => compileGd("var img = Image.create(2, 2, false, 5.0)\n")).toThrow(UnsupportedError);
    expect(() => compileGd("var img = Image.create_from_data(1, 1, false, 5, [1, 2])\n")).toThrow(UnsupportedError);
  });
});

describe("P291 texture resource compiler slices", () => {
  it("compiles CurveTexture, CurveXYZTexture and GradientTexture1D/2D properties and methods", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar curve = Curve.new()\n\tvar gradient = Gradient.new()\n\tvar ct = CurveTexture.new()\n\tct.width = 128\n\tct.texture_mode = CurveTexture.TEXTURE_MODE_RED\n\tct.curve = curve\n\tprint(ct.get_width(), ct.get_size(), ct.curve == curve, ct.get_curve().get_class())\n\tvar cxyz = CurveXYZTexture.new()\n\tcxyz.curve_x = curve\n\tprint(cxyz.width, cxyz.get_curve_y() == null)\n\tvar g1 = GradientTexture1D.new()\n\tg1.gradient = gradient\n\tg1.use_hdr = true\n\tprint(g1.get_size(), g1.get_gradient() == gradient, g1.is_using_hdr())\n\tvar g2 = GradientTexture2D.new()\n\tg2.width = 32\n\tg2.height = 16\n\tg2.fill = GradientTexture2D.FILL_RADIAL\n\tg2.repeat = GradientTexture2D.REPEAT_MIRROR\n\tg2.fill_from = Vector2(0.1, 0.2)\n\tg2.gradient = gradient\n\tprint(g2.get_size(), g2.fill, g2.get_repeat(), g2.fill_from, g2.get_gradient() == gradient)\n\tprint(ClassDB.instantiate("GradientTexture2D").get_class())\n',
    );
    expect(source).not.toContain("class GdTextureBase {");
    expect(source).not.toContain("class GdCurveTexture extends GdTextureBase {");
    expect(source).not.toContain("class GdCurveXYZTexture extends GdTextureBase {");
    expect(source).not.toContain("class GdGradientTexture1D extends GdTextureBase {");
    expect(source).not.toContain("class GdGradientTexture2D extends GdTextureBase {");
    expect(source).not.toContain("function gdTextureClassNew(className: string): Variant {");
    expect(source).toContain('gdTextureClassNew("CurveTexture")');
    expect(source).toContain('gdTextureClassNew("CurveXYZTexture")');
    expect(source).toContain('gdTextureClassNew("GradientTexture1D")');
    expect(source).toContain('gdTextureClassNew("GradientTexture2D")');
    expect(source).toContain('variantMemberWrite(ct, "width", variantInt(128))');
    expect(source).toContain('variantMemberWrite(ct, "texture_mode", variantInt(1))');
    expect(source).toContain('variantMemberWrite(ct, "curve", curve)');
    expect(source).toContain('variantMemberWrite(g2, "fill", variantInt(1))');
    expect(source).toContain('variantMemberWrite(g2, "repeat", variantInt(2))');
    expect(source).toContain('variantMemberWrite(g2, "fill_from", ({ kind: "vector2" as const, value: new GdVector2(0.1, 0.2) }))');
    expect(source).toContain("const $textureClass = gdTextureClassNew($className);");
  });

  it("rejects texture resource constructors with arguments", () => {
    expect(() => compileGd("var t = CurveTexture.new(1)\n")).toThrow(UnsupportedError);
    expect(() => compileGd("var t = GradientTexture2D.new(1)\n")).toThrow(UnsupportedError);
  });
});

describe("P290 Curve rotation posture and up vector compiler slices", () => {
  it("compiles Curve2D and Curve3D rotation transforms and up vectors", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar c2 = Curve2D.new()\n\tc2.add_point(Vector2(0, 0))\n\tc2.add_point(Vector2(2, 0))\n\tvar t2 = c2.sample_baked_with_rotation(0.5, true)\n\tprint(t2.origin, t2.x, t2.get_rotation())\n\tvar c3 = Curve3D.new()\n\tc3.add_point(Vector3(0, 0, 0))\n\tc3.add_point(Vector3(2, 0, 0))\n\tvar t3 = c3.sample_baked_with_rotation(0.5, false, true)\n\tprint(t3.basis, t3.origin, c3.sample_baked_up_vector(0.5, true), c3.get_baked_up_vectors())\n',
    );
    expect(source).not.toContain("class GdTransform2D {");
    expect(source).not.toContain("class GdBasis {");
    expect(source).not.toContain("class GdTransform3D {");
    expect(source).not.toContain("sample_baked_with_rotation(_host: Host, offset: number, cubic: boolean = false): GdTransform2D {");
    expect(source).not.toContain("sample_baked_with_rotation(_host: Host, offset: number, cubic: boolean = false, applyTilt: boolean = false): GdTransform3D {");
    expect(source).not.toContain("sample_baked_up_vector(_host: Host, offset: number, applyTilt: boolean = false): GdVector3 {");
    expect(source).not.toContain("$composePosture(index: number): GdBasis {");
    expect(source).not.toContain("return this.$cleanBasis(GdBasis.lookingAt($forward, $up, false));");
    expect(source).not.toContain("this.bakedUpVectors = $ups;");
    expect(source).not.toContain("$cleanVec3(v: GdVector3): GdVector3");
    expect(source).toContain('$variantMemberCall(host, c2, "sample_baked_with_rotation", 0.5, true)');
    expect(source).toContain('$variantMemberCall(host, c3, "sample_baked_with_rotation", 0.5, false, true)');
  });
});

describe("P289 Curve and Gradient resource compiler slices", () => {
  it("compiles Curve, Curve2D, Curve3D and Gradient construction, constants and methods", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar c = Curve.new()\n\tc.add_point(Vector2(0, 0), 0.0, 0.0, Curve.TANGENT_FREE, Curve.TANGENT_LINEAR)\n\tprint(c.sample(0.5), c.sample_baked(0.5), c.get_min_domain())\n\tvar c2 = Curve2D.new()\n\tc2.add_point(Vector2(0, 0))\n\tprint(c2.samplef(0.5), c2.get_baked_points(), c2.get_closest_offset(Vector2(1, 0)))\n\tvar c3 = Curve3D.new()\n\tc3.add_point(Vector3(0, 0, 0))\n\tc3.set_point_tilt(0, 0.25)\n\tprint(c3.sample_baked(0.1), c3.get_baked_tilts())\n\tvar g = Gradient.new()\n\tg.set_interpolation_mode(Gradient.GRADIENT_INTERPOLATE_CUBIC)\n\tg.interpolation_mode = Gradient.GRADIENT_INTERPOLATE_CONSTANT\n\tg.set_color(0, Color(1, 0, 0, 1))\n\tprint(g.sample(0.5), g.offsets, g.colors)\n\tprint(ClassDB.instantiate("Gradient").get_class())\n',
    );
    expect(source).not.toContain("class GdCurveBase {");
    expect(source).not.toContain("class GdCurve extends GdCurveBase {");
    expect(source).not.toContain("class GdCurve2D extends GdCurveBase {");
    expect(source).not.toContain("class GdCurve3D extends GdCurveBase {");
    expect(source).not.toContain("class GdGradient extends GdCurveBase {");
    expect(source).not.toContain("function gdCurveClassNew(className: string): Variant {");
    expect(source).toContain('gdCurveClassNew("Curve")');
    expect(source).toContain('gdCurveClassNew("Curve2D")');
    expect(source).toContain('gdCurveClassNew("Curve3D")');
    expect(source).toContain('gdCurveClassNew("Gradient")');
    expect(source).not.toContain("$bakeSegment2dEvenLength(map: Map<number, GdVector2>");
    expect(source).not.toContain("$bakeSegment3dEvenLength(map: Map<number, GdVector3>");
    expect(source).not.toContain("$sampleColor(offset: number): GdColor {");
    expect(source).toContain('$variantMemberCall(host, c, "add_point", new GdVector2(0, 0), 0.0, 0.0, 0, 1)');
    expect(source).toContain('$variantMemberCall(host, g, "set_interpolation_mode", 2)');
    expect(source).toContain('variantMemberWrite(g, "interpolation_mode"');
    expect(source).toContain("const $curveClass = gdCurveClassNew($className);");
  });

  it("rejects Curve and Gradient constructors with arguments", () => {
    expect(() => compileGd("var c = Curve.new(1)\n")).toThrow(UnsupportedError);
    expect(() => compileGd("var g = Gradient.new(1)\n")).toThrow(UnsupportedError);
  });
});

describe("P288 Geometry2D and Geometry3D compiler slices", () => {
  it("compiles static Geometry2D polygon and query methods", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar poly := PackedVector2Array([Vector2(0, 0), Vector2(1, 0), Vector2(0, 1)])\n\tprint(Geometry2D.is_point_in_polygon(Vector2(0.2, 0.2), poly))\n\tprint(Geometry2D.triangulate_polygon(poly), Geometry2D.convex_hull(poly), Geometry2D.bresenham_line(Vector2i(0, 0), Vector2i(2, 1)))\n\tprint(Geometry2D.get_closest_point_to_segment(Vector2(2, 2), Vector2(0, 0), Vector2(1, 0)))\n',
    );
    expect(source).not.toContain("const gdGeometry = {");
    expect(source).not.toContain("g2: {");
    expect(source).not.toContain("is_point_in_polygon: (point: GdVector2, polygon: GdPackedVector2Array): boolean => {");
    expect(source).not.toContain("$triangulate: (polygon: GdPackedVector2Array): GdPackedInt32Array => {");
    expect(source).toContain("gdGeometry.g2.is_point_in_polygon(new GdVector2(0.2, 0.2), poly)");
    expect(source).toContain("gdGeometry.g2.bresenham_line(new GdVector2i(0, 0), new GdVector2i(2, 1))");
  });

  it("compiles static Geometry3D intersection and plane methods", () => {
    const source = compileGd(
      'func run() -> void:\n\tprint(Geometry3D.ray_intersects_triangle(Vector3(0, 0, -1), Vector3(0, 0, 1), Vector3(0, 0, 0), Vector3(1, 0, 0), Vector3(0, 1, 0)))\n\tprint(Geometry3D.get_closest_points_between_segments(Vector3(0, 0, 0), Vector3(1, 0, 0), Vector3(0, 1, 0), Vector3(1, 1, 0)))\n\tprint(Geometry3D.build_box_planes(Vector3(1, 2, 3)))\n',
    );
    expect(source).not.toContain("g3: {");
    expect(source).not.toContain("get_triangle_barycentric_coords: (point: GdVector3, a: GdVector3, b: GdVector3, c: GdVector3): GdVector3 => {");
    expect(source).not.toContain("build_box_planes: (extents: GdVector3): GdArray => {");
    expect(source).toContain("gdGeometry.g3.ray_intersects_triangle(");
    expect(source).toContain("gdGeometry.g3.build_box_planes(new GdVector3(1, 2, 3))");
  });

  it("rejects geometry methods with wrong argument types or counts", () => {
    expect(() => compileGd("func run() -> void:\n\tGeometry2D.is_point_in_circle(Vector2(0, 0), Vector2(0, 0))\n")).toThrow(UnsupportedError);
    expect(() => compileGd("func run() -> void:\n\tGeometry3D.build_box_planes(Vector2(1, 2))\n")).toThrow(UnsupportedError);
    expect(() => compileGd("func run() -> void:\n\tGeometry2D.triangulate_polygon(1)\n")).toThrow(UnsupportedError);
  });
});

describe("P287 AStarGrid2D jump point compiler slices", () => {
  it("compiles jump point search helpers and jumping path queries", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar g = AStarGrid2D.new()\n\tg.set_region(Rect2i(0, 0, 4, 4))\n\tg.update()\n\tg.set_jumping_enabled(true)\n\tprint(g.get_id_path(Vector2i(0, 0), Vector2i(3, 0)), g.get_point_path(Vector2i(0, 0), Vector2i(3, 0)))\n',
    );
    expect(source).not.toContain("$jump(from: GdAStarGridPoint, to: GdAStarGridPoint): GdAStarGridPoint | null {");
    expect(source).not.toContain("$forcedSuccessor(x: number, y: number, dx: number, dy: number, inclusive: boolean = false): GdAStarGridPoint | null {");
    expect(source).not.toContain("$isWalkable(x: number, y: number): boolean { return this.$inBounds(x, y) && !this.$isSolid(x, y); }");
    expect(source).not.toContain("const $e = this.jumping ? this.$jump($p, $candidate) : $candidate;");
    expect(source).not.toContain("this.end = end;");
  });
});

describe("P286 AStar pathfinding compiler slices", () => {
  it("compiles AStar2D, AStar3D and AStarGrid2D construction, properties, constants and paths", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar a = AStar2D.new()\n\ta.add_point(0, Vector2(0, 0))\n\ta.add_point(1, Vector2(1, 0))\n\ta.connect_points(0, 1)\n\tprint(a.get_id_path(0, 1), a.get_closest_point(Vector2(0, 1)))\n\tvar b = AStar3D.new()\n\tb.add_point(0, Vector3(0, 0, 0))\n\tprint(b.get_point_path(0, 0))\n\tvar g = AStarGrid2D.new()\n\tg.region = Rect2i(0, 0, 3, 3)\n\tg.cell_size = Vector2(2, 2)\n\tg.update()\n\tg.set_diagonal_mode(AStarGrid2D.DIAGONAL_MODE_NEVER)\n\tg.set_cell_shape(AStarGrid2D.CELL_SHAPE_ISOMETRIC_RIGHT)\n\tg.default_compute_heuristic = AStarGrid2D.HEURISTIC_MANHATTAN\n\tprint(g.get_region(), g.get_id_path(Vector2i(0, 0), Vector2i(2, 2)), g.get_point_data_in_region(Rect2i(0, 0, 1, 1)))\n\tprint(ClassDB.instantiate("AStarGrid2D").get_class())\n',
    );
    expect(source).not.toContain("class GdAStarBase {");
    expect(source).not.toContain("class GdAStarGraph extends GdAStarBase {");
    expect(source).not.toContain("class GdAStar2D extends GdAStarGraph {");
    expect(source).not.toContain("class GdAStar3D extends GdAStarGraph {");
    expect(source).not.toContain("class GdAStarGrid2D extends GdAStarBase {");
    expect(source).not.toContain("function gdAStarClassNew(className: string): Variant {");
    expect(source).toContain('gdAStarClassNew("AStar2D")');
    expect(source).toContain('gdAStarClassNew("AStar3D")');
    expect(source).toContain('gdAStarClassNew("AStarGrid2D")');
    expect(source).not.toContain("get_point_data_in_region(_host: Host, region: object): GdArray {");
    expect(source).not.toContain("$heuristic(mode: number, ax: number, ay: number, bx: number, by: number): number {");
    expect(source).toContain('variantMemberWrite(g, "region"');
    expect(source).toContain('$variantMemberCall(host, g, "set_diagonal_mode", 1)');
    expect(source).toContain('$variantMemberCall(host, g, "set_cell_shape", 1)');
    expect(source).toContain("const $astarClass = gdAStarClassNew($className);");
  });

  it("rejects AStar constructors with arguments", () => {
    expect(() => compileGd('var a = AStar2D.new(1)\n')).toThrow(UnsupportedError);
    expect(() => compileGd('var g = AStarGrid2D.new(1)\n')).toThrow(UnsupportedError);
  });
});

describe("P285 auxiliary runtime class compiler slices", () => {
  it("compiles XMLParser, ResourcePreloader, WeakRef, Mutex and Semaphore runtime classes", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar xml = XMLParser.new()\n\txml.open_buffer("<root/>".to_utf8_buffer())\n\tprint(xml.read(), xml.get_node_name(), xml.get_node_offset(), xml.seek(0))\n\tvar rp = ResourcePreloader.new()\n\trp.add_resource("a", Resource.new())\n\trp.rename_resource("a", "b")\n\tprint(rp.get_resource_list(), rp.resources)\n\tvar w = WeakRef.new()\n\tprint(w.get_ref(), w.get_class())\n\tvar m = Mutex.new()\n\tm.lock()\n\tm.unlock()\n\tvar s = Semaphore.new()\n\ts.post()\n\tprint(s.try_wait())\n\tvar p = ClassDB.instantiate("ResourcePreloader")\n\tprint(ClassDB.instantiate("XMLParser").get_class(), p.get_class())\n',
    );
    expect(source).toContain("class $GdAuxObject {");
    expect(source).toContain("class $GdWeakRef extends $GdAuxObject {");
    expect(source).toContain("class $GdMutex extends $GdAuxObject {");
    expect(source).toContain("class $GdSemaphore extends $GdAuxObject {");
    expect(source).toContain("class $GdResourcePreloader extends $GdSceneNode {");
    expect(source).toContain("class $GdXmlParser extends $GdAuxObject {");
    expect(source).toContain("function $gdXmlParserNew(): Variant { return $gdAuxWrapper(new $GdXmlParser(), \"XMLParser\"); }");
    expect(source).toContain("$gdAuxClassNew(className: string): Variant");
    expect(source).toContain('$gdAuxClassNew($className)');
    expect(source).toContain("rename_resource(host: Host, from: string, to: string): void");
    expect(source).toContain("seek(host: Host, position: number): number");
    expect(source).toContain("$parseCurrent(): void");
    expect(source).toContain("$setText(start: number, end: number): boolean");
  });

  it("emits runtime helper calls for auxiliary class constructors", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar w = WeakRef.new()\n\tvar x = XMLParser.new()\n\tvar r = ResourcePreloader.new()\n\tvar m = Mutex.new()\n\tvar s = Semaphore.new()\n\tprint(w, x, r, m, s)\n',
    );
    expect(source).toContain('$gdAuxClassNew("WeakRef")');
    expect(source).toContain('$gdAuxClassNew("XMLParser")');
    expect(source).toContain('$gdAuxClassNew("ResourcePreloader")');
    expect(source).toContain('$gdAuxClassNew("Mutex")');
    expect(source).toContain('$gdAuxClassNew("Semaphore")');
  });
});

describe("P284 Node2D transform compiler slices", () => {
  it("compiles Node2D creation, transforms and CanvasItem methods", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar n = Node2D.new()\n\tn.position = Vector2(1, 2)\n\tn.rotation = 0.5\n\tn.show()\n\tprint(n.position, n.global_transform, n.get_class())\n\tprint(ClassDB.instantiate("Node2D").is_class("CanvasItem"))\n',
    );
    expect(source).toContain('const $node = new $GdNode2D("", "Node2D", "");');
    expect(source).toContain("class $GdNode2D extends $GdSceneNode {");
    expect(source).toContain('$gdCreateSame(name: string, type: string, parentPath: string): $GdSceneNode { return new $GdNode2D(name, type, parentPath); }');
    expect(source).toContain('if (name === "position") { this.set_position(null as never, value as never); return; }');
    expect(source).toContain("function $gdNode2DInverseBasis(transform: GdTransform2D, x: number, y: number): GdVector2 {");
    expect(source).toContain("$gdHasCanvasTransform(): boolean { return true; }");
    expect(source).toContain('if ($className === "Node2D") { const $node = new $GdNode2D("", "Node2D", "");');
  });
});

describe("P283 translation API compiler slices", () => {
  it("compiles translation resources, server calls and translation-aware object methods", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar t = Translation.new()\n\tt.add_message("a", "b")\n\tTranslationServer.set_locale("fr")\n\tTranslationServer.add_translation(t)\n\tvar n = Node.new()\n\tprint(n.tr("a"), n.tr_n("a", "b", 2))\n\tvar d = TranslationDomain.new()\n\tprint(TranslationServer.get_or_add_domain("x"), d)\n',
    );
    expect(source).not.toContain("const gdTranslationApi = {");
    expect(source).not.toContain("class $GdTranslation {");
    expect(source).not.toContain("class $GdTranslationDomain {");
    expect(source).not.toContain("messageForObject: $translateMessage,");
    expect(source).not.toContain("pluralForObject: $translatePlural,");
    expect(source).not.toContain("getToolLocale: $getToolLocale,");
    expect(source).toContain("gdTranslationApi.newTranslation()");
    expect(source).toContain("gdTranslationApi.newDomain()");
    expect(source).toContain('gdTranslationApi.setLocale(host, "fr")');
    expect(source).toContain("gdTranslationApi.messageForObject(_host, this.translationDomain, this.messageTranslation, String(message), String(context))");
    expect(source).toContain("gdTranslationApi.pluralForObject");
  });
});

describe("P282 GDScript metadata compiler slices", () => {
  it("compiles script signature, default value and RPC metadata parsing", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar s = ResourceLoader.load("res://sample.gd")\n\tprint(s.get_script_method_list().size(), s.get_script_signal_list().size())\n\tprint(s.get_script_property_list().size(), s.get_property_default_value("value"), s.get_rpc_config())\n',
    );
    expect(source).toContain("function $gdScriptSplitTop(text: string): string[] {");
    expect(source).toContain("function $gdScriptValueType(value: Variant): number {");
    expect(source).toContain('const $returnTypeText = $tail.startsWith("->") ? $tail.slice(2).trim().replace(/:$/, "") : "";');
    expect(source).toContain("$state.rpc.set($name, $pendingRpc);");
    expect(source).toContain('if ($annotationName === "@export_range" && $parenAt >= 0 && $annotation.endsWith(")"))');
    expect(source).toContain('["hint_string", variantString($prop.hintString)]');
    expect(source).toContain('["usage", variantInt($prop.usage)]');
    expect(source).toContain('["type", variantInt($method.returnType)]');
    expect(source).toContain("const $ownRpcConfig = $target.get_rpc_config as never as ((host: Host) => GdDict) | undefined;");
    expect(source).toContain('["rpc_mode", variantInt($tokens[0] === "any_peer" ? 1 : 2)]');
    expect(source).toContain('if ($baseConfig instanceof GdDict) for (const $key of $baseConfig.keys()) $entries.push([String($key), $baseConfig.get($key) as never as Variant]);');
  });
});

describe("P281 RefCounted object method compiler slices", () => {
  it("compiles refcount and free methods for lightweight, Resource and plain objects", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar cf := ConfigFile.new()\n\tprint(cf.has_method("free"), cf.get_reference_count(), cf.reference(), cf.unreference(), cf.init_ref())\n\tvar j := JSON.new()\n\tprint(j.get_reference_count(), j.has_method("reference"))\n\tvar r := Resource.new()\n\tprint(r.get_reference_count(), r.reference(), r.unreference())\n\tvar o = ClassDB.instantiate("Object")\n\tprint(o.has_method("free"), o.has_method("init_ref"))\n\to.free()\n\tvar rr = ClassDB.instantiate("RefCounted")\n\tprint(rr.has_method("init_ref"), rr.get_reference_count(), rr.reference())\n',
    );
    expect(source).toContain("referenceCount: number = 1;");
    expect(source).toContain("init_ref(_host: Host): boolean { this.referenceCount += 1; return true; }");
    expect(source).toContain("unreference(_host: Host): boolean { this.referenceCount = Math.max(0, this.referenceCount - 1); return this.referenceCount === 0; }");
    expect(source).toContain("free(_host: Host): void { void this; }");
    expect(source).toContain("let $referenceCount = 1;");
    expect(source).toContain("init_ref: (_host: Host): boolean => { $referenceCount += 1; return true; },");
    expect(source).toContain('$resource["get_reference_count"] = (_host: Host): number => $referenceCount;');
    expect(source).toContain('if (this.className === "Object" && ["init_ref", "reference", "unreference", "get_reference_count"].includes($methodName)) return false;');
    expect(source).toContain('"get_method_argument_count", "free", "init_ref", "reference", "unreference", "get_reference_count", "get", "set"');
  });
});

describe("P280 script inheritance compiler slices", () => {
  it("compiles base script loading and inherited script introspection", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar sc = ResourceLoader.load("res://child.gd")\n\tvar base = sc.get_base_script()\n\tprint(sc.get_instance_base_type(), base.get_global_name(), sc.get_script_signal_list().size(), sc.get_script_property_list().size())\n\tprint(sc.get_script_method_list().size(), sc.get_property_default_value("value"), sc.has_script_signal("base_sig"))\n',
    );
    expect(source).toContain("const $gdScriptLoadingPaths = new Set<string>();");
    expect(source).toContain("baseScript: null as object | number | string | boolean | null,");
    expect(source).toContain("const $baseWrapper = $gdResourceLoaderLoad(host, $basePath, \"Script\", 1);");
    expect(source).toContain("$state.baseScript = $baseWrapper as never as object;");
    expect(source).toContain("const $baseObject = (): { [key: string]: object | number | string | boolean | null | undefined } | null =>");
    expect(source).toContain("const $ownScriptSignalList = $target.get_script_signal_list as never as ((host: Host) => GdArray) | undefined;");
    expect(source).toContain("const $ownScriptMethodList = $target.get_script_method_list as never as ((host: Host) => GdArray) | undefined;");
    expect(source).toContain("const $ownScriptPropertyList = $target.get_script_property_list as never as ((host: Host) => GdArray) | undefined;");
    expect(source).toContain("$gdScriptLoadingPaths.delete(path);");
  });
});

describe("P279 scene script integration compiler slices", () => {
  it("compiles real GDScript external resources and Node script signals", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar ps = ResourceLoader.load("res://main.tscn")\n\tvar root = ps.instantiate()\n\tvar sc = root.get_script()\n\tprint(sc.get_class(), sc.get_source_code(), root.has_signal("custom_sig"), root.get_signal_list().size())\n\troot.connect("custom_sig", func(v: int) -> void: print(v))\n\troot.emit_signal("custom_sig", 7)\n\troot.free()\n',
    );
    expect(source).toContain('if ($extType === "Script") {');
    expect(source).toContain("$extScriptValue = $gdScriptResourceNew(host, $extResolved, $extScriptText);");
    expect(source).toContain("if ($extScriptMeta.kind === \"null\") $extScriptValue = $gdResourceLoaderTextResource($extResolved, \"tres\", \"GDScript\");");
    expect(source).toContain('const $scriptMeta = this.scriptValue as never as { $variantType?: string; $object?: { has_script_signal?: (host: Host, name: string) => boolean } | null;');
    expect(source).toContain('const $scriptMeta = this.scriptValue as never as { $variantType?: string; $object?: { get_script_signal_list?: (host: Host) => GdArray } | null;');
    expect(source).toContain("if ($scriptSignals instanceof GdArray) for (const $item of $scriptSignals.values()) $entries.push($item as never);");
  });
});

describe("P278 lightweight object reflection compiler slices", () => {
  it("compiles metadata-driven method and property reflection for lightweight objects", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar cf := ConfigFile.new()\n\tcf.set_meta("x", 5)\n\tprint(cf.get_method_list().size(), cf.get_property_list().size(), cf.get_method_argument_count("set_value"), cf.get_method_argument_count("missing"))\n\tvar j := JSON.new()\n\tprint(j.get_method_list().size(), j.get_property_list().size(), j.get_method_argument_count("parse"))\n\tvar spb := StreamPeerBuffer.new()\n\tprint(spb.get_method_list().size(), spb.get_property_list().size(), spb.get_method_argument_count("put_u8"))\n\tvar o = ClassDB.instantiate("Object")\n\tprint(o.get_method_list().size(), o.get_property_list().size())\n\to.free()\n',
    );
    expect(source).toContain("const $gdLightObjectMetaJson =");
    expect(source).toContain("function $gdLightObjectMethodList(className: string): GdArray {");
    expect(source).toContain("function $gdLightObjectPropertyList(className: string, meta: { [key: string]: object | number | string | boolean | null | undefined }): GdArray {");
    expect(source).toContain("function $gdLightObjectMethodArgumentCount(className: string, methodName: string): number {");
    expect(source).toContain('get_method_list(_host: Host): GdArray { return $gdLightObjectMethodList(this.get_class(_host)); }');
    expect(source).toContain('get_method_argument_count(_host: Host, name: string): number { return $gdLightObjectMethodArgumentCount(this.get_class(_host), String(name)); }');
    expect(source).toContain('get_property_list(_host: Host): GdArray { return $gdLightObjectPropertyList(this.get_class(_host), this.meta); }');
    expect(source).toContain("get_method_list: (_host: Host): GdArray => $gdLightObjectMethodList($reflectionClass),");
    expect(source).toContain('const $reflectionClass = "JSON";');
    expect(source).toContain('const $reflectionClass = "StreamPeerBuffer";');
    expect(source).toContain('$items.push($entry("script", "Script", 24, 17, "Script", 1048582));');
    expect(source).toContain('if ($meta.kind === "float" && typeof $meta.value === "number" && Number.isInteger($meta.value)) return variantInt($meta.value);');
  });
});

describe("P277 Resource and plain Object compiler slices", () => {
  it("compiles ClassDB instantiation for Object, RefCounted and GDScript", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar o = ClassDB.instantiate("Object")\n\to.set_meta("m", 3)\n\tprint(o.get_class(), o.is_class("Object"), o.get_signal_list().size(), o.get_meta("m"))\n\tvar r = ClassDB.instantiate("RefCounted")\n\tprint(r.get_class(), r.is_class("RefCounted"), r.call("get_class"))\n\tvar g = ClassDB.instantiate("GDScript")\n\tprint(g.get_class(), g.is_class("Script"), g.has_source_code(), g.can_instantiate())\n',
    );
    expect(source).toContain('if ($className === "Object") return $gdPlainObjectNew("Object");');
    expect(source).toContain('if ($className === "RefCounted") return $gdPlainObjectNew("RefCounted");');
    expect(source).toContain('if ($className === "GDScript") return $gdScriptResourceNew(host, "", "");');
    expect(source).toContain("class $GdPlainObject {");
    expect(source).toContain("function $gdPlainObjectNew(className: string): Variant {");
    expect(source).toContain('is_class(_host: Host, className: string): boolean { const $name = String(className); return $name === this.className || $name === "Object"; }');
    expect(source).toContain("free(_host: Host): void { void this; }");
    expect(source).toContain('get_signal_list(_host: Host): GdArray { const $make');
  });

  it("compiles JSON and PackedDataContainer Resource methods", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar j := JSON.new()\n\tj.set_name("JN")\n\tj.set_local_to_scene(true)\n\tj.set_path("res://j.tres")\n\tj.set_id_for_path("p", "id")\n\tj.set_meta("m", 1)\n\tvar d = j.duplicate()\n\tprint(j.get_rid().get_id(), j.get_name(), j.is_built_in(), j.get_local_scene() == null, d.get_name(), d.get_meta("m"))\n\tj.emit_changed()\n\tj.setup_local_to_scene()\n\tj.reset_state()\n\tj.set_indexed("data", [1])\n\tprint(j.get_indexed("data"), j.generate_scene_unique_id())\n\tvar p := PackedDataContainer.new()\n\tp.pack({"a": [1]})\n\tp.set_name("PN")\n\tp.set_local_to_scene(true)\n\tp.set_path("res://p.tres")\n\tvar pd = p.duplicate()\n\tprint(p.get_rid().get_id(), p.get_name(), p.is_built_in(), p.get_local_scene() == null, pd.get_name(), pd.get_meta("m"))\n\tp.emit_changed()\n\tp.setup_local_to_scene()\n\tp.reset_state()\n',
    );
    expect(source).toContain('get_path: (_host: Host): string => $resourcePath,');
    expect(source).toContain('get_name: (_host: Host): string => $resourceName,');
    expect(source).toContain("get_rid: (_host: Host): Variant => ({ kind: \"json\", printValue: \"<RID#0>\"");
    expect(source).toContain("$duplicateJson = (copyHost: Host): Variant =>");
    expect(source).toContain("duplicate_deep: (_host: Host, mode: number = 1): Variant =>");
    expect(source).toContain('get_indexed: (_host: Host, propertyPath: string): object | number | string | boolean | null => { if (String(propertyPath) === "data") return $wrapper.data; return null; },');
    expect(source).toContain('get_path(_host: Host): string { return this.resourcePath; }');
    expect(source).toContain('duplicate(_host: Host, deep: boolean = false): Variant { void deep; const $copy = $gdPackedDataContainerNew();');
    expect(source).toContain('emit_changed(_host: Host): void { this.emit_signal(_host, "changed"); }');
  });
});

describe("P276 GDScript resource compiler slices", () => {
  it("compiles script resource loading and introspection helpers", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar s = ResourceLoader.load("res://sample.gd")\n\tprint(s.get_class(), s.is_class("Script"), s.get_source_code(), s.get_instance_base_type(), s.get_global_name())\n\tprint(s.has_script_signal("ping"), s.get_script_signal_list().size(), s.get_script_property_list().size(), s.get_script_method_list().size())\n\tprint(s.get_script_constant_map()["LIMIT"], s.get_property_default_value("label"), s.is_tool(), s.is_abstract(), s.can_instantiate())\n\ts.reload()\n\ts.set_source_code("extends RefCounted\\n")\n',
    );
    expect(source).toContain("function $gdScriptResourceNew(host: Host, path: string, source: string): Variant {");
    expect(source).toContain('if ($ext === "gd") {');
    expect(source).toContain("const $wrapper = $gdScriptResourceNew(host, $localPath, $text);");
    expect(source).toContain('$target.get_source_code = (_h: Host): string => $state.source;');
    expect(source).toContain('$target.has_script_signal = (_h: Host, name: string): boolean => { const $signalName = String(name);');
    expect(source).toContain('$target.get_script_property_list = (_h: Host): GdArray =>');
    expect(source).toContain('$target.get_script_constant_map = (_h: Host): GdDict =>');
    expect(source).toContain('$target.has_method = (_h: Host, name: string): boolean => $scriptMethodNames.includes(String(name))');
    expect(source).toContain('($className === "GDScript" && $name === "Script")');
    expect(source).toContain("function $gdScriptParseLiteral(text: string): Variant {");
  });
});

describe("P275 runtime object signal and static dispatch compiler slices", () => {
  it("compiles signal, translation and script methods for lightweight runtime objects", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar cf := ConfigFile.new()\n\tvar hits: Array = []\n\tvar cb := func() -> void: hits.append(1)\n\tcf.connect("script_changed", cb)\n\tcf.add_user_signal("custom")\n\tcf.emit_signal("custom")\n\tcf.disconnect("script_changed", cb)\n\tcf.remove_user_signal("custom")\n\tcf.set_translation_domain("dom")\n\tcf.set_message_translation(false)\n\tprint(cf.tr("hello"), cf.tr_n("one", "many", 2), cf.can_translate_messages(), cf.get_translation_domain(), cf.get_script(), cf.get_signal_list().size())\n\tvar j := JSON.new()\n\tj.set_script(null)\n\tprint(j.has_signal("changed"), j.has_connections("script_changed"), j.is_blocking_signals())\n\tvar spb := StreamPeerBuffer.new()\n\tprint(spb.notify_property_list_changed(), spb.has_user_signal("x"))\n\tvar pdc := PackedDataContainer.new()\n\tprint(pdc.has_signal("changed"), pdc.get_incoming_connections())\n',
    );
    expect(source).toContain('signals: Map<string, GdSignal> = new Map();');
    expect(source).toContain('connect(_host: Host, signalName: string, callable: object | number | string | boolean | null | undefined, flags: number = 0): number');
    expect(source).toContain('get_signal_list(_host: Host): GdArray');
    expect(source).toContain('notify_property_list_changed(_host: Host): void { this.emit_signal(_host, "property_list_changed"); }');
    expect(source).toContain('this.baseSignals = ["changed", "setup_local_to_scene_requested", "script_changed", "property_list_changed"];');
    expect(source).toContain('has_signal: (_host: Host, signalName: string): boolean =>');
    expect(source).toContain('get_signal_connection_list: (_host: Host, signalName: string): GdArray =>');
    expect(source).toContain('add_user_signal: (_host: Host, signalName: string, args: object | number | string | boolean | null | undefined = undefined): void =>');
    expect(source).toContain('tr_n(_host: Host, message: string, pluralMessage: string, n: number, context: string = ""): string');
    expect(source).toContain('"get_script", "set_script", "get_translation_domain", "set_translation_domain", "set_message_translation", "can_translate_messages"');
  });

  it("compiles ClassDB.class_call_static dispatch for ResourceUID static methods", () => {
    const source = compileGd(
      'func run() -> void:\n\tResourceUID.add_id(ResourceUID.text_to_id("uid://btnvshsgfnrmr"), "res://a.tres")\n\tprint(ClassDB.class_call_static("ResourceUID", "uid_to_path", "uid://btnvshsgfnrmr"))\n\tprint(ClassDB.class_call_static("ResourceUID", "path_to_uid", "res://a.tres"))\n\tprint(ClassDB.class_call_static("ResourceUID", "ensure_path", "uid://btnvshsgfnrmr"))\n',
    );
    expect(source).toContain('if (className === "ResourceUID") {');
    expect(source).toContain('if (methodName === "uid_to_path") return variantString(gdResourceUidUidToPath(host, $stringArg(0)));');
    expect(source).toContain('if (methodName === "path_to_uid") return variantString(gdResourceUidPathToUid(host, $stringArg(0)));');
    expect(source).toContain('if (methodName === "ensure_path") return variantString(gdResourceUidEnsurePath(host, $stringArg(0)));');
    expect(source).not.toContain("function gdResourceUidUidToPath(host: Host, uid: string): string");
    expect(source).not.toContain("function gdResourceUidEnsurePath(host: Host, path: string): string");
  });
});

describe("P274 lightweight object call and property compiler slices", () => {
  it("compiles call, callv and deferred dispatch for lightweight runtime objects", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar cf := ConfigFile.new()\n\tprint(cf.call("get_value", "s", "k"), cf.callv("get_value", ["s", "k", 7]), cf.callv("clear", []))\n\tcf.call_deferred("set_value", "d", "k", 9)\n\tcf.set_deferred("missing", 1)\n\tvar rng := RandomNumberGenerator.new()\n\tprint(rng.get("seed"), rng.set("seed", 7))\n\tvar j := JSON.new()\n\tprint(j.call("get_data"), j.get("data")["a"], j.set("data", [3]))\n\tvar spb := StreamPeerBuffer.new()\n\tprint(spb.call("get_size"), spb.get("big_endian"), spb.set("big_endian", true))\n\tvar pdc := PackedDataContainer.new()\n\tprint(pdc.call("size"), pdc.callv("pack", [[4, 5]]))\n',
    );
    expect(source).toContain("function $gdLightCallArg(value: object | number | string | boolean | null | undefined):");
    expect(source).toContain("const $args: (object | number | string | boolean | null | undefined)[] = [];");
    expect(source).toContain("$args.push($gdLightCallArg($item) as never);");
    expect(source).toContain('if ($key === "seed") return this.$intVariant(this.seedBig) as never as object;');
    expect(source).toContain('if (String(name) === "data") return $wrapper.data;');
    expect(source).toContain("if (String(name) === 'big_endian') $state.big = Boolean(value);");
    expect(source).not.toContain("if ($meta.rawValue instanceof GdArray) return gdVariantBoxRaw($meta.rawValue.get(Number($rawIndex)) as never);");
    expect(source).not.toContain("if ($meta.rawValue instanceof GdDict) return gdVariantBoxRaw($meta.rawValue.get($rawIndex as never) as never);");
    expect(source).toContain('"get", "set", "call", "callv", "call_deferred", "set_deferred"');
  });

  it("compiles RegEx and RegExMatch call and property accessors", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar rx := RegEx.new()\n\trx.compile("a(b)")\n\tvar rm = rx.search("xab")\n\tprint(rx.call("get_pattern"), rx.callv("is_valid", []), rx.get("pattern") == null)\n\tprint(rm.call("get_string", 1), rm.callv("get_strings", []).size(), rm.get("missing") == null)\n',
    );
    expect(source).toContain('get(_host: Host, name: string, fallback: object | number | string | boolean | null = null): object | number | string | boolean | null { void name; return fallback; }');
    expect(source).toContain('"compile", "clear", "is_valid", "get_pattern"');
    expect(source).toContain('"get_subject", "get_group_count", "get_names"');
    expect(source).toContain('"call", "callv", "call_deferred", "set_deferred", "get_script"');
  });
});

describe("P273 runtime object metadata compiler slices", () => {
  it("compiles metadata, identity and lifecycle methods for class-based runtime objects", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar cf := ConfigFile.new()\n\tcf.set_meta("a", 1)\n\tprint(cf.get_meta("a"), cf.get_instance_id(), cf.to_string(), cf.property_can_revert("x"))\n\tvar rng := RandomNumberGenerator.new()\n\tprint(rng.has_meta("a"), rng.notification(0), rng.get_meta_list())\n\tvar rx := RegEx.new()\n\tprint(rx.cancel_free(), rx.to_string())\n\tvar rm := RegExMatch.new()\n\tprint(rm.remove_meta("a"), rm.is_queued_for_deletion(), rm.property_get_revert("x"))\n',
    );
    expect(source).toContain("let $gdConfigFileInstanceCounter = 12000001;");
    expect(source).toContain("let $gdRngInstanceCounter = 13000001;");
    expect(source).toContain("class $GdConfigFile {\n  translationDomain: string = \"\";");
    expect(source).toContain('to_string(_host: Host): string { return "<ConfigFile#" + String(this.instanceId) + ">"; }');
    expect(source).toContain("constructor() { this.instanceId = $gdRngInstanceCounter; $gdRngInstanceCounter += 1; }");
    expect(source).toContain("constructor() { this.instanceId = $gdRegExInstanceCounter; $gdRegExInstanceCounter += 1; }");
    expect(source).toContain("property_get_revert(_host: Host, name: string): object | number | string | boolean | null { void name; return null; }");
    expect(source).toContain('get_meta_list(_host: Host): GdArray { return new GdArray(Object.keys(this.meta).map((key) => ({ kind: "string", value: key, $stringKind: "stringName" } as never as Variant)), "Variant"); }');
    expect(source).toContain('"get_meta", "set_meta", "has_meta", "remove_meta", "get_meta_list"');
  });

  it("compiles PackedDataContainer metadata and Resource-style identity", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar pdc := PackedDataContainer.new()\n\tpdc.pack({"k": [1]})\n\tvar ref = pdc["k"]\n\tpdc.set_meta("m", 2)\n\tprint(pdc.get_meta("m"), pdc.to_string(), pdc.is_built_in(), ref.has_meta("m"), ref.get_instance_id())\n',
    );
    expect(source).toContain("let $gdPdcInstanceCounter = 14000001;");
    expect(source).toContain('to_string(_host: Host): string { return "():<PackedDataContainer#" + String(this.instanceId) + ">"; }');
    expect(source).toContain('to_string(_host: Host): string { return "<PackedDataContainerRef#" + String(this.instanceId) + ">"; }');
    expect(source).toContain("constructor(data: GdArray | GdDict | null) { this.data = data; this.instanceId = $gdPdcInstanceCounter; $gdPdcInstanceCounter += 1; }");
    expect(source).toContain("get_path(_host: Host): string { return this.resourcePath; }");
    expect(source).toContain("is_built_in(_host: Host): boolean { return this.resourcePath === \"\" || this.resourcePath.includes(\"::\"); }");
  });

  it("compiles JSON and StreamPeerBuffer wrapper metadata and identity methods", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar j := JSON.new()\n\tj.set_meta("a", 1)\n\tprint(j.is_class("Resource"), j.get_meta("a"), j.get_meta_list(), j.to_string(), j.get_path(), j.is_built_in())\n\tvar spb := StreamPeerBuffer.new()\n\tspb.set_meta("b", 2)\n\tprint(spb.get_meta("b"), spb.to_string(), spb.has_meta("b"), spb.get_instance_id())\n',
    );
    expect(source).toContain("let $gdJsonInstanceCounter = 17000001;");
    expect(source).toContain("let $gdStreamPeerBufferInstanceCounter = 18000001;");
    expect(source).toContain('to_string: (_host: Host): string => "():<JSON#" + String($instanceId) + ">",');
    expect(source).toContain('is_class: (_host: Host, className: string): boolean => { const $name = String(className); return $name === "JSON" || $name === "Resource" || $name === "RefCounted" || $name === "Object"; },');
    expect(source).toContain('get_meta: (_host: Host, name: string, fallback: object | number | string | boolean | null = null): object | number | string | boolean | null => { const $value = $wrapper.meta[name]; return $value === undefined ? fallback : $value; },');
    expect(source).toContain("to_string: (_host: Host): string => '<StreamPeerBuffer#' + String($instanceId) + '>',");
    expect(source).toContain("const $meta: { [key: string]: object | number | string | boolean | null | undefined } = {};");
    expect(source).toContain("'get_meta', 'set_meta', 'has_meta', 'remove_meta', 'get_meta_list'");
  });
});

describe("P272 scene connection serialization compiler slices", () => {
  it("compiles PackedScene connection text serialization helpers", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar ps = ResourceLoader.load("res://scene.tscn")\n\tprint(ResourceSaver.save(ps, "res://saved.tscn"))\n\tvar st = ps.get_state()\n\tprint(st.get_connection_count(), st.get_connection_signal(0), st.get_connection_binds(0))\n',
    );
    expect(source).toContain("const $connectionBlocks: string[] = [];");
    expect(source).toContain("for (const $connection of $sceneConnections)");
    expect(source).toContain('let $line = "[connection signal=\\"" + $escape($connection.signal)');
    expect(source).toContain('if ($connection.flags !== 0) $line += " flags=" + String(Math.trunc($connection.flags));');
    expect(source).toContain('$line += " binds=" + gdVarToStr($bindsBox, "Variant");');
    expect(source).toContain('if ($connection.unbinds !== 0) $line += " unbinds=" + String(Math.trunc($connection.unbinds));');
    expect(source).toContain("return $header + $blocks.join(\"\\n\") + ($connectionBlocks.length === 0");
  });
});

describe("P271 RegExMatch and ProjectSettings save compiler slices", () => {
  it("compiles RegExMatch.new and ProjectSettings save helpers", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar m := RegExMatch.new()\n\tprint(m.get_class(), m.get_group_count(), m.to_string(), m.get_instance_id(), m.has_method("notification"))\n\tvar c = ClassDB.instantiate("RegExMatch")\n\tprint(c.get_class())\n\tProjectSettings.set_setting("gd2js/p271/value", 42)\n\tprint(ProjectSettings.save_custom("res://tmp/project.godot"))\n\tprint(ProjectSettings.save())\n',
    );
    expect(source).toContain('new $GdRegExMatch("", [], [], [], [], new Map())');
    expect(source).toContain("let $gdRegExInstanceCounter = 1;");
    expect(source).toContain("to_string(_host: Host): string { return \"<RegExMatch#\" + String(this.instanceId) + \">\"; }");
    expect(source).toContain("get_instance_id(_host: Host): number { return this.instanceId; }");
    expect(source).toContain('if ($className === "RegExMatch") { const $match = new $GdRegExMatch');
    expect(source).not.toContain("function gdProjectSettingsSaveCustom(host: Host, path: string): number {");
    expect(source).toContain('gdProjectSettingsSaveCustom(host, "res://tmp/project.godot")');
    expect(source).toContain('gdProjectSettingsSaveCustom(host, "res://project.godot")');
    expect(source).toContain('$meta.kind === "int"');
  });

  it.each([
    ["RegExMatch.new argument", "var m = RegExMatch.new(1)\n"],
    ["save_custom missing path", "print(ProjectSettings.save_custom())\n"],
    ["save_custom non-string path", "print(ProjectSettings.save_custom(1))\n"],
    ["save with arguments", "print(ProjectSettings.save(1))\n"],
  ])("rejects %s", (_name, source) => {
    expect(() => compileGd(source)).toThrow(UnsupportedError);
  });
});

describe("P270 Object call and deferred compiler slices", () => {
  it("compiles Node and Resource call, callv and deferred helpers", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar n := Node.new()\n\tn.set_name("A")\n\tprint(n.call("get_name"), n.callv("get_process_priority", []))\n\tvar r := Resource.new()\n\tr.call("set_name", "R")\n\tprint(r.call("get_name"), r.callv("get_class", []))\n\tr.call_deferred("set_name", "S")\n\tr.set_deferred("resource_name", "T")\n\tvar cb := func() -> void: print(r.get_name())\n\tcb.call_deferred()\n',
    );
    expect(source).toContain("call(_host: Host, method: string, ...args: (object | number | string | boolean | null | undefined)[]): object | number | string | boolean | null | undefined { return this.$invokeNodeMethod");
    expect(source).toContain("callv(_host: Host, method: string, argArray: object | number | string | boolean | null | undefined): object | number | string | boolean | null | undefined");
    expect(source).toContain("$methods.call = (host: Host, method: string, ...args:");
    expect(source).toContain("$methods.callv = (host: Host, method: string, argArray:");
    expect(source).toContain("$methods.call_deferred = (host: Host, method: string, ...args:");
    expect(source).toContain("$methods.set_deferred = (_host: Host, property: string, value:");
    expect(source).toContain('return $variantMemberCall(host, $receiver, "call"');
    expect(source).toContain('return $variantMemberCall(host, $receiver, "callv"');
    expect(source).toContain('throw new Error("Callable.callv expects one Array argument")');
    expect(source).toContain("function $gdDeferCall(callback: () => void): void");
  });

  it.each([
    ["callv missing arguments", 'func run() -> void:\n\tvar n: Variant = Node.new()\n\tn.callv()\n'],
    ["callv non-array second argument", 'func run() -> void:\n\tvar n: Variant = Node.new()\n\tn.callv("get_name", 1)\n'],
    ["callv callable wrong argument", 'func run() -> void:\n\tvar cb: Variant = func() -> void: pass\n\tcb.callv("x")\n'],
    ["callv object wrong method type", 'func run() -> void:\n\tvar n: Variant = Node.new()\n\tn.callv(1, [])\n'],
  ])("rejects %s", (_name, source) => {
    expect(() => compileGd(source)).toThrow(UnsupportedError);
  });
});

describe("P269 Resource object model compiler slices", () => {
  it("compiles Resource.new and extended Resource object methods", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar r := Resource.new()\n\tr.resource_name = "Res"\n\tr.set_indexed("resource_name", "Indexed")\n\tprint(r.get_class(), r.is_class("Resource"), r.get_indexed("resource_name"), r.to_string(), r.get_instance_id())\n\tprint(r.has_connections("changed"), r.get_incoming_connections(), r.is_queued_for_deletion())\n\tr.cancel_free()\n\tr.notification(1000)\n\tr.set_message_translation(false)\n\tr.set_translation_domain("dom")\n\tprint(r.can_translate_messages(), r.get_translation_domain(), r.tr("hello"), r.tr_n("one", "many", 2))\n',
    );
    expect(source).toContain('$gdResourceLoaderTextResource("", "tres", "Resource")');
    expect(source).toContain("let $gdResourceLoaderInstanceCounter = 1;");
    expect(source).toContain("$methods.is_class = (_host: Host, className: string): boolean =>");
    expect(source).toContain("$methods.to_string = (_host: Host): string =>");
    expect(source).toContain("$methods.get_instance_id = (_host: Host): number => $instanceId;");
    expect(source).toContain("$methods.set_indexed = (_host: Host, propertyPath: string, value:");
    expect(source).toContain("$methods.get_indexed = (_host: Host, propertyPath: string):");
    expect(source).toContain("$methods.set_message_translation = (_host: Host, enable: boolean): void =>");
    expect(source).toContain("$methods.tr_n = (_host: Host, message: string, pluralMessage: string, n: number, context: string = \"\"): string =>");
    expect(source).toContain('"tr", "tr_n"].includes(name);');
  });

  it.each([
    ["Resource.new argument", "var r = Resource.new(1)\n"],
  ])("rejects %s", (_name, source) => {
    expect(() => compileGd(source)).toThrow(UnsupportedError);
  });
});

describe("P268 ClassDB Resource and PackedScene compiler slices", () => {
  it("compiles Resource and PackedScene instantiation with property access", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar res = ClassDB.instantiate("Resource")\n\tClassDB.class_set_property(res, "resource_name", "MyRes")\n\tprint(res.get_name(), ClassDB.class_get_property(res, "resource_name"), res.duplicate() != res)\n\tvar ps = ClassDB.instantiate("PackedScene")\n\tvar root := Node.new()\n\troot.set_name("Root")\n\tprint(ps.pack(root), ps.can_instantiate(), ps.get_state().get_node_count())\n\tvar inst = ps.instantiate()\n\tprint(inst.get_name())\n\troot.free()\n\tinst.free()\n',
    );
    expect(source).toContain('if ($className === "Resource") return $gdResourceLoaderTextResource("", "tres", "Resource");');
    expect(source).toContain('if ($className === "PackedScene") return $gdResourceLoaderTextResource("", "tscn", "PackedScene");');
    expect(source).toContain("function $gdResourceLoaderTextResource(path: string, extension: string, classNameOverride: string = \"\"): Variant");
    expect(source).toContain('$methods.get_class = (_host: Host): string => $className;');
    expect(source).toContain('$methods.set_name = (_host: Host, name: string): void => { $resource.resource_name = name; $emitChanged(); };');
    expect(source).toContain('$methods.duplicate = (host: Host, deep: boolean = false): Variant =>');
    expect(source).toContain('$methods.can_instantiate = (_host: Host): boolean =>');
    expect(source).toContain('$methods.pack = (_host: Host, node: $GdSceneNode | null): number =>');
    expect(source).toContain('$methods.instantiate = (_host: Host, editState: number = 0): Variant =>');
    expect(source).toContain('variantMemberWrite(res, "resource_name", variantString("MyRes"))');
    expect(source).toContain('variantMemberRead(res, "resource_name")');
  });
});

describe("P267 Node extended methods and properties compiler slices", () => {
  it("compiles node instance identity, multiplayer, rpc and property sync helpers", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar n := Node.new()\n\tprint(n.to_string(), n.get_instance_id(), n.property_can_revert("name"), n.property_get_revert("name"))\n\tn.queue_free()\n\tn.cancel_free()\n\tprint(n.is_queued_for_deletion())\n\tn.set_multiplayer_authority(7, true)\n\tprint(n.get_multiplayer_authority(), n.get_window(), n.create_tween())\n\tn.rpc_config("ping", {"mode": 1})\n\tprint(n.get_node_rpc_config(), n.has_connections("ready"), n.get_incoming_connections())\n\tClassDB.class_set_property(n, "process_mode", 4)\n\tprint(ClassDB.class_get_property(n, "process_mode"), n.get_process_mode())\n\tprint(ClassDB.class_call_static("Resource", "generate_scene_unique_id"))\n',
    );
    expect(source).toContain("let $gdNodeInstanceCounter = 1;");
    expect(source).toContain("this.instanceId = $gdNodeInstanceCounter; $gdNodeInstanceCounter += 1;");
    expect(source).toContain("to_string(_host: Host): string { return this.name === \"\" ? \"<Node#\" + String(this.instanceId) + \">\"");
    expect(source).toContain("get_instance_id(_host: Host): number { return this.instanceId; }");
    expect(source).toContain("is_queued_for_deletion(_host: Host): boolean { return this.queuedForDeletion; }");
    expect(source).toContain("set_multiplayer_authority(_host: Host, id: number, recursive: boolean = true): void");
    expect(source).toContain("get_node_rpc_config(_host: Host): GdDict");
    expect(source).toContain("propagate_notification(_host: Host, what: number): void");
    expect(source).toContain("get_accessibility_element(_host: Host): Variant");
    expect(source).toContain('if (name === "process_mode") this.processMode = Math.trunc(Number($raw ?? 0));');
    expect(source).toContain('if (className === "Resource" && methodName === "generate_scene_unique_id")');
  });
});

describe("P266 ClassDB class_call_static compiler slices", () => {
  it("compiles static method dispatch for JSON, FileAccess, DirAccess and RegEx", () => {
    const source = compileGd(
      'func run() -> void:\n\tprint(ClassDB.class_call_static("JSON", "stringify", {"a": 1}))\n\tprint(ClassDB.class_call_static("JSON", "parse_string", "{\\"a\\":1}"))\n\tprint(ClassDB.class_call_static("FileAccess", "file_exists", "res://x"))\n\tprint(ClassDB.class_call_static("DirAccess", "dir_exists_absolute", "res://"))\n\tvar re = ClassDB.class_call_static("RegEx", "create_from_string", "a+")\n\tprint(re != null)\n\tvar sp = ClassDB.instantiate("StreamPeerBuffer")\n\tprint(sp != null)\n',
    );
    expect(source).toContain("function $gdClassCallStatic(host: Host, className: string, methodName: string, args: GdArray): Variant");
    expect(source).toContain('$gdClassCallStatic(host, "JSON", "stringify", new GdArray([');
    expect(source).toContain("return variantString(gdJsonStringifyCompat($value, $indent, $sortKeys, $fullPrecision));");
    expect(source).toContain('if (methodName === "parse_string") return gdJsonParse($stringArg(0));');
    expect(source).toContain('if (methodName === "create_from_string") return $gdRegExCreateFromString($stringArg(0));');
    expect(source).toContain('if (methodName === "file_exists") return variantBool(host.fs.exists($stringArg(0)));');
    expect(source).toContain('if (methodName === "get_md5") return variantString(gdFileMd5Text(host, $stringArg(0)));');
    expect(source).toContain('if (methodName === "make_dir_absolute") return variantInt(gdDirMakeDirAbsolute(host, $stringArg(0)));');
    expect(source).toContain('if (methodName === "get_drive_count") return variantInt(1);');
    expect(source).toContain('if ($className === "StreamPeerBuffer") return $gdStreamPeerBufferNew();');
    expect(source).toContain("get_class: (_host: Host): string => 'StreamPeerBuffer',");
  });

  it.each([
    ["class_call_static missing method", 'print(ClassDB.class_call_static("JSON"))\n'],
    ["class_call_static non-string class", 'print(ClassDB.class_call_static(1, "stringify"))\n'],
    ["class_call_static non-string method", 'print(ClassDB.class_call_static("JSON", 1))\n'],
    ["class_call_static null class", 'print(ClassDB.class_call_static(null, "stringify"))\n'],
  ])("rejects %s", (_name, source) => {
    expect(() => compileGd(source)).toThrow(UnsupportedError);
  });
});

describe("P265 ClassDB instantiate and property compiler slices", () => {
  it("compiles ClassDB.instantiate and object property helpers", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar node = ClassDB.instantiate("Node")\n\tprint(node != null, ClassDB.class_get_property(node, "name"))\n\tClassDB.class_set_property(node, "editor_description", "value")\n\tvar rng = ClassDB.instantiate("RandomNumberGenerator")\n\tClassDB.class_set_property(rng, "seed", 7)\n\tprint(ClassDB.class_get_property(rng, "seed"))\n',
    );
    expect(source).toContain('const $className: string = "Node";');
    expect(source).toContain('if ($className === "Node") { const $node = new $GdSceneNode("", "Node", "");');
    expect(source).toContain('if ($className === "ConfigFile") return $gdConfigFileNew();');
    expect(source).toContain('if ($className === "RegEx") return $gdRegExNew();');
    expect(source).toContain('if ($className === "RandomNumberGenerator") return $gdRandomNumberGeneratorNew();');
    expect(source).toContain('if ($className === "PackedDataContainer") return $gdPackedDataContainerNew();');
    expect(source).toContain('if ($className === "JSON") return $gdJsonNew();');
    expect(source).toContain('variantMemberRead(node, "name")');
    expect(source).toContain('variantMemberWrite(node, "editor_description", variantString("value"))');
    expect(source).toContain('variantMemberWrite(rng, "seed", variantInt(7))');
    expect(source).toContain('class $GdRegEx {');
    expect(source).toContain('get_class(_host: Host): string { return "RegEx"; }');
  });

  it.each([
    ["instantiate non-string", "print(ClassDB.instantiate(1))\n"],
    ["instantiate arity", 'print(ClassDB.instantiate("Node", true))\n'],
    ["class_get_property arity", 'print(ClassDB.class_get_property({}))\n'],
    ["class_get_property non-string property", "print(ClassDB.class_get_property({}, 1))\n"],
    ["class_get_property non-object receiver", 'print(ClassDB.class_get_property(1, "name"))\n'],
    ["class_set_property arity", 'ClassDB.class_set_property({}, "name")\n'],
    ["class_set_property non-string property", "ClassDB.class_set_property({}, 1, 2)\n"],
    ["class_set_property non-object receiver", 'ClassDB.class_set_property(1, "name", 2)\n'],
  ])("rejects %s", (_name, source) => {
    expect(() => compileGd(source)).toThrow(UnsupportedError);
  });
});

describe("P264 ClassDB queries compiler slices", () => {
  it("compiles ClassDB hierarchy, metadata and enum queries", () => {
    const source = compileGd(
      'func run() -> void:\n\tprint(ClassDB.class_exists("Node"), ClassDB.get_class_list().has("Node"), ClassDB.get_parent_class("Node"), ClassDB.is_parent_class("Node", "Object"), ClassDB.get_inheriters_from_class("Node").has("Node2D"))\n\tprint(ClassDB.can_instantiate("Node"), ClassDB.is_class_enabled("Node"), ClassDB.class_get_api_type("Node"), ClassDB.class_get_method_list("Node").size(), ClassDB.class_get_method_argument_count("Node", "add_child"), ClassDB.class_has_method("Node", "add_child"))\n\tprint(ClassDB.class_get_property_list("Node").size(), ClassDB.class_get_property_getter("Node", "name"), ClassDB.class_get_property_setter("Node", "name"), ClassDB.class_get_property_default_value("Resource", "resource_name"))\n\tvar signal_info = ClassDB.class_get_signal("Node", "ready")\n\tprint(ClassDB.class_get_signal_list("Node").size(), ClassDB.class_has_signal("Node", "ready"), signal_info["name"])\n\tprint(ClassDB.class_get_integer_constant_list("Node").size(), ClassDB.class_has_integer_constant("Node", "DUPLICATE_SIGNALS"), ClassDB.class_get_integer_constant("Node", "DUPLICATE_SIGNALS"))\n\tprint(ClassDB.class_get_enum_list("Node").size(), ClassDB.class_has_enum("Node", "ProcessMode"), ClassDB.class_get_enum_constants("Node", "ProcessMode").size(), ClassDB.class_get_integer_constant_enum("Node", "DUPLICATE_SIGNALS"), ClassDB.is_class_enum_bitfield("Node", "ProcessThreadMessages"))\n',
    );
    expect(source).toContain("const $gdClassDbJson =");
    expect(source).toContain("function $gdClassDbRoot(): GdDict");
    expect(source).toContain("function $gdClassDbClassExists(cls: string): boolean");
    expect(source).toContain("function $gdClassDbInheriters(cls: string): GdPackedStringArray");
    expect(source).toContain("function $gdClassDbMethodList(cls: string, noInheritance: boolean): GdArray");
    expect(source).toContain("function $gdClassDbPropertyDefault(cls: string, property: string): Variant");
    expect(source).toContain("function $gdClassDbEnumBitfield(cls: string, name: string, noInheritance: boolean): boolean");
    expect(source).toContain('$gdClassDbMethodList("Node", false)');
    expect(source).toContain('$gdClassDbPropertyMeta("Node", "name", "getters")');
    expect(source).toContain('$gdClassDbEnumConstants("Node", "ProcessMode", false)');
  });

  it.each([
    ["class_exists non-string", "print(ClassDB.class_exists(1))\n"],
    ["get_class_list arguments", "print(ClassDB.get_class_list(1))\n"],
    ["get_parent_class arity", 'print(ClassDB.get_parent_class("Node", "Object"))\n'],
    ["is_parent_class non-string", 'print(ClassDB.is_parent_class("Node", 1))\n'],
    ["get_inheriters_from_class non-string", "print(ClassDB.get_inheriters_from_class(1))\n"],
    ["class_get_api_type arity", 'print(ClassDB.class_get_api_type("Node", true))\n'],
    ["class_get_method_list non-bool flag", 'print(ClassDB.class_get_method_list("Node", 1))\n'],
    ["class_has_method non-string method", 'print(ClassDB.class_has_method("Node", 1))\n'],
    ["class_get_method_argument_count non-bool flag", 'print(ClassDB.class_get_method_argument_count("Node", "add_child", 1))\n'],
    ["class_get_property_getter non-string property", "print(ClassDB.class_get_property_getter(\"Node\", 1))\n"],
    ["class_get_property_default_value arity", 'print(ClassDB.class_get_property_default_value("Node"))\n'],
    ["class_get_signal non-string signal", "print(ClassDB.class_get_signal(\"Node\", 1))\n"],
    ["class_get_signal_list non-bool flag", 'print(ClassDB.class_get_signal_list("Node", 1))\n'],
    ["class_get_integer_constant non-string name", "print(ClassDB.class_get_integer_constant(\"Node\", 1))\n"],
    ["class_get_enum_constants non-string enum", "print(ClassDB.class_get_enum_constants(\"Node\", 1))\n"],
    ["is_class_enum_bitfield non-bool flag", 'print(ClassDB.is_class_enum_bitfield("Node", "ProcessMode", 1))\n'],
  ])("rejects %s", (_name, source) => {
    expect(() => compileGd(source)).toThrow(UnsupportedError);
  });
});

describe("P263 DirAccess temp and ProjectSettings compiler slices", () => {
  it("compiles temp directory creation, drive queries and project settings tracking", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar d := DirAccess.create_temp("p_", true)\n\tprint(d != null, d.make_dir("sub"), d.get_current_drive(), d.get_drive_count(), d.get_drive_name(0))\n\tProjectSettings.set_setting("a/b", 42)\n\tprint(ProjectSettings.get_changed_settings().has("a/b"), ProjectSettings.check_changed_settings_in_group("a"), ProjectSettings.get_setting_with_override_and_custom_features("a/b", PackedStringArray(["x"])), ProjectSettings.get_setting("a/b", "fb"))\n\tProjectSettings.set_initial_value("a/b", 7)\n',
    );
    expect(source).not.toContain("function gdDirCreateTemp(host: Host, prefix: string, keep: boolean): number | null");
    expect(source).toContain('gdDirCreateTemp(host, "p_", true)');
    expect(source).toContain("Math.trunc(0)");
    expect(source).toContain('return $index === 0 ? "res://" : "";');
    expect(source).not.toContain("let gdProjectSettingsChanged = new Set<string>();");
    expect(source).not.toContain("gdProjectSettingsChanged.add(name);");
    expect(source).toContain("(() => { gdProjectSettingsReset(host); return new GdPackedStringArray([...gdProjectSettingsChanged].sort()); })()");
    expect(source).toContain("for (const $name of gdProjectSettingsChanged) if ($name.startsWith($prefix)) return true; return false;");
    expect(source).toContain("void (variantInt(7));");
  });

  it.each([
    ["create_temp non-string prefix", 'print(DirAccess.create_temp(1))\n'],
    ["create_temp non-bool keep", 'print(DirAccess.create_temp("p", 1))\n'],
    ["create_temp too many args", 'print(DirAccess.create_temp("p", true, 1))\n'],
    ["get_current_drive argument", "var d = DirAccess.open(\"res://\")\nprint(d.get_current_drive(1))\n"],
    ["get_drive_count argument", "var d = DirAccess.open(\"res://\")\nprint(d.get_drive_count(1))\n"],
    ["get_drive_name non-int", 'var d = DirAccess.open("res://")\nprint(d.get_drive_name("0"))\n'],
    ["changed settings arguments", "print(ProjectSettings.get_changed_settings(1))\n"],
    ["changed group non-string", "print(ProjectSettings.check_changed_settings_in_group(1))\n"],
    ["custom features non-packed", 'print(ProjectSettings.get_setting_with_override_and_custom_features("a", "x"))\n'],
    ["custom features wrong packed kind", 'print(ProjectSettings.get_setting_with_override_and_custom_features("a", PackedInt32Array([1])))\n'],
    ["set_initial_value missing value", 'ProjectSettings.set_initial_value("a")\n'],
  ])("rejects %s", (_name, source) => {
    expect(() => compileGd(source)).toThrow(UnsupportedError);
  });
});

describe("P262 FileAccess extended attributes compiler slices", () => {
  it("compiles extended attribute byte/string APIs and create_temp", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar p := "res://x.txt"\n\tprint(FileAccess.get_extended_attributes_list(p), FileAccess.get_extended_attribute(p, "user.a"), FileAccess.set_extended_attribute(p, "user.a", PackedByteArray([1])), FileAccess.get_extended_attribute_string(p, "user.s"), FileAccess.set_extended_attribute_string(p, "user.s", "v"), FileAccess.remove_extended_attribute(p, "user.a"))\n\tvar t = FileAccess.create_temp(FileAccess.READ_WRITE)\n\tprint(t != null)\n',
    );
    expect(source).not.toContain("let gdFileExtAttrHost: Host | null = null;");
    expect(source).not.toContain("function gdFileExtAttributesList(host: Host, path: string): GdPackedStringArray");
    expect(source).not.toContain("function gdFileGetExtAttribute(host: Host, path: string, name: string): GdPackedByteArray");
    expect(source).not.toContain("function gdFileSetExtAttribute(host: Host, path: string, name: string, value: GdPackedByteArray): number");
    expect(source).not.toContain("function gdFileGetExtAttributeString(host: Host, path: string, name: string): string");
    expect(source).not.toContain("function gdFileSetExtAttributeString(host: Host, path: string, name: string, value: string): number");
    expect(source).not.toContain("function gdFileRemoveExtAttribute(host: Host, path: string, name: string): number");
    expect(source).not.toContain("let gdFileTempHost: Host | null = null;");
    expect(source).not.toContain('function gdFileCreateTemp(host: Host, mode: number, prefix: string = "", extension: string = "", keep: boolean = false): number | null');
    expect(source).toContain('gdFileCreateTemp(host, 3, "", "", false)');
  });

  it.each([
    ["extended attribute name non-string", 'print(FileAccess.get_extended_attribute("res://x", 1))\n'],
    ["set_extended_attribute non-packed", 'print(FileAccess.set_extended_attribute("res://x", "user.a", 1))\n'],
    ["set_extended_attribute wrong packed kind", 'print(FileAccess.set_extended_attribute("res://x", "user.a", PackedInt32Array([1])))\n'],
    ["get_extended_attribute_string non-string", 'print(FileAccess.get_extended_attribute_string("res://x", 1))\n'],
    ["set_extended_attribute_string non-string value", 'print(FileAccess.set_extended_attribute_string("res://x", "user.a", 1))\n'],
    ["remove_extended_attribute non-string", 'print(FileAccess.remove_extended_attribute("res://x", 1))\n'],
    ["create_temp non-int mode", 'print(FileAccess.create_temp("read"))\n'],
    ["create_temp too many arguments", "print(FileAccess.create_temp(FileAccess.READ, 1))\n"],
  ])("rejects %s", (_name, source) => {
    expect(() => compileGd(source)).toThrow(UnsupportedError);
  });
});

describe("P261 FileAccess query compiler slices", () => {
  it("compiles tracked open errors, time, permission and extended attribute queries", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar f = FileAccess.open("res://x.txt", FileAccess.READ)\n\tprint(f != null, FileAccess.get_open_error(), FileAccess.get_size("res://x.txt"), FileAccess.get_modified_time("res://x.txt"), FileAccess.get_access_time("res://x.txt"), FileAccess.get_unix_permissions("res://x.txt"), FileAccess.set_unix_permissions("res://x.txt", 420), FileAccess.get_extended_attributes_list("res://x.txt"))\n',
    );
    expect(source).not.toContain("let gdFileOpenErrorHost: Host | null = null;");
    expect(source).not.toContain("function gdFileOpen(host: Host, path: string, mode: \"read\" | \"write\" | \"read_write\"): number | null");
    expect(source).not.toContain("function gdFileGetOpenError(host: Host): number");
    expect(source).toContain("gdFileOpen(host, \"res://x.txt\", gdFileMode(1))");
    expect(source).toContain("gdFileGetOpenError(host)");
    expect(source).toContain("host.os.unixTime()");
    expect(source).not.toContain("new GdPackedStringArray([])");
    expect(source).toContain("host.fs.exists($path) ? 0 : 7");
  });

  it.each([
    ["get_open_error argument", "print(FileAccess.get_open_error(1))\n"],
    ["get_modified_time non-string", "print(FileAccess.get_modified_time(1))\n"],
    ["get_access_time non-string", "print(FileAccess.get_access_time(1))\n"],
    ["get_unix_permissions non-string", "print(FileAccess.get_unix_permissions(1))\n"],
    ["set_unix_permissions bad mode", 'print(FileAccess.set_unix_permissions("res://x", "bad"))\n'],
    ["get_extended_attributes_list non-string", "print(FileAccess.get_extended_attributes_list(1))\n"],
  ])("rejects %s", (_name, source) => {
    expect(() => compileGd(source)).toThrow(UnsupportedError);
  });
});

describe("P181 RID type annotations compiler slices", () => {
  it("compiles RID typed variables, parameters, returns, is and as checks", () => {
    const source = compileGd(
      'func get_rid() -> RID:\n\treturn rid_from_int64(7)\nfunc take(value: RID) -> String:\n\treturn str(value.get_id())\nfunc run() -> void:\n\tvar r: RID = get_rid()\n\tvar v: Variant = rid_from_int64(9)\n\tprint(r.get_id(), take(r), r is RID, v is RID, (v as RID).get_id())\n',
    );
    expect(source).toContain("function take(host: Host, value: Variant): string {");
    expect(source).toContain("(gdVariantTypeCode(r) === 23)");
    expect(source).toContain("(gdVariantTypeCode(v) === 23)");
    expect(source).toContain('throw gdInvalidCast("RID",');
    expect(source).toContain("gdVariantTypeCode($v) === 23");
    expect(source).toMatch(/import \{[^}]*\bgdInvalidCast\b/);
    expect(source).not.toContain("function gdInvalidCast(");
  });

  it.each([
    ["RID variable initialized with int", "var r: RID = 1\n"],
    ["RID return with int", "func f() -> RID:\n\treturn 1\n"],
    ["RID type arguments", "var r: RID[int] = RID()\n"],
  ])("rejects %s", (_name, source) => {
    expect(() => compileGd(source)).toThrow(UnsupportedError);
  });
});

describe("P180 Marshalls base64 helpers compiler slices", () => {
  it("compiles Marshalls raw, UTF-8 and Variant base64 helpers", () => {
    const source = compileGd(
      'var p := PackedByteArray([1, 2, 3])\nvar raw := Marshalls.raw_to_base64(p)\nprint(Marshalls.base64_to_raw(raw), Marshalls.utf8_to_base64("hé"), Marshalls.base64_to_utf8(raw))\nvar enc := Marshalls.variant_to_base64([1, "x"], true)\nprint(Marshalls.base64_to_variant(enc, true), Marshalls.base64_to_variant(enc))\n',
    );
    expect(source).toContain("gdBase64EncodeBytes((p).values())");
    expect(source).toContain("new GdPackedByteArray(gdBase64DecodeBytes(raw))");
    expect(source).toContain('gdBase64EncodeBytes(gdStringToUtf8Buffer("hé"))');
    expect(source).toContain("new GdPackedByteArray($bytes).getStringFromUtf8()");
    expect(source).toContain('gdBase64EncodeBytes(gdVarToBytes(');
    expect(source).toContain("gdBytesToVar(new GdPackedByteArray(gdBase64DecodeBytes(enc)))");
    expect(source).toContain("gdBase64EncodeBytes");
    expect(source).toContain("gdBase64DecodeBytes");
    expect(source).not.toContain("function $gdBase64EncodeBytes");
    expect(source).not.toContain("function $gdBase64DecodeBytes");
  });

  it.each([
    ["raw_to_base64 missing arg", "print(Marshalls.raw_to_base64())\n"],
    ["raw_to_base64 non-byte packed", "print(Marshalls.raw_to_base64(PackedInt32Array([1])))\n"],
    ["raw_to_base64 array", "print(Marshalls.raw_to_base64([1]))\n"],
    ["base64_to_raw non-string", "print(Marshalls.base64_to_raw(1))\n"],
    ["base64_to_utf8 missing arg", "print(Marshalls.base64_to_utf8())\n"],
    ["utf8_to_base64 non-string", "print(Marshalls.utf8_to_base64(1))\n"],
    ["variant_to_base64 void", 'print(Marshalls.variant_to_base64(print("x")))\n'],
    ["variant_to_base64 non-bool flag", "print(Marshalls.variant_to_base64(1, 1))\n"],
    ["base64_to_variant non-string", "print(Marshalls.base64_to_variant(1))\n"],
    ["base64_to_variant non-bool flag", 'print(Marshalls.base64_to_variant("AA==", 1))\n'],
  ])("rejects %s", (_name, source) => {
    expect(() => compileGd(source)).toThrow(UnsupportedError);
  });
});

describe("P178 Time string parsing helpers compiler slices", () => {
  it("compiles ISO datetime string/dict conversion and offset formatting", () => {
    const source = compileGd(
      'var d: Dictionary[String, int] = {"year": 2024, "month": 2, "day": 29}\nprint(Time.get_datetime_dict_from_datetime_string("2024-02-29T12:34:56", true))\nprint(Time.get_datetime_string_from_datetime_dict(d, false))\nprint(Time.get_unix_time_from_datetime_string("2024-02-29T12:34:56"))\nprint(Time.get_offset_string_from_offset_minutes(-480))\nprint(Time.get_datetime_string_from_datetime_dict({}, true))\n',
    );
    expect(source).toContain('gdTimeDatetimeDictFromString("2024-02-29T12:34:56", true)');
    expect(source).toContain("gdTimeDatetimeStringFromDict(d, false)");
    expect(source).toContain('gdTimeUnixFromString("2024-02-29T12:34:56")');
    expect(source).toContain("gdTimeOffsetString((-480))");
    expect(source).toMatch(/import \{[^}]*\bgdTimeDatetimeDictFromString\b/);
    expect(source).not.toContain("function gdTimeParseIso(");
    expect(source).not.toContain("function gdTimeDatetimeDictFromString(");
    expect(source).not.toContain("function gdTimeDatetimeStringFromDict(");
    expect(source).not.toContain("function gdTimeOffsetString(");
    expect(source).not.toContain("function gdStringToIntCompat(");
  });

  it.each([
    ["datetime dict missing weekday", 'print(Time.get_datetime_dict_from_datetime_string("x"))\n'],
    ["datetime dict non-bool weekday", 'print(Time.get_datetime_dict_from_datetime_string("x", 1))\n'],
    ["datetime dict non-string", "print(Time.get_datetime_dict_from_datetime_string(1, true))\n"],
    ["datetime string missing flag", 'var d: Dictionary[String, int] = {"year": 2024}\nprint(Time.get_datetime_string_from_datetime_dict(d))\n'],
    ["datetime string wrong dict", 'var d: Dictionary[String, String] = {"year": "2024"}\nprint(Time.get_datetime_string_from_datetime_dict(d, true))\n'],
    ["datetime string non-bool flag", 'var d: Dictionary[String, int] = {"year": 2024}\nprint(Time.get_datetime_string_from_datetime_dict(d, 1))\n'],
    ["unix datetime string non-string", "print(Time.get_unix_time_from_datetime_string(1))\n"],
    ["offset minutes non-int", "print(Time.get_offset_string_from_offset_minutes(1.5))\n"],
  ])("rejects %s", (_name, source) => {
    expect(() => compileGd(source)).toThrow(UnsupportedError);
  });
});

describe("P177 annotation policy compiler slices", () => {
  it("accepts supported Godot annotations in matching declaration contexts", () => {
    const source = compileGd(
      '@tool\n@icon("res://icon.svg")\nclass_name Annotated\n@export_category("Settings")\n@export var count: int = 2\n@export_range(0, 10, 1)\nvar level: int = 3\n@onready var ready_value: int = 4\n@warning_ignore("unused_variable")\nconst K: int = 5\n@rpc("any_peer")\nfunc ping() -> int:\n\treturn K + count\n@abstract\nclass Shape:\n\t@abstract func area() -> int\nfunc run() -> void:\n\t@warning_ignore("unused_variable")\n\tvar local := ping() + level + ready_value\n\tprint(local, count)\n',
    );
    expect(source).toContain("count: number = 2;");
    expect(source).toContain("class Shape");
  });

  it.each([
    ["unknown annotation", "@unknown\nvar x := 1\n"],
    ["abstract on variable", "@abstract\nvar x := 1\n"],
    ["export on function", "@export\nfunc f() -> void:\n\tpass\n"],
    ["onready on function", "@onready\nfunc f() -> void:\n\tpass\n"],
    ["rpc on variable", "@rpc\nvar x := 1\n"],
    ["export inside function", "func run() -> void:\n\t@export var x := 1\n"],
    ["tool with arguments", '@tool("x")\nclass_name X\n'],
    ["onready with arguments", '@onready("x")\nvar x := 1\n'],
    ["abstract with arguments", '@abstract("x")\nclass A:\n\tpass\n'],
    ["export with arguments", '@export("x")\nvar x := 1\n'],
    ["abstract on enum", "@abstract\nenum E { A }\n"],
  ])("rejects %s", (_name, source) => {
    expect(() => compileGd(source)).toThrow(UnsupportedError);
  });
});

describe("P176 call_deferred and RID methods compiler slices", () => {
  it("compiles typed and Variant call_deferred with deferred flushing and RID methods", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar c := func(x: int) -> void: print(x)\n\tc.call_deferred(5)\n\tvar v: Variant = c\n\tv.call_deferred(7)\n\tvar r = RID()\n\tvar r2 = rid_from_int64(123)\n\tprint(r.is_valid(), r.get_id(), r2.is_valid(), r2.get_id())\n',
    );
    expect(source).toContain("$gdDeferCall(");
    expect(source).toContain("const $gdDeferredCalls: (() => void)[] = [];");
    expect(source).toContain("function $gdFlushDeferred(): void {");
    expect(source).toContain("  $gdFlushDeferred();");
    expect(source).toContain("gdRidFromInt64(0)");
    expect(source).toContain("if (name === \"call_deferred\")");
    expect(source).toContain("if (name === \"is_valid\") return variantBool(($meta.$rid ?? 0) !== 0);");
    expect(source).toContain("if (name === \"get_id\") return variantInt($meta.$rid ?? 0);");
  });

  it.each([
    ["call_deferred wrong argument type", 'var c := func(x: int) -> void: print(x)\nc.call_deferred("x")\n'],
    ["call_deferred too many arguments", 'var c := func(x: int) -> void: print(x)\nc.call_deferred(1, 2)\n'],
    ["RID constructor with args", "print(RID(1))\n"],
  ])("rejects %s", (_name, source) => {
    expect(() => compileGd(source)).toThrow(UnsupportedError);
  });
});

describe("P175 instance id and RID globals compiler slices", () => {
  it("compiles instance id lookup, reverse object ids and RID helpers", () => {
    const source = compileGd(
      'class O:\n\tfunc f() -> void:\n\t\tpass\nfunc run() -> void:\n\tvar o := O.new()\n\tvar id := o.f.get_object_id()\n\tprint(is_instance_id_valid(id), instance_from_id(id) == o)\n\tvar r = rid_from_int64(7)\n\tprint(rid_allocate_id(), r, r == rid_from_int64(7), r < rid_from_int64(8))\n',
    );
    expect(source).toContain("$gdIsInstanceIdValid(id)");
    expect(source).toContain("$gdInstanceFromId(id)");
    expect(source).toContain("const $godotObjectById = new Map<number, object>();");
    expect(source).toContain("    $godotObjectById.set($id, value);");
    expect(source).toContain("function $gdInstanceFromId(id: number): Variant {");
    expect(source).toContain('<Object#null>');
    expect(source).toContain("gdRidFromInt64(7)");
    expect(source).toContain("$gdRidAllocateId()");
    expect(source).toContain("let $gdRidNextId = 1;");
    expect(source).not.toContain('BigInt.asUintN(64, BigInt(Math.trunc($leftRid.$rid)))');
    expect(source).not.toContain('leftMeta.$variantType === "rid"');
    expect(source).toMatch(/import \{[^}]*\bgdRidFromInt64\b/);
    expect(source).not.toContain("function gdRidFromInt64(");
  });

  it.each([
    ["instance_from_id wrong arity", "print(instance_from_id())\n"],
    ["instance_from_id wrong type", 'print(instance_from_id("1"))\n'],
    ["is_instance_id_valid missing arg", "print(is_instance_id_valid())\n"],
    ["is_instance_id_valid wrong type", "print(is_instance_id_valid(1.5))\n"],
    ["rid_allocate_id with args", "print(rid_allocate_id(1))\n"],
    ["rid_from_int64 missing arg", "print(rid_from_int64())\n"],
    ["rid_from_int64 wrong type", 'print(rid_from_int64("1"))\n'],
  ])("rejects %s", (_name, source) => {
    expect(() => compileGd(source)).toThrow(UnsupportedError);
  });
});

describe("P174 push_error and push_warning diagnostics compiler slices", () => {
  it("compiles push diagnostics with call stack tracking and source path", () => {
    const source = compileGd(
      'func inner() -> void:\n\tpush_warning("warn", 1)\n\tpush_error("err")\n\tpush_warning()\n',
      [],
      "res://tests/push_case.gd",
    );
    expect(source).toContain('gdPushWarning(host, "warn" + gdFormatInt(1))');
    expect(source).toContain('gdPushError(host, "err")');
    expect(source).toContain('gdPushWarning(host, "")');
    expect(source).toContain('gdSetSourcePath("res://tests/push_case.gd");');
    expect(source).toMatch(/import \{[^}]*\bgdPushError\b/);
    expect(source).toMatch(/import \{[^}]*\bgdPushWarning\b/);
    expect(source).not.toContain("function gdPushDiagnostic(");
    expect(source).not.toContain("function gdPushError(");
    expect(source).not.toContain("function gdPushWarning(");
    expect(source).not.toContain("const gdCallFrames:");
    expect(source).toContain('gdPushFrame("inner", "");');
    expect(source).not.toContain("function gdInvalidCast(");
  });

  it.each([
    ["push_error void argument", 'push_error(print("x"))\n'],
    ["push_warning void argument", 'push_warning(print("x"))\n'],
  ])("rejects %s", (_name, source) => {
    expect(() => compileGd(source)).toThrow(UnsupportedError);
  });
});

describe("P173 weakref and is_instance_valid compiler slices", () => {
  it("compiles weakref and is_instance_valid with local object helpers", () => {
    const source = compileGd(
      'class O:\n\tvar x := 1\nfunc run() -> void:\n\tvar o := O.new()\n\tvar v: Variant = o\n\tvar w = weakref(o)\n\tprint(is_instance_valid(o), is_instance_valid(v), is_instance_valid(null), typeof(w), w.get_ref() == o)\n',
    );
    expect(source).toContain("$gdWeakRef(");
    expect(source).toContain("gdIsInstanceValid(v)");
    expect(source).toContain("function $gdWeakRef(value: Variant): Variant {");
    expect(source).toMatch(/import \{[^}]*\bgdIsInstanceValid\b/);
    expect(source).not.toContain("function gdIsInstanceValid(");
    expect(source).toContain("const $wrapper = { get_ref: (): object | null => $target };");
    expect(source).toContain("return false; })()");
    expect(source).toContain("$godotObjectId(");
  });

  it.each([
    ["weakref missing arg", "print(weakref())\n"],
    ["weakref too many args", "print(weakref(null, 1))\n"],
    ["weakref void arg", "print(weakref(print(1)))\n"],
    ["is_instance_valid missing arg", "print(is_instance_valid())\n"],
    ["is_instance_valid too many args", "print(is_instance_valid(null, 1))\n"],
    ["is_instance_valid void arg", "print(is_instance_valid(print(1)))\n"],
  ])("rejects %s", (_name, source) => {
    expect(() => compileGd(source)).toThrow(UnsupportedError);
  });
});

describe("P172 variant binary serialization with objects aliases compiler slices", () => {
  it("compiles var_to_bytes_with_objects and bytes_to_var_with_objects aliases", () => {
    const source = compileGd(
      'var arr: Array[int] = [1, 2]\nprint(var_to_bytes_with_objects(42), var_to_bytes_with_objects(arr))\nprint(bytes_to_var_with_objects(var_to_bytes_with_objects("x")))\n',
    );
    expect(source).toContain('new GdPackedByteArray(gdVarToBytes(42, "int"))');
    expect(source).toContain('new GdPackedByteArray(gdVarToBytes(arr, "array:int"))');
    expect(source).toContain("gdBytesToVar(");
  });

  it.each([
    ["var_to_bytes_with_objects missing arg", "print(var_to_bytes_with_objects())\n"],
    ["var_to_bytes_with_objects too many args", "print(var_to_bytes_with_objects(1, 2))\n"],
    ["var_to_bytes_with_objects void arg", "print(var_to_bytes_with_objects(print(1)))\n"],
    ["bytes_to_var_with_objects missing arg", "print(bytes_to_var_with_objects())\n"],
    ["bytes_to_var_with_objects non-packed", "print(bytes_to_var_with_objects(1))\n"],
    ["bytes_to_var_with_objects wrong packed", "print(bytes_to_var_with_objects(PackedInt32Array([1])))\n"],
  ])("rejects %s", (_name, source) => {
    expect(() => compileGd(source)).toThrow(UnsupportedError);
  });
});

describe("P171 type_convert compiler slices", () => {
  it("compiles type_convert to the local Variant conversion helper", () => {
    const source = compileGd(
      'var v: Variant = "42"\nprint(type_convert(v, TYPE_INT), type_convert(42, TYPE_STRING))\nprint(type_convert(Vector2(1, 2), TYPE_VECTOR2I))\n',
    );
    expect(source).toContain('gdTypeConvert(v, 2)');
    expect(source).toContain('gdTypeConvert(variantInt(42), 4)');
    expect(source).not.toContain("function gdTypeConvert(value: Variant, target: number): Variant {");
    expect(source).not.toContain("function gdTypeConvertBoxItem(");
    expect(source).not.toContain("function gdTypeConvertPackedBox(");
    expect(source).not.toContain("function gdTypeConvertArrayItems(");
    expect(source).not.toContain('if (target === 35) return ({ kind: "packed", packedKind: "vector2", value: new GdPackedVector2Array(');
    expect(source).not.toMatch(/import \{[^}]*\bgdStringToIntCompat\b/);
    expect(source).not.toContain("function gdStringToIntCompat(");
    expect(source).not.toContain("function gdStringToFloatCompat(");
    expect(source).not.toContain("GdPackedColorArray");
  });

  it.each([
    ["type_convert missing args", "print(type_convert())\n"],
    ["type_convert missing type", "print(type_convert(1))\n"],
    ["type_convert string type", 'print(type_convert(1, "int"))\n'],
    ["type_convert float type", "print(type_convert(1, 2.5))\n"],
    ["type_convert void value", 'print(type_convert(print("x"), TYPE_INT))\n'],
  ])("rejects %s", (_name, source) => {
    expect(() => compileGd(source)).toThrow(UnsupportedError);
  });
});

describe("P170 Godot string conversion semantics compiler slices", () => {
  it("uses local Godot-style string-to-int and string-to-float helpers", () => {
    const source = compileGd(
      'print(int("42x"), float("3.5abc"), "0x10".to_int(), "3.5abc".to_float())\nvar v: Variant = "1e2"\nprint(v.to_int(), v.to_float())\n',
    );
    expect(source).toContain('gdStringToIntCompat("42x")');
    expect(source).toContain('gdStringToFloatCompat("3.5abc")');
    expect(source).toContain('gdStringToIntCompat("0x10")');
    expect(source).toContain('gdStringToFloatCompat("3.5abc")');
    expect(source).toMatch(/import \{[^}]*\bgdStringToIntCompat\b/);
    expect(source).toMatch(/import \{[^}]*\bgdStringToFloatCompat\b/);
    expect(source).not.toContain("function gdStringToIntCompat(");
    expect(source).not.toContain("function gdStringToFloatCompat(");
    expect(source).toContain("    if (name === \"to_int\") return variantInt(gdStringToIntCompat($text));");
    expect(source).toContain("    if (name === \"to_float\") return variantFloat(gdStringToFloatCompat($text));");
    expect(source).not.toMatch(/import \{[^}]*\bgdStringToInt\b/);
    expect(source).not.toMatch(/import \{[^}]*\bgdStringToFloat\b/);
  });
});

describe("P169 print_rich compiler slices", () => {
  it("compiles print_rich to the local BBCode ANSI helper", () => {
    const source = compileGd('print_rich("[b]", 1, [2, 3])\nprint_rich()\n');
    expect(source).toContain("gdPrint(host, [gdPrintRich(");
    expect(source).toContain('gdPrint(host, [gdPrintRich("")])');
    expect(source).toMatch(/import \{[^}]*\bgdPrintRich\b/);
    expect(source).not.toContain("function gdPrintRich(");
    expect(source).not.toContain("function gdPrintRichColor(");
    expect(source).not.toContain("GdColor.fromString(name, new GdColor())");
  });

  it.each([
    ["print_rich void argument", 'print_rich(print("x"))\n'],
  ])("rejects %s", (_name, source) => {
    expect(() => compileGd(source)).toThrow(UnsupportedError);
  });
});

describe("P168 global utility builtins compiler slices", () => {
  it("compiles Color8, error_string, rand_from_seed and print_verbose", () => {
    const source = compileGd(
      'print(Color8(1, 2, 3), Color8(1, 2, 3, 4))\nprint(error_string(0), error_string(31))\nprint(rand_from_seed(4))\nprint_verbose("hidden", 1)\n',
    );
    expect(source).toContain("GdColor.fromRgba8(Math.trunc(1), Math.trunc(2), Math.trunc(3))");
    expect(source).toContain("gdErrorString(0)");
    expect(source).not.toContain("const $gdErrorStrings: readonly string[] = [");
    expect(source).not.toContain("function $gdRandFromSeed(seed: number): number {");
    expect(source).toContain("new GdPackedInt64Array([gdRandFromSeed($s), $s])");
    expect(source).toContain('void (1);');
  });

  it.each([
    ["Color8 wrong arity", "print(Color8(1, 2))\n"],
    ["Color8 wrong type", 'print(Color8(1, 2, "3"))\n'],
    ["error_string wrong type", 'print(error_string("0"))\n'],
    ["error_string missing arg", "print(error_string())\n"],
    ["rand_from_seed wrong type", "print(rand_from_seed(1.5))\n"],
    ["rand_from_seed missing arg", "print(rand_from_seed())\n"],
    ["print_verbose void argument", 'print_verbose(print("x"))\n'],
  ])("rejects %s", (_name, source) => {
    expect(() => compileGd(source)).toThrow(UnsupportedError);
  });
});

describe("P166 String.pad_decimals semantics compiler slices", () => {
  it("uses the local string-based pad_decimals helper for static and dynamic strings", () => {
    const source = compileGd(
      'print("hello".pad_decimals(2))\nvar v: Variant = "hello"\nprint(v.pad_decimals(3))\n',
    );
    expect(source).toContain('gdStringPadDecimalsCompat("hello", 2)');
    expect(source).toMatch(/import \{[^}]*\bgdStringPadDecimalsCompat\b/);
    expect(source).not.toContain('function gdStringPadDecimalsCompat(');
    expect(source).toContain('return variantString(gdStringPadDecimalsCompat($text, Number($rawArgs[0] ?? 0)));');
    expect(source).not.toMatch(/import \{[^}]*\bgdStringPadDecimals\b/);
  });
});

describe("P165 invalid cast error reporting compiler slices", () => {
  it("embeds cast line, function and owner metadata in variant cast helpers", () => {
    const source = compileGd(
      'func run() -> void:\n\tvar v: Variant = "x"\n\tprint(v as Vector2)\nclass K:\n\tfunc fail() -> void:\n\t\tvar x: Variant = "y"\n\t\tprint(x as Vector2)\n',
    );
    expect(source).toContain('variantAsMath_vector2(v, 3, "run", "")');
    expect(source).toContain('variantAsMath_vector2(x, 7, "fail", "K")');
    expect(source).toMatch(/import \{[^}]*\bgdInvalidCast\b/);
    expect(source).not.toContain("function gdInvalidCast(");
    expect(source).not.toContain("const gdCallFrames:");
    expect(source).toContain('gdPushFrame("run", "");');
    expect(source).toContain('gdPushFrame("fail", "K");');
    expect(source).toContain("gdSetLine(");
    expect(source).toContain("gdPopFrame();");
  });

  it("embeds inline callable cast location and formats Godot-style cast errors", () => {
    const source = compileGd('var v: Variant = "x"\nvar c := v as Callable\n');
    expect(source).toContain('gdInvalidCast("Callable", 2, "_initialize", "")');
    const error = new Error("Invalid cast to GdVector2") as Error & {
      $gdLine?: number;
      $gdFunction?: string;
      $gdOwner?: string;
    };
    error.$gdLine = 5;
    error.$gdFunction = "_initialize";
    error.$gdOwner = "";
    expect(formatInvalidCastError(error, "cases/p165_as_math_bad/input.gd")).toBe(
      [
        "SCRIPT ERROR: Invalid cast: could not convert value to 'Vector2'.",
        "   at: _initialize (res://cases/p165_as_math_bad/input.gd:5)",
        "   GDScript backtrace (most recent call first):",
        "       [0] _initialize (res://cases/p165_as_math_bad/input.gd:5)",
      ].join("\r\n"),
    );
    const methodError = new Error("Invalid cast to GdVector2") as Error & {
      $gdLine?: number;
      $gdFunction?: string;
      $gdOwner?: string;
    };
    methodError.$gdLine = 6;
    methodError.$gdFunction = "fail";
    methodError.$gdOwner = "K";
    expect(formatInvalidCastError(methodError, "cases/p165_as_math_bad/input.gd")).toBe(
      [
        "SCRIPT ERROR: Invalid cast: could not convert value to 'Vector2'.",
        "   at: K.fail (res://cases/p165_as_math_bad/input.gd:6)",
        "   GDScript backtrace (most recent call first):",
        "       [0] fail (res://cases/p165_as_math_bad/input.gd:6)",
      ].join("\r\n"),
    );
    const nestedError = new Error("Invalid cast to GdVector2") as Error & {
      $gdFrames?: { name: string; owner: string; line: number }[];
    };
    nestedError.$gdFrames = [
      { name: "_initialize", owner: "", line: 8 },
      { name: "caller", owner: "", line: 6 },
      { name: "bad_math", owner: "", line: 3 },
    ];
    expect(formatInvalidCastError(nestedError, "cases/p165_as_math_bad/input.gd")).toBe(
      [
        "SCRIPT ERROR: Invalid cast: could not convert value to 'Vector2'.",
        "   at: bad_math (res://cases/p165_as_math_bad/input.gd:3)",
        "   GDScript backtrace (most recent call first):",
        "       [0] bad_math (res://cases/p165_as_math_bad/input.gd:3)",
        "       [1] caller (res://cases/p165_as_math_bad/input.gd:6)",
        "       [2] _initialize (res://cases/p165_as_math_bad/input.gd:8)",
      ].join("\r\n"),
    );
  });
});

describe("P164 NodePath hash compiler slices", () => {
  it("compiles NodePath.hash and dynamic NodePath Variant hash dispatch", () => {
    const source = compileGd(
      'var lit := ^"a/b:c"\nvar np := NodePath("/root/Node2D:position:x")\nvar v: Variant = ^"a/b:c"\nvar s: Variant = "a/b:c"\nprint(lit.hash(), np.hash(), lit.is_empty(), NodePath("/").is_empty(), v.hash(), s.hash())\n',
    );
    expect(source).toContain("gdNodePathHash(");
    expect(source).not.toContain("function $gdNodePathStringHash(");
    expect(source).not.toContain("function $gdNodePathHash(");
    expect(source).toContain('$stringKind === "nodePath"');
    expect(source).toMatch(/import \{[^}]*\bgdNodePathIsEmpty\b/);
    expect(source).toContain("gdNodePathIsEmpty(");
    expect(source).toContain("gdStringHash(");
  });

  it.each([
    ["NodePath.hash with argument", 'print(^"a".hash(1))\n'],
    ["NodePath.hash non-int context", 'var p: NodePath = ^"a"\nvar s: String = p.hash()\n'],
  ])("rejects %s", (_name, source) => {
    expect(() => compileGd(source)).toThrow(UnsupportedError);
  });
});

describe("P163 PackedByteArray compression compiler slices", () => {
  it("compiles compress, decompress and decompress_dynamic with runtime compression helpers", () => {
    const source = compileGd(
      'var src := "hello hello hello hello".to_utf8_buffer()\nvar c0 := src.compress(0)\nvar c1 := src.compress(1)\nvar c2 := src.compress(2)\nvar c3 := src.compress(3)\nprint(c0, c0.decompress(src.size(), 0), c1.decompress_dynamic(1024, 1), c2.decompress(src.size(), 2), c3.decompress_dynamic(-1, 3))\n',
    );
    expect(source).toContain("gdCompressBytes(");
    expect(source).toContain("gdDecompressBytes(");
    expect(source).toContain("gdDecompressDynamicBytes(");
    expect(source).toContain("new GdPackedByteArray(");
    expect(source).not.toContain("function gdFastlzCompress(");
    expect(source).not.toContain("function gdInflateRaw(");
    expect(source).not.toContain("function gdZstdCompress(");
    expect(source).not.toContain("function gdZstdDecompressRaw(");
    expect(source).not.toContain("gdZstdRfse = function");
    expect(source).not.toContain("function gdBrotliDecompress(");
    expect(source).not.toContain("class BrotliBitReader");
  });

  it("defaults compression modes to zero", () => {
    const source = compileGd(
      'var src := "abc".to_utf8_buffer()\nprint(src.compress(), src.compress(0).decompress(3))\n',
    );
    expect(source).toContain('gdCompressBytes($b.values(), 0)');
    expect(source).toContain('gdDecompressBytes($b.values(), 3, 0)');
  });

  it.each([
    ["compress non-byte packed", "var a := PackedInt32Array([1])\nprint(a.compress())\n"],
    ["compress wrong mode type", 'var a := PackedByteArray([1])\nprint(a.compress("x"))\n'],
    ["compress too many args", "var a := PackedByteArray([1])\nprint(a.compress(0, 1))\n"],
    ["decompress missing size", "var a := PackedByteArray([1])\nprint(a.decompress())\n"],
    ["decompress wrong mode type", "var a := PackedByteArray([1])\nprint(a.decompress(10, 1.5))\n"],
    ["decompress_dynamic non-byte", "var a := PackedFloat32Array([1.0])\nprint(a.decompress_dynamic(10))\n"],
  ])("rejects %s", (_name, source) => {
    expect(() => compileGd(source)).toThrow(UnsupportedError);
  });
});

describe("P162 Variant collection callbacks and typing compiler slices", () => {
  it("compiles dynamic Array callbacks, searches and typing introspection", () => {
    const source = compileGd(
      'var a: Variant = [1, 2, 3, 4]\nprint(a.map(func(x): return x * 2), a.filter(func(x): return x % 2 == 0), a.any(func(x): return x > 3), a.all(func(x): return x > 0))\nprint(a.reduce(func(acc, x): return acc + x, 0), a.find_custom(func(x): return x == 3), a.rfind_custom(func(x): return x < 3))\na.sort_custom(func(x, y): return x < y)\nprint(a.bsearch_custom(2, func(x, v): return x < v), a.bsearch(2), a.has(4), a.count(2), a.find(2), a.rfind(2))\nprint(a.is_typed(), a.get_typed_builtin(), a.is_same_typed(a))\nvar t: Array[int] = [1]\nvar tv: Variant = t\nprint(tv.filter(func(x): return x > 0), tv.duplicate(), tv.get_typed_builtin())\nvar d: Dictionary[String, int] = {"a": 1}\nvar dv: Variant = d\nprint(dv.is_typed_key(), dv.get_typed_value_builtin())\n',
    );
    expect(source).toContain("$variantValueEquals(");
    expect(source).toContain("$variantValueCompare(");
    expect(source).toContain("$copyArrayTyping(");
    expect(source).toContain("$typingCode(");
    expect(source).toContain('name === "map"');
    expect(source).toContain('name === "filter"');
    expect(source).toContain('name === "bsearch_custom"');
  });

  it("treats inferred array literals as untyped and preserves explicit array typing metadata", () => {
    const source = compileGd(
      'var ia = [1, 2, 3]\nprint(ia.is_typed(), ia.get_typed_builtin())\nvar ib: Array[int] = [1, 2, 3]\nvar f = ib.filter(func(x: int) -> bool: return x > 1)\nvar d = ib.duplicate()\nprint(ia.is_same_typed(ib), ib.is_same_typed(ia), f.is_typed(), d.is_typed())\n',
    );
    expect(source).toContain("return false;");
    expect(source).toContain("return 0;");
    expect(source).toContain('$elementTyping = "int"');
    expect(source).toContain("ib.filter(");
    expect(source).toContain("ib.duplicate()");
  });

  it.each([
    ["Array.filter wrong predicate return", "var a: Array[int] = [1]\nprint(a.filter(func(x: int) -> int: return x))\n"],
    ["Array.map void callback", "var a: Array[int] = [1]\nprint(a.map(func(x: int) -> void: pass))\n"],
  ])("rejects %s", (_name, source) => {
    expect(() => compileGd(source)).toThrow(UnsupportedError);
  });
});

describe("P161 Projection remaining static factories compiler slices", () => {
  it("compiles frustum aspect, fit AABB and HMD projection factories", () => {
    const source = compileGd(
      'print(Projection.create_frustum_aspect(2.0, 1.5, Vector2(0.5, -0.5), 0.1, 100.0, true))\nprint(Projection.create_fit_aabb(AABB(Vector3(1, 2, 3), Vector3(4, 5, 6))))\nprint(Projection.create_perspective_hmd(60.0, 1.5, 0.1, 100.0, false, 1, 0.06, 2.0))\nprint(Projection.create_for_hmd(1, 1.5, 0.06, 0.1, 0.05, 1.0, 0.1, 100.0))\n',
    );
    expect(source).toContain("GdProjection.frustumAspect(");
    expect(source).toContain("GdProjection.fitAabb(");
    expect(source).toContain("GdProjection.perspectiveHmd(");
    expect(source).toContain("GdProjection.forHmd(");
  });

  it.each([
    ["create_frustum_aspect wrong offset", "print(Projection.create_frustum_aspect(2.0, 1.5, Vector3(), 0.1, 100.0))\n"],
    ["create_frustum_aspect wrong flip", "print(Projection.create_frustum_aspect(2.0, 1.5, Vector2(), 0.1, 100.0, 1))\n"],
    ["create_fit_aabb wrong type", "print(Projection.create_fit_aabb(Rect2()))\n"],
    ["create_perspective_hmd wrong eye", "print(Projection.create_perspective_hmd(60.0, 1.5, 0.1, 100.0, false, 1.0, 0.06, 2.0))\n"],
    ["create_for_hmd wrong arity", "print(Projection.create_for_hmd(1, 1.5, 0.06))\n"],
  ])("rejects %s", (_name, source) => {
    expect(() => compileGd(source)).toThrow(UnsupportedError);
  });
});

describe("P160 Variant dynamic collection methods compiler slices", () => {
  it("compiles dynamic Array and Dictionary mutation, read-only and hash methods", () => {
    const source = compileGd(
      'var a: Variant = [3, 1, 2]\na.reverse()\nvar src: Variant = [7, 8]\na.assign(src)\na.make_read_only()\nprint(a, a.is_read_only(), a.duplicate_deep())\nvar d: Variant = {"b": 2, "a": 1}\nprint(d.values(), d.keys())\nd.sort()\nvar dsrc: Variant = {"c": 3}\nd.assign(dsrc)\nprint(d, d.is_read_only(), d.duplicate_deep(), d.hash() == d.hash())\n',
    );
    expect(source).toContain('name === "reverse"');
    expect(source).toContain('name === "duplicate_deep"');
    expect(source).toContain('name === "is_read_only"');
    expect(source).toContain("dict:Variant:Variant");
  });

  it("keeps dynamic read-only assign allowed while blocking other mutations", () => {
    const source = compileGd(
      'var a: Variant = [1]\na.make_read_only()\na.append(2)\na.assign([3])\nprint(a)\n',
    );
    expect(source).toContain('name === "assign"');
    expect(source).toContain('"reverse"].includes(name)');
  });
});

describe("P159 multibyte and dynamic Variant String compiler slices", () => {
  it("compiles multibyte conversion and remaining Variant String methods", () => {
    const source = compileGd(
      'print("Hello".to_multibyte_char_buffer())\nprint(PackedByteArray([104, 105, 0]).get_string_from_multibyte_char())\nvar v: Variant = "hello"\nprint(v.to_ascii_buffer(), v.to_utf8_buffer(), v.to_multibyte_char_buffer(), v.to_utf16_buffer(), v.to_wchar_buffer())\nprint(v.md5_text(), v.sha1_text(), v.sha256_text(), v.md5_buffer(), v.sha1_buffer(), v.sha256_buffer())\nprint(v.pad_decimals(2), v.pad_zeros(3), "616263".hex_decode(), "abc".bigrams())\nprint(v.format(["a", "b"]), v.join(PackedStringArray(["a", "b"])))\nvar pv: Variant = PackedByteArray([104, 105, 0])\nprint(pv.get_string_from_multibyte_char())\n',
    );
    expect(source).toContain("gdStringToUtf8Buffer(");
    expect(source).toContain("getStringFromUtf8()");
    expect(source).toContain("gdStringMd5Text(");
    expect(source).toContain("gdStringFormat(");
    expect(source).toContain("gdStringBigrams(");
  });

  it.each([
    ["String.to_multibyte_char_buffer with args", 'print("a".to_multibyte_char_buffer(1))\n'],
    ["PackedInt32Array.get_string_from_multibyte_char", "var p := PackedInt32Array([1])\nprint(p.get_string_from_multibyte_char())\n"],
  ])("rejects %s", (_name, source) => {
    expect(() => compileGd(source)).toThrow(UnsupportedError);
  });
});

describe("P158 Callable and Signal object metadata compiler slices", () => {
  it("compiles get_object and get_object_id for callables, signals and Variant receivers", () => {
    const source = compileGd(
      'class O:\n\tsignal changed(v: int)\n\tfunc f(x: int) -> int:\n\t\treturn x + 1\nsignal top_sig\nfunc top(x: int) -> int:\n\treturn x\nfunc run() -> void:\n\tvar o := O.new()\n\tvar m := o.f\n\tprint(m.get_object() == o, typeof(m.get_object()), m.get_object_id(), m.bind(1).get_object() == o)\n\tvar lam := func(x: int) -> int: return x\n\tprint(lam.get_object() != null, lam.get_object_id() != 0)\n\tprint(top.get_object() != null, top.get_object_id() != 0)\n\tvar s: Signal = o.changed\n\tprint(s.get_object() == o, s.get_object_id() != 0, top_sig.get_object() != null, top_sig.get_object_id() != 0)\n\tvar v: Variant = m\n\tprint(v.get_object() == o, v.get_object_id() == m.get_object_id())\n\tvar sv: Variant = s\n\tprint(sv.get_object() == o, sv.get_object_id() == s.get_object_id())\n\tvar nc: Callable\n\tvar ns: Signal\n\tprint(nc.get_object() == null, nc.get_object_id() == 0, ns.get_object() == null, ns.get_object_id() == 0)\n',
    );
    expect(source).toContain("$godotObjectId(");
    expect(source).toContain("gdFormatGodotObject(");
    expect(source).toContain("$gdObject");
    expect(source).toContain("$owner");
  });

  it.each([
    ["Callable.get_object with args", "var c := func() -> void: pass\nprint(c.get_object(1))\n"],
    ["Callable.get_object_id with args", "var c := func() -> void: pass\nprint(c.get_object_id(1))\n"],
    ["Signal.get_object with args", "signal s\nprint(s.get_object(1))\n"],
    ["Signal.get_object_id with args", "signal s\nprint(s.get_object_id(1))\n"],
  ])("rejects %s", (_name, source) => {
    expect(() => compileGd(source)).toThrow(UnsupportedError);
  });
});

describe("P157 Projection query and adjustment compiler slices", () => {
  it("compiles remaining Projection instance and static methods", () => {
    const source = compileGd(
      'var p := Projection.create_perspective(60.0, 1.5, 0.1, 100.0)\nprint(p.get_z_near(), p.get_z_far(), p.get_fov(), p.is_orthogonal(), p.get_lod_multiplier())\nprint(p.get_viewport_half_extents(), p.get_pixels_per_meter(1), p.get_projection_plane(0))\nprint(p.perspective_znear_adjusted(0.2), p.inverse())\nprint(Projection.get_fovy(60.0, 1.5), Projection.create_orthogonal_aspect(2.0, 1.5, 0.1, 100.0))\nprint(Projection.create_light_atlas_rect(Rect2(0.2, 0.3, 0.4, 0.5)))\n',
    );
    expect(source).toContain(".getProjectionPlane(");
    expect(source).toContain(".perspectiveZnearAdjusted(");
    expect(source).toContain("GdProjection.getFovy(");
    expect(source).toContain("GdProjection.lightAtlasRect(");
  });

  it.each([
    ["Projection.get_projection_plane non-int", "var p := Projection()\nprint(p.get_projection_plane(1.0))\n"],
    ["Projection.get_pixels_per_meter non-numeric", "var p := Projection()\nprint(p.get_pixels_per_meter(\"x\"))\n"],
    ["Projection.perspective_znear_adjusted non-numeric", "var p := Projection()\nprint(p.perspective_znear_adjusted(\"x\"))\n"],
    ["Projection.get_fovy wrong arity", "print(Projection.get_fovy(60.0))\n"],
    ["Projection.create_light_atlas_rect wrong type", "print(Projection.create_light_atlas_rect(Vector2()))\n"],
  ])("rejects %s", (_name, source) => {
    expect(() => compileGd(source)).toThrow(UnsupportedError);
  });
});

describe("P156 Basis euler and looking_at compiler slices", () => {
  it("compiles Vector3.outer, Rect2.get_support, Basis.from_euler/looking_at and transform looking_at", () => {
    const source = compileGd(
      'print(Vector3(1, 2, 3).outer(Vector3(4, 5, 6)))\nprint(Rect2(1, 2, 3, 4).get_support(Vector2(1, 1)))\nprint(Basis.from_euler(Vector3(0.2, 0.3, 0.4), 0))\nprint(Basis.looking_at(Vector3(1, 2, 3), Vector3(0, 1, 0), true))\nprint(Transform2D(0.0, Vector2(1, 2)).looking_at(Vector2(4, 6)))\nprint(Transform3D(Basis(), Vector3(1, 2, 3)).looking_at(Vector3(4, 5, 6), Vector3(0, 1, 0), true))\n',
    );
    expect(source).toContain("GdBasis.fromEuler(");
    expect(source).toContain("GdBasis.lookingAt(");
    expect(source).toContain(".lookingAt(");
    expect(source).toContain("new GdVector2(");
  });

  it.each([
    ["Vector3.outer wrong type", "print(Vector3().outer(Vector2()))\n"],
    ["Rect2.get_support wrong type", "print(Rect2().get_support(Vector3()))\n"],
    ["Basis.from_euler wrong order", "print(Basis.from_euler(Vector3(), 1.0))\n"],
    ["Basis.looking_at wrong up", "print(Basis.looking_at(Vector3(), Vector2()))\n"],
    ["Transform2D.looking_at wrong target", "print(Transform2D().looking_at(Vector3()))\n"],
    ["Transform3D.looking_at wrong front", "print(Transform3D().looking_at(Vector3(), Vector3(), 1))\n"],
  ])("rejects %s", (_name, source) => {
    expect(() => compileGd(source)).toThrow(UnsupportedError);
  });
});

describe("P155 Basis and transform interpolation compiler slices", () => {
  it("compiles Basis tdot, euler, quaternion, slerp and transform interpolation", () => {
    const source = compileGd(
      'var b := Basis(Vector3(1, 0, 0), Vector3(0, 1, 0), Vector3(0, 0, 1))\nprint(b.tdotx(Vector3(1, 2, 3)), b.tdoty(Vector3(1, 2, 3)), b.tdotz(Vector3(1, 2, 3)))\nprint(b.get_euler(), b.get_rotation_quaternion(), b.slerp(Basis(), 0.5))\nvar t := Transform2D(0.0, Vector2(1, 2), 0.0, Vector2(3, 4))\nprint(t.interpolate_with(Transform2D(1.0, Vector2(2, 4), 0.0, Vector2(5, 6)), 0.5))\nvar t3 := Transform3D(b, Vector3(1, 2, 3))\nprint(t3.interpolate_with(Transform3D(Basis(), Vector3(4, 5, 6)), 0.5))\n',
    );
    expect(source).toContain(".tdotx(");
    expect(source).toContain(".getRotationQuaternion()");
    expect(source).toContain(".interpolateWith(");
    expect(source).toContain(".slerp(");
  });

  it.each([
    ["Basis.tdotx non-Vector3", "var b := Basis()\nprint(b.tdotx(Vector2()))\n"],
    ["Basis.slerp wrong weight", "var b := Basis()\nprint(b.slerp(b, \"x\"))\n"],
    ["Basis.get_euler non-int order", "var b := Basis()\nprint(b.get_euler(1.0))\n"],
    ["Transform2D.interpolate_with wrong type", "var t := Transform2D()\nprint(t.interpolate_with(Vector2(), 0.5))\n"],
    ["Transform3D.interpolate_with wrong weight", "var t := Transform3D()\nprint(t.interpolate_with(t, \"x\"))\n"],
  ])("rejects %s", (_name, source) => {
    expect(() => compileGd(source)).toThrow(UnsupportedError);
  });
});

describe("P154 StringName array printing compiler slices", () => {
  it("prints typed Array[StringName] elements with the StringName prefix", () => {
    const source = compileGd(
      'var a: Array[StringName] = [&"x", &"y"]\nprint(a, a[0], a.has(&"y"))\n',
    );
    expect(source).toContain("$printTypedArray_stringName_(");
    expect(source).toContain('"&" + JSON.stringify(String(item))');
  });
});

describe("P153 AABB support intersection and axis compiler slices", () => {
  it("compiles AABB axis, support, endpoint and intersection methods", () => {
    const source = compileGd(
      'var b := AABB(Vector3(1, 2, 3), Vector3(4, 5, 6))\nprint(b.has_volume(), b.has_surface(), b.get_support(Vector3(1, -1, 1)))\nprint(b.get_longest_axis(), b.get_longest_axis_index(), b.get_longest_axis_size())\nprint(b.get_shortest_axis(), b.get_shortest_axis_index(), b.get_shortest_axis_size())\nprint(b.get_endpoint(7))\nprint(b.intersects_ray(Vector3(0, 3, 3), Vector3(1, 0, 0)))\nprint(b.intersects_segment(Vector3(0, 3, 3), Vector3(2, 3, 3)))\nprint(b.intersects_plane(Plane(Vector3(1, 0, 0), 3)))\n',
    );
    expect(source).toContain(".hasVolume()");
    expect(source).toContain(".getSupport(");
    expect(source).toContain(".intersectsRay(");
    expect(source).toContain(".intersectsPlane(");
    expect(source).not.toContain(".intersectRaySegment(");
  });

  it.each([
    ["AABB.get_support non-Vector3", "var b := AABB()\nprint(b.get_support(Vector2()))\n"],
    ["AABB.get_endpoint non-int", "var b := AABB()\nprint(b.get_endpoint(1.0))\n"],
    ["AABB.intersects_plane non-Plane", "var b := AABB()\nprint(b.intersects_plane(Vector3()))\n"],
    ["AABB.intersects_ray wrong arity", "var b := AABB()\nprint(b.intersects_ray(Vector3()))\n"],
  ])("rejects %s", (_name, source) => {
    expect(() => compileGd(source)).toThrow(UnsupportedError);
  });
});

describe("P152 Callable bindv unbind and Signal has_connections compiler slices", () => {
  it("compiles bindv, unbind, bound/unbound counts and Signal.has_connections", () => {
    const source = compileGd(
      'class K:\n\tfunc f(a: int, b: int, c: int) -> int:\n\t\treturn a * 100 + b * 10 + c\nsignal changed(v: int)\nfunc run() -> void:\n\tvar k := K.new()\n\tvar cb: Callable = k.f\n\tprint(cb.get_bound_arguments_count(), cb.get_unbound_arguments_count())\n\tvar b1 := cb.bind(2, 3)\n\tvar b2 := cb.bindv([2, 3])\n\tprint(b1.call(1), b2.call(1), b2.get_bound_arguments_count())\n\tvar u1 := b1.unbind(1)\n\tprint(u1.call(1, 9), u1.get_argument_count(), u1.get_unbound_arguments_count())\n\tvar v: Variant = func(a: int, b: int) -> int: return a * 10 + b\n\tprint(v.bindv([5]).call(2), v.bind(5).unbind(1).call(2, 9))\n\tvar s: Signal = changed\n\tvar c := func(x: int) -> void: print(x)\n\ts.connect(c)\n\tprint(s.has_connections())\n\ts.disconnect(c)\n\tprint(s.has_connections())\n',
    );
    expect(source).toContain("$gdBoundArgs ?? []).length");
    expect(source).toContain("...$rest, ...$values");
    expect(source).toContain("Math.max(0, $args.length - $n)");
    expect(source).toContain("$listeners ?? []).length > 0");
  });

  it.each([
    ["Callable.bindv non-Array", 'var c := func() -> void: pass\nc.bindv(1)\n'],
    ["Callable.unbind non-int", 'var c := func() -> void: pass\nc.unbind("x")\n'],
  ])("rejects %s", (_name, source) => {
    expect(() => compileGd(source)).toThrow(UnsupportedError);
  });
});

describe("P151 Array hash and pop_at compiler slices", () => {
  it("compiles Array.hash and Array.pop_at for typed, untyped, math and Variant receivers", () => {
    const source = compileGd(
      'var a: Array[int] = [1, 2, 3]\nprint(a.hash(), a.pop_at(1), a)\nvar d: Array[Vector2] = [Vector2(1, 2)]\nvar p: Vector2 = d.pop_at(0)\nprint(p)\nvar v: Variant = [10, 20]\nprint(v.hash(), v.pop_at(0))\n',
    );
    expect(source).toContain("gdHashValue(");
    expect(source).toContain(".removeAt($i)");
    expect(source).toContain("gdHashValue(receiver.value");
  });

  it("rejects Array.pop_at without an int index", () => {
    expect(() => compileGd('var a: Array[int] = [1]\na.pop_at("0")\n')).toThrow(UnsupportedError);
  });
});

describe("P150 Dictionary numeric key coercion compiler slices", () => {
  it("coerces numeric keys in typed Dictionary methods, indexing and has_all", () => {
    const source = compileGd(
      'var f: Dictionary[float, String] = {1: "a"}\nf[2] = "b"\nf.set(3, "c")\nprint(f.has(2), f.get(3), f.get(9, "x"), f.get_or_add(4, "d"), f.has_all([1, 4]), f.keys())\nvar arr: Array[int] = [1, 3]\nprint(f.has_all(arr))\nvar i: Dictionary[int, String] = {1: "a"}\ni[2] = "b"\ni.set(3.9, "c")\nprint(i.has(1.0), i.get(2.9, "x"), i.erase(1.0), i.has_all([2.0, 3.0]))\nvar bl: Dictionary[bool, int] = {true: 1, false: 2}\nbl.set(1, 10)\nprint(bl.has(1), bl.has(0), bl.get(0), bl.erase(1))\n',
    );
    expect(source).toContain("gdIntFromFloat(");
    expect(source).toContain("Boolean(");
  });
});

describe("P149 Array numeric element coercion compiler slices", () => {
  it("coerces numeric elements in typed Array mutators and search methods", () => {
    const source = compileGd(
      'var a: Array[float] = []\na.append(1)\na.push_back(2)\na.push_front(3)\na.insert(0, 4)\na.set(0, 5)\na.fill(6)\nprint(a, a.has(2), a.find(2), a.bsearch(2))\nvar b: Array[int] = []\nb.append(1.9)\nb.push_back(2.9)\nb.push_front(3.9)\nb.insert(0, 4.9)\nb.set(1, 5.9)\nb.fill(6.9)\nprint(b, b.find(2.9), b.count(2.0), b.rfind(2.9))\nb.erase(2.0)\nprint(b)\nvar x: Array[Vector2] = []\nx.push_back(Vector2(1, 2))\nprint(x)\n',
    );
    expect(source).toContain("gdFloatFromInt(");
    expect(source).toContain("gdIntFromFloat(");
    expect(source).toContain(".append(");
  });
});

describe("P148 implicit numeric coercion compiler slices", () => {
  it("coerces int and float across bindings, calls, returns, literals and math fields", () => {
    const source = compileGd(
      'func take_float(a: float) -> float:\n\treturn a\nfunc take_int(a: int) -> int:\n\treturn a\nfunc ret_float() -> float:\n\treturn 1\nfunc ret_int() -> int:\n\treturn 2.9\nvar x: float = 1\nx = 2\nvar n: int = 1.9\nn = 2.8\nvar arr: Array[float] = [1, 2]\nvar arr2: Array[int] = [4.9, 5]\nvar df: Dictionary[String, float] = {"a": 1}\nvar di: Dictionary[String, int] = {"a": 1.9}\nvar dk: Dictionary[float, String] = {1: "a"}\nprint(take_float(5), take_int(6.9), ret_float(), ret_int(), x, n, arr, arr2, df, di, dk)\nvar v := Vector2(1, 2)\nv.x = 3\nvar vi := Vector2i(1, 2)\nvi.x = 1.9\nvar c := Color(1, 0, 0)\nc.r = 1\nvar r := Rect2(1, 2, 3, 4)\nr.end.x = 1\nprint(v, vi, c, r)\n',
    );
    expect(source).toContain("gdFloatFromInt(");
    expect(source).toContain("gdIntFromFloat(");
  });
});

describe("P147 typed Dictionary float bool and packed keys compiler slices", () => {
  it("compiles typed Dictionary keys for float, bool and packed arrays", () => {
    const source = compileGd(
      'var f: Dictionary[float, String] = {1.0: "a"}\nf.set(2.0, "b")\nprint(f, f.get(1.0), f.has_all([1.0]))\nfor k in f:\n\tprint(k)\nvar b: Dictionary[bool, int] = {true: 1}\nprint(b, b.has(false), b.has_all([true]))\nfor k in b:\n\tprint(k)\nvar p: Dictionary[PackedInt32Array, int] = {PackedInt32Array([1]): 2}\nprint(p, p.has(PackedInt32Array([1])), p.keys(), p.get(PackedInt32Array([1])))\nfor k in p:\n\tprint(k)\n',
    );
    expect(source).toContain("$printFloatKeyDict_string");
    expect(source).toContain("packedDictKey(");
    expect(source).toContain("packedDictKeyVariant(");
    expect(source).toContain("as never as readonly boolean[]");
  });

  it("rejects unsupported typed Dictionary key types", () => {
    expect(() => compileGd("var d: Dictionary[Array, int] = {}\n")).toThrow(UnsupportedError);
  });
});

describe("P146 expanded Variant String methods compiler slices", () => {
  it("compiles extended Variant dynamic String transformations and helpers", () => {
    const source = compileGd(
      'var s: Variant = "Hello_World"\nvar p: Variant = "/a/b/file.txt"\nprint(s.to_camel_case(), s.to_pascal_case(), s.to_snake_case(), s.to_kebab_case(), "hi".capitalize())\nprint(p.get_base_dir(), p.get_basename(), p.get_extension(), p.get_file(), p.path_join("c.txt"), p.simplify_path())\nprint("ff".hex_to_int(), "1010".bin_to_int(), "123".is_valid_int(), "1.5".is_valid_float(), "abc".is_valid_ascii_identifier())\nprint("abcABC".findn("BC"), "abcABC".countn("bc"), "abc".containsn("ABC"), "abc".replacen("b", "X"))\nprint("abc".insert(1, "Z"), "abc".erase(1), "a,b".get_slicec(44, 1), "abc".unicode_at(0))\nprint("a b".uri_encode(), "a%20b".uri_decode(), "a\\nb".c_unescape(), "<a>".xml_escape(), "abc123".match("abc*"))\nprint("abc".casecmp_to("abd"), "a2".naturalcasecmp_to("a10"), "1,2".split_floats(","), "a-b".rsplit("-", true, 1))\n',
    );
    expect(source).toContain("gdStringToCamelCase(");
    expect(source).toContain("gdStringGetBaseDir(");
    expect(source).toContain("gdStringFindN(");
    expect(source).toContain("gdStringUriEncode(");
    expect(source).toContain("gdStringSplitFloats(");
    expect(source).toContain("GdPackedFloat64Array");
  });
});

describe("P145 Array get and set compiler slices", () => {
  it("compiles Array.get and Array.set including typed element handling", () => {
    const source = compileGd(
      'var a := [1, 2, 3]\na.set(1, 9)\nprint(a.get(1))\nvar vs: Array[Vector2] = [Vector2(1, 2)]\nvs.set(0, Vector2(3, 4))\nprint(vs.get(0))\nvar ro: Array[int] = [1, 2]\nro.make_read_only()\nro.set(0, 9)\n',
    );
    expect(source).toContain(".set(");
    expect(source).toContain(".get(");
    expect(source).toContain("variantAsMath_vector2");
    expect(source).toContain("$readOnly === true");
  });

  it.each([
    ["Array.get non-int", "var a: Array[int] = [1]\nprint(a.get(\"0\"))\n"],
    ["Array.set wrong element type", "var a: Array[int] = [1]\na.set(0, \"x\")\n"],
    ["Array.get wrong arity", "var a: Array[int] = [1]\nprint(a.get())\n"],
  ])("rejects %s", (_name, source) => {
    expect(() => compileGd(source)).toThrow(UnsupportedError);
  });
});

describe("P144 Projection methods and factories compiler slices", () => {
  it("compiles Projection instance methods and static factory constructors", () => {
    const source = compileGd(
      'var p := Projection(Vector4(2, 0, 0, 0), Vector4(0, 3, 0, 0), Vector4(0, 0, 1, 1), Vector4(0, 0, -1, 0))\nprint(p.get_aspect(), p.flipped_y(), p.jitter_offseted(Vector2(0.5, 0.25)))\nprint(Projection.create_depth_correction(false), Projection.create_depth_correction(true))\nprint(Projection.create_orthogonal(-2.0, 2.0, -3.0, 3.0, -4.0, 100.0))\nvar pp := Projection.create_perspective(60.0, 1.5, 0.1, 100.0)\nprint(pp, pp.get_far_plane_half_extents())\nprint(Projection.create_perspective(60.0, 1.5, 0.1, 100.0, true))\nprint(Projection.create_frustum(-1.0, 2.0, -3.0, 4.0, 0.5, 50.0))\n',
    );
    expect(source).toContain(".flippedY(");
    expect(source).toContain(".getFarPlaneHalfExtents(");
    expect(source).toContain("GdProjection.depthCorrection(");
    expect(source).toContain("GdProjection.orthogonal(");
    expect(source).toContain("GdProjection.perspective(");
    expect(source).toContain("GdProjection.frustum(");
  });

  it.each([
    ["Projection.jitter_offseted non-vector", "var p := Projection()\nprint(p.jitter_offseted(1.0))\n"],
    ["Projection.create_orthogonal wrong arity", "print(Projection.create_orthogonal(1.0, 2.0))\n"],
    ["Projection.create_perspective non-numeric", 'print(Projection.create_perspective("x", 1.5, 0.1, 100.0))\n'],
    ["Projection.create_depth_correction non-bool", "print(Projection.create_depth_correction(1))\n"],
  ])("rejects %s", (_name, source) => {
    expect(() => compileGd(source)).toThrow(UnsupportedError);
  });
});

describe("P143 additional global builtins compiler slices", () => {
  it("compiles angle, db, fmod and len builtins", () => {
    const source = compileGd(
      'print(angle_difference(0.0, 1.0), lerp_angle(0.0, 1.0, 0.5), rotate_toward(0.0, 1.0, 0.25))\nprint(linear_to_db(0.5), db_to_linear(-6.0), fmod(7.5, 2.0))\nprint(len("abc"), len([1, 2]), len({"a": 1}), len(PackedInt32Array([1, 2, 3])))\nvar v: Variant = "abc"\nprint(len(v))\n',
    );
    expect(source).toContain("Math.atan2(Math.sin(");
    expect(source).toContain("Math.LN10");
    expect(source).toContain("Math.pow(10,");
    expect(source).toContain("variantLen(");
    expect(source).toContain("[...(");
  });

  it.each([
    ["len with invalid argument", "print(len(Vector2(1, 2)))\n"],
    ["fmod wrong arity", "print(fmod(1.0))\n"],
    ["linear_to_db wrong type", 'print(linear_to_db("x"))\n'],
  ])("rejects %s", (_name, source) => {
    expect(() => compileGd(source)).toThrow(UnsupportedError);
  });
});

describe("P142 Signal methods and flags compiler slices", () => {
  it("compiles Signal get_name, is_null, get_connections and connect flags", () => {
    const source = compileGd(
      'signal changed(v: int)\nvar s: Signal = changed\nvar cb := func(v: int) -> void: print(v)\ns.connect(cb, CONNECT_ONE_SHOT)\nprint(s.get_name(), s.is_null(), s.is_connected(cb), s.get_connections().size())\nprint(CONNECT_DEFERRED, CONNECT_PERSIST, CONNECT_ONE_SHOT, CONNECT_REFERENCE_COUNTED)\nvar n: Signal\nprint(n.is_null(), n.get_name(), n.get_connections().size())\ns.emit(1)\n',
    );
    expect(source).toContain(".connect(cb as never, 4)");
    expect(source).toContain("new GdDict(");
    expect(source).toContain("$listeners");
    expect(source).toContain("let n: GdSignal = null as never;");
  });

  it.each([
    ["signal connect non-int flags", 'signal s\ndisplay = 0\nvar cb := func() -> void: pass\ns.connect(cb, "x")\n'],
    ["signal get_name with argument", "signal s\nvar x := s.get_name(1)\n"],
  ])("rejects %s", (_name, source) => {
    expect(() => compileGd(source)).toThrow(UnsupportedError);
  });
});

describe("P141 Callable introspection compiler slices", () => {
  it("compiles Callable metadata methods for lambdas, method references and bind", () => {
    const source = compileGd(
      'func top(a: int) -> int:\n\treturn a\nvar f := func add(a: int, b: int = 2) -> int:\n\treturn a + b\nvar bound := f.bind(5)\nprint(f.get_method(), f.get_argument_count(), f.is_custom(), f.is_null(), f.is_valid(), f.is_standard())\nprint(bound.get_method(), bound.get_argument_count(), bound.get_bound_arguments(), bound.call(3))\nprint(top.get_method(), top.get_argument_count(), top.is_standard())\nvar n: Callable\nprint(n.is_null(), n.is_valid(), n.get_method(), n.get_argument_count(), n.hash())\nvar v: Variant = f\nprint(v.get_method(), v.get_argument_count(), v.is_custom(), v.get_bound_arguments())\n',
    );
    expect(source).toContain("$gdName = ");
    expect(source).toContain("$gdArity = ");
    expect(source).toContain("$gdStandard = true");
    expect(source).toContain("$gdBoundArgs");
    expect(source).toContain("callableHash(");
  });

  it("compiles bound callable metadata for untyped Callable targets", () => {
    const source = compileGd(
      'func apply(cb: Callable) -> Callable:\n\treturn cb.bind(3)\nvar bound := apply(func(x: int, y: int) -> int: return x + y)\nprint(bound.get_bound_arguments(), bound.get_argument_count(), bound.call(4))\n',
    );
    expect(source).toContain("$gdBoundArgs");
    expect(source).toContain("$gdArity");
  });
});

describe("P140 Transform3D/Basis/AABB extra methods compiler slices", () => {
  it("compiles Transform3D rotation, scale and translation helpers plus Basis/AABB predicates", () => {
    const source = compileGd(
      'var b := Basis(Vector3(1, 0, 0), Vector3(0, 2, 0), Vector3(0, 0, 3))\nvar t := Transform3D(b, Vector3(10, 20, 30))\nprint(t.rotated(Vector3(0, 0, 1), 0.5), t.rotated_local(Vector3(0, 0, 1), 0.5))\nprint(t.scaled(Vector3(2, 2, 2)), t.scaled_local(Vector3(2, 2, 2)), t.translated(Vector3(1, 2, 3)), t.translated_local(Vector3(1, 2, 3)))\nprint(b.get_scale(), Basis.from_scale(Vector3(2, 3, 4)), b.is_equal_approx(Basis()), b.is_finite())\nvar a := AABB(Vector3(1, 2, 3), Vector3(4, 5, 6))\nprint(a.is_equal_approx(a), a.is_finite())\n',
    );
    expect(source).toContain(".rotatedLocal(");
    expect(source).toContain(".translatedLocal(");
    expect(source).toContain("GdBasis.fromScale(");
    expect(source).toContain(".isEqualApprox(");
    expect(source).toContain(".isFinite(");
  });

  it.each([
    ["Basis.from_scale non-vector", "print(Basis.from_scale(1))\n"],
    ["Transform3D rotated missing angle", "var t := Transform3D()\nprint(t.rotated(Vector3(0, 1, 0)))\n"],
    ["AABB.is_equal_approx non-AABB", "var a := AABB()\nprint(a.is_equal_approx(1))\n"],
  ])("rejects %s", (_name, source) => {
    expect(() => compileGd(source)).toThrow(UnsupportedError);
  });
});

describe("P139 Array remaining methods and read-only guards compiler slices", () => {
  it("compiles Array push_back, reverse, assign, duplicate_deep and custom finders", () => {
    const source = compileGd(
      'var a: Array[int] = [1, 2, 2, 3]\nprint(a.find_custom(func(x: int) -> bool: return x == 2), a.rfind_custom(func(x: int) -> bool: return x == 2), a.find_custom(func(x: int) -> bool: return x == 2, 2))\na.reverse()\na.push_back(7)\nvar b: Array[int] = []\nb.assign([4, 5])\nvar nested := [[1], [2]]\nvar c := nested.duplicate_deep()\nprint(a, b, c)\n',
    );
    expect(source).toContain("copyValueDeep(");
    expect(source).toContain("values().slice().reverse()");
    expect(source).toContain("$s.values().map(");
    expect(source).toContain("const $fn = ");
    expect(source).toContain(".append(7)");
  });

  it("guards Array mutations and const containers with read-only state", () => {
    const source = compileGd(
      'const CA: Array[int] = [1, 2]\nconst CD: Dictionary = {"a": 1}\nvar a: Array[int] = [1, 2]\na.make_read_only()\na.append(3)\na.erase(1)\na.sort()\na.resize(3)\nvar d: Dictionary = {"a": 1}\nd.make_read_only()\nd["b"] = 2\nprint(CA.is_read_only(), CD.is_read_only(), a, d)\n',
    );
    expect(source).toContain("$readOnly = true");
    expect(source).toContain("$readOnly === true");
    expect(source).toContain("return 0;");
    expect(source).toContain("const $target = ");
  });

  it.each([
    ["Array.find_custom wrong predicate return", "var a: Array[int] = [1]\nprint(a.find_custom(func(x: int) -> int: return x))\n"],
    ["Array.assign non-array", "var a: Array[int] = []\na.assign(1)\n"],
    ["Array.duplicate_deep with argument", "var a: Array[int] = []\nprint(a.duplicate_deep(1))\n"],
  ])("rejects %s", (_name, source) => {
    expect(() => compileGd(source)).toThrow(UnsupportedError);
  });
});

describe("P138 Variant dynamic String method compiler slices", () => {
  it("compiles Variant dynamic String methods through runtime string helpers", () => {
    const source = compileGd(
      'var s: Variant = "  Hello,World  "\nprint(s.length(), s.to_upper(), s.to_lower(), s.substr(2, 5), s.replace("World", "JS"))\nprint(s.find("World"), s.rfind("l"), s.count("l"), s.contains("Hello"), s.begins_with("  H"), s.ends_with("  "))\nvar p: Variant = "a,b,c"\nprint(p.split(","), typeof(p.split(",")), p.get_slice(",", 1), p.get_slice_count(","))\nprint(s.trim_prefix("  "), s.trim_suffix("  "), s.left(4), s.right(4), "7".lpad(3, "0"), "7".rpad(3, "0"))\nprint(s.strip_edges(), "xxAxx".lstrip("x"), "xxAxx".rstrip("x"), "ab".repeat(2), "abc".reverse(), "42".to_int(), "1.5".to_float(), "".is_empty())\n',
    );
    expect(source).toContain("$variantMemberCall(");
    expect(source).toContain("gdStringSubstr(");
    expect(source).toContain("gdStringReplace(");
    expect(source).toContain("gdStringCount(");
    expect(source).toContain("gdStringTrimPrefix(");
    expect(source).toContain("GdPackedStringArray");
  });
});

describe("P137 Variant member access compiler slices", () => {
  it("compiles dynamic property reads and writes on Variant", () => {
    const source = compileGd(
      'class K:\n\tvar id: int = 3\nvar v: Variant = Vector2(1, 2)\nprint(v.x, v.y)\nv.x = 5\nvar k: K = K.new()\nvar kv: Variant = k\nprint(kv.id)\nkv.id = 9\nprint(k.id)\n',
    );
    expect(source).toContain("variantMemberRead(");
    expect(source).toContain("variantMemberWrite(");
    expect(source).not.toContain("gdVariantUnwrapRaw(");
    expect(source).not.toContain("gdVariantBoxRaw(");
  });

  it("compiles dynamic method calls and indexing on Variant", () => {
    const source = compileGd(
      'var v: Variant = Vector2(3, 4)\nprint(v.length(), v.normalized(), v.dot(Vector2(1, 0)))\nvar arr: Variant = [1, 2]\nprint(arr.size(), arr[0])\narr[1] = 5\narr.push_back(3)\nvar d: Variant = {"a": 1}\nprint(d.has("a"), d.get("a"), d.keys())\nd["b"] = 2\n',
    );
    expect(source).toContain("$variantMemberCall(");
    expect(source).toContain("variantIndexGet(");
    expect(source).toContain("variantIndexSet(");
    expect(source).toContain("$variantCamelName(");
  });
});

describe("P119 math dictionary keys and Callable/Signal containers compiler slices", () => {
  it("compiles math-key dictionaries with encode, decode and print helpers", () => {
    const source = compileGd(
      'var d: Dictionary[Vector2i, bool] = {Vector2i(1, 2): true}\nprint(d, d[Vector2i(1, 2)], d.has(Vector2i(1, 2)), d.get(Vector2i(9, 9), false), d.keys())\nd[Vector2i(3, 4)] = true\nprint(d.has_all([Vector2i(1, 2), Vector2i(3, 4)]))\nfor key in d:\n\tprint(key.x)\n',
    );
    expect(source).toContain("$encodeDictKey_vector2i");
    expect(source).toContain("$decodeDictKey_vector2i");
    expect(source).toContain("$printMathKeyDict_vector2i_bool");
  });

  it("compiles dictionary keys of user classes, Callable and Signal by identity", () => {
    const source = compileGd(
      'signal changed(v: int)\nclass K:\n\tvar id: int\n\tfunc _init(i: int) -> void:\n\t\tid = i\nvar k1 := K.new(1)\nvar k2 := K.new(2)\nvar k3 := K.new(1)\nvar d: Dictionary[K, bool] = {k1: true, k2: false}\nd[k2] = true\nprint(d.size(), d[k1], d.has(k2), d.has(k3), d.has_all([k1, k2]), d.keys()[0].id)\nfor k in d:\n\tprint(k.id)\nvar cb := func(x: int) -> int: return x + 1\nvar dc: Dictionary[Callable, int] = {cb: 3}\nprint(dc[cb], dc.has(cb))\nvar ds: Dictionary[Signal, int] = {changed: 4}\nprint(ds[changed], ds.has(changed), ds.keys().size())\n',
    );
    expect(source).toContain("new GdDict(");
    expect(source).toContain("as never");
    expect(source).toContain("gdDictKeys(");
  });

  it("compiles Array[Callable], Array[Signal] and Dictionary values of callables", () => {
    const source = compileGd(
      'signal changed(v: int)\nvar funcs: Array[Callable] = [func(x: int) -> int: return x + 1]\nfuncs.append(func(x: int) -> int: return x * 2)\nfor f in funcs:\n\tprint(f.call(3))\nvar sigs: Array[Signal] = [changed]\nsigs[0].connect(func(v: int) -> void: print(v))\nsigs[0].emit(5)\nvar d: Dictionary[String, Callable] = {"inc": func(x: int) -> int: return x + 1}\nprint(d["inc"].call(6))\n',
    );
    expect(source).toMatch(/import \{[^}]*\bGdSignal\b/);
    expect(source).not.toContain("class GdSignal");
    expect(source).toContain("boxCallableResult");
  });
});
