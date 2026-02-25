import { hasTagOverlap, parseStringArray } from "@/lib/tags";
import { pickRandom, randomInt, shuffle, type Rng } from "@/lib/random";

export type RewardCandidate = {
  id: number;
  keyword: string;
  tags: unknown;
  imageUrl?: string;
  imageStatus?: string;
};

export type SupplierCandidate = {
  id: number;
  name?: string;
  tags: unknown;
  websiteLink: string | null;
  contactPhone: string | null;
};

export const MAX_REWARD_CLAIMS_PER_USER = 3;

export function selectRewardWithoutDuplicates(
  allRewards: RewardCandidate[],
  claimedRewardIds: number[],
  rng: Rng = Math.random
) {
  const claimed = new Set(claimedRewardIds);
  const candidates = allRewards.filter((reward) => !claimed.has(reward.id));
  if (candidates.length === 0) return null;
  return pickRandom(candidates, rng);
}

export function selectSuppliersForReward(
  reward: RewardCandidate,
  suppliers: SupplierCandidate[],
  rng: Rng = Math.random
): number[] {
  const eligible = suppliers.filter(
    (supplier) => Boolean(supplier.contactPhone) || Boolean(supplier.websiteLink)
  );

  if (eligible.length === 0) {
    return [];
  }

  const rewardTags = Array.from(
    new Set([reward.keyword, ...parseStringArray(reward.tags)])
  );
  const matched = eligible.filter((supplier) =>
    hasTagOverlap(rewardTags, parseStringArray(supplier.tags))
  );
  const fallback = eligible.filter((supplier) => !matched.some((m) => m.id === supplier.id));

  const shuffledMatched = shuffle(matched, rng);
  const shuffledFallback = shuffle(fallback, rng);

  const desiredCount = Math.min(eligible.length, randomInt(3, 5, rng));
  const selected = [...shuffledMatched];

  if (selected.length < desiredCount) {
    selected.push(...shuffledFallback.slice(0, desiredCount - selected.length));
  }

  return selected.slice(0, desiredCount).map((supplier) => supplier.id);
}
