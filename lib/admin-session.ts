import { cookies } from "next/headers";

import { decodeSignedPayload, encodeSignedPayload } from "@/lib/session-core";

export const ADMIN_SESSION_COOKIE = "reward_admin_session";

type AdminSession = {
  role: "admin";
  iat: number;
};

function cookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 8
  };
}

export async function setAdminSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.set(
    ADMIN_SESSION_COOKIE,
    encodeSignedPayload({
      role: "admin",
      iat: Date.now()
    }),
    cookieOptions()
  );
}

export async function clearAdminSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(ADMIN_SESSION_COOKIE);
}

export async function hasAdminSession(): Promise<boolean> {
  const cookieStore = await cookies();
  const raw = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
  if (!raw) return false;
  const parsed = decodeSignedPayload<AdminSession>(raw);
  return parsed?.role === "admin";
}
