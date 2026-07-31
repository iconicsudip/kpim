import "server-only";
import { randomBytes } from "crypto";
import { and, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { aiSummaries, charts, dashboards, dashboardSnapshots, dataSources } from "@/lib/db/schema";
import { computeChartData } from "@/lib/charts/compute";
import type { ChartConfig } from "@/lib/charts/types";
import type { CsvRow } from "@/lib/csv/types";
import type { SnapshotChart } from "./types";

/**
 * Recomputes the public snapshot for a dashboard from its current charts +
 * raw rows + latest AI summary. Never includes raw rows, only the
 * aggregated series each chart renders. Caller must have already verified
 * dashboard ownership - this function itself does no auth check.
 */
export async function regenerateSnapshot(dashboardId: string): Promise<void> {
  const [chartRows, [dataSource], summaries] = await Promise.all([
    db.select().from(charts).where(eq(charts.dashboardId, dashboardId)).orderBy(charts.order),
    db.select().from(dataSources).where(eq(dataSources.dashboardId, dashboardId)),
    db
      .select({ summaryText: aiSummaries.summaryText, modelUsed: aiSummaries.modelUsed })
      .from(aiSummaries)
      .where(eq(aiSummaries.dashboardId, dashboardId))
      .orderBy(aiSummaries.generatedAt)
      .limit(1),
  ]);

  const rows = (dataSource?.rawData as CsvRow[] | undefined) ?? [];
  const chartData: SnapshotChart[] = chartRows.map((chart) => {
    const config = chart.config as ChartConfig;
    return {
      chartType: chart.chartType,
      title: config.title,
      data: computeChartData(chart.chartType, config, rows) ?? {
        kind: "number_card",
        card: { label: config.title, value: 0 },
      },
    };
  });

  await db
    .insert(dashboardSnapshots)
    .values({
      dashboardId,
      chartData,
      aiSummaryText: summaries[0]?.summaryText ?? null,
      modelUsed: summaries[0]?.modelUsed ?? null,
      generatedAt: new Date(),
    })
    .onConflictDoUpdate({
      target: dashboardSnapshots.dashboardId,
      set: {
        chartData,
        aiSummaryText: summaries[0]?.summaryText ?? null,
        modelUsed: summaries[0]?.modelUsed ?? null,
        generatedAt: new Date(),
      },
    });
}

export async function rotateShareToken(dashboardId: string): Promise<string> {
  const token = randomBytes(24).toString("base64url");
  await db.update(dashboards).set({ shareToken: token, shareEnabled: true }).where(eq(dashboards.id, dashboardId));
  return token;
}

export async function revokeShare(dashboardId: string): Promise<void> {
  await db.update(dashboards).set({ shareEnabled: false }).where(eq(dashboards.id, dashboardId));
}

export async function getSnapshotByToken(token: string) {
  const [dashboard] = await db
    .select({ id: dashboards.id, name: dashboards.name })
    .from(dashboards)
    .where(and(eq(dashboards.shareToken, token), eq(dashboards.shareEnabled, true)));
  if (!dashboard) return null;

  const [snapshot] = await db.select().from(dashboardSnapshots).where(eq(dashboardSnapshots.dashboardId, dashboard.id));
  if (!snapshot) return null;

  return {
    dashboardName: dashboard.name,
    charts: snapshot.chartData,
    aiSummaryText: snapshot.aiSummaryText,
    generatedAt: snapshot.generatedAt,
  };
}
