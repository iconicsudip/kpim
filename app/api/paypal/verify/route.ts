import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { getCurrentUser } from "@/lib/auth/session";
import { AppError, toErrorResponse } from "@/lib/errors";
import { getPayPalAccessToken } from "@/lib/paypal/client";

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) throw new AppError("Please log in.", 401);

    const { subscriptionId } = await req.json();
    if (!subscriptionId) {
      throw new AppError("Subscription ID is required.", 400);
    }

    const { accessToken, baseUrl } = await getPayPalAccessToken();

    // Verify the subscription directly with PayPal
    const response = await fetch(`${baseUrl}/v1/billing/subscriptions/${subscriptionId}`, {
      headers: {
        "Authorization": `Bearer ${accessToken}`,
      }
    });

    if (!response.ok) {
      const err = await response.text();
      console.error("PayPal verification failed:", err);
      throw new AppError("Failed to verify subscription with PayPal.", 500);
    }

    const subscription = await response.json();
    
    if (subscription.status === "ACTIVE" || subscription.status === "APPROVED") {
      const nextBillingTime = subscription.billing_info?.next_billing_time;
      
      await db
        .update(users)
        .set({
          paypalSubscriptionId: subscription.id,
          paypalCustomerId: subscription.subscriber?.payer_id,
          subscriptionStatus: "active",
          currentPeriodEnd: nextBillingTime ? new Date(nextBillingTime) : null,
          cancelAtPeriodEnd: false,
        })
        .where(eq(users.id, user.id));

      return NextResponse.json({ success: true });
    }

    throw new AppError("Subscription is not active.", 400);
  } catch (error) {
    const { message, status } = toErrorResponse(error);
    return NextResponse.json({ error: message }, { status });
  }
}
