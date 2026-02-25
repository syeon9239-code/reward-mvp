import { NextRequest, NextResponse } from "next/server";

import { requireAdminApiSession } from "@/lib/admin-guard";
import { AppError, getErrorResponse } from "@/lib/errors";
import { ok } from "@/lib/http";
import { normalizePhone } from "@/lib/phone";
import { prisma } from "@/lib/prisma";

function mapRow(
  row: Awaited<ReturnType<typeof prisma.whitelistPhone.findMany>>[number],
  rewardClaimCount: number
) {
  return {
    id: row.id,
    phoneNormalized: row.phoneNormalized,
    label: row.label,
    isActive: row.isActive,
    createdAt: row.createdAt.toISOString(),
    rewardClaimCount
  };
}

export async function GET() {
  try {
    await requireAdminApiSession();
    const rows = await prisma.whitelistPhone.findMany({
      orderBy: { createdAt: "desc" }
    });

    const phoneNumbers = rows.map((row) => row.phoneNormalized);
    const users = phoneNumbers.length
      ? await prisma.user.findMany({
          where: {
            phoneNormalized: {
              in: phoneNumbers
            }
          },
          select: {
            phoneNormalized: true,
            _count: {
              select: {
                claims: true
              }
            }
          }
        })
      : [];

    const claimCountByPhone = new Map(
      users.map((user) => [user.phoneNormalized, user._count.claims])
    );

    return ok({
      items: rows.map((row) => mapRow(row, claimCountByPhone.get(row.phoneNormalized) ?? 0))
    });
  } catch (error) {
    const { status, body } = getErrorResponse(error);
    return NextResponse.json(body, { status });
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireAdminApiSession();
    const body = await request.json();
    const phoneNormalized = normalizePhone(typeof body.phone === "string" ? body.phone : "");
    const label = typeof body.label === "string" ? body.label.trim() : null;

    if (phoneNormalized.length < 8) {
      throw new AppError(400, "전화번호 형식이 올바르지 않습니다.");
    }

    const row = await prisma.whitelistPhone.upsert({
      where: { phoneNormalized },
      update: {
        label: label || null,
        isActive: true
      },
      create: {
        phoneNormalized,
        label: label || null,
        isActive: true
      }
    });

    return ok({ item: mapRow(row, 0) }, { status: 201 });
  } catch (error) {
    const { status, body } = getErrorResponse(error);
    return NextResponse.json(body, { status });
  }
}
