import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { dataSources } from "@/lib/db/schema";
import { getCurrentUser } from "@/lib/auth/session";
import { getOwnedDashboard } from "@/lib/dashboards";
import { remapColumnsSchema } from "@/lib/validation/schemas";
import { AppError, toErrorResponse } from "@/lib/errors";
import { regenerateDefaultCharts } from "@/lib/charts/service";
import { generateAndStoreSummary } from "@/lib/ai/service";
import { regenerateSnapshot } from "@/lib/share/snapshot";
import type { CsvRow } from "@/lib/csv/types";

// Re-maps columns for the *existing* uploaded data - no re-upload required,
// per the spec's acceptance criterion.
export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id: dashboardId } = await params;
    const user = await getCurrentUser();
    if (!user) throw new AppError("Please log in.", 401);
    const dashboard = await getOwnedDashboard(user.id, dashboardId);
    if (!dashboard) throw new AppError("Dashboard not found", 404);

    const body = remapColumnsSchema.parse(await request.json());

    const [dataSource] = await db.select().from(dataSources).where(eq(dataSources.dashboardId, dashboardId));
    if (!dataSource) throw new AppError("Upload a CSV before mapping columns.", 400);

    await db
      .update(dataSources)
      .set({ columnMapping: body.columnMapping })
      .where(eq(dataSources.dashboardId, dashboardId));

    const rows = dataSource.rawData as CsvRow[];
    await regenerateDefaultCharts(dashboardId, body.columnMapping);
    const insight = await generateAndStoreSummary(dashboardId, dashboard.name, rows, body.columnMapping);
    await regenerateSnapshot(dashboardId);

    return NextResponse.json({ insight });
  } catch (error) {
    const { message, status } = toErrorResponse(error);
    return NextResponse.json({ error: message }, { status });
  }
}
