import "server-only";
import { and, count, desc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { aiSummaries, charts, dashboards, dataSources } from "@/lib/db/schema";

export async function listDashboardsForUser(userId: string) {
  const rows = await db
    .select({
      id: dashboards.id,
      name: dashboards.name,
      updatedAt: dashboards.updatedAt,
      rowCount: dataSources.rowCount,
      shareEnabled: dashboards.shareEnabled,
      shareToken: dashboards.shareToken,
    })
    .from(dashboards)
    .leftJoin(dataSources, eq(dataSources.dashboardId, dashboards.id))
    .where(eq(dashboards.userId, userId))
    .orderBy(desc(dashboards.updatedAt));
  return rows;
}

/** Ownership check every dashboard-scoped read/write must go through - there is no RLS here, so this is the enforcement point. */
export async function getOwnedDashboard(userId: string, dashboardId: string) {
  const [dashboard] = await db
    .select()
    .from(dashboards)
    .where(and(eq(dashboards.id, dashboardId), eq(dashboards.userId, userId)));
  return dashboard ?? null;
}

export async function getDashboardDetail(userId: string, dashboardId: string) {
  const dashboard = await getOwnedDashboard(userId, dashboardId);
  if (!dashboard) return null;

  const [[dataSource], chartRows, summaries] = await Promise.all([
    db.select().from(dataSources).where(eq(dataSources.dashboardId, dashboardId)),
    db.select().from(charts).where(eq(charts.dashboardId, dashboardId)).orderBy(charts.order),
    db
      .select()
      .from(aiSummaries)
      .where(eq(aiSummaries.dashboardId, dashboardId))
      .orderBy(desc(aiSummaries.generatedAt))
      .limit(1),
  ]);

  return {
    dashboard,
    dataSource: dataSource ?? null,
    charts: chartRows,
    latestSummary: summaries[0] ?? null,
  };
}

/** Real count of AI summaries generated across all of a user's dashboards - shown in the sidebar usage indicator, not a fabricated number. */
export async function countAiSummariesForUser(userId: string): Promise<number> {
  const [row] = await db
    .select({ total: count() })
    .from(aiSummaries)
    .innerJoin(dashboards, eq(dashboards.id, aiSummaries.dashboardId))
    .where(eq(dashboards.userId, userId));
  return row?.total ?? 0;
}
