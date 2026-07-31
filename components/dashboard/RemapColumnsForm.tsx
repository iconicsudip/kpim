"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { ColumnMappingForm } from "./ColumnMappingForm";
import { Button } from "@/components/ui/button";
import type { ColumnMapping } from "@/lib/csv/types";

export function RemapColumnsForm({
  dashboardId,
  columns,
  initialMapping,
}: {
  dashboardId: string;
  columns: string[];
  initialMapping: ColumnMapping;
}) {
  const router = useRouter();
  const [mapping, setMapping] = useState<ColumnMapping>(initialMapping);
  const [saving, setSaving] = useState(false);

  async function save() {
    if (mapping.valueColumns.length === 0) {
      toast.error("Select at least one value column.");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch(`/api/dashboards/${dashboardId}/data-source`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ columnMapping: mapping }),
      });
      const body = await res.json();
      if (!res.ok) throw new Error(body.error ?? "Could not update column mapping.");
      toast.success("Charts and AI summary regenerated");
      router.push(`/dashboard/${dashboardId}`);
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-4">
      <ColumnMappingForm columns={columns} mapping={mapping} onChange={setMapping} />
      <Button onClick={save} disabled={saving}>
        {saving && <Loader2 className="size-4 animate-spin" />}
        Save mapping
      </Button>
    </div>
  );
}
