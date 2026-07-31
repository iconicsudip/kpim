"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

// Razorpay has no hosted billing-portal equivalent to Stripe's, so this is
// a small self-serve panel instead of a redirect-to-portal button.
export function ManageSubscriptionPanel({
  cancelAtPeriodEnd,
  currentPeriodEnd,
}: {
  cancelAtPeriodEnd: boolean;
  currentPeriodEnd: Date | null;
}) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleCancel() {
    setLoading(true);
    try {
      const res = await fetch("/api/razorpay/subscription", { method: "DELETE" });
      const body = await res.json();
      if (!res.ok) throw new Error(body.error ?? "Could not cancel subscription.");
      toast.success("Subscription will end at the current period's close");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
      setConfirming(false);
    }
  }

  if (cancelAtPeriodEnd) {
    return (
      <p className="text-sm text-muted-foreground">
        Your subscription is set to cancel{currentPeriodEnd ? ` on ${currentPeriodEnd.toLocaleDateString()}` : ""}. You&apos;ll
        keep access until then.
      </p>
    );
  }

  if (!confirming) {
    return (
      <Button variant="outline" className="text-destructive" onClick={() => setConfirming(true)}>
        Cancel subscription
      </Button>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <span className="text-sm text-muted-foreground">Cancel at the end of the current billing period?</span>
      <Button variant="destructive" size="sm" onClick={handleCancel} disabled={loading}>
        {loading && <Loader2 className="size-4 animate-spin" />}
        Yes, cancel
      </Button>
      <Button variant="ghost" size="sm" onClick={() => setConfirming(false)}>
        Never mind
      </Button>
    </div>
  );
}
