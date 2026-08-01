"use client";

import { useRouter } from "next/navigation";
import { Database, Share2, Upload, Shield } from "lucide-react";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Modal } from "antd";
import { ShareDialog } from "./ShareDialog";
import { CsvUploadWizard } from "./CsvUploadWizard";
import { ChartBuilderPanel } from "./ChartBuilderPanel";
import { DashboardSettingsDrawer } from "./DashboardSettingsDrawer";
import { BillingModal } from "@/components/billing/BillingModal";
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

export function DashboardTopBar({
  dashboardId,
  dashboardName,
  hasData,
  sourceType,
  shareEnabled,
  shareToken,
  subscriptionStatus,
  trialEndsAt,
  cancelAtPeriodEnd,
  currentPeriodEnd,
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
  trialEndsAt: Date | null;
  cancelAtPeriodEnd: boolean;
  currentPeriodEnd: Date | null;
  columns?: string[];
  rows?: CsvRow[];
  columnMapping?: ColumnMapping;
}) {
  const router = useRouter();
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [isShareOpen, setIsShareOpen] = useState(false);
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
          </>
        )}

        {/* Upload CSV Modal */}
        <Button 
          variant="outline" 
          size="sm" 
          className="gap-1.5 border-border/50 bg-card hover:bg-muted text-xs"
          onClick={() => setIsUploadOpen(true)}
        >
          <Upload className="size-3.5" />
          Upload CSV
        </Button>
                  <Modal
            open={isUploadOpen}
            onCancel={() => setIsUploadOpen(false)}
            footer={null}
            width={1024}
            centered
            className="!w-[95vw] sm:!w-[90vw] md:!w-[80vw]"
            styles={{
              container: { backgroundColor: "#090a16", border: "1px solid rgba(255,255,255,0.1)", padding: 0 },
              body: { maxHeight: "calc(100vh - 200px)", overflowY: "auto", overflowX: "hidden" }
            }}
            title={
              <div className="flex items-center gap-2 text-white px-6 pt-6 pb-2">
                <Upload className="size-4.5 text-indigo-400" />
                <div>
                  <div className="text-lg font-semibold">Upload CSV Dataset</div>
                  <div className="text-muted-foreground text-xs font-normal mt-1">Upload a spreadsheet (.csv or .xlsx) to build or refresh your dashboard.</div>
                </div>
              </div>
            }
          >
            <div className="px-6 pb-6">
              <CsvUploadWizard existingDashboardId={dashboardId} />
            </div>
          </Modal>
        
        {/* Share Dialog */}
        {hasData && (
          <>
            {subscriptionStatus === "trialing" ? (
              <BillingModal
                status={subscriptionStatus as any}
                trialEndsAt={trialEndsAt}
                cancelAtPeriodEnd={cancelAtPeriodEnd}
                currentPeriodEnd={currentPeriodEnd}
                trigger={
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="gap-1.5 border-border/50 bg-card hover:bg-muted text-xs"
                  >
                    <Share2 className="size-3.5" />
                    Share
                  </Button>
                }
              />
            ) : (
              <Button 
                variant="outline" 
                size="sm" 
                className="gap-1.5 border-border/50 bg-card hover:bg-muted text-xs"
                onClick={() => setIsShareOpen(true)}
              >
                <Share2 className="size-3.5" />
                Share
              </Button>
            )}
                          <Modal
                open={isShareOpen}
                onCancel={() => setIsShareOpen(false)}
                footer={null}
                centered
                className="!w-[95vw] sm:!w-[512px]"
                styles={{
                  container: { backgroundColor: "#090a16", border: "1px solid rgba(255,255,255,0.1)", padding: 0 },
                  body: { maxHeight: "calc(100vh - 200px)", overflowY: "auto", overflowX: "hidden" }
                }}
                title={
                  <div className="flex items-center gap-2 text-white px-6 pt-6 pb-2">
                    <Share2 className="size-4.5 text-indigo-400" />
                    <div>
                      <div className="text-lg font-semibold">Share this dashboard</div>
                      <div className="text-muted-foreground text-xs font-normal mt-1">Anyone with the link can view a read-only snapshot - no login required.</div>
                    </div>
                  </div>
                }
              >
                <div className="px-6 pb-6">
                  <ShareDialog dashboardId={dashboardId} shareEnabled={shareEnabled} shareToken={shareToken} />
                </div>
              </Modal>
                      </>
        )}

        {/* Plan badge - opens billing modal without leaving page */}
        <BillingModal
          status={subscriptionStatus}
          trialEndsAt={trialEndsAt}
          cancelAtPeriodEnd={cancelAtPeriodEnd}
          currentPeriodEnd={currentPeriodEnd}
          trigger={
            <button
              className={`flex items-center gap-1.5 h-8 px-3 rounded-md font-bold hover:brightness-125 transition-all text-xs shadow-sm border cursor-pointer ${planBadge.className}`}
            >
              <Shield className="size-3.5" />
              {planBadge.label}
            </button>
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
