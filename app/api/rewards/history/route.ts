import { NextResponse } from "next/server";

import { requireActiveUser } from "@/lib/api-auth";
import { getErrorResponse } from "@/lib/errors";
import { ok } from "@/lib/http";
import { getDashboardByUserId } from "@/lib/reward-service";

export async function GET() {
  try {
    const { user } = await requireActiveUser();
    return ok(await getDashboardByUserId(user.id));
  } catch (error) {
    const { status, body } = getErrorResponse(error);
    return NextResponse.json(body, { status });
  }
}
