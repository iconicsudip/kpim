import { redirect } from "next/navigation";
import { Check } from "lucide-react";
import { getCurrentUser } from "@/lib/auth/session";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { SubscriptionStatusBadge } from "@/components/billing/SubscriptionStatusBadge";
import { UpgradeButton } from "@/components/billing/UpgradeButton";
import { ManageSubscriptionPanel } from "@/components/billing/ManageSubscriptionPanel";

const FEATURES = [
  "Unlimited CSV dashboards",
  "AI-generated insight summaries",
  "Shareable read-only dashboard links",
  "Unlimited chart customization",
];

const PRO_PLAN_AMOUNT_INR = process.env.PRO_PLAN_AMOUNT_INR ?? "1499";

export default async function BillingPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/auth/sign-in");
  const status = user.subscriptionStatus;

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
              {status === "active" ? `Pro - ₹${PRO_PLAN_AMOUNT_INR}/month` : "14-day free trial"}
            </CardDescription>
          </div>
          <SubscriptionStatusBadge status={status} trialEndsAt={user.trialEndsAt} />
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
            <ManageSubscriptionPanel cancelAtPeriodEnd={user.cancelAtPeriodEnd} currentPeriodEnd={user.currentPeriodEnd} />
          ) : (
            <div className="space-y-2">
              <UpgradeButton
                label={status === "past_due" ? "Update payment method" : `Upgrade to Pro - ₹${PRO_PLAN_AMOUNT_INR}/mo`}
              />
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
