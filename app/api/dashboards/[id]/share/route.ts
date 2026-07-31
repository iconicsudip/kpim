import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { getOwnedDashboard } from "@/lib/dashboards";
import { AppError, toErrorResponse } from "@/lib/errors";
import { rotateShareToken, revokeShare, regenerateSnapshot } from "@/lib/share/snapshot";

async function assertOwnership(dashboardId: string) {
  const user = await getCurrentUser();
  if (!user) throw new AppError("Please log in.", 401);
  if (!(await getOwnedDashboard(user.id, dashboardId))) throw new AppError("Dashboard not found", 404);
}

export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id: dashboardId } = await params;
    await assertOwnership(dashboardId);
    await regenerateSnapshot(dashboardId); // ensure the snapshot is fresh before it becomes reachable
    const token = await rotateShareToken(dashboardId);
    return NextResponse.json({ token });
  } catch (error) {
    const { message, status } = toErrorResponse(error);
    return NextResponse.json({ error: message }, { status });
  }
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id: dashboardId } = await params;
    await assertOwnership(dashboardId);
    await revokeShare(dashboardId);
    return NextResponse.json({ ok: true });
  } catch (error) {
    const { message, status } = toErrorResponse(error);
    return NextResponse.json({ error: message }, { status });
  }
}
