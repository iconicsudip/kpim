import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/server";
import { ensureUserProfile } from "@/lib/users";
import { getStripe } from "@/lib/stripe/client";
import { AppError, toErrorResponse } from "@/lib/errors";

export async function POST() {
  try {
    const user = await getCurrentUser();
    if (!user) throw new AppError("Please log in.", 401);

    const profile = await ensureUserProfile({ id: user.id, email: user.email });
    if (!profile.stripeCustomerId) {
      throw new AppError("No billing account found yet. Start a subscription first.", 400);
    }

    const stripe = getStripe();
    const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
    const session = await stripe.billingPortal.sessions.create({
      customer: profile.stripeCustomerId,
      return_url: `${appUrl}/billing`,
    });

    return NextResponse.json({ url: session.url });
  } catch (error) {
    const { message, status } = toErrorResponse(error);
    return NextResponse.json({ error: message }, { status });
  }
}
