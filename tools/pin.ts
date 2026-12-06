import { spawnSync } from "node:child_process";

/**
 * The single source of truth for the Godot semantic referee.
 * Do not duplicate this literal anywhere else.
 */
export const GODOT_PIN = "4.6.3.stable.official.7d41c59c4";

export function readGodotBinary(): string | undefined {
  const binary = process.env.GODOT_BIN;
  if (binary === undefined || binary.trim() === "") {
    return undefined;
  }
  return binary;
}

export function requireGodotBinary(): string {
  const binary = readGodotBinary();
  if (binary === undefined) {
    throw new Error("GODOT_BIN is not set; set it to the Godot 4.6.3 console binary before writing or checking golden data");
  }
  return binary;
}

export function verifyGodotVersion(binary: string): string {
  const result = spawnSync(binary, ["--version"], { encoding: "utf8", maxBuffer: 1024 * 1024 });
  if (result.error !== undefined) {
    throw new Error(`cannot execute GODOT_BIN: ${result.error.message}`);
  }
  if (result.status !== 0) {
    throw new Error(`Godot --version exited with ${String(result.status)}: ${result.stderr}`);
  }
  const version = result.stdout.trim();
  if (version !== GODOT_PIN) {
    throw new Error(`Godot pin mismatch: expected ${GODOT_PIN}, got ${version}`);
  }
  return version;
}
