import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { AppError, toErrorResponse } from "@/lib/errors";
import { getPayPalAccessToken } from "@/lib/paypal/client";

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) throw new AppError("Please log in.", 401);

    const body = await req.json().catch(() => ({}));
    const requestedPlan = body.plan === "starter" ? "starter" : "pro";
    
    // Support legacy PAYPAL_PLAN_ID if only one is configured, otherwise use the specific plan ID
    const planId = requestedPlan === "starter"
      ? (process.env.PAYPAL_STARTER_PLAN_ID || process.env.PAYPAL_PLAN_ID)
      : (process.env.PAYPAL_PRO_PLAN_ID || process.env.PAYPAL_PLAN_ID);

    if (!planId) throw new AppError(`PayPal billing (${requestedPlan} plan) is not configured yet.`, 500);

    const origin = req.headers.get("origin") || process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

    const { accessToken, baseUrl } = await getPayPalAccessToken();

    const response = await fetch(`${baseUrl}/v1/billing/subscriptions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${accessToken}`,
      },
      body: JSON.stringify({
        plan_id: planId,
        subscriber: {
          email_address: user.email,
        },
        custom_id: user.id, // We'll use this in webhooks to map back to the user
        application_context: {
          brand_name: "KPim",
          locale: "en-US",
          shipping_preference: "NO_SHIPPING",
          user_action: "SUBSCRIBE_NOW",
          payment_method: {
            payer_selected: "PAYPAL",
            payee_preferred: "IMMEDIATE_PAYMENT_REQUIRED",
          },
          return_url: `${origin}/dashboard?checkout=success`,
          cancel_url: `${origin}/dashboard?checkout=canceled`,
        }
      }),
    });

    const data = await response.json();
    if (!response.ok) {
      console.error("PayPal Subscription Create Error:", data);
      throw new AppError("Failed to create PayPal subscription.", 500);
    }

    if (!data.id) {
      throw new AppError("Invalid response from PayPal: missing subscription ID.", 500);
    }

    return NextResponse.json({ subscriptionId: data.id });
  } catch (error) {
    const { message, status } = toErrorResponse(error);
    return NextResponse.json({ error: message }, { status });
  }
}
