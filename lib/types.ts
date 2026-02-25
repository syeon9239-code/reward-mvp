export type RewardDto = {
  id: number;
  keyword: string;
  tags: string[];
  imageUrl: string;
  imageStatus: string;
};

export type SupplierDto = {
  id: number;
  name: string;
  tags: string[];
  moqPrice: string;
  shippingRegion: string;
  settlementMethod: string;
  websiteLink: string | null;
  contactPhone: string | null;
  trustGrade: string;
};

export type RewardClaimDto = {
  id: number;
  claimedAt: string;
  shareToken: string | null;
  reward: RewardDto;
  suppliers: SupplierDto[];
};

export type DashboardDto = {
  remainingCount: number;
  totalAllowed: number;
  history: RewardClaimDto[];
};
