import "server-only";
import type Stripe from "stripe";
import type { SubscriptionStatus } from "@/lib/db/schema";
import { getCurrentUser } from "@/lib/auth/server";
import { ensureUserProfile } from "@/lib/users";
import { AppError } from "@/lib/errors";

export function mapStripeStatus(status: Stripe.Subscription.Status): SubscriptionStatus {
  switch (status) {
    case "active":
      return "active";
    case "trialing":
      return "trialing";
    case "past_due":
    case "unpaid":
      return "past_due";
    default:
      return "canceled";
  }
}

export interface AccessState {
  userId: string;
  status: SubscriptionStatus;
  trialEndsAt: Date | null;
  hasWriteAccess: boolean;
}

/** Read-only check used by UI (billing badge, upgrade banners) - never throws. */
export async function getAccessState(): Promise<AccessState | null> {
  const user = await getCurrentUser();
  if (!user) return null;

  const profile = await ensureUserProfile({ id: user.id, email: user.email });

  const stillTrialing = profile.subscriptionStatus === "trialing" && profile.trialEndsAt > new Date();

  return {
    userId: user.id,
    status: profile.subscriptionStatus,
    trialEndsAt: profile.trialEndsAt,
    hasWriteAccess: profile.subscriptionStatus === "active" || stillTrialing,
  };
}

/** Gate for write routes (create dashboard, upload CSV, regenerate AI summary). Throws AppError(402) when blocked. */
export async function requireActiveSubscription(): Promise<string> {
  const access = await getAccessState();
  if (!access) throw new AppError("Please log in.", 401);
  if (!access.hasWriteAccess) {
    throw new AppError(
      "Your trial has ended. Upgrade to keep creating dashboards and generating AI summaries.",
      402,
    );
  }
  return access.userId;
}
