import { notFound } from "next/navigation";
import { Sparkles } from "lucide-react";
import { getSnapshotByToken } from "@/lib/share/snapshot";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ChartRenderer } from "@/components/charts/ChartRenderer";

export default async function SharePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const snapshot = await getSnapshotByToken(token);
  if (!snapshot) notFound();

  const numberCards = snapshot.charts.filter((c) => c.chartType === "number_card");
  const otherCharts = snapshot.charts.filter((c) => c.chartType !== "number_card");

  return (
    <div className="min-h-svh bg-muted/20">
      <header className="border-b bg-background px-6 py-4">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <div className="flex items-center gap-2 font-semibold">
            <span className="flex size-6 items-center justify-center rounded-md bg-primary text-primary-foreground text-xs">
              K
            </span>
            {snapshot.dashboardName}
          </div>
          <span className="text-xs text-muted-foreground">Read-only shared view</span>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 p-6">
        {snapshot.aiSummaryText && (
          <div className="rounded-lg border bg-gradient-to-br from-primary/5 to-primary/0 p-4">
            <div className="flex gap-3">
              <div className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10">
                <Sparkles className="size-4 text-primary" />
              </div>
              <div>
                <p className="text-sm font-medium">AI Insight</p>
                <p className="mt-1 text-sm text-muted-foreground">{snapshot.aiSummaryText}</p>
              </div>
            </div>
          </div>
        )}

        {numberCards.length > 0 && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {numberCards.map((chart, i) => (
              <Card key={i}>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">{chart.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <ChartRenderer data={chart.data} />
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {otherCharts.length > 0 && (
          <div className="grid gap-4 lg:grid-cols-2">
            {otherCharts.map((chart, i) => (
              <Card key={i}>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">{chart.title}</CardTitle>
                </CardHeader>
                <CardContent className="h-[300px]">
                  <ChartRenderer data={chart.data} />
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
