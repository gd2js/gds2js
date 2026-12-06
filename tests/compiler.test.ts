import { UnsupportedError } from "@gds2js/common";
import { compileGd } from "@gds2js/cli";
import { GdArray, GdDict, gdRange, variantInt, variantTypeCode } from "@gds2js/containers";
import {
  gdFormatFloat,
  gdIntAdd,
  gdStringReplace,
  gdStringSubstr,
} from "@gds2js/runtime";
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
  ];

  for (const [name, source] of rejected) {
    it(`rejects ${name}`, () => {
      expect(() => compileGd(source)).toThrow(UnsupportedError);
    });
  }
});

describe("runtime contracts", () => {
  it("throws on unsafe integer arithmetic", () => {
    expect(() => gdIntAdd(Number.MAX_SAFE_INTEGER, 1)).toThrow(RangeError);
  });

  it("supports negative array indices and typed constraints", () => {
    const array = new GdArray([1, 2, 3], "int");
    expect(array.get(-1)).toBe(3);
    expect(() => array.append(1.5)).toThrow(TypeError);
  });

  it("keeps dictionary insertion order", () => {
    const dict = new GdDict([["a", 1], ["b", 2]]);
    expect(dict.keys()).toEqual(["a", "b"]);
  });

  it("formats float values inside containers", () => {
    expect(new GdArray([2], "float").toPrintString()).toBe("[2.0]");
    expect(new GdDict([["x", 2]], "float").toPrintString()).toBe('{ "x": 2.0 }');
  });

  it("rounds floats to the Godot 14-decimal contract", () => {
    expect(gdFormatFloat(0.1 + 0.2)).toBe("0.3");
    expect(gdFormatFloat(1 / 3)).toBe("0.33333333333333");
    expect(gdFormatFloat(-0)).toBe("0.0");
    expect(gdFormatFloat(1000000000000)).toBe("1000000000000.0");
  });

  it("implements Godot String method semantics", () => {
    expect(gdStringSubstr("Abcba", 1, 3)).toBe("bcb");
    expect(gdStringReplace("Abcba", "b", "X")).toBe("AXcXa");
  });

  it("implements Godot range and type codes", () => {
    expect(gdRange(3, 0, -1).toPrintString()).toBe("[3, 2, 1]");
    expect(variantTypeCode(variantInt(1))).toBe(2);
  });

  it("quotes strings inside containers but not as scalar values", () => {
    expect(new GdArray(["a", "b"], "String").toPrintString()).toBe('["a", "b"]');
    expect(new GdDict([["a", "b"]], "String").toPrintString()).toBe('{ "a": "b" }');
  });

  it("returns a GdArray from Dictionary.values", () => {
    const dict = new GdDict([["a", 1], ["b", 2]], "int");
    expect(dict.values().toPrintString()).toBe("[1, 2]");
  });
});
