"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { DashboardChartCard } from "./DashboardChartCard";
import { AddChartDialog } from "./AddChartDialog";
import { computeChartData } from "@/lib/charts/compute";
import type { ChartConfig, ChartType } from "@/lib/charts/types";
import type { CsvRow } from "@/lib/csv/types";

export interface ChartRecordLike {
  id: string;
  chartType: ChartType;
  config: ChartConfig;
  order: number;
}

export function DashboardGrid({
  dashboardId,
  charts,
  rows,
  columns,
}: {
  dashboardId: string;
  charts: ChartRecordLike[];
  rows: CsvRow[];
  columns: string[];
}) {
  const router = useRouter();
  const sorted = [...charts].sort((a, b) => a.order - b.order);
  const numberCards = sorted.filter((c) => c.chartType === "number_card");
  const otherCharts = sorted.filter((c) => c.chartType !== "number_card");

  async function reorder(chartId: string, direction: -1 | 1) {
    const index = sorted.findIndex((c) => c.id === chartId);
    const swapWith = index + direction;
    if (swapWith < 0 || swapWith >= sorted.length) return;
    const next = [...sorted];
    [next[index], next[swapWith]] = [next[swapWith], next[index]];

    const res = await fetch(`/api/dashboards/${dashboardId}/charts`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ order: next.map((c) => c.id) }),
    });
    if (!res.ok) {
      toast.error("Could not reorder charts.");
      return;
    }
    router.refresh();
  }

  async function remove(chartId: string) {
    const res = await fetch(`/api/dashboards/${dashboardId}/charts/${chartId}`, { method: "DELETE" });
    if (!res.ok) {
      toast.error("Could not remove chart.");
      return;
    }
    toast.success("Chart removed");
    router.refresh();
  }

  if (charts.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed py-16 text-center">
        <p className="text-sm text-muted-foreground">No charts yet.</p>
        <AddChartDialog dashboardId={dashboardId} columns={columns} onCreated={() => router.refresh()} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <AddChartDialog dashboardId={dashboardId} columns={columns} onCreated={() => router.refresh()} />
      </div>

      {numberCards.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {numberCards.map((chart) => {
            const globalIndex = sorted.findIndex((c) => c.id === chart.id);
            const data = computeChartData(chart.chartType, chart.config, rows);
            if (!data) return null;
            return (
              <DashboardChartCard
                key={chart.id}
                title={chart.config.title}
                data={data}
                isNumberCard
                isFirst={globalIndex === 0}
                isLast={globalIndex === sorted.length - 1}
                onMoveUp={() => reorder(chart.id, -1)}
                onMoveDown={() => reorder(chart.id, 1)}
                onRemove={() => remove(chart.id)}
              />
            );
          })}
        </div>
      )}

      {otherCharts.length > 0 && (
        <div className="grid gap-4 lg:grid-cols-2">
          {otherCharts.map((chart) => {
            const globalIndex = sorted.findIndex((c) => c.id === chart.id);
            const data = computeChartData(chart.chartType, chart.config, rows);
            if (!data) return null;
            return (
              <DashboardChartCard
                key={chart.id}
                title={chart.config.title}
                data={data}
                isNumberCard={false}
                isFirst={globalIndex === 0}
                isLast={globalIndex === sorted.length - 1}
                onMoveUp={() => reorder(chart.id, -1)}
                onMoveDown={() => reorder(chart.id, 1)}
                onRemove={() => remove(chart.id)}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
