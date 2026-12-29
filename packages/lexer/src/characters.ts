export function isIdentifierStart(char: string): boolean {
  return /[A-Za-z_]/.test(char) || /\p{ID_Start}/u.test(char);
}

export function isIdentifierPart(char: string): boolean {
  return /[A-Za-z0-9_]/.test(char) || /\p{ID_Continue}/u.test(char);
}

export function isDigit(char: string): boolean {
  return char >= "0" && char <= "9";
}

export function isHexDigit(char: string): boolean {
  return isDigit(char) || (char >= "a" && char <= "f") || (char >= "A" && char <= "F");
}