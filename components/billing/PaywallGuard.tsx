"use client";

import { BillingModal } from "@/components/billing/BillingModal";

export function PaywallGuard({ 
  children, 
  status, 
  trialEndsAt, 
  cancelAtPeriodEnd, 
  currentPeriodEnd 
}: { 
  children: React.ReactNode;
  status: string;
  trialEndsAt: Date | null;
  cancelAtPeriodEnd: boolean;
  currentPeriodEnd: Date | null;
}) {
  const isPastDue = status === "past_due";
  const daysLeft = trialEndsAt ? Math.max(0, Math.ceil((new Date(trialEndsAt).getTime() - Date.now()) / (1000 * 60 * 60 * 24))) : null;
  
  const isTrialEnded = status === "trialing" && daysLeft !== null && daysLeft <= 0;
  
  const locked = isPastDue || isTrialEnded;

  if (locked) {
    return (
      <div className="relative w-full h-full overflow-hidden">
        <div className="absolute inset-0 blur-md bg-background/50 pointer-events-none z-10" />
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/40 backdrop-blur-sm">
          {/* We pass forceOpen to the BillingModal so it mounts open and cannot be closed */}
          <BillingModal 
            trigger={<div/>} 
            status={status as any} 
            trialEndsAt={trialEndsAt} 
            cancelAtPeriodEnd={cancelAtPeriodEnd} 
            currentPeriodEnd={currentPeriodEnd} 
            forceOpen={true}
          />
        </div>
        <div className="opacity-50 pointer-events-none">
          {children}
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
