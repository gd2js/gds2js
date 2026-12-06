/**
 * Host-facing surface used by generated modules.
 *
 * P0 pins a Windows Godot 4.6.3 golden. Godot emits CRLF for `print` on that
 * platform, so adapters append CRLF to every printed line. This is part of the
 * byte-exact contract, not a cosmetic detail.
 */
export interface Host {
  print(line: string): void;
  eprint(line: string): void;
}

export const HOST_NEWLINE = "\r\n";

export function gdFormatInt(value: number): string {
  return String(value);
}

export function gdFormatFloat(value: number): string {
  if (Number.isInteger(value)) {
    return `${String(value)}.0`;
  }
  let rounded = value.toFixed(14).replace(/0+$/, "");
  if (rounded.endsWith(".")) {
    rounded += "0";
  }
  return rounded;
}

export function gdFormatBool(value: boolean): string {
  return value ? "true" : "false";
}

export function gdFormatNull(): string {
  return "<null>";
}

function assertSafeInteger(value: number): number {
  if (!Number.isSafeInteger(value)) {
    throw new RangeError("integer result is outside the safe range");
  }
  return value;
}

export function gdIntAdd(left: number, right: number): number {
  return assertSafeInteger(left + right);
}

export function gdIntSub(left: number, right: number): number {
  return assertSafeInteger(left - right);
}

export function gdIntMul(left: number, right: number): number {
  return assertSafeInteger(left * right);
}

export function gdIntDiv(dividend: number, divisor: number): number {
  return assertSafeInteger(Math.trunc(dividend / divisor));
}

export function gdIntFromFloat(value: number): number {
  return assertSafeInteger(Math.trunc(value));
}

export function gdIntFromString(value: string): number {
  const parsed = Number(value.trim());
  return assertSafeInteger(Number.isNaN(parsed) ? 0 : Math.trunc(parsed));
}

export function gdIntFromBool(value: boolean): number {
  return value ? 1 : 0;
}

export function gdFloatFromInt(value: number): number {
  return value;
}

export function gdFloatFromString(value: string): number {
  const parsed = Number(value.trim());
  return Number.isNaN(parsed) ? 0 : parsed;
}

export function gdFloatFromBool(value: boolean): number {
  return value ? 1 : 0;
}

export function gdStringLength(value: string): number {
  return value.length;
}

export function gdStringUpper(value: string): string {
  return value.toUpperCase();
}

export function gdStringLower(value: string): string {
  return value.toLowerCase();
}

export function gdStringSubstr(value: string, start: number, length: number): string {
  if (!Number.isInteger(start) || !Number.isInteger(length)) {
    throw new TypeError("String.substr expects int arguments");
  }
  const from = start < 0 ? Math.max(0, value.length + start) : Math.min(start, value.length);
  const end = length < 0 ? value.length : Math.min(value.length, from + length);
  return value.slice(from, Math.max(from, end));
}

export function gdStringReplace(value: string, from: string, to: string): string {
  return value.split(from).join(to);
}

export function gdStringFind(value: string, needle: string): number {
  return value.indexOf(needle);
}

export function gdStringContains(value: string, needle: string): boolean {
  return value.includes(needle);
}

export function gdPrint(host: Host, parts: readonly string[]): void {
  const text = parts.join("").replace(/\r?\n/g, HOST_NEWLINE);
  host.print(text);
}

export function gdAssert(condition: boolean): void {
  if (!condition) {
    throw new Error("assertion failed");
  }
}
