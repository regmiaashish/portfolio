/** "Aashish Regmi" → ["Aashish", "Regmi"]; one-word names keep an empty second part. */
export function splitName(name: string): [string, string] {
  const [first, ...rest] = name.trim().split(/\s+/);
  return [first ?? name, rest.join(" ")];
}

export const pad2 = (n: number): string => String(n).padStart(2, "0");
