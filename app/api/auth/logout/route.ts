import { NextResponse } from "next/server";

import { clearUserSessionCookie } from "@/lib/session";
import { noContent } from "@/lib/http";
import { getErrorResponse } from "@/lib/errors";

export async function POST() {
  try {
    await clearUserSessionCookie();
    return noContent();
  } catch (error) {
    const { status, body } = getErrorResponse(error);
    return NextResponse.json(body, { status });
  }
}
