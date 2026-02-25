import { NextRequest, NextResponse } from "next/server";

import { requireAdminApiSession } from "@/lib/admin-guard";
import { AppError, getErrorResponse } from "@/lib/errors";
import { ok } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { parseWhitelistCsv } from "@/lib/whitelist-csv";

export async function POST(request: NextRequest) {
  try {
    await requireAdminApiSession();

    const form = await request.formData();
    const file = form.get("file");

    if (!(file instanceof File)) {
      throw new AppError(400, "CSV 파일을 선택해주세요.");
    }

    const text = await file.text();
    const parsed = parseWhitelistCsv(text);

    if (parsed.rows.length === 0 && parsed.invalidRows.length > 0) {
      throw new AppError(
        400,
        `유효한 전화번호를 찾지 못했습니다. (오류 ${parsed.invalidRows.length}건)`
      );
    }

    if (parsed.rows.length === 0) {
      throw new AppError(400, "CSV에 등록할 데이터가 없습니다.");
    }

    const existingRows = await prisma.whitelistPhone.findMany({
      where: {
        phoneNormalized: {
          in: parsed.rows.map((row) => row.phoneNormalized)
        }
      },
      select: {
        id: true,
        phoneNormalized: true,
        label: true,
        isActive: true
      }
    });

    const existingByPhone = new Map(existingRows.map((row) => [row.phoneNormalized, row]));

    let createdCount = 0;
    let updatedCount = 0;
    let activatedCount = 0;
    let unchangedCount = 0;

    await prisma.$transaction(async (tx) => {
      for (const row of parsed.rows) {
        const existing = existingByPhone.get(row.phoneNormalized);

        if (!existing) {
          await tx.whitelistPhone.create({
            data: {
              phoneNormalized: row.phoneNormalized,
              label: row.label,
              isActive: true
            }
          });
          createdCount += 1;
          continue;
        }

        const nextLabel = row.label ?? existing.label;
        const nextIsActive = true;
        const isChanged = nextLabel !== existing.label || nextIsActive !== existing.isActive;

        if (!isChanged) {
          unchangedCount += 1;
          continue;
        }

        await tx.whitelistPhone.update({
          where: { id: existing.id },
          data: {
            label: nextLabel,
            isActive: nextIsActive
          }
        });
        updatedCount += 1;
        if (!existing.isActive && nextIsActive) {
          activatedCount += 1;
        }
      }
    });

    return ok({
      ok: true,
      summary: {
        fileName: file.name,
        validRows: parsed.rows.length,
        createdCount,
        updatedCount,
        activatedCount,
        unchangedCount,
        invalidCount: parsed.invalidRows.length,
        duplicateRowsInFile: parsed.duplicateRowsInFile
      },
      invalidRowsPreview: parsed.invalidRows.slice(0, 10)
    });
  } catch (error) {
    const { status, body } = getErrorResponse(error);
    return NextResponse.json(body, { status });
  }
}
