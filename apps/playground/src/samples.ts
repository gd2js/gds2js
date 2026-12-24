export interface Sample {
  readonly name: string;
  readonly source: string;
}

export const samples: readonly Sample[] = [
  {
    name: "Hello",
    source: ['print("hello from gds2js")', ""].join("\n"),
  },
  {
    name: "Containers",
    source: [
      "var a: Array[int] = [1, 2, 3]",
      "a.append(4)",
      "print(a)",
      "",
      'var d: Dictionary[String, int] = {"a": 1, "b": 2}',
      "print(d)",
      "",
    ].join("\n"),
  },
  {
    name: "JSON",
    source: [
      'var d: Dictionary[String, int] = {"b": 2, "a": 1}',
      "print(JSON.stringify(d))",
      "",
      "var v: Variant = JSON.parse_string('{\"ok\":true}')",
      "print(v)",
      "",
    ].join("\n"),
  },
  {
    name: "Callable",
    source: [
      "var a: Array[int] = [1, 2, 3, 4]",
      "var even = func(x: int) -> bool: return x % 2 == 0",
      "print(a.filter(even))",
      "print(a.reduce(func(acc: int, x: int) -> int: return acc + x, 0))",
      "",
    ].join("\n"),
  },
];
