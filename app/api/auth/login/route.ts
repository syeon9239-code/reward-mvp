import { NextRequest, NextResponse } from "next/server";

import { getErrorResponse } from "@/lib/errors";
import { ok } from "@/lib/http";
import { loginWithPhoneAndPassword } from "@/lib/auth";
import { setUserSessionCookie } from "@/lib/session";
import { getDashboardByUserId } from "@/lib/reward-service";
import { maskPhone } from "@/lib/phone";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const phone = typeof body.phone === "string" ? body.phone : "";
    const password = typeof body.password === "string" ? body.password : "";

    const { user, whitelist } = await loginWithPhoneAndPassword(phone, password);
    await setUserSessionCookie({
      userId: user.id,
      phoneNormalized: user.phoneNormalized
    });

    const dashboard = await getDashboardByUserId(user.id);

    return ok({
      user: {
        id: user.id,
        phoneNormalized: user.phoneNormalized,
        phoneMasked: maskPhone(user.phoneNormalized),
        label: whitelist.label
      },
      dashboard
    });
  } catch (error) {
    const { status, body } = getErrorResponse(error);
    return NextResponse.json(body, { status });
  }
}
