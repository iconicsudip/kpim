import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { dashboards } from "@/lib/db/schema";
import { getAccessState } from "@/lib/razorpay/subscription";
import { listDashboardsForUser } from "@/lib/dashboards";
import { createDashboardSchema } from "@/lib/validation/schemas";
import { AppError, toErrorResponse } from "@/lib/errors";

// Trial plan is capped at 1 dashboard - upgrading to Pro lifts the cap.
const TRIAL_DASHBOARD_LIMIT = 1;

export async function POST(request: Request) {
  try {
    const access = await getAccessState();
    if (!access) throw new AppError("Please log in.", 401);
    if (!access.hasWriteAccess) {
      throw new AppError("Your trial has ended. Upgrade to keep creating dashboards and generating AI summaries.", 402);
    }

    if (access.status === "trialing") {
      const existing = await listDashboardsForUser(access.userId);
      if (existing.length >= TRIAL_DASHBOARD_LIMIT) {
        throw new AppError(
          "Your free trial includes 1 dashboard. Upgrade to Pro to create more.",
          402,
        );
      }
    }

    const body = createDashboardSchema.parse(await request.json());

    const [dashboard] = await db
      .insert(dashboards)
      .values({ userId: access.userId, name: body.name })
      .returning({ id: dashboards.id });

    return NextResponse.json({ id: dashboard.id });
  } catch (error) {
    const { message, status } = toErrorResponse(error);
    return NextResponse.json({ error: message }, { status });
  }
}
