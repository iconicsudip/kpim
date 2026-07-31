import Link from "next/link";
import { redirect } from "next/navigation";
import { Plus, LayoutDashboard, Rows3 } from "lucide-react";
import { getCurrentUser } from "@/lib/auth/session";
import { listDashboardsForUser } from "@/lib/dashboards";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function DashboardListPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/auth/sign-in");
  const dashboards = await listDashboardsForUser(user.id);

  // This is a single-active-dashboard product during the trial (see the
  // create-dashboard route's plan gate) - land straight on it instead of a
  // list of one. The grid below only ever renders for the zero-dashboards
  // empty state now; it stays multi-dashboard-ready for after upgrade.
  if (dashboards.length > 0) redirect(`/dashboard/${dashboards[0].id}`);

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Your dashboards</h1>
          <p className="text-sm text-muted-foreground">Upload a CSV to spin up a new live dashboard.</p>
        </div>
        <Button
          nativeButton={false}
          render={
            <Link href="/dashboard/new">
              <Plus className="size-4" />
              New dashboard
            </Link>
          }
        />
      </div>

      {dashboards.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center gap-3 py-16 text-center">
            <div className="flex size-12 items-center justify-center rounded-full bg-muted">
              <LayoutDashboard className="size-6 text-muted-foreground" />
            </div>
            <div>
              <p className="font-medium">No dashboards yet</p>
              <p className="text-sm text-muted-foreground">Upload your first CSV to see it come to life.</p>
            </div>
            <Button
              nativeButton={false}
              render={
                <Link href="/dashboard/new">
                  <Plus className="size-4" />
                  Create your first dashboard
                </Link>
              }
            />
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {dashboards.map((d) => (
            <Link key={d.id} href={`/dashboard/${d.id}`}>
              <Card className="h-full transition-shadow hover:shadow-md">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <LayoutDashboard className="size-4 text-muted-foreground" />
                    {d.name}
                  </CardTitle>
                </CardHeader>
                <CardContent className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Rows3 className="size-3.5" />
                  {d.rowCount ?? 0} rows · updated {d.updatedAt.toLocaleDateString()}
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
