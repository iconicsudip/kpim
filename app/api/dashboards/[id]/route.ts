import { z } from "zod";
import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { dashboards } from "@/lib/db/schema";
import { getCurrentUser } from "@/lib/auth/session";
import { getOwnedDashboard } from "@/lib/dashboards";
import { AppError, toErrorResponse } from "@/lib/errors";

const renameSchema = z.object({ name: z.string().min(1).max(200) });

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const user = await getCurrentUser();
    if (!user) throw new AppError("Please log in.", 401);
    if (!(await getOwnedDashboard(user.id, id))) throw new AppError("Dashboard not found", 404);

    const body = renameSchema.parse(await request.json());
    await db.update(dashboards).set({ name: body.name, updatedAt: new Date() }).where(eq(dashboards.id, id));
    return NextResponse.json({ ok: true });
  } catch (error) {
    const { message, status } = toErrorResponse(error);
    return NextResponse.json({ error: message }, { status });
  }
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const user = await getCurrentUser();
    if (!user) throw new AppError("Please log in.", 401);
    if (!(await getOwnedDashboard(user.id, id))) throw new AppError("Dashboard not found", 404);

    await db.delete(dashboards).where(eq(dashboards.id, id));
    return NextResponse.json({ ok: true });
  } catch (error) {
    const { message, status } = toErrorResponse(error);
    return NextResponse.json({ error: message }, { status });
  }
}
