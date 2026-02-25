import { NextResponse } from "next/server";

import { clearAdminSessionCookie } from "@/lib/admin-session";
import { getErrorResponse } from "@/lib/errors";
import { noContent } from "@/lib/http";

export async function POST() {
  try {
    await clearAdminSessionCookie();
    return noContent();
  } catch (error) {
    const { status, body } = getErrorResponse(error);
    return NextResponse.json(body, { status });
  }
}
