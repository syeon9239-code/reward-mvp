import { AppError } from "@/lib/errors";
import { getUserSession } from "@/lib/session";
import { ensureActiveWhitelist } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function requireUserSession() {
  const session = await getUserSession();
  if (!session) {
    throw new AppError(401, "로그인이 필요합니다.");
  }
  return session;
}

export async function requireActiveUser() {
  const session = await requireUserSession();
  await ensureActiveWhitelist(session.phoneNormalized);

  const user = await prisma.user.findUnique({
    where: { id: session.userId }
  });

  if (!user) {
    throw new AppError(401, "세션이 만료되었습니다.");
  }

  return { session, user };
}
