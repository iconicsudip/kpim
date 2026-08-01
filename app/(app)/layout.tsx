import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/session";
import { listDashboardsForUser } from "@/lib/dashboards";
import { AppSidebar } from "@/components/layout/AppSidebar";
import { DashboardContextSidebar } from "@/components/layout/DashboardContextSidebar";
import { MobileNav } from "@/components/layout/MobileNav";
import { PaymentFailedBanner } from "@/components/billing/PaymentFailedBanner";
import { PaywallGuard } from "@/components/billing/PaywallGuard";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  // proxy.ts already redirects unauthenticated requests away from these
  // routes - this is a belt-and-suspenders check for direct RSC renders.
  if (!user) redirect("/auth/sign-in");

  const dashboards = await listDashboardsForUser(user.id);

  const dashboardList = dashboards.map((d) => ({
    id: d.id,
    name: d.name,
    shareEnabled: d.shareEnabled,
    shareToken: d.shareToken,
  }));

  return (
    <div className="flex h-svh overflow-hidden">
      <AppSidebar
        email={user.email}
        status={user.subscriptionStatus}
        trialEndsAt={user.trialEndsAt}
        cancelAtPeriodEnd={user.cancelAtPeriodEnd}
        currentPeriodEnd={user.currentPeriodEnd}
        aiUsageCount={user.aiUsageCount}
        dashboards={dashboardList}
      />
      <DashboardContextSidebar dashboards={dashboardList} />
      <div className="flex h-svh flex-1 flex-col overflow-hidden">
        <PaywallGuard 
          status={user.subscriptionStatus}
          trialEndsAt={user.trialEndsAt}
          cancelAtPeriodEnd={user.cancelAtPeriodEnd}
          currentPeriodEnd={user.currentPeriodEnd}
        >
          <MobileNav />
          {user.subscriptionStatus === "past_due" && <PaymentFailedBanner />}
          <main className="flex-1 overflow-y-auto p-3 md:p-4">{children}</main>
        </PaywallGuard>
      </div>
    </div>
  );
}

