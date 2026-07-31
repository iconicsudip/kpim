import { redirect } from "next/navigation";
import { Check } from "lucide-react";
import { getCurrentUser } from "@/lib/auth/server";
import { ensureUserProfile } from "@/lib/users";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { SubscriptionStatusBadge } from "@/components/billing/SubscriptionStatusBadge";
import { UpgradeButton } from "@/components/billing/UpgradeButton";
import { ManageBillingButton } from "@/components/billing/ManageBillingButton";

const FEATURES = [
  "Unlimited CSV dashboards",
  "AI-generated insight summaries",
  "Shareable read-only dashboard links",
  "Unlimited chart customization",
];

export default async function BillingPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/auth/sign-in");
  const profile = await ensureUserProfile({ id: user.id, email: user.email });
  const status = profile.subscriptionStatus;

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Billing</h1>
        <p className="text-sm text-muted-foreground">Manage your subscription.</p>
      </div>

      <Card>
        <CardHeader className="flex-row items-center justify-between space-y-0">
          <div>
            <CardTitle className="text-base">Current plan</CardTitle>
            <CardDescription>
              {status === "active" ? "Pro - $29/month" : "14-day free trial"}
            </CardDescription>
          </div>
          <SubscriptionStatusBadge status={status} trialEndsAt={profile.trialEndsAt} />
        </CardHeader>
        <CardContent className="space-y-4">
          <ul className="space-y-2 text-sm">
            {FEATURES.map((f) => (
              <li key={f} className="flex items-center gap-2">
                <Check className="size-4 text-emerald-600" />
                {f}
              </li>
            ))}
          </ul>

          {status === "active" ? (
            <ManageBillingButton />
          ) : (
            <div className="space-y-2">
              <UpgradeButton label={status === "past_due" ? "Update payment method" : "Upgrade to Pro - $29/mo"} />
              {status === "past_due" && (
                <p className="text-xs text-destructive">
                  Your last payment failed. Access continues until your current period ends, but update your
                  payment method to avoid losing access.
                </p>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
