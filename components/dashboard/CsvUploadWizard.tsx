"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2, Sheet, Zap } from "lucide-react";
import { CsvUploadDropzone } from "./CsvUploadDropzone";
import { CsvPreviewTable } from "./CsvPreviewTable";
import { ColumnMappingForm } from "./ColumnMappingForm";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Modal } from "antd";
import { UpgradeButton } from "@/components/billing/UpgradeButton";
import { parseCsvText } from "@/lib/csv/parse";
import { detectColumnTypes, suggestColumnMapping } from "@/lib/csv/detect";
import { MAX_CSV_BYTES } from "@/lib/csv/types";
import type { ColumnDetectionResult, ColumnMapping, ParsedCsv } from "@/lib/csv/types";
import { cn } from "@/lib/utils";

type Step = "select" | "map";
type Source = "file" | "google_sheets";

export function CsvUploadWizard({ existingDashboardId }: { existingDashboardId?: string } = {}) {
  const router = useRouter();
  const [step, setStep] = useState<Step>("select");
  const [source, setSource] = useState<Source>("file");
  const [sheetUrl, setSheetUrl] = useState("");
  const [importingSheet, setImportingSheet] = useState(false);
  const [csvText, setCsvText] = useState<string | null>(null);
  const [parsed, setParsed] = useState<ParsedCsv | null>(null);
  const [detections, setDetections] = useState<ColumnDetectionResult[]>([]);
  const [mapping, setMapping] = useState<ColumnMapping>({ dateColumn: null, valueColumns: [], categoryColumn: null });
  const [dashboardName, setDashboardName] = useState("");
  const [parseError, setParseError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);

  function processCsvText(text: string, suggestedName: string) {
    const result = parseCsvText(text);
    const detected = detectColumnTypes(result.rows, result.columns);
    setCsvText(text);
    setParsed(result);
    setDetections(detected);
    setMapping(suggestColumnMapping(detected));
    setDashboardName(suggestedName);
    setStep("map");
  }

  async function handleFile(selected: File) {
    setParseError(null);
    const name = selected.name.toLowerCase();
    const isExcel = name.endsWith(".xlsx");
    if (!name.endsWith(".csv") && !isExcel) {
      setParseError("Please upload a .csv or .xlsx file.");
      return;
    }
    if (selected.size > MAX_CSV_BYTES) {
      setParseError("That file is larger than the 10MB limit.");
      return;
    }
    const suggestedName = selected.name.replace(/\.(csv|xlsx)$/i, "");
    try {
      if (isExcel) {
        const formData = new FormData();
        formData.append("file", selected);
        const res = await fetch("/api/csv/from-excel", { method: "POST", body: formData });
        const body = await res.json();
        if (!res.ok) throw new Error(body.error ?? "Could not read that file.");
        processCsvText(body.csvText, suggestedName);
      } else {
        const text = await selected.text();
        processCsvText(text, suggestedName);
      }
    } catch (err) {
      setParseError(err instanceof Error ? err.message : "Could not read that file.");
    }
  }

  async function handleImportSheet() {
    if (!sheetUrl.trim()) return;
    setParseError(null);
    setImportingSheet(true);
    try {
      const res = await fetch("/api/csv/from-google-sheet", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: sheetUrl.trim() }),
      });
      const body = await res.json();
      if (!res.ok) throw new Error(body.error ?? "Could not import that sheet.");
      processCsvText(body.csvText, "Google Sheet");
    } catch (err) {
      setParseError(err instanceof Error ? err.message : "Could not import that sheet.");
    } finally {
      setImportingSheet(false);
    }
  }

  async function handleSubmit() {
    if (!csvText || mapping.valueColumns.length === 0) {
      toast.error("Select at least one value column to track.");
      return;
    }
    setSubmitting(true);
    try {
      let dashboardId = existingDashboardId;
      if (!dashboardId) {
        const createRes = await fetch("/api/dashboards", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: dashboardName || "Untitled Dashboard" }),
        });
        const createBody = await createRes.json();
        if (!createRes.ok) throw new Error(createBody.error ?? "Could not create dashboard.");
        dashboardId = createBody.id;
      }

      const commitRes = await fetch("/api/csv/commit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          dashboardId,
          csvText,
          columnMapping: mapping,
          sourceType: source === "file" ? "csv" : source,
        }),
      });
      const commitBody = await commitRes.json();
      if (!commitRes.ok) throw new Error(commitBody.error ?? "Could not process that file.");

      if (existingDashboardId) {
        toast.success("Data refreshed");
        router.push(`/dashboard/${existingDashboardId}`);
        router.refresh();
      } else {
        toast.success("Dashboard created");
        router.push(`/dashboard/${dashboardId}`);
      }
    } catch (err) {
      if (err instanceof Error && (err.message.includes("free trial") || err.message.includes("trial") || err.message.includes("Upgrade to Pro"))) {
        setShowUpgradeModal(true);
      } else {
        toast.error(err instanceof Error ? err.message : "Something went wrong.");
      }
      setSubmitting(false);
    }
  }

  if (step === "select" || !parsed) {
    return (
      <>
        <div className="space-y-4">
        <div className="inline-flex rounded-lg border p-1">
          <button
            type="button"
            onClick={() => {
              setSource("file");
              setParseError(null);
            }}
            className={cn(
              "rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
              source === "file" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground",
            )}
          >
            Upload file
          </button>
          <button
            type="button"
            onClick={() => {
              setSource("google_sheets");
              setParseError(null);
            }}
            className={cn(
              "rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
              source === "google_sheets"
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            Google Sheet link
          </button>
        </div>

        {source === "file" ? (
          <CsvUploadDropzone onFile={handleFile} />
        ) : (
          <div className="space-y-3 rounded-lg border p-6">
            <div className="flex items-center gap-2 text-sm font-medium">
              <Sheet className="size-4 text-muted-foreground" />
              Import from Google Sheets
            </div>
            <p className="text-sm text-muted-foreground">
              Paste the link to a sheet shared as &quot;Anyone with the link can view.&quot; This imports a one-time
              snapshot - live auto-sync is coming in a later release.
            </p>
            <div className="flex gap-2">
              <Input
                value={sheetUrl}
                onChange={(e) => setSheetUrl(e.target.value)}
                placeholder="https://docs.google.com/spreadsheets/d/..."
              />
              <Button onClick={handleImportSheet} disabled={importingSheet || !sheetUrl.trim()}>
                {importingSheet && <Loader2 className="size-4 animate-spin" />}
                Import
              </Button>
            </div>
          </div>
        )}

        {parseError && (
          <Alert variant="destructive">
            <AlertDescription>{parseError}</AlertDescription>
          </Alert>
        )}
      </div>
      <UpgradeModal open={showUpgradeModal} onOpenChange={setShowUpgradeModal} />
    </>
  );
}

  return (
    <>
      <div className="space-y-6">
      {!existingDashboardId && (
        <div className="space-y-2">
          <Label htmlFor="dashboard-name">Dashboard name</Label>
          <Input
            id="dashboard-name"
            value={dashboardName}
            onChange={(e) => setDashboardName(e.target.value)}
            className="max-w-sm"
          />
        </div>
      )}

      {parsed.errors.length > 0 && (
        <Alert>
          <AlertDescription>
            {parsed.rowCount} rows parsed successfully. {parsed.errors.length} row(s) had issues and were skipped.
          </AlertDescription>
        </Alert>
      )}
      {parsed.truncated && (
        <Alert>
          <AlertDescription>
            This file has more than 50,000 rows - only the first 50,000 will be used.
          </AlertDescription>
        </Alert>
      )}

      <div className="space-y-2">
        <Label>Preview (first 10 rows)</Label>
        <CsvPreviewTable columns={parsed.columns} rows={parsed.rows} detections={detections} />
      </div>

      <ColumnMappingForm columns={parsed.columns} mapping={mapping} onChange={setMapping} />

      <div className="flex gap-3">
        <Button variant="outline" onClick={() => setStep("select")} disabled={submitting}>
          Back
        </Button>
        <Button onClick={handleSubmit} disabled={submitting}>
          {submitting && <Loader2 className="size-4 animate-spin" />}
          {submitting
            ? existingDashboardId
              ? "Refreshing data..."
              : "Creating dashboard..."
            : existingDashboardId
              ? "Refresh data"
              : "Create dashboard"}
        </Button>
      </div>
      </div>
      <UpgradeModal open={showUpgradeModal} onOpenChange={setShowUpgradeModal} />
    </>
  );
}

function UpgradeModal({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  return (
          <Modal 
        open={open} 
        onCancel={() => onOpenChange(false)}
        footer={null}
        width={448} // max-w-md
        centered
        className="!w-[95vw] sm:!w-[448px]"
        styles={{
          container: { backgroundColor: "#090a16", border: "1px solid rgba(255,255,255,0.1)", padding: 0 },
          body: { maxHeight: "calc(100vh - 200px)", overflowY: "auto", overflowX: "hidden" }
        }}
        title={
          <div className="flex items-center gap-2 text-white px-6 pt-6 pb-2">
            <Zap className="size-4.5 text-amber-400 fill-amber-400/20" />
            <div>
              <div className="text-lg font-semibold">Upgrade to Pro</div>
              <div className="text-muted-foreground text-xs font-normal mt-1">
                Your free trial includes 1 dashboard. Upgrade to Pro to create unlimited dashboards, unlock AI summaries, and integrate live data.
              </div>
            </div>
          </div>
        }
      >
        <div className="space-y-4 px-6 pb-6 pt-3">
          <ul className="space-y-2 text-xs">
            <li className="flex items-center gap-2 text-muted-foreground">
              <span className="size-1.5 rounded-full bg-emerald-500" />
              Unlimited CSV dashboards
            </li>
            <li className="flex items-center gap-2 text-muted-foreground">
              <span className="size-1.5 rounded-full bg-emerald-500" />
              AI-generated insight summaries
            </li>
            <li className="flex items-center gap-2 text-muted-foreground">
              <span className="size-1.5 rounded-full bg-emerald-500" />
              Shareable read-only dashboard links
            </li>
            <li className="flex items-center gap-2 text-muted-foreground">
              <span className="size-1.5 rounded-full bg-emerald-500" />
              Unlimited chart customization
            </li>
          </ul>
          <div className="pt-2 flex justify-end gap-2">
            <Button variant="ghost" size="sm" className="text-xs text-white hover:bg-muted/50" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <UpgradeButton label="Upgrade to Pro - ₹1499/mo" />
          </div>
        </div>
      </Modal>
      );
}
