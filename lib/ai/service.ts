import "server-only";
import { db } from "@/lib/db";
import { aiSummaries } from "@/lib/db/schema";
import type { CsvRow, ColumnMapping } from "@/lib/csv/types";
import { buildDataSummary } from "./buildDataSummary";
import { getInsight } from "./getInsight";
import type { InsightResult } from "./types";

/** Generates a fresh AI summary from current data and persists it - the one place ai_summaries rows are written. Caller must have already verified dashboard ownership. */
export async function generateAndStoreSummary(
  dashboardId: string,
  dashboardName: string,
  rows: CsvRow[],
  mapping: ColumnMapping,
): Promise<InsightResult> {
  const dataSummary = buildDataSummary(dashboardName, rows, mapping);
  const result = await getInsight(dataSummary);

  await db.insert(aiSummaries).values({
    dashboardId,
    summaryText: result.text,
    modelUsed: result.modelUsed,
    isFallback: result.isFallback,
  });

  return result;
}
