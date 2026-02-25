import type { RewardPool, Supplier, User } from "@prisma/client";

import { AppError } from "@/lib/errors";
import {
  MAX_REWARD_CLAIMS_PER_USER,
  selectRewardWithoutDuplicates,
  selectSuppliersForReward
} from "@/lib/reward-engine";
import { createShareToken } from "@/lib/share-token";
import { parseStringArray } from "@/lib/tags";
import type { DashboardDto, RewardClaimDto, RewardDto, SupplierDto } from "@/lib/types";
import { prisma } from "@/lib/prisma";

type ClaimRecord = {
  id: number;
  rewardPoolId: number;
};

type RepoSupplier = {
  id: number;
  tags: unknown;
  websiteLink: string | null;
  contactPhone: string | null;
};

type ClaimRepository = {
  findActiveWhitelistByPhone(phoneNormalized: string): Promise<boolean>;
  getUserClaims(userId: number): Promise<ClaimRecord[]>;
  listRewards(): Promise<Array<{ id: number; keyword: string; tags: unknown }>>;
  listSuppliers(): Promise<RepoSupplier[]>;
  createClaim(input: {
    userId: number;
    rewardPoolId: number;
    suppliersShown: number[];
    shareToken: string;
  }): Promise<{ id: number }>;
};

export class RewardClaimLimitError extends AppError {
  constructor() {
    super(409, `리워드는 최대 ${MAX_REWARD_CLAIMS_PER_USER}회까지 받을 수 있습니다.`);
  }
}

export async function claimRewardWithRepo(
  repo: ClaimRepository,
  params: {
    userId: number;
    phoneNormalized: string;
    random?: () => number;
    shareTokenFactory?: () => string;
  }
) {
  const { userId, phoneNormalized } = params;
  const rng = params.random ?? Math.random;
  const shareTokenFactory = params.shareTokenFactory ?? createShareToken;

  const isWhitelisted = await repo.findActiveWhitelistByPhone(phoneNormalized);
  if (!isWhitelisted) {
    throw new AppError(403, "화이트리스트 권한이 없습니다.");
  }

  const existingClaims = await repo.getUserClaims(userId);
  if (existingClaims.length >= MAX_REWARD_CLAIMS_PER_USER) {
    throw new RewardClaimLimitError();
  }

  const reward = selectRewardWithoutDuplicates(
    await repo.listRewards(),
    existingClaims.map((claim) => claim.rewardPoolId),
    rng
  );

  if (!reward) {
    throw new AppError(409, "더 이상 지급 가능한 리워드가 없습니다.");
  }

  const suppliers = await repo.listSuppliers();
  const selectedSupplierIds = selectSuppliersForReward(reward, suppliers, rng);

  const claim = await repo.createClaim({
    userId,
    rewardPoolId: reward.id,
    suppliersShown: selectedSupplierIds,
    shareToken: shareTokenFactory()
  });

  return {
    claimId: claim.id,
    rewardPoolId: reward.id,
    supplierIds: selectedSupplierIds
  };
}

export async function claimRewardForUser(user: Pick<User, "id" | "phoneNormalized">) {
  await claimRewardWithRepo(
    {
      async findActiveWhitelistByPhone(phoneNormalized) {
        const whitelist = await prisma.whitelistPhone.findUnique({
          where: { phoneNormalized }
        });
        return Boolean(whitelist?.isActive);
      },
      async getUserClaims(userId) {
        return prisma.rewardClaim.findMany({
          where: { userId },
          orderBy: { claimedAt: "asc" },
          select: { id: true, rewardPoolId: true }
        });
      },
      async listRewards() {
        return prisma.rewardPool.findMany({
          select: { id: true, keyword: true, tags: true }
        });
      },
      async listSuppliers() {
        return prisma.supplier.findMany({
          select: {
            id: true,
            tags: true,
            websiteLink: true,
            contactPhone: true
          }
        });
      },
      async createClaim(input) {
        return prisma.rewardClaim.create({
          data: {
            userId: input.userId,
            rewardPoolId: input.rewardPoolId,
            suppliersShown: input.suppliersShown,
            shareToken: input.shareToken
          },
          select: { id: true }
        });
      }
    },
    {
      userId: user.id,
      phoneNormalized: user.phoneNormalized
    }
  );
}

function rewardToDto(reward: RewardPool): RewardDto {
  return {
    id: reward.id,
    keyword: reward.keyword,
    tags: parseStringArray(reward.tags),
    imageUrl: reward.imageUrl,
    imageStatus: reward.imageStatus
  };
}

function supplierToDto(supplier: Supplier): SupplierDto {
  return {
    id: supplier.id,
    name: supplier.name,
    tags: parseStringArray(supplier.tags),
    moqPrice: supplier.moqPrice,
    shippingRegion: supplier.shippingRegion,
    settlementMethod: supplier.settlementMethod,
    websiteLink: supplier.websiteLink,
    contactPhone: supplier.contactPhone,
    trustGrade: supplier.trustGrade
  };
}

function parseSupplierIds(value: unknown): number[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is number => typeof item === "number");
}

type ClaimRow = Awaited<ReturnType<typeof prisma.rewardClaim.findMany>>[number] & {
  rewardPool: RewardPool;
};

async function hydrateClaimRows(rows: ClaimRow[]): Promise<RewardClaimDto[]> {
  const uniqueSupplierIds = Array.from(
    new Set(rows.flatMap((row) => parseSupplierIds(row.suppliersShown)))
  );

  const suppliers = uniqueSupplierIds.length
    ? await prisma.supplier.findMany({
        where: { id: { in: uniqueSupplierIds } }
      })
    : [];
  const supplierMap = new Map(suppliers.map((supplier) => [supplier.id, supplier]));

  return rows.map((row) => {
    const supplierIds = parseSupplierIds(row.suppliersShown);
    const selectedSuppliers = supplierIds
      .map((id) => supplierMap.get(id))
      .filter((supplier): supplier is Supplier => Boolean(supplier))
      .map(supplierToDto);

    return {
      id: row.id,
      claimedAt: row.claimedAt.toISOString(),
      shareToken: row.shareToken,
      reward: rewardToDto(row.rewardPool),
      suppliers: selectedSuppliers
    };
  });
}

export async function getDashboardByUserId(userId: number): Promise<DashboardDto> {
  const rows = await prisma.rewardClaim.findMany({
    where: { userId },
    include: { rewardPool: true },
    orderBy: { claimedAt: "desc" }
  });

  return {
    remainingCount: Math.max(0, MAX_REWARD_CLAIMS_PER_USER - rows.length),
    totalAllowed: MAX_REWARD_CLAIMS_PER_USER,
    history: await hydrateClaimRows(rows)
  };
}

export async function getLatestClaimForUser(userId: number): Promise<RewardClaimDto | null> {
  const row = await prisma.rewardClaim.findFirst({
    where: { userId },
    include: { rewardPool: true },
    orderBy: { claimedAt: "desc" }
  });
  if (!row) return null;
  const hydrated = await hydrateClaimRows([row]);
  return hydrated[0] ?? null;
}

export async function getClaimByShareToken(token: string): Promise<RewardClaimDto | null> {
  const row = await prisma.rewardClaim.findFirst({
    where: { shareToken: token },
    include: { rewardPool: true }
  });

  if (!row) return null;
  const hydrated = await hydrateClaimRows([row]);
  return hydrated[0] ?? null;
}
