import type { ColumnDetectionResult, ColumnType, CsvRow, DateFormat } from "./types";

// Each of the three required formats is structurally unambiguous once you
// look at the separator and which token holds 4 digits - no locale guessing.
const DATE_PATTERNS: {
  format: DateFormat;
  regex: RegExp;
  toYMD: (m: RegExpMatchArray) => [number, number, number];
}[] = [
  { format: "YYYY-MM-DD", regex: /^(\d{4})-(\d{1,2})-(\d{1,2})$/, toYMD: (m) => [+m[1], +m[2], +m[3]] },
  { format: "DD/MM/YYYY", regex: /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/, toYMD: (m) => [+m[3], +m[2], +m[1]] },
  { format: "MM-DD-YYYY", regex: /^(\d{1,2})-(\d{1,2})-(\d{4})$/, toYMD: (m) => [+m[3], +m[1], +m[2]] },
];

function isValidCalendarDate(y: number, m: number, d: number): boolean {
  if (m < 1 || m > 12 || d < 1 || d > 31) return false;
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}

export function detectDateFormat(raw: string): { format: DateFormat } | null {
  const trimmed = raw.trim();
  for (const pattern of DATE_PATTERNS) {
    const match = trimmed.match(pattern.regex);
    if (!match) continue;
    const [y, m, d] = pattern.toYMD(match);
    if (isValidCalendarDate(y, m, d)) return { format: pattern.format };
  }
  return null;
}

/** Parses a value already confirmed to match `format` into a UTC Date. Returns null on any surprise input. */
export function parseDateWithFormat(raw: string, format: DateFormat): Date | null {
  const trimmed = raw.trim();
  const pattern = DATE_PATTERNS.find((p) => p.format === format);
  if (!pattern) return null;
  const match = trimmed.match(pattern.regex);
  if (!match) return null;
  const [y, m, d] = pattern.toYMD(match);
  if (!isValidCalendarDate(y, m, d)) return null;
  return new Date(Date.UTC(y, m - 1, d));
}

const NUMERIC_RE = /^-?\d+(\.\d+)?$/;

function isNumericToken(raw: string): boolean {
  const cleaned = raw.trim().replace(/,/g, "").replace(/^\$/, "").replace(/%$/, "");
  if (cleaned === "" || cleaned === "-") return false;
  return NUMERIC_RE.test(cleaned);
}

const DETECTION_THRESHOLD = 0.8;
const DEFAULT_SAMPLE_SIZE = 50;

/** Samples up to `sampleSize` rows per column to classify it as date/numeric/category/text. Never throws on nulls/blanks. */
export function detectColumnTypes(
  rows: CsvRow[],
  columns: string[],
  sampleSize = DEFAULT_SAMPLE_SIZE,
): ColumnDetectionResult[] {
  const sample = rows.slice(0, Math.min(sampleSize, rows.length));

  return columns.map((column) => {
    const dateHits: Partial<Record<DateFormat, number>> = {};
    let numericHits = 0;
    let nonEmpty = 0;
    const distinctValues = new Set<string>();

    for (const row of sample) {
      const raw = row[column];
      if (raw == null || String(raw).trim() === "") continue;
      const value = String(raw);
      nonEmpty++;
      distinctValues.add(value);

      const dateMatch = detectDateFormat(value);
      if (dateMatch) {
        dateHits[dateMatch.format] = (dateHits[dateMatch.format] ?? 0) + 1;
        continue;
      }
      if (isNumericToken(value)) numericHits++;
    }

    if (nonEmpty === 0) {
      return { column, type: "text" as ColumnType, confidence: 0 };
    }

    const bestDateEntry = Object.entries(dateHits).sort((a, b) => b[1] - a[1])[0] as
      | [DateFormat, number]
      | undefined;
    const dateShare = bestDateEntry ? bestDateEntry[1] / nonEmpty : 0;
    const numericShare = numericHits / nonEmpty;

    if (bestDateEntry && dateShare >= DETECTION_THRESHOLD) {
      return { column, type: "date", dateFormat: bestDateEntry[0], confidence: dateShare };
    }
    if (numericShare >= DETECTION_THRESHOLD) {
      return { column, type: "numeric", confidence: numericShare };
    }

    const lowCardinality = distinctValues.size <= Math.max(20, Math.ceil(sample.length * 0.5));
    return {
      column,
      type: lowCardinality ? "category" : "text",
      confidence: 1 - Math.max(dateShare, numericShare),
    };
  });
}

/** Best-effort default column mapping from detection results, used to pre-fill the mapping form. */
export function suggestColumnMapping(detections: ColumnDetectionResult[]) {
  const dateColumn = detections.find((d) => d.type === "date")?.column ?? null;
  const valueColumns = detections.filter((d) => d.type === "numeric").map((d) => d.column);
  const categoryColumn = detections.find((d) => d.type === "category")?.column ?? null;
  return { dateColumn, valueColumns, categoryColumn };
}
