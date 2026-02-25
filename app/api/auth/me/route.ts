import { NextResponse } from "next/server";

import { requireUserSession } from "@/lib/api-auth";
import { getErrorResponse } from "@/lib/errors";
import { ok } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { getDashboardByUserId } from "@/lib/reward-service";
import { maskPhone } from "@/lib/phone";

export async function GET() {
  try {
    const session = await requireUserSession();

    const [user, whitelist] = await Promise.all([
      prisma.user.findUnique({ where: { id: session.userId } }),
      prisma.whitelistPhone.findUnique({ where: { phoneNormalized: session.phoneNormalized } })
    ]);

    if (!user) {
      return ok({ user: null, dashboard: null }, { status: 200 });
    }

    return ok({
      user: {
        id: user.id,
        phoneNormalized: user.phoneNormalized,
        phoneMasked: maskPhone(user.phoneNormalized),
        label: whitelist?.label ?? null,
        whitelistActive: whitelist?.isActive ?? false
      },
      dashboard: await getDashboardByUserId(user.id)
    });
  } catch (error) {
    const { status, body } = getErrorResponse(error);
    return NextResponse.json(body, { status });
  }
}
