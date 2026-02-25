import { redirect } from "next/navigation";

import { AppError } from "@/lib/errors";
import { hasAdminSession } from "@/lib/admin-session";

export async function requireAdminApiSession() {
  const ok = await hasAdminSession();
  if (!ok) {
    throw new AppError(401, "관리자 로그인이 필요합니다.");
  }
}

export async function requireAdminPageSession() {
  const ok = await hasAdminSession();
  if (!ok) {
    redirect("/admin/login");
  }
}
