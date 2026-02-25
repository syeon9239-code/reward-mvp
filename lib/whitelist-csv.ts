import { normalizePhone } from "@/lib/phone";

export type ParsedWhitelistCsvRow = {
  line: number;
  phoneNormalized: string;
  label: string | null;
};

function splitCsvLine(line: string): string[] {
  const result: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];

    if (ch === '"') {
      const next = line[i + 1];
      if (inQuotes && next === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
      continue;
    }

    if (ch === "," && !inQuotes) {
      result.push(current.trim());
      current = "";
      continue;
    }

    current += ch;
  }

  result.push(current.trim());
  return result.map((cell) => cell.replace(/^\uFEFF/, "").trim());
}

function isPhoneHeader(value: string) {
  return /^(phone|mobile|tel|전화번호|휴대폰|핸드폰)$/i.test(value.trim());
}

function isLabelHeader(value: string) {
  return /^(label|name|이름|성함|메모)$/i.test(value.trim());
}

function looksLikePhone(value: string) {
  const digits = normalizePhone(value);
  return digits.length >= 8;
}

export function parseWhitelistCsv(text: string): {
  rows: ParsedWhitelistCsvRow[];
  invalidRows: Array<{ line: number; reason: string; raw: string }>;
  duplicateRowsInFile: number;
} {
  const lines = text
    .replace(/^\uFEFF/, "")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  if (lines.length === 0) {
    return {
      rows: [],
      invalidRows: [],
      duplicateRowsInFile: 0
    };
  }

  const firstCols = splitCsvLine(lines[0]);
  const headerPhoneIndex = firstCols.findIndex(isPhoneHeader);
  const headerLabelIndex = firstCols.findIndex(isLabelHeader);
  const hasHeader = headerPhoneIndex >= 0 || headerLabelIndex >= 0;

  const startIndex = hasHeader ? 1 : 0;
  let duplicateRowsInFile = 0;
  const seenPhones = new Set<string>();
  const rows: ParsedWhitelistCsvRow[] = [];
  const invalidRows: Array<{ line: number; reason: string; raw: string }> = [];

  for (let i = startIndex; i < lines.length; i += 1) {
    const rawLine = lines[i];
    const cols = splitCsvLine(rawLine);
    if (cols.length === 0) continue;

    let phoneCell = "";
    let labelCell: string | null = null;

    if (hasHeader) {
      const phoneIdx = headerPhoneIndex >= 0 ? headerPhoneIndex : 0;
      phoneCell = cols[phoneIdx] ?? "";

      if (headerLabelIndex >= 0) {
        labelCell = cols[headerLabelIndex] ?? null;
      } else if (cols.length >= 2) {
        labelCell = cols.find((cell, idx) => idx !== phoneIdx && !looksLikePhone(cell)) ?? null;
      }
    } else {
      if (cols.length === 1) {
        phoneCell = cols[0];
      } else {
        const firstLooksPhone = looksLikePhone(cols[0]);
        const secondLooksPhone = looksLikePhone(cols[1]);

        if (!firstLooksPhone && secondLooksPhone) {
          labelCell = cols[0] ?? null;
          phoneCell = cols[1] ?? "";
        } else {
          phoneCell = cols[0] ?? "";
          labelCell = cols[1] ?? null;
        }
      }
    }

    const phoneNormalized = normalizePhone(phoneCell);
    if (phoneNormalized.length < 8) {
      invalidRows.push({
        line: i + 1,
        reason: "전화번호를 인식할 수 없습니다.",
        raw: rawLine
      });
      continue;
    }

    if (seenPhones.has(phoneNormalized)) {
      duplicateRowsInFile += 1;
      continue;
    }
    seenPhones.add(phoneNormalized);

    rows.push({
      line: i + 1,
      phoneNormalized,
      label: labelCell && labelCell.trim() ? labelCell.trim() : null
    });
  }

  return {
    rows,
    invalidRows,
    duplicateRowsInFile
  };
}
