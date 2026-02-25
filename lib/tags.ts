export function normalizeTag(tag: string): string {
  return tag.trim().toLowerCase();
}

export function parseStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => (typeof item === "string" ? item.trim() : ""))
    .filter(Boolean);
}

export function hasTagOverlap(a: string[], b: string[]): boolean {
  const aSet = new Set(a.map(normalizeTag));
  return b.some((tag) => aSet.has(normalizeTag(tag)));
}
