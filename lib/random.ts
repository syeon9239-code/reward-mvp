export type Rng = () => number;

export function randomInt(min: number, max: number, rng: Rng = Math.random): number {
  const low = Math.ceil(min);
  const high = Math.floor(max);
  return Math.floor(rng() * (high - low + 1)) + low;
}

export function pickRandom<T>(items: T[], rng: Rng = Math.random): T {
  return items[Math.floor(rng() * items.length)];
}

export function shuffle<T>(items: T[], rng: Rng = Math.random): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
