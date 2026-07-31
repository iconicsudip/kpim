import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { charts } from "@/lib/db/schema";
import { getCurrentUser } from "@/lib/auth/server";
import { getOwnedDashboard } from "@/lib/dashboards";
import { AppError, toErrorResponse } from "@/lib/errors";
import { regenerateSnapshot } from "@/lib/share/snapshot";

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string; chartId: string }> }) {
  try {
    const { id: dashboardId, chartId } = await params;
    const user = await getCurrentUser();
    if (!user) throw new AppError("Please log in.", 401);
    if (!(await getOwnedDashboard(user.id, dashboardId))) throw new AppError("Dashboard not found", 404);

    await db.delete(charts).where(and(eq(charts.id, chartId), eq(charts.dashboardId, dashboardId)));
    await regenerateSnapshot(dashboardId);

    return NextResponse.json({ ok: true });
  } catch (error) {
    const { message, status } = toErrorResponse(error);
    return NextResponse.json({ error: message }, { status });
  }
}
