"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ChevronDown, Database, Loader2, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { ColumnMapping } from "@/lib/csv/types";

interface SampleDatasetSelectorProps {
  dashboardId: string;
}

export function SampleDatasetSelector({ dashboardId }: SampleDatasetSelectorProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  // Generate Stripe subscription metrics matching the user's screenshot
  function generateStripeCSV() {
    const headers = ["Date", "Plan_Tier", "MRR", "New_MRR", "Churned_MRR", "Customers"];
    const rows: (string | number)[][] = [];
    const startDate = new Date("2025-12-31");
    const tiers = ["Starter Tier", "Growth Tier", "Enterprise Tier"];
    
    // We need 120 total rows. 3 tiers * 40 dates = 120 rows.
    for (let i = 0; i < 40; i++) {
      const currentDate = new Date(startDate.getTime() + i * 3 * 24 * 60 * 60 * 1000);
      const dateStr = currentDate.toISOString().split("T")[0];
      
      tiers.forEach((tier) => {
        let mrr = 0;
        let newMrr = 0;
        let churnedMrr = 0;

        if (tier === "Starter Tier") {
          mrr = Math.round(42966.9 + Math.sin(i) * 5000);
          newMrr = Math.round(500 + Math.cos(i) * 300);
          churnedMrr = Math.round(150 + Math.sin(i * 1.5) * 80);
        } else if (tier === "Growth Tier") {
          mrr = Math.round(39714.2 + Math.cos(i) * 4000);
          newMrr = Math.round(700 + Math.sin(i) * 400);
          churnedMrr = Math.round(100 + Math.cos(i * 1.5) * 60);
        } else {
          mrr = Math.round(45000 + Math.sin(i * 2) * 6000);
          newMrr = Math.round(450 + Math.cos(i) * 200);
          churnedMrr = Math.round(30 + Math.sin(i) * 20);
        }

        rows.push([dateStr, tier, mrr, newMrr, churnedMrr, Math.round(mrr / 350)]);
      });
    }

    let csv = headers.join(",") + "\n";
    rows.forEach((r) => {
      csv += r.join(",") + "\n";
    });
    return csv;
  }

  // Generate SaaS sales performance sample dataset
  function generateSalesCSV() {
    const headers = ["Date", "Region", "Revenue", "Deals_Closed", "Ad_Spend"];
    const rows: (string | number)[][] = [];
    const startDate = new Date("2026-01-01");
    const regions = ["North America", "Europe", "Asia-Pacific", "Latin America"];

    for (let i = 0; i < 20; i++) {
      const currentDate = new Date(startDate.getTime() + i * 7 * 24 * 60 * 60 * 1000);
      const dateStr = currentDate.toISOString().split("T")[0];

      regions.forEach((region) => {
        let revenue = 0;
        let deals = 0;
        let spend = 0;

        if (region === "North America") {
          revenue = Math.round(75000 + Math.sin(i) * 15000);
          deals = Math.round(45 + Math.cos(i) * 10);
          spend = 12000;
        } else if (region === "Europe") {
          revenue = Math.round(52000 + Math.cos(i) * 10000);
          deals = Math.round(30 + Math.sin(i) * 8);
          spend = 8000;
        } else if (region === "Asia-Pacific") {
          revenue = Math.round(38000 + Math.sin(i * 1.5) * 8000);
          deals = Math.round(22 + Math.cos(i * 1.5) * 6);
          spend = 5000;
        } else {
          revenue = Math.round(18000 + Math.cos(i * 1.5) * 4000);
          deals = Math.round(12 + Math.sin(i) * 4);
          spend = 2500;
        }

        rows.push([dateStr, region, revenue, deals, spend]);
      });
    }

    let csv = headers.join(",") + "\n";
    rows.forEach((r) => {
      csv += r.join(",") + "\n";
    });
    return csv;
  }

  async function loadDataset(type: "stripe" | "sales") {
    setLoading(true);
    toast.loading("Generating and importing sample dataset...", { id: "sample-dataset" });

    try {
      let csvText = "";
      let columnMapping: ColumnMapping = {
        dateColumn: null,
        valueColumns: [],
        categoryColumn: null,
      };

      if (type === "stripe") {
        csvText = generateStripeCSV();
        columnMapping = {
          dateColumn: "Date",
          valueColumns: ["MRR", "New_MRR", "Churned_MRR"],
          categoryColumn: "Plan_Tier",
        };
      } else {
        csvText = generateSalesCSV();
        columnMapping = {
          dateColumn: "Date",
          valueColumns: ["Revenue", "Deals_Closed", "Ad_Spend"],
          categoryColumn: "Region",
        };
      }

      const res = await fetch("/api/csv/commit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          dashboardId,
          csvText,
          columnMapping,
          sourceType: "csv",
        }),
      });

      const body = await res.json();
      if (!res.ok) throw new Error(body.error ?? "Failed to commit sample dataset.");

      toast.success("Sample dataset successfully loaded!", { id: "sample-dataset" });
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Something went wrong.", { id: "sample-dataset" });
    } finally {
      setLoading(false);
    }
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button variant="outline" size="sm" className="gap-1.5 border-border/50 bg-card hover:bg-muted text-xs">
            {loading ? <Loader2 className="size-3.5 animate-spin" /> : <Database className="size-3.5 text-indigo-400" />}
            Sample Datasets
            <ChevronDown className="size-3 text-muted-foreground" />
          </Button>
        }
      />
      <DropdownMenuContent align="end" className="w-[240px] bg-card border-border">
        <DropdownMenuItem onClick={() => loadDataset("stripe")} className="flex items-center justify-between cursor-pointer">
          <div className="flex flex-col">
            <span className="font-semibold text-xs text-white">Stripe Subscriptions 2026</span>
            <span className="text-[10px] text-muted-foreground">120 rows · 3 value metrics</span>
          </div>
          <Play className="size-3 text-indigo-400 fill-indigo-400" />
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => loadDataset("sales")} className="flex items-center justify-between cursor-pointer">
          <div className="flex flex-col">
            <span className="font-semibold text-xs text-white">SaaS Sales Performance</span>
            <span className="text-[10px] text-muted-foreground">80 rows · 3 value metrics</span>
          </div>
          <Play className="size-3 text-indigo-400 fill-indigo-400" />
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
