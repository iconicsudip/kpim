import type { CsvRow, ColumnMapping } from "@/lib/csv/types";
import { safeNumber } from "@/lib/charts/aggregate";
import { detectDateFormat, parseDateWithFormat } from "@/lib/csv/detect";
import { aggregateTopCategories } from "@/lib/charts/aggregate";
import type { DashboardDataSummary } from "./types";

/** Reduces raw rows down to the aggregated stats getInsight() is allowed to see - never the rows themselves. */
export function buildDataSummary(
  dashboardName: string,
  rows: CsvRow[],
  mapping: ColumnMapping,
): DashboardDataSummary {
  const metrics = mapping.valueColumns.map((col) => {
    const values = rows.map((r) => safeNumber(r[col])).filter((v): v is number => v !== null);
    const sum = values.reduce((a, b) => a + b, 0);
    return {
      label: col,
      sum,
      average: values.length ? sum / values.length : 0,
      min: values.length ? Math.min(...values) : 0,
      max: values.length ? Math.max(...values) : 0,
    };
  });

  let dateRange: DashboardDataSummary["dateRange"];
  if (mapping.dateColumn) {
    const dates = rows
      .map((r) => {
        const raw = r[mapping.dateColumn!];
        if (raw == null) return null;
        const detected = detectDateFormat(String(raw));
        return detected ? parseDateWithFormat(String(raw), detected.format) : null;
      })
      .filter((d): d is Date => d !== null);
    if (dates.length) {
      const min = new Date(Math.min(...dates.map((d) => d.getTime())));
      const max = new Date(Math.max(...dates.map((d) => d.getTime())));
      dateRange = { start: min.toISOString().slice(0, 10), end: max.toISOString().slice(0, 10) };
    }
  }

  const topCategories =
    mapping.categoryColumn && mapping.valueColumns[0]
      ? aggregateTopCategories(rows, mapping.categoryColumn, mapping.valueColumns[0], 5)
      : undefined;

  return { dashboardName, rowCount: rows.length, dateRange, metrics, topCategories };
}
