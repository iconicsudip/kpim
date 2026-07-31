import { Badge } from "@/components/ui/badge";
import type { SubscriptionStatus } from "@/lib/db/schema";

function daysLeft(trialEndsAt: Date | null) {
  if (!trialEndsAt) return null;
  const ms = trialEndsAt.getTime() - Date.now();
  return Math.max(0, Math.ceil(ms / (1000 * 60 * 60 * 24)));
}

export function SubscriptionStatusBadge({
  status,
  trialEndsAt,
}: {
  status: SubscriptionStatus;
  trialEndsAt: Date | null;
}) {
  if (status === "active") {
    return (
      <Badge variant="secondary" className="bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
        Active
      </Badge>
    );
  }
  if (status === "past_due") {
    return <Badge variant="destructive">Payment failed</Badge>;
  }
  if (status === "canceled") {
    return <Badge variant="outline">Canceled</Badge>;
  }
  const left = daysLeft(trialEndsAt);
  return (
    <Badge variant="secondary" className="bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300">
      Trial{left !== null ? ` · ${left}d left` : ""}
    </Badge>
  );
}
