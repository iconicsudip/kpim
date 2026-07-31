import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { getCurrentUser } from "@/lib/auth/server";
import { ensureUserProfile } from "@/lib/users";
import { getStripe } from "@/lib/stripe/client";
import { AppError, toErrorResponse } from "@/lib/errors";

export async function POST() {
  try {
    const user = await getCurrentUser();
    if (!user) throw new AppError("Please log in.", 401);

    const profile = await ensureUserProfile({ id: user.id, email: user.email });

    const stripe = getStripe();
    let customerId = profile.stripeCustomerId ?? undefined;
    if (!customerId) {
      const customer = await stripe.customers.create({
        email: user.email,
        metadata: { neon_auth_user_id: user.id },
      });
      customerId = customer.id;
      await db.update(users).set({ stripeCustomerId: customerId }).where(eq(users.id, user.id));
    }

    if (!process.env.STRIPE_PRICE_ID) {
      throw new AppError("Billing is not configured yet (missing STRIPE_PRICE_ID).", 500);
    }

    const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      customer: customerId,
      line_items: [{ price: process.env.STRIPE_PRICE_ID, quantity: 1 }],
      subscription_data: { trial_period_days: 14 },
      success_url: `${appUrl}/billing?checkout=success`,
      cancel_url: `${appUrl}/billing?checkout=cancelled`,
    });

    return NextResponse.json({ url: session.url });
  } catch (error) {
    const { message, status } = toErrorResponse(error);
    return NextResponse.json({ error: message }, { status });
  }
}
