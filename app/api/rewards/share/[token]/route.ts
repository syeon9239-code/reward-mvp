import { NextRequest, NextResponse } from "next/server";

import { getErrorResponse, AppError } from "@/lib/errors";
import { ok } from "@/lib/http";
import { getClaimByShareToken } from "@/lib/reward-service";

type Params = { params: Promise<{ token: string }> };

export async function GET(_request: NextRequest, { params }: Params) {
  try {
    const { token } = await params;
    const claim = await getClaimByShareToken(token);
    if (!claim) {
      throw new AppError(404, "공유 링크를 찾을 수 없습니다.");
    }
    return ok({ claim });
  } catch (error) {
    const { status, body } = getErrorResponse(error);
    return NextResponse.json(body, { status });
  }
}
