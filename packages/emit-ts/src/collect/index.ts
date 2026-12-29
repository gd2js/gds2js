export function importClause(values: Set<string>, types: Set<string>): string {
  const valueNames = [...values].sort();
  const typeNames = [...types].filter((name) => !values.has(name)).sort().map((name) => `type ${name}`);
  return [...valueNames, ...typeNames].join(", ");
}

