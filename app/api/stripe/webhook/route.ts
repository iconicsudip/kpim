import type Stripe from "stripe";
import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { getStripe } from "@/lib/stripe/client";
import { mapStripeStatus } from "@/lib/stripe/subscription";

// Needs the Node runtime (not Edge) for Stripe's signature verification, and
// must read the body as raw text - request.json() would break the signature.
export const runtime = "nodejs";

export async function POST(request: Request) {
  const signature = request.headers.get("stripe-signature");
  const body = await request.text();

  if (!signature || !process.env.STRIPE_WEBHOOK_SECRET) {
    return new NextResponse("Webhook not configured", { status: 400 });
  }

  let event: Stripe.Event;
  try {
    event = getStripe().webhooks.constructEvent(body, signature, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    console.error("[stripe webhook] signature verification failed", err);
    return new NextResponse("Invalid signature", { status: 400 });
  }

  const stripe = getStripe();

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;
        if (session.subscription && session.customer) {
          const subscription = await stripe.subscriptions.retrieve(session.subscription as string);
          await db
            .update(users)
            .set({
              stripeSubscriptionId: subscription.id,
              subscriptionStatus: mapStripeStatus(subscription.status),
              currentPeriodEnd: new Date(subscription.items.data[0].current_period_end * 1000),
              cancelAtPeriodEnd: subscription.cancel_at_period_end,
            })
            .where(eq(users.stripeCustomerId, session.customer as string));
        }
        break;
      }
      case "customer.subscription.updated":
      case "customer.subscription.deleted": {
        const subscription = event.data.object as Stripe.Subscription;
        await db
          .update(users)
          .set({
            subscriptionStatus: mapStripeStatus(subscription.status),
            currentPeriodEnd: new Date(subscription.items.data[0].current_period_end * 1000),
            cancelAtPeriodEnd: subscription.cancel_at_period_end,
          })
          .where(eq(users.stripeCustomerId, subscription.customer as string));
        break;
      }
      case "invoice.payment_failed": {
        const invoice = event.data.object as Stripe.Invoice;
        if (invoice.customer) {
          // Marked past_due, not immediately locked out - the UI shows a
          // banner + billing-portal link so the user can fix payment.
          await db
            .update(users)
            .set({ subscriptionStatus: "past_due" })
            .where(eq(users.stripeCustomerId, invoice.customer as string));
        }
        break;
      }
      default:
        break;
    }
  } catch (err) {
    console.error(`[stripe webhook] failed handling ${event.type}`, err);
    return new NextResponse("Webhook handler error", { status: 500 });
  }

  return NextResponse.json({ received: true });
}
