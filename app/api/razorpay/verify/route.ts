import { z } from "zod";
import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
// Not a static on the Razorpay class in this SDK version - only
// validateWebhookSignature is; this one is a plain named export.
import { validatePaymentVerification } from "razorpay/dist/utils/razorpay-utils";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { getCurrentUser } from "@/lib/auth/session";
import { AppError, toErrorResponse } from "@/lib/errors";

const bodySchema = z.object({
  razorpay_payment_id: z.string(),
  razorpay_subscription_id: z.string(),
  razorpay_signature: z.string(),
});

// Gives the client immediate feedback right after Checkout succeeds - the
// webhook (app/api/razorpay/webhook/route.ts) remains the source of truth
// for subscription status and is what actually unlocks paid features.
export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) throw new AppError("Please log in.", 401);

    const body = bodySchema.parse(await request.json());

    const secret = process.env.RAZORPAY_KEY_SECRET;
    if (!secret) throw new AppError("Billing is not configured yet.", 500);

    const valid = validatePaymentVerification(
      { payment_id: body.razorpay_payment_id, subscription_id: body.razorpay_subscription_id },
      body.razorpay_signature,
      secret,
    );
    if (!valid) throw new AppError("Could not verify payment.", 400);

    await db
      .update(users)
      .set({ subscriptionStatus: "active" })
      .where(eq(users.id, user.id));

    return NextResponse.json({ ok: true });
  } catch (error) {
    const { message, status } = toErrorResponse(error);
    return NextResponse.json({ error: message }, { status });
  }
}
