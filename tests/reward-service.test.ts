import { describe, expect, it } from "vitest";

import { AppError } from "@/lib/errors";
import { claimRewardWithRepo } from "@/lib/reward-service";

function makeFixedRng(values: number[]) {
  let index = 0;
  return () => {
    const value = values[index] ?? values[values.length - 1] ?? 0;
    index += 1;
    return value;
  };
}

function makeRepo(options?: {
  whitelisted?: boolean;
  existingClaims?: Array<{ id: number; rewardPoolId: number }>;
}) {
  const state = {
    whitelisted: options?.whitelisted ?? true,
    claims: [...(options?.existingClaims ?? [])],
    nextClaimId: 100
  };

  const rewards = [
    { id: 1, keyword: "양배추", tags: ["잎채소"] },
    { id: 2, keyword: "로메인", tags: ["샐러드", "잎채소"] },
    { id: 3, keyword: "고구마", tags: ["구황작물"] }
  ];

  const suppliers = [
    { id: 11, tags: ["잎채소"], websiteLink: "https://a.example", contactPhone: null },
    { id: 12, tags: ["고구마"], websiteLink: null, contactPhone: "010-1111-2222" },
    { id: 13, tags: ["채소"], websiteLink: "https://c.example", contactPhone: "010-3333-4444" },
    { id: 14, tags: ["샐러드"], websiteLink: null, contactPhone: null } // ineligible
  ];

  return {
    state,
    repo: {
      async findActiveWhitelistByPhone() {
        return state.whitelisted;
      },
      async getUserClaims() {
        return [...state.claims];
      },
      async listRewards() {
        return rewards;
      },
      async listSuppliers() {
        return suppliers;
      },
      async createClaim(input: {
        userId: number;
        rewardPoolId: number;
        suppliersShown: number[];
        shareToken: string;
      }) {
        state.claims.push({ id: state.nextClaimId, rewardPoolId: input.rewardPoolId });
        state.nextClaimId += 1;
        return { id: state.nextClaimId - 1 };
      }
    }
  };
}

describe("claimRewardWithRepo", () => {
  it("enforces 3-claim limit", async () => {
    const { repo } = makeRepo({
      existingClaims: [
        { id: 1, rewardPoolId: 1 },
        { id: 2, rewardPoolId: 2 },
        { id: 3, rewardPoolId: 3 }
      ]
    });

    await expect(
      claimRewardWithRepo(repo, {
        userId: 1,
        phoneNormalized: "01011112222"
      })
    ).rejects.toMatchObject({
      status: 409
    });
  });

  it("never returns duplicate rewards across 3 claims for the same user", async () => {
    const { repo } = makeRepo();
    const rng = makeFixedRng([0.01, 0.1, 0.2, 0.0, 0.8, 0.0, 0.4, 0.0, 0.6, 0.0]);

    const results = [];
    for (let i = 0; i < 3; i += 1) {
      results.push(
        await claimRewardWithRepo(repo, {
          userId: 1,
          phoneNormalized: "01011112222",
          random: rng,
          shareTokenFactory: () => `token-${i}`
        })
      );
    }

    const rewardIds = results.map((result) => result.rewardPoolId);
    expect(new Set(rewardIds).size).toBe(3);
    expect(results.every((result) => result.supplierIds.every((id) => id !== 14))).toBe(true);
  });

  it("blocks claims when whitelist is inactive or missing", async () => {
    const { repo } = makeRepo({ whitelisted: false });

    let error: unknown;
    try {
      await claimRewardWithRepo(repo, {
        userId: 99,
        phoneNormalized: "01099998888"
      });
    } catch (e) {
      error = e;
    }

    expect(error).toBeInstanceOf(AppError);
    expect((error as AppError).status).toBe(403);
  });
});
