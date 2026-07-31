"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { CsvUploadDropzone } from "./CsvUploadDropzone";
import { CsvPreviewTable } from "./CsvPreviewTable";
import { ColumnMappingForm } from "./ColumnMappingForm";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { parseCsvText } from "@/lib/csv/parse";
import { detectColumnTypes, suggestColumnMapping } from "@/lib/csv/detect";
import { MAX_CSV_BYTES } from "@/lib/csv/types";
import type { ColumnDetectionResult, ColumnMapping, ParsedCsv } from "@/lib/csv/types";

type Step = "select" | "map";

export function CsvUploadWizard({ existingDashboardId }: { existingDashboardId?: string } = {}) {
  const router = useRouter();
  const [step, setStep] = useState<Step>("select");
  const [csvText, setCsvText] = useState<string | null>(null);
  const [parsed, setParsed] = useState<ParsedCsv | null>(null);
  const [detections, setDetections] = useState<ColumnDetectionResult[]>([]);
  const [mapping, setMapping] = useState<ColumnMapping>({ dateColumn: null, valueColumns: [], categoryColumn: null });
  const [dashboardName, setDashboardName] = useState("");
  const [parseError, setParseError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleFile(selected: File) {
    setParseError(null);
    if (!selected.name.toLowerCase().endsWith(".csv")) {
      setParseError("Please upload a .csv file.");
      return;
    }
    if (selected.size > MAX_CSV_BYTES) {
      setParseError("That file is larger than the 10MB limit.");
      return;
    }

    try {
      const text = await selected.text();
      const result = parseCsvText(text);
      const detected = detectColumnTypes(result.rows, result.columns);
      setCsvText(text);
      setParsed(result);
      setDetections(detected);
      setMapping(suggestColumnMapping(detected));
      setDashboardName(selected.name.replace(/\.csv$/i, ""));
      setStep("map");
    } catch (err) {
      setParseError(err instanceof Error ? err.message : "Could not read that file.");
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
        body: JSON.stringify({ dashboardId, csvText, columnMapping: mapping }),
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
      toast.error(err instanceof Error ? err.message : "Something went wrong.");
      setSubmitting(false);
    }
  }

  if (step === "select" || !parsed) {
    return (
      <div className="space-y-4">
        <CsvUploadDropzone onFile={handleFile} />
        {parseError && (
          <Alert variant="destructive">
            <AlertDescription>{parseError}</AlertDescription>
          </Alert>
        )}
      </div>
    );
  }

  return (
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
  );
}
