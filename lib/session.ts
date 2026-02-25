import { cookies } from "next/headers";

import { encodeSignedPayload, decodeSignedPayload } from "@/lib/session-core";

export const USER_SESSION_COOKIE = "reward_user_session";

export type UserSession = {
  userId: number;
  phoneNormalized: string;
  iat: number;
};

function cookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24
  };
}

export async function setUserSessionCookie(payload: Omit<UserSession, "iat">) {
  const cookieStore = await cookies();
  cookieStore.set(
    USER_SESSION_COOKIE,
    encodeSignedPayload({
      ...payload,
      iat: Date.now()
    }),
    cookieOptions()
  );
}

export async function clearUserSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(USER_SESSION_COOKIE);
}

export async function getUserSession(): Promise<UserSession | null> {
  const cookieStore = await cookies();
  const raw = cookieStore.get(USER_SESSION_COOKIE)?.value;
  if (!raw) return null;
  const session = decodeSignedPayload<UserSession>(raw);
  if (!session) return null;
  if (typeof session.userId !== "number" || typeof session.phoneNormalized !== "string") return null;
  return session;
}
