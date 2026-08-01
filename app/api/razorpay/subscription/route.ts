import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { getCurrentUser } from "@/lib/auth/session";
import { getRazorpay } from "@/lib/razorpay/client";
import { AppError, toErrorResponse } from "@/lib/errors";

// Razorpay subscriptions require a finite number of billing cycles - there's
// no "until cancelled" option. 1200 monthly cycles (100 years) is the
// standard workaround for what's effectively an indefinite subscription;
// the user's own DELETE below is what actually ends it.
const EFFECTIVELY_INDEFINITE_CYCLES = 1200;

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) throw new AppError("Please log in.", 401);
    const body = await req.json().catch(() => ({}));
    const requestedPlan = body.plan === "starter" ? "starter" : "pro";

    const planId = requestedPlan === "starter"
      ? (process.env.RAZORPAY_STARTER_PLAN_ID || process.env.RAZORPAY_PLAN_ID)
      : (process.env.RAZORPAY_PRO_PLAN_ID || process.env.RAZORPAY_PLAN_ID);

    if (!planId) throw new AppError(`Razorpay billing (${requestedPlan} plan) is not configured yet.`, 500);

    const razorpay = getRazorpay();
    const subscription = await razorpay.subscriptions.create({
      plan_id: planId,
      total_count: EFFECTIVELY_INDEFINITE_CYCLES,
      customer_notify: 1,
      notes: { userId: user.id },
    });

    await db.update(users).set({ razorpaySubscriptionId: subscription.id }).where(eq(users.id, user.id));

    return NextResponse.json({ subscriptionId: subscription.id, keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID });
  } catch (error) {
    const { message, status } = toErrorResponse(error);
    return NextResponse.json({ error: message }, { status });
  }
}

export async function DELETE() {
  try {
    const user = await getCurrentUser();
    if (!user) throw new AppError("Please log in.", 401);
    if (!user.razorpaySubscriptionId) throw new AppError("No active subscription found.", 400);

    const razorpay = getRazorpay();
    // cancelAtCycleEnd=true - access continues until the period they already paid for ends.
    await razorpay.subscriptions.cancel(user.razorpaySubscriptionId, true);

    await db.update(users).set({ cancelAtPeriodEnd: true }).where(eq(users.id, user.id));

    return NextResponse.json({ ok: true });
  } catch (error) {
    const { message, status } = toErrorResponse(error);
    return NextResponse.json({ error: message }, { status });
  }
}
