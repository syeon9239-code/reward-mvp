import { NextRequest, NextResponse } from "next/server";

import { requireAdminApiSession } from "@/lib/admin-guard";
import { AppError, getErrorResponse } from "@/lib/errors";
import { noContent, ok } from "@/lib/http";
import { prisma } from "@/lib/prisma";

type Params = { params: Promise<{ id: string }> };
type WhitelistRow = {
  id: number;
  phoneNormalized: string;
  label: string | null;
  isActive: boolean;
  createdAt: Date;
};

function parseId(id: string) {
  const parsed = Number(id);
  if (!Number.isInteger(parsed) || parsed <= 0) {
    throw new AppError(400, "유효하지 않은 ID입니다.");
  }
  return parsed;
}

function mapRow(row: WhitelistRow) {
  return {
    id: row.id,
    phoneNormalized: row.phoneNormalized,
    label: row.label,
    isActive: row.isActive,
    createdAt: row.createdAt.toISOString()
  };
}

export async function PATCH(request: NextRequest, { params }: Params) {
  try {
    await requireAdminApiSession();
    const { id } = await params;
    const rowId = parseId(id);
    const body = await request.json();

    const data: { isActive?: boolean; label?: string | null } = {};
    if (typeof body.isActive === "boolean") data.isActive = body.isActive;
    if (typeof body.label === "string") data.label = body.label.trim() || null;
    if (body.label === null) data.label = null;

    if (Object.keys(data).length === 0) {
      throw new AppError(400, "수정할 필드가 없습니다.");
    }

    const updated = await prisma.whitelistPhone.update({
      where: { id: rowId },
      data
    });

    return ok({ item: mapRow(updated) });
  } catch (error) {
    const { status, body } = getErrorResponse(error);
    return NextResponse.json(body, { status });
  }
}

export async function DELETE(_request: NextRequest, { params }: Params) {
  try {
    await requireAdminApiSession();
    const { id } = await params;
    const rowId = parseId(id);
    await prisma.whitelistPhone.delete({
      where: { id: rowId }
    });
    return noContent();
  } catch (error) {
    const { status, body } = getErrorResponse(error);
    return NextResponse.json(body, { status });
  }
}
