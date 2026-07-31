"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Database, Share2, Upload, Shield } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { ShareDialog } from "./ShareDialog";
import { CsvUploadWizard } from "./CsvUploadWizard";
import { ChartBuilderPanel } from "./ChartBuilderPanel";
import { AiChatDrawer } from "./AiChatDrawer";
import { DashboardSettingsDrawer } from "./DashboardSettingsDrawer";
import type { CsvRow, ColumnMapping } from "@/lib/csv/types";

const PLAN_BADGE: Record<
  "trialing" | "active" | "past_due" | "canceled",
  { label: string; className: string }
> = {
  trialing: { label: "PRO TRIAL", className: "border-amber-500/30 text-amber-400 bg-amber-500/5 shadow-amber-500/5" },
  active: { label: "PRO", className: "border-emerald-500/30 text-emerald-400 bg-emerald-500/5 shadow-emerald-500/5" },
  past_due: { label: "PAYMENT DUE", className: "border-destructive/40 text-destructive bg-destructive/5 shadow-destructive/5" },
  canceled: { label: "UPGRADE", className: "border-border text-muted-foreground bg-muted/30 shadow-none" },
};

function buildSuggestedQuestions(columns: string[]): string[] {
  const questions: string[] = [];
  const dateCol = columns.find(c => c.toLowerCase().includes("date") || c.toLowerCase().includes("time"));
  const metricCol = columns.find(c => c.toLowerCase().includes("mrr") || c.toLowerCase().includes("revenue") || c.toLowerCase().includes("spend") || c.toLowerCase().includes("amount") || c.toLowerCase().includes("value"));
  const catCol = columns.find(c => c.toLowerCase().includes("tier") || c.toLowerCase().includes("plan") || c.toLowerCase().includes("category") || c.toLowerCase().includes("region"));

  if (metricCol) questions.push(`What is driving the total ${metricCol}?`);
  if (catCol && metricCol) {
    questions.push(`Which ${catCol} has the highest ${metricCol}?`);
  }
  if (dateCol && metricCol) {
    questions.push(`How has ${metricCol} trended over time?`);
  }
  if (questions.length === 0) {
    if (columns[0]) questions.push(`Summarize the ${columns[0]} metrics.`);
    questions.push("Summarize key trends in this data.");
  }
  return questions.slice(0, 3);
}

export function DashboardTopBar({
  dashboardId,
  dashboardName,
  hasData,
  sourceType,
  shareEnabled,
  shareToken,
  subscriptionStatus,
  columns,
  rows,
  columnMapping,
}: {
  dashboardId: string;
  dashboardName: string;
  hasData: boolean;
  sourceType: string | null;
  shareEnabled: boolean;
  shareToken: string | null;
  subscriptionStatus: "trialing" | "active" | "past_due" | "canceled";
  columns?: string[];
  rows?: CsvRow[];
  columnMapping?: ColumnMapping;
}) {
  const router = useRouter();
  const planBadge = PLAN_BADGE[subscriptionStatus];
  return (
    <div className="sticky top-[-20px] z-20 bg-[#060713]/95 border-b border-indigo-500/15 backdrop-blur-md -mx-3 md:-mx-4 px-3 md:px-4 -mt-3 md:-mt-4 pt-3 md:pt-4 pb-4 shadow-sm shadow-indigo-950/20 flex flex-wrap items-center justify-between gap-4">
      {/* Left: DB Name / Status info */}
      <div className="flex items-center gap-3">
        <div className="flex size-9 items-center justify-center rounded-lg border border-indigo-500/20 bg-indigo-500/10 text-indigo-400">
          <Database className="size-4.5" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold tracking-tight text-white">{dashboardName}</h1>
            {hasData && (
              <Badge variant="secondary" className="bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/20 text-[10px] font-semibold rounded-md">
                Active
              </Badge>
            )}
          </div>
          <p className="text-[11px] text-muted-foreground mt-0.5">
            Source: {sourceType === "csv" ? "CSV Dataset" : (sourceType ?? "No data yet")}
          </p>
        </div>
      </div>

      {/* Right: Actions bar */}
      <div className="flex flex-wrap items-center gap-2">
        {hasData && (
          <>
            {/* Add Chart Button */}
            <ChartBuilderPanel dashboardId={dashboardId} columns={columns ?? []} rows={rows ?? []} onCreated={() => router.refresh()} />

            {/* Chat AI Button */}
            <AiChatDrawer dashboardId={dashboardId} suggestedQuestions={buildSuggestedQuestions(columns ?? [])} />
          </>
        )}

        {/* Upload CSV Modal */}
        <Dialog>
          <DialogTrigger
            render={
              <Button variant="outline" size="sm" className="gap-1.5 border-border/50 bg-card hover:bg-muted text-xs">
                <Upload className="size-3.5" />
                Upload CSV
              </Button>
            }
          />
          <DialogContent className="bg-card border-border max-w-xl sm:max-w-xl">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-white">
                <Upload className="size-4.5 text-indigo-400" />
                Upload CSV Dataset
              </DialogTitle>
              <DialogDescription className="text-muted-foreground text-xs">
                Upload a spreadsheet (.csv) to build or refresh your dashboard.
              </DialogDescription>
            </DialogHeader>
            <CsvUploadWizard existingDashboardId={dashboardId} />
          </DialogContent>
        </Dialog>

        {/* Share Dialog */}
        {hasData && (
          <Dialog>
            <DialogTrigger
              render={
                <Button variant="outline" size="sm" className="gap-1.5 border-border/50 bg-card hover:bg-muted text-xs">
                  <Share2 className="size-3.5" />
                  Share
                </Button>
              }
            />
            <DialogContent className="bg-card border-border">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2 text-white">
                  <Share2 className="size-4.5 text-indigo-400" />
                  Share this dashboard
                </DialogTitle>
                <DialogDescription className="text-muted-foreground text-xs">
                  Anyone with the link can view a read-only snapshot - no login required.
                </DialogDescription>
              </DialogHeader>
              <ShareDialog dashboardId={dashboardId} shareEnabled={shareEnabled} shareToken={shareToken} />
            </DialogContent>
          </Dialog>
        )}

        {/* Plan badge - reflects the account's real subscription status */}
        <Button
          variant="outline"
          size="sm"
          className={`gap-1.5 font-bold hover:brightness-125 text-xs shadow-sm ${planBadge.className}`}
          nativeButton={false}
          render={
            <Link href="/billing">
              <Shield className="size-3.5" />
              {planBadge.label}
            </Link>
          }
        />

        {/* Settings drawer */}
        <DashboardSettingsDrawer
          dashboardId={dashboardId}
          dashboardName={dashboardName}
          shareEnabled={shareEnabled}
          shareToken={shareToken}
          columns={columns ?? []}
          columnMapping={columnMapping ?? { dateColumn: null, valueColumns: [], categoryColumn: null }}
          hasData={hasData}
        />
      </div>
    </div>
  );
}
