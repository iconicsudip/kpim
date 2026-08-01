"use client";

import { useCallback, useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { DashboardChartCard } from "./DashboardChartCard";
import { ChartBuilderPanel } from "./ChartBuilderPanel";
import { isChartConfigured } from "@/lib/charts/compute";
import { cn } from "@/lib/utils";
import type { ChartConfig, ChartType } from "@/lib/charts/types";
import type { CsvRow, ColumnMapping } from "@/lib/csv/types";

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
  columnMapping,
}: {
  dashboardId: string;
  charts: ChartRecordLike[];
  rows: CsvRow[];
  columns: string[];
  columnMapping: ColumnMapping;
}) {
  const router = useRouter();

  // ── Local ordered chart list (derived-state pattern) ──────────────────────
  const [prevCharts, setPrevCharts] = useState<ChartRecordLike[]>(charts);
  const [localCharts, setLocalCharts] = useState<ChartRecordLike[]>(() =>
    [...charts].sort((a, b) => a.order - b.order)
  );
  const [isResizing, setIsResizing] = useState(false);

  if (charts !== prevCharts) {
    setPrevCharts(charts);
    setLocalCharts([...charts].sort((a, b) => a.order - b.order));
  }

  // Lets the stable callbacks below read the latest chart configs (e.g. to
  // build the PATCH body on resize-end) without depending on `localCharts`
  // itself - depending on it would give DashboardChartCard a new onResize
  // reference on every live-resize tick, defeating its memoization.
  const localChartsRef = useRef(localCharts);
  useEffect(() => {
    localChartsRef.current = localCharts;
  }, [localCharts]);

  // ── Drag-to-reorder state ──────────────────────────────────────────────────
  const [dragId, setDragId] = useState<string | null>(null);
  const [overId, setOverId] = useState<string | null>(null);
  const dragIndexRef = useRef<number>(-1);
  const overIndexRef = useRef<number>(-1);
  const isSavingRef = useRef(false);

  function handleDragStart(id: string, index: number) {
    setDragId(id);
    dragIndexRef.current = index;
  }

  function handleDragEnter(id: string, index: number) {
    if (id === dragId) return;
    setOverId(id);
    overIndexRef.current = index;
    // Live reorder preview
    setLocalCharts((prev) => {
      const next = [...prev];
      const from = dragIndexRef.current;
      const to = index;
      if (from === to) return prev;
      const [moved] = next.splice(from, 1);
      next.splice(to, 0, moved);
      dragIndexRef.current = to; // keep ref in sync
      return next;
    });
  }

  function handleDragOver(e: React.DragEvent) {
    e.preventDefault(); // required to allow drop
    e.dataTransfer.dropEffect = "move";
  }

  async function handleDrop() {
    if (isSavingRef.current) return;
    isSavingRef.current = true;
    setDragId(null);
    setOverId(null);

    const newOrder = localCharts.map((c) => c.id);
    try {
      const res = await fetch(`/api/dashboards/${dashboardId}/charts`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ order: newOrder }),
      });
      if (!res.ok) throw new Error("Could not save order.");
      toast.success("Layout saved");
      router.refresh();
    } catch {
      toast.error("Could not save card order.");
      // Revert to server state
      setLocalCharts([...charts].sort((a, b) => a.order - b.order));
    } finally {
      isSavingRef.current = false;
    }
  }

  function handleDragEnd() {
    setDragId(null);
    setOverId(null);
  }

  // ── Resize callbacks ───────────────────────────────────────────────────────
  // useCallback with stable deps only (no localCharts) so DashboardChartCard
  // gets the same onResize/onRemove reference across renders and its
  // React.memo actually bails on unrelated siblings during drag/resize.
  const handleLiveResize = useCallback((chartId: string, w: number, h: number) => {
    setIsResizing(true);
    setLocalCharts((prev) =>
      prev.map((c) => (c.id === chartId ? { ...c, config: { ...c.config, w, h } } : c))
    );
  }, []);

  const handleFinalResize = useCallback(async (chartId: string, w: number, h: number) => {
    setIsResizing(false);
    const currentConfig = localChartsRef.current.find((c) => c.id === chartId)?.config;
    if (!currentConfig) return;
    const updatedConfig = { ...currentConfig, w, h };
    const res = await fetch(`/api/dashboards/${dashboardId}/charts/${chartId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ config: updatedConfig }),
    });
    if (!res.ok) {
      toast.error("Could not save card dimensions.");
      router.refresh();
      return;
    }
    toast.success("Layout saved");
    router.refresh();
  }, [dashboardId, router]);

  const handleResize = useCallback(
    (chartId: string, w: number, h: number, isFinal: boolean) => {
      if (isFinal) handleFinalResize(chartId, w, h);
      else handleLiveResize(chartId, w, h);
    },
    [handleFinalResize, handleLiveResize],
  );

  // ── Remove ─────────────────────────────────────────────────────────────────
  const handleRemove = useCallback(async (chartId: string) => {
    const res = await fetch(`/api/dashboards/${dashboardId}/charts/${chartId}`, { method: "DELETE" });
    if (!res.ok) {
      toast.error("Could not remove chart.");
      return;
    }
    toast.success("Chart removed");
    router.refresh();
  }, [dashboardId, router]);

  // ── Empty state ────────────────────────────────────────────────────────────
  if (charts.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed py-16 text-center">
        <p className="text-sm text-muted-foreground">No charts yet.</p>
        <ChartBuilderPanel dashboardId={dashboardId} columns={columns} rows={rows} onCreated={() => router.refresh()} />
      </div>
    );
  }

  return (
    <div className="space-y-6 relative">
      <div className="flex justify-end">
        <ChartBuilderPanel dashboardId={dashboardId} columns={columns} rows={rows} onCreated={() => router.refresh()} />
      </div>

      <div className="relative min-h-[400px]">
        {/* Visual grid net when resizing */}
        {isResizing && (
          <div className="absolute inset-0 grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 auto-rows-[160px] pointer-events-none z-0">
            {Array.from({ length: 16 }).map((_, i) => (
              <div key={i} className="border border-dashed border-indigo-500/10 rounded-xl bg-indigo-500/[0.005]" />
            ))}
          </div>
        )}

        {/* Grid */}
        <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 auto-rows-[160px] relative z-10">
          {localCharts.map((chart, index) => {
            if (!isChartConfigured(chart.chartType, chart.config)) return null;

            const w = chart.config.w || (chart.chartType === "number_card" ? 1 : 2);
            const h = chart.config.h || (chart.chartType === "number_card" ? 1 : 2);

            const isDragging = dragId === chart.id;
            const isOver = overId === chart.id;

            return (
              <div
                key={chart.id}
                draggable
                onDragStart={() => handleDragStart(chart.id, index)}
                onDragEnter={() => handleDragEnter(chart.id, index)}
                onDragOver={handleDragOver}
                onDrop={handleDrop}
                onDragEnd={handleDragEnd}
                style={{
                  gridColumn: `span ${w}`,
                  gridRow: `span ${h}`,
                }}
                className={cn(
                  "h-full w-full transition-all duration-200 relative",
                  isDragging && "opacity-40 scale-[0.97] z-50",
                  isOver && !isDragging && "ring-2 ring-indigo-400/60 ring-offset-2 ring-offset-background rounded-2xl"
                )}
              >
                {/* Drag handle indicator — shows on hover */}
                <div
                  className={cn(
                    "absolute top-2 left-1/2 -translate-x-1/2 z-20 flex gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity duration-150 pointer-events-none",
                    isDragging && "opacity-100"
                  )}
                  aria-hidden
                >
                  {[0, 1, 2].map((i) => (
                    <div key={i} className="flex flex-col gap-0.5">
                      {[0, 1].map((j) => (
                        <div key={j} className="size-1 rounded-full bg-muted-foreground/40" />
                      ))}
                    </div>
                  ))}
                </div>

                <DashboardChartCard
                  id={chart.id}
                  title={chart.config.title}
                  chartType={chart.chartType}
                  config={chart.config}
                  rows={rows}
                  columnMapping={columnMapping}
                  onRemove={handleRemove}
                  onResize={handleResize}
                />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
