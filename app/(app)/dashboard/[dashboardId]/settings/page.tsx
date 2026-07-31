import { notFound, redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/session";
import { getDashboardDetail } from "@/lib/dashboards";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { RenameDashboardForm } from "@/components/dashboard/RenameDashboardForm";
import { RemapColumnsForm } from "@/components/dashboard/RemapColumnsForm";
import { ShareDialog } from "@/components/dashboard/ShareDialog";
import { DeleteDashboardButton } from "@/components/dashboard/DeleteDashboardButton";
import { CsvUploadWizard } from "@/components/dashboard/CsvUploadWizard";
import type { ColumnMapping, CsvRow } from "@/lib/csv/types";

export default async function DashboardSettingsPage({
  params,
}: {
  params: Promise<{ dashboardId: string }>;
}) {
  const { dashboardId } = await params;
  const user = await getCurrentUser();
  if (!user) redirect("/auth/sign-in");
  const detail = await getDashboardDetail(user.id, dashboardId);
  if (!detail) notFound();

  const { dashboard, dataSource } = detail;
  const rows = (dataSource?.rawData as CsvRow[]) ?? [];
  const columns = dataSource ? Object.keys(rows[0] ?? {}) : [];
  const mapping = (dataSource?.columnMapping as ColumnMapping) ?? {
    dateColumn: null,
    valueColumns: [],
    categoryColumn: null,
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight">Dashboard settings</h1>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Name</CardTitle>
        </CardHeader>
        <CardContent>
          <RenameDashboardForm dashboardId={dashboardId} initialName={dashboard.name} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">{dataSource ? "Replace data" : "Upload data"}</CardTitle>
          <CardDescription>Upload a new CSV to refresh this dashboard.</CardDescription>
        </CardHeader>
        <CardContent>
          <CsvUploadWizard existingDashboardId={dashboardId} />
        </CardContent>
      </Card>

      {dataSource && columns.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Column mapping</CardTitle>
            <CardDescription>Remap columns without re-uploading.</CardDescription>
          </CardHeader>
          <CardContent>
            <RemapColumnsForm dashboardId={dashboardId} columns={columns} initialMapping={mapping} />
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Share</CardTitle>
          <CardDescription>Anyone with the link can view a read-only snapshot - no login required.</CardDescription>
        </CardHeader>
        <CardContent>
          <ShareDialog
            dashboardId={dashboardId}
            shareEnabled={dashboard.shareEnabled}
            shareToken={dashboard.shareToken}
          />
        </CardContent>
      </Card>

      <Card className="border-destructive/30">
        <CardHeader>
          <CardTitle className="text-base text-destructive">Danger zone</CardTitle>
        </CardHeader>
        <CardContent>
          <DeleteDashboardButton dashboardId={dashboardId} />
        </CardContent>
      </Card>
    </div>
  );
}
