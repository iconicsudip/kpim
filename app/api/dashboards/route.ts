import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { dashboards } from "@/lib/db/schema";
import { requireActiveSubscription } from "@/lib/stripe/subscription";
import { createDashboardSchema } from "@/lib/validation/schemas";
import { toErrorResponse } from "@/lib/errors";

export async function POST(request: Request) {
  try {
    const userId = await requireActiveSubscription();
    const body = createDashboardSchema.parse(await request.json());

    const [dashboard] = await db.insert(dashboards).values({ userId, name: body.name }).returning({ id: dashboards.id });

    return NextResponse.json({ id: dashboard.id });
  } catch (error) {
    const { message, status } = toErrorResponse(error);
    return NextResponse.json({ error: message }, { status });
  }
}
