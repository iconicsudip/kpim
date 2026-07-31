import { differenceInCalendarDays, format, startOfWeek, startOfMonth } from "date-fns";
import { detectDateFormat, parseDateWithFormat } from "@/lib/csv/detect";
import type { CsvRow } from "@/lib/csv/types";
import type { CategoryPoint, NumberCardValue, TimeSeriesPoint } from "./types";

export type Bucket = "day" | "week" | "month";

export function pickBucket(min: Date, max: Date): Bucket {
  const days = differenceInCalendarDays(max, min);
  if (days <= 31) return "day";
  if (days <= 180) return "week";
  return "month";
}

function bucketKey(date: Date, bucket: Bucket): string {
  if (bucket === "day") return format(date, "yyyy-MM-dd");
  if (bucket === "week") return format(startOfWeek(date, { weekStartsOn: 1 }), "yyyy-MM-dd");
  return format(startOfMonth(date), "yyyy-MM");
}

function safeParseDate(raw: unknown): Date | null {
  if (raw == null || raw === "") return null;
  const str = String(raw);
  const detected = detectDateFormat(str);
  if (!detected) return null;
  return parseDateWithFormat(str, detected.format);
}

export function safeNumber(raw: unknown): number | null {
  if (raw == null || raw === "") return null;
  const str = String(raw).trim().replace(/,/g, "").replace(/^\$/, "").replace(/%$/, "");
  if (str === "" || str === "-") return null;
  const n = Number(str);
  return Number.isFinite(n) ? n : null;
}

/**
 * Buckets rows by day/week/month (chosen from the date range span) and sums
 * `valueCol` per bucket. Never throws - rows with an unparseable date or
 * non-numeric value are silently dropped, matching the "doesn't break on
 * null/empty values" acceptance criterion.
 */
export function aggregateTimeSeries(rows: CsvRow[], dateCol: string, valueCol: string): TimeSeriesPoint[] {
  const valid: { d: Date; v: number }[] = [];
  for (const row of rows) {
    const d = safeParseDate(row[dateCol]);
    const v = safeNumber(row[valueCol]);
    if (d && v !== null) valid.push({ d, v });
  }
  if (valid.length === 0) return [];

  let min = valid[0].d;
  let max = valid[0].d;
  for (const { d } of valid) {
    if (d < min) min = d;
    if (d > max) max = d;
  }
  const bucket = pickBucket(min, max);

  const map = new Map<string, number>();
  for (const { d, v } of valid) {
    const key = bucketKey(d, bucket);
    map.set(key, (map.get(key) ?? 0) + v);
  }
  return [...map.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([date, value]) => ({ date, value }));
}

/** Sums `valueCol` grouped by `categoryCol`, sorted descending, capped to `topN`. Null-safe. */
export function aggregateTopCategories(
  rows: CsvRow[],
  categoryCol: string,
  valueCol: string,
  topN = 5,
): CategoryPoint[] {
  const map = new Map<string, number>();
  for (const row of rows) {
    const cat = row[categoryCol];
    const val = safeNumber(row[valueCol]);
    if (cat == null || String(cat).trim() === "" || val === null) continue;
    const key = String(cat).trim();
    map.set(key, (map.get(key) ?? 0) + val);
  }
  return [...map.entries()]
    .sort(([, a], [, b]) => b - a)
    .slice(0, topN)
    .map(([category, value]) => ({ category, value }));
}

export function aggregateNumberCard(
  rows: CsvRow[],
  valueCol: string,
  aggregation: "sum" | "average" | "count",
  label: string,
): NumberCardValue {
  const values = rows.map((r) => safeNumber(r[valueCol])).filter((v): v is number => v !== null);
  if (aggregation === "count") return { label, value: values.length };
  if (values.length === 0) return { label, value: 0 };
  const sum = values.reduce((a, b) => a + b, 0);
  return { label, value: aggregation === "average" ? sum / values.length : sum };
}
