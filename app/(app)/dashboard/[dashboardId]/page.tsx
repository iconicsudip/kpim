import { notFound, redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/session";
import { getDashboardDetail } from "@/lib/dashboards";
import { DashboardDetailView } from "@/components/dashboard/DashboardDetailView";

export default async function DashboardDetailPage({
  params,
}: {
  params: Promise<{ dashboardId: string }>;
}) {
  const { dashboardId } = await params;
  const user = await getCurrentUser();
  if (!user) redirect("/auth/sign-in");
  const detail = await getDashboardDetail(user.id, dashboardId);
  if (!detail) notFound();

  const { dashboard, dataSource, charts, latestSummary } = detail;

  return (
    <div className="w-full">
      <DashboardDetailView
        dashboardId={dashboardId}
        dashboard={{
          id: dashboard.id,
          name: dashboard.name,
          shareEnabled: dashboard.shareEnabled,
          shareToken: dashboard.shareToken,
        }}
        dataSource={dataSource}
        charts={charts}
        latestSummary={latestSummary}
        subscriptionStatus={user.subscriptionStatus}
        trialEndsAt={user.trialEndsAt}
        cancelAtPeriodEnd={user.cancelAtPeriodEnd}
        currentPeriodEnd={user.currentPeriodEnd}
      />
    </div>
  );
}
