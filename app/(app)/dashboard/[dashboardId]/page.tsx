import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Settings } from "lucide-react";
import { getCurrentUser } from "@/lib/auth/server";
import { getDashboardDetail } from "@/lib/dashboards";
import { Button } from "@/components/ui/button";
import { AiInsightPanel } from "@/components/dashboard/AiInsightPanel";
import { DashboardGrid } from "@/components/dashboard/DashboardGrid";
import type { CsvRow } from "@/lib/csv/types";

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
  const rows = (dataSource?.rawData as CsvRow[]) ?? [];
  const columns = dataSource ? Object.keys(rows[0] ?? {}) : [];

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold tracking-tight">{dashboard.name}</h1>
        <Button
          variant="outline"
          size="sm"
          nativeButton={false}
          render={
            <Link href={`/dashboard/${dashboardId}/settings`}>
              <Settings className="size-4" />
              Settings
            </Link>
          }
        />
      </div>

      {!dataSource ? (
        <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed py-16 text-center">
          <p className="text-sm text-muted-foreground">This dashboard has no data yet.</p>
          <Button nativeButton={false} render={<Link href={`/dashboard/${dashboardId}/settings`}>Upload a CSV</Link>} />
        </div>
      ) : (
        <>
          <AiInsightPanel
            dashboardId={dashboardId}
            initialText={latestSummary?.summaryText ?? null}
            initialIsFallback={latestSummary?.isFallback ?? false}
          />
          <DashboardGrid dashboardId={dashboardId} charts={charts} rows={rows} columns={columns} />
        </>
      )}
    </div>
  );
}
