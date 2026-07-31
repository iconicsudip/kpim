import "server-only";
import type { SubscriptionStatus } from "@/lib/db/schema";
import { getCurrentUser } from "@/lib/auth/session";
import { AppError } from "@/lib/errors";

// Razorpay subscription statuses: created, authenticated, active, pending,
// halted, cancelled, completed, expired, paused.
export function mapRazorpayStatus(status: string): SubscriptionStatus {
  switch (status) {
    case "active":
      return "active";
    case "created":
    case "authenticated":
      return "trialing";
    case "pending":
    case "halted":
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

  const stillTrialing = user.subscriptionStatus === "trialing" && user.trialEndsAt > new Date();

  return {
    userId: user.id,
    status: user.subscriptionStatus,
    trialEndsAt: user.trialEndsAt,
    hasWriteAccess: user.subscriptionStatus === "active" || stillTrialing,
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
