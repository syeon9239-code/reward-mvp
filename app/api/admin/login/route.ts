import { NextRequest, NextResponse } from "next/server";

import { AppError, getErrorResponse } from "@/lib/errors";
import { ok } from "@/lib/http";
import { setAdminSessionCookie } from "@/lib/admin-session";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const password = typeof body.password === "string" ? body.password : "";
    const adminPassword = process.env.ADMIN_PASSWORD;

    if (!adminPassword) {
      throw new AppError(500, "ADMIN_PASSWORD 환경변수가 설정되지 않았습니다.");
    }

    if (password !== adminPassword) {
      throw new AppError(401, "관리자 비밀번호가 올바르지 않습니다.");
    }

    await setAdminSessionCookie();
    return ok({ ok: true });
  } catch (error) {
    const { status, body } = getErrorResponse(error);
    return NextResponse.json(body, { status });
  }
}
