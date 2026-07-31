import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import Razorpay from "razorpay";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { mapRazorpayStatus } from "@/lib/razorpay/subscription";

// Needs the Node runtime (not Edge) for raw-body signature verification,
// same reason the old Stripe webhook route needed it.
export const runtime = "nodejs";

interface RazorpaySubscriptionEntity {
  id: string;
  status: string;
  customer_id: string | null;
  current_end: number | null;
}

export async function POST(request: Request) {
  const rawBody = await request.text();
  const signature = request.headers.get("x-razorpay-signature");
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;

  if (!secret || !signature || !Razorpay.validateWebhookSignature(rawBody, signature, secret)) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  const body = JSON.parse(rawBody) as {
    event: string;
    payload?: { subscription?: { entity: RazorpaySubscriptionEntity } };
  };
  const subscription = body.payload?.subscription?.entity;
  if (!subscription) return NextResponse.json({ ok: true }); // events we don't care about (e.g. payment.*)

  const status = mapRazorpayStatus(subscription.status);
  const currentPeriodEnd = subscription.current_end ? new Date(subscription.current_end * 1000) : null;

  const updates: Partial<typeof users.$inferInsert> = { subscriptionStatus: status, currentPeriodEnd };
  if (status === "canceled") updates.cancelAtPeriodEnd = false;
  if (subscription.customer_id) updates.razorpayCustomerId = subscription.customer_id;

  await db.update(users).set(updates).where(eq(users.razorpaySubscriptionId, subscription.id));

  return NextResponse.json({ ok: true });
}
