import { NextResponse } from "next/server";

import { requireActiveUser } from "@/lib/api-auth";
import { getErrorResponse } from "@/lib/errors";
import { ok } from "@/lib/http";
import {
  claimRewardForUser,
  getDashboardByUserId,
  getLatestClaimForUser
} from "@/lib/reward-service";

export async function POST() {
  try {
    const { user } = await requireActiveUser();
    await claimRewardForUser(user);

    const [latestClaim, dashboard] = await Promise.all([
      getLatestClaimForUser(user.id),
      getDashboardByUserId(user.id)
    ]);

    return ok({
      claim: latestClaim,
      dashboard
    });
  } catch (error) {
    const { status, body } = getErrorResponse(error);
    return NextResponse.json(body, { status });
  }
}
