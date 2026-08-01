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

export const TRIAL_AI_LIMIT = 50;

export interface AccessState {
  userId: string;
  status: SubscriptionStatus;
  trialEndsAt: Date | null;
  hasWriteAccess: boolean;
  aiUsageCount: number;
  canUseAI: boolean;
}

/** Read-only check used by UI (billing badge, upgrade banners) - never throws. */
export async function getAccessState(): Promise<AccessState | null> {
  const user = await getCurrentUser();
  if (!user) return null;

  const stillTrialing = user.subscriptionStatus === "trialing" && user.trialEndsAt > new Date();
  const hasWriteAccess = user.subscriptionStatus === "active" || stillTrialing;

  return {
    userId: user.id,
    status: user.subscriptionStatus,
    trialEndsAt: user.trialEndsAt,
    hasWriteAccess,
    aiUsageCount: user.aiUsageCount,
    canUseAI: user.subscriptionStatus === "active" || (hasWriteAccess && user.aiUsageCount < TRIAL_AI_LIMIT),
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

/** Gate for AI specific routes (chat, summaries). Checks aiUsageCount. Throws AppError(402) when blocked. */
export async function requireAIAccess(): Promise<string> {
  const access = await getAccessState();
  if (!access) throw new AppError("Please log in.", 401);
  if (!access.canUseAI) {
    throw new AppError(
      "You've reached your trial AI generation limit. Upgrade to continue using AI.",
      402,
    );
  }
  return access.userId;
}
