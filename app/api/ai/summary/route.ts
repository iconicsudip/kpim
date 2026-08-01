import { z } from "zod";
import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { dataSources } from "@/lib/db/schema";
import { getOwnedDashboard } from "@/lib/dashboards";
import { requireAIAccess } from "@/lib/razorpay/subscription";
import { incrementAiUsage } from "@/lib/users";
import { AppError, toErrorResponse } from "@/lib/errors";
import { generateAndStoreSummary } from "@/lib/ai/service";
import { regenerateSnapshot } from "@/lib/share/snapshot";
import type { ColumnMapping, CsvRow } from "@/lib/csv/types";

const bodySchema = z.object({ dashboardId: z.string().uuid() });

export async function POST(request: Request) {
  try {
    const userId = await requireAIAccess();
    const { dashboardId } = bodySchema.parse(await request.json());

    const dashboard = await getOwnedDashboard(userId, dashboardId);
    if (!dashboard) throw new AppError("Dashboard not found", 404);

    const [dataSource] = await db.select().from(dataSources).where(eq(dataSources.dashboardId, dashboardId));
    if (!dataSource) throw new AppError("Upload a CSV first.", 400);

    const rows = dataSource.rawData as CsvRow[];
    const mapping = dataSource.columnMapping as ColumnMapping;

    const insight = await generateAndStoreSummary(dashboardId, dashboard.name, rows, mapping);
    await incrementAiUsage(userId);
    await regenerateSnapshot(dashboardId);

    return NextResponse.json({ insight });
  } catch (error) {
    const { message, status } = toErrorResponse(error);
    return NextResponse.json({ error: message }, { status });
  }
}
