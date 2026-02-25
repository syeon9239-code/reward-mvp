import { prisma } from "@/lib/prisma";
import { normalizePhone, last4Digits } from "@/lib/phone";
import { AppError } from "@/lib/errors";

export async function loginWithPhoneAndPassword(phoneInput: string, password: string) {
  const phoneNormalized = normalizePhone(phoneInput);

  if (phoneNormalized.length < 8) {
    throw new AppError(400, "전화번호 형식이 올바르지 않습니다.");
  }

  const whitelist = await prisma.whitelistPhone.findUnique({
    where: { phoneNormalized }
  });

  if (!whitelist || !whitelist.isActive) {
    throw new AppError(403, "화이트리스트에 등록된 번호만 참여할 수 있습니다.");
  }

  if (password !== last4Digits(phoneNormalized)) {
    throw new AppError(401, "비밀번호(전화번호 뒷자리 4자리)가 올바르지 않습니다.");
  }

  const user = await prisma.user.upsert({
    where: { phoneNormalized },
    update: {
      lastLoginAt: new Date()
    },
    create: {
      phoneNormalized,
      lastLoginAt: new Date()
    }
  });

  return { user, whitelist };
}

export async function ensureActiveWhitelist(phoneNormalized: string) {
  const whitelist = await prisma.whitelistPhone.findUnique({
    where: { phoneNormalized }
  });

  if (!whitelist || !whitelist.isActive) {
    throw new AppError(403, "화이트리스트 권한이 없습니다.");
  }

  return whitelist;
}
