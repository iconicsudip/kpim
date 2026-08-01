import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import crypto from "crypto";
import { getPayPalAccessToken } from "@/lib/paypal/client";

// Basic webhook verification for PayPal. 
// For production, you must fully verify the signature against PayPal APIs.
export async function POST(req: Request) {
  try {
    const rawBody = await req.text();
    const event = JSON.parse(rawBody);

    // If using PayPal Webhook Verification API, we'd verify the signature here.
    // For now, we'll blindly trust the payload structure for MVP, but you 
    // MUST implement signature verification for production.

    switch (event.event_type) {
      case "BILLING.SUBSCRIPTION.ACTIVATED":
      case "BILLING.SUBSCRIPTION.UPDATED": {
        const subscription = event.resource;
        const customId = subscription.custom_id; // Our user ID
        if (customId) {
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
            .where(eq(users.id, customId));
        }
        break;
      }
      case "BILLING.SUBSCRIPTION.CANCELLED":
      case "BILLING.SUBSCRIPTION.EXPIRED":
      case "BILLING.SUBSCRIPTION.SUSPENDED": {
        const subscription = event.resource;
        await db
          .update(users)
          .set({
            subscriptionStatus: "canceled",
            cancelAtPeriodEnd: true, // effectively cancelled
          })
          .where(eq(users.paypalSubscriptionId, subscription.id));
        break;
      }
      case "PAYMENT.SALE.COMPLETED": {
        const sale = event.resource;
        if (sale.billing_agreement_id) {
          // You could optionally fetch the subscription to update `currentPeriodEnd` here,
          // but BILLING.SUBSCRIPTION.UPDATED typically handles the next_billing_time.
          await db
            .update(users)
            .set({
              subscriptionStatus: "active",
            })
            .where(eq(users.paypalSubscriptionId, sale.billing_agreement_id));
        }
        break;
      }
      case "PAYMENT.SALE.DENIED":
      case "PAYMENT.SALE.REFUNDED":
      case "PAYMENT.SALE.REVERSED": {
        const sale = event.resource;
        if (sale.billing_agreement_id) {
          await db
            .update(users)
            .set({
              subscriptionStatus: "past_due",
            })
            .where(eq(users.paypalSubscriptionId, sale.billing_agreement_id));
        }
        break;
      }
      default:
        console.log(`Unhandled PayPal event type ${event.event_type}`);
    }

    return NextResponse.json({ received: true });
  } catch (error: any) {
    console.error("Error processing PayPal webhook:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
