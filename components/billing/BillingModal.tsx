"use client";

import { useState } from "react";
import { CreditCard, Check, Zap, Shield } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { UpgradeButton } from "@/components/billing/UpgradeButton";
import { ManageSubscriptionPanel } from "@/components/billing/ManageSubscriptionPanel";
import type { SubscriptionStatus } from "@/lib/db/schema";
import { cn } from "@/lib/utils";

const FEATURES = [
  "Unlimited CSV dashboards",
  "AI-generated insight summaries",
  "Shareable read-only dashboard links",
  "Unlimited chart customization",
];

const PRO_FEATURES = [
  "Unlimited Dashboards",
  "Unlimited AI Summaries",
  "AI Chart Auto-Selection Engine",
  "Future Integrations & Sync",
];

function daysLeft(trialEndsAt: Date | null): number | null {
  if (!trialEndsAt) return null;
  return Math.max(0, Math.ceil((trialEndsAt.getTime() - Date.now()) / (1000 * 60 * 60 * 24)));
}

export function BillingModal({
  trigger,
  status,
  trialEndsAt,
  cancelAtPeriodEnd,
  currentPeriodEnd,
}: {
  trigger: React.ReactElement;
  status: SubscriptionStatus;
  trialEndsAt: Date | null;
  cancelAtPeriodEnd: boolean;
  currentPeriodEnd: Date | null;
}) {
  const [open, setOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<"starter" | "pro">("pro");
  const left = daysLeft(trialEndsAt);
  const isActive = status === "active";

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={trigger} />
      <DialogContent
        showCloseButton
        className="bg-[#090a16] border border-indigo-500/15 sm:max-w-lg max-h-[90vh] overflow-y-auto"
      >
        <DialogHeader className="pb-2">
          <DialogTitle className="text-white flex items-center gap-2">
            <CreditCard className="size-4.5 text-indigo-400" />
            Subscription & Billing
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            Manage your subscription plan or upgrade to unlock unlimited dashboards and instant AI updates.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 pt-2">
          {/* Current Status Banner */}
          <div className="flex items-center justify-between rounded-xl border border-indigo-500/15 bg-indigo-500/5 px-4 py-3">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-indigo-400/70">
                Current Active Status
              </p>
              <p className="mt-0.5 text-sm font-semibold text-white">
                {isActive
                  ? "Pro Plan (Active)"
                  : status === "past_due"
                  ? "Payment Issue"
                  : left !== null
                  ? `14-Day Free Trial (${left} day${left !== 1 ? "s" : ""} remaining)`
                  : "Free Trial"}
              </p>
            </div>
            {status === "trialing" && (
              <div className="text-right">
                <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                  Trial Progress
                </p>
                <p className="mt-0.5 text-sm font-semibold text-white">
                  {left !== null ? `${14 - left} / 14 days` : "—"}
                </p>
              </div>
            )}
            {isActive && (
              <span className="rounded-full bg-emerald-500/15 border border-emerald-500/25 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-400">
                Active
              </span>
            )}
          </div>

          {isActive ? (
            /* Active Pro — show feature list + cancel */
            <div className="space-y-4">
              <div className="rounded-xl border border-indigo-500/20 bg-indigo-500/5 p-4 space-y-2">
                <p className="text-sm font-semibold text-white">Pro Plan — All features included</p>
                <ul className="space-y-1.5">
                  {FEATURES.map((f) => (
                    <li key={f} className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Check className="size-3.5 text-emerald-500 shrink-0" />
                      {f}
                    </li>
                  ))}
                </ul>
              </div>
              <ManageSubscriptionPanel
                cancelAtPeriodEnd={cancelAtPeriodEnd}
                currentPeriodEnd={currentPeriodEnd}
              />
            </div>
          ) : (
            /* Trial / past_due — show selectable plan cards */
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                {/* Starter Plan */}
                <button
                  type="button"
                  onClick={() => setSelectedPlan("starter")}
                  className={cn(
                    "relative rounded-xl border p-4 space-y-3 text-left transition-all duration-200 cursor-pointer group",
                    selectedPlan === "starter"
                      ? "border-indigo-400/60 bg-indigo-500/10 ring-2 ring-indigo-400/30 shadow-lg shadow-indigo-500/10"
                      : "border-border/30 bg-card/40 hover:border-indigo-500/30 hover:bg-indigo-500/5"
                  )}
                >
                  {selectedPlan === "starter" && (
                    <span className="absolute top-2.5 right-2.5 flex size-4 items-center justify-center rounded-full bg-indigo-500">
                      <Check className="size-2.5 text-white" strokeWidth={3} />
                    </span>
                  )}
                  <div>
                    <p className="text-sm font-bold text-white">Starter Plan</p>
                    <p className="text-xs text-muted-foreground mt-0.5">Perfect for individual builders</p>
                    <p className="text-lg font-bold text-white mt-2">
                      ₹799<span className="text-xs font-normal text-muted-foreground">/mo</span>
                    </p>
                  </div>
                  <ul className="space-y-1.5">
                    {["Up to 5 CSV Dashboards", "50 AI Summaries / mo", "Shareable Read-Only Links"].map((f) => (
                      <li key={f} className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                        <Check className="size-3 text-emerald-500 shrink-0" />
                        {f}
                      </li>
                    ))}
                  </ul>
                </button>

                {/* Pro Plan */}
                <button
                  type="button"
                  onClick={() => setSelectedPlan("pro")}
                  className={cn(
                    "relative rounded-xl border p-4 space-y-3 text-left transition-all duration-200 cursor-pointer group",
                    selectedPlan === "pro"
                      ? "border-indigo-400/80 bg-indigo-500/12 ring-2 ring-indigo-400/40 shadow-xl shadow-indigo-500/15"
                      : "border-indigo-500/30 bg-indigo-500/5 hover:border-indigo-400/60 hover:bg-indigo-500/10"
                  )}
                >
                  <div className="absolute -top-2.5 right-3">
                    <span className="rounded-full bg-indigo-500 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-white shadow-sm shadow-indigo-500/40">
                      Most Popular
                    </span>
                  </div>
                  {selectedPlan === "pro" && (
                    <span className="absolute top-2.5 right-2.5 flex size-4 items-center justify-center rounded-full bg-indigo-500 mt-3">
                      <Check className="size-2.5 text-white" strokeWidth={3} />
                    </span>
                  )}
                  <div>
                    <p className="text-sm font-bold text-white flex items-center gap-1">
                      Pro Plan <Zap className="size-3.5 text-amber-400 fill-amber-400/20" />
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">For teams and growing businesses</p>
                    <p className="text-lg font-bold text-white mt-2">
                      ₹1499<span className="text-xs font-normal text-muted-foreground">/mo</span>
                    </p>
                  </div>
                  <ul className="space-y-1.5">
                    {PRO_FEATURES.map((f) => (
                      <li key={f} className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                        <Check className="size-3 text-emerald-500 shrink-0" />
                        {f}
                      </li>
                    ))}
                  </ul>
                </button>
              </div>

              {status === "past_due" && (
                <p className="text-xs text-destructive border border-destructive/20 bg-destructive/5 rounded-lg px-3 py-2">
                  Your last payment failed. Access continues until your current period ends — update your payment method to avoid losing access.
                </p>
              )}

              <UpgradeButton
                label={
                  status === "past_due"
                    ? "Update payment method"
                    : selectedPlan === "starter"
                    ? "Subscribe to Starter (₹799/mo)"
                    : "Subscribe to PRO (₹1499/mo)"
                }
              />

              <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
                <Shield className="size-3 shrink-0" />
                Secured via Razorpay Checkout · Cancel anytime
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

