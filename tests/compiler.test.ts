import { readFileSync } from "node:fs";
import { UnsupportedError } from "@gds2js/common";
import { compileGd } from "@gds2js/cli";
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
    expect(source).toContain('gdIntFromString("2")');
    expect(source).toContain("gdFloatFromInt(3)");
    expect(source).toContain("2");
  });

  it("compiles typeof on Variant through a runtime helper", () => {
    const source = compileGd("var v: Variant = 1\nprint(typeof(v))\n");
    expect(source).toContain("variantTypeCode(v)");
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
    ["unknown Array method", "var a: Array[int] = [1]\na.push_back(2)\n"],
    ["unknown Dictionary method", 'var d: Dictionary[String, int] = {"a": 1}\nprint(d.fetch("a"))\n'],
    ["void method used as a value", 'var d: Dictionary[String, int] = {"a": 1}\nvar x = d.erase("a")\n'],
    ["unknown host namespace", 'print(Node.get_name())\n'],
    ["unknown FileAccess constant", 'var f = FileAccess.open("x", FileAccess.APPEND)\n'],
    ["wrong FileAccess.open arity", 'var f = FileAccess.open("x")\n'],
    ["unsupported FileAccess method", 'var f = FileAccess.open("x", FileAccess.READ)\nf.get_length()\n'],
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
    ["compound assignment", "var x = 1\nx += 1\n"],
    ["space indentation", 'if true:\n    print("x")\n'],
    ["untyped Array annotation", "var x: Array = []\n"],
    ["nested typed array", "var x: Array[Array[int]] = []\n"],
    ["dictionary key mismatch", 'var d: Dictionary[int, int] = {"a": 1}\n'],
    ["typed array append mismatch", 'var a: Array[int] = [1]\na.append("x")\n'],
    ["variant subtraction", "var v: Variant = 1\nprint(v - 1)\n"],
    ["nested function", "if true:\n\tfunc bad() -> void:\n\t\tpass\n"],
    ["const assignment", "const C = 1\nC = 2\n"],
    ["mismatched ternary", 'print(1 if true else "x")\n'],
    ["float modulo", "print(1.0 % 2.0)\n"],
    ["type-changing assignment", 'var x = 1\nx = "s"\n'],
    ["unsafe integer literal", "print(9007199254740992)\n"],
    ["unknown packed array method", "var p := PackedInt32Array([1])\np.pop_back()\n"],
    ["packed array element type mismatch", 'var p := PackedInt32Array([1])\np.append("x")\n'],
    ["packed array constructor arity", "var p := PackedInt32Array([1], [2])\n"],
    ["PackedStringArray element mismatch", 'var q := PackedStringArray([1])\nprint(q)\n'],
    ["packed array boxing into Variant", "var p := PackedInt32Array([1])\nvar v: Variant = p\nprint(v)\n"],
    ["packed array stored in Array", "var p := PackedInt32Array([1])\nvar a := [p]\nprint(a)\n"],
    ["packed array iteration", "var p := PackedInt32Array([1])\nfor x in p:\n\tprint(x)\n"],
    ["PackedByteArray method", "var b := PackedByteArray([1])\nprint(b.size())\n"],
    ["packed array ordering comparison", "var p := PackedInt32Array([1])\nprint(p < p)\n"],
    ["mixed packed array comparison", "var a := PackedInt32Array([1])\nvar b := PackedFloat32Array([1.0])\nprint(a == b)\n"],
    ["packed array parameter mismatch", "func f(p: PackedInt32Array) -> void:\n\tpass\nvar q := PackedFloat32Array([1.0])\nf(q)\n"],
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
    expect(source).toContain("host.fs.open(");
    expect(source).toContain("host.fs.readAll(f)");
    expect(source).toContain("type GdFileHandle");
  });

  it("compiles FileAccess writes and directory listing", () => {
    const source = compileGd('var w = FileAccess.open("x", FileAccess.WRITE)\nw.store_string("a")\nw.close()\nprint(DirAccess.get_files_at("d"))\n');
    expect(source).toContain("gdFileMode(2)");
    expect(source).toContain("host.fs.storeString(");
    expect(source).toContain("host.fs.list(");
  });

  it("compiles OS and Time white-list members", () => {
    const source = compileGd('print(OS.get_name(), OS.get_environment("K"), OS.has_environment("K"), Time.get_ticks_msec(), Time.get_unix_time_from_system())\n');
    expect(source).toContain("host.os.getName()");
    expect(source).toContain('host.os.getEnvironment("K")');
    expect(source).toContain('host.os.hasEnvironment("K")');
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

describe("CLI export invariants", () => {
  it("keeps native stdout and stderr byte-compatible with golden CRLF", () => {
    const source = readFileSync(new URL("../packages/cli/src/main.ts", import.meta.url), "utf8");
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
    expect(source).toContain("gdStringToInt(");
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
    expect(source).toContain("gdJsonStringify(");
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
