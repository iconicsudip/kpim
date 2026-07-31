"use client";

import { useMemo } from "react";
import { DollarSign, Zap, RotateCcw, TrendingUp, Award, Calendar } from "lucide-react";
import type { CsvRow, ColumnMapping } from "@/lib/csv/types";
import { parseDateWithFormat, detectDateFormat } from "@/lib/csv/detect";

interface KpiGridProps {
  rows: CsvRow[];
  columnMapping: ColumnMapping;
}

function parseRowDate(raw: unknown): Date | null {
  if (raw == null || raw === "") return null;
  const str = String(raw).trim();
  const detected = detectDateFormat(str);
  if (!detected) {
    const parsed = new Date(str);
    return isNaN(parsed.getTime()) ? null : parsed;
  }
  try {
    return parseDateWithFormat(str, detected.format);
  } catch {
    const parsed = new Date(str);
    return isNaN(parsed.getTime()) ? null : parsed;
  }
}

function safeNumber(raw: unknown): number | null {
  if (raw == null || raw === "") return null;
  const str = String(raw).trim().replace(/,/g, "").replace(/^\$/, "").replace(/%$/, "");
  if (str === "" || str === "-") return null;
  const n = Number(str);
  return Number.isFinite(n) ? n : null;
}

function isCurrencyCol(colName: string): boolean {
  const name = colName.toLowerCase();
  return (
    name.includes("mrr") ||
    name.includes("revenue") ||
    name.includes("sales") ||
    name.includes("price") ||
    name.includes("amount") ||
    name.includes("churn") ||
    name.includes("cost") ||
    name.includes("fee")
  );
}

function formatValue(val: number, isCurrency: boolean): string {
  if (isCurrency) {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    }).format(val);
  }
  return new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 0,
  }).format(val);
}

interface KpiCard {
  title: string;
  value: string;
  caption: string;
  icon: React.ElementType;
  iconClass: string;
  captionClass: string;
  isGrowth?: boolean;
  isPositive?: boolean;
  badge?: string;
}

export function KpiGrid({ rows, columnMapping }: KpiGridProps) {
  const kpiData = useMemo<KpiCard[]>(() => {
    const val1 = columnMapping.valueColumns[0] || null;
    const val2 = columnMapping.valueColumns[1] || null;
    const val3 = columnMapping.valueColumns[2] || null;

    const rowCount = rows.length;

    // Helper to get number arrays
    const getValues = (col: string | null) => {
      if (!col) return [];
      return rows.map((r) => safeNumber(r[col])).filter((v): v is number => v !== null);
    };

    const vals1 = getValues(val1);
    const vals2 = getValues(val2);
    const vals3 = getValues(val3);

    const sum1 = vals1.reduce((a, b) => a + b, 0);
    const sum2 = vals2.reduce((a, b) => a + b, 0);
    const sum3 = vals3.reduce((a, b) => a + b, 0);

    const avg1 = vals1.length > 0 ? sum1 / vals1.length : 0;

    const currency1 = val1 ? isCurrencyCol(val1) : true;
    const currency2 = val2 ? isCurrencyCol(val2) : true;
    const currency3 = val3 ? isCurrencyCol(val3) : true;

    // Card 1: Primary Sum
    const card1 = {
      title: val1 ? `Total ${val1}` : "Total Value",
      value: formatValue(sum1, currency1),
      caption: "Aggregated Sum",
      icon: DollarSign,
      iconClass: "text-emerald-400 bg-emerald-500/10",
      captionClass: "text-emerald-400",
    };

    // Card 2: Secondary Sum or Average
    const card2 = {
      title: val2 ? `Total ${val2}` : val1 ? `Average ${val1}` : "Average Value",
      value: val2 ? formatValue(sum2, currency2) : formatValue(avg1, currency1),
      caption: val2 ? "Secondary KPI" : "Derived Metric",
      icon: Zap,
      iconClass: "text-blue-400 bg-blue-500/10",
      captionClass: "text-blue-400",
    };

    // Card 3: Tertiary Sum or Count
    const card3 = {
      title: val3 ? `Total ${val3}` : "Total Volume",
      value: val3 ? formatValue(sum3, currency3) : formatValue(rowCount, false),
      caption: "Volume Metric",
      icon: RotateCcw,
      iconClass: "text-teal-400 bg-teal-500/10",
      captionClass: "text-teal-400",
    };

    // Card 4: Average per entry
    const card4 = {
      title: "Average per Entry",
      value: formatValue(avg1, currency1),
      caption: "Derived Metric",
      icon: TrendingUp,
      iconClass: "text-green-400 bg-green-500/10",
      captionClass: "text-green-400",
    };

    // Card 5: Primary Sum (Data points subtitle)
    const card5 = {
      title: val1 ? `Total ${val1}` : "Dataset Total",
      value: formatValue(sum1, currency1),
      caption: `${rowCount} data points`,
      icon: DollarSign,
      iconClass: "text-emerald-500/20 bg-emerald-500/10",
      captionClass: "text-muted-foreground",
    };

    // Card 6: Period Growth (MoM/WoW)
    let growthStr = "0.0%";
    let isPositive = true;
    if (columnMapping.dateColumn && val1 && rowCount > 1) {
      // Sort rows by date
      const sorted = [...rows]
        .map((r) => ({
          date: parseRowDate(r[columnMapping.dateColumn!]),
          val: safeNumber(r[val1]) ?? 0,
        }))
        .filter((x) => x.date !== null)
        .sort((a, b) => a.date!.getTime() - b.date!.getTime());

      const half = Math.floor(sorted.length / 2);
      if (half > 0) {
        const oldSum = sorted.slice(0, half).reduce((sum, item) => sum + item.val, 0);
        const newSum = sorted.slice(half).reduce((sum, item) => sum + item.val, 0);
        if (oldSum > 0) {
          const rate = ((newSum - oldSum) / oldSum) * 100;
          growthStr = `${rate >= 0 ? "+" : ""}${rate.toFixed(1)}%`;
          isPositive = rate >= 0;
        }
      }
    }

    const card6 = {
      title: "Period Growth",
      value: growthStr,
      badge: "MoM / WoW",
      caption: "Compared to prior half-period",
      icon: TrendingUp,
      iconClass: isPositive ? "text-emerald-400 bg-emerald-500/10" : "text-rose-400 bg-rose-500/10",
      captionClass: "text-muted-foreground",
      isGrowth: true,
      isPositive,
    };

    // Card 7: Top Category
    let topCatName = "N/A";
    let topCatValue = 0;
    if (columnMapping.categoryColumn && val1) {
      const catMap = new Map<string, number>();
      rows.forEach((r) => {
        const cat = r[columnMapping.categoryColumn!];
        const val = safeNumber(r[val1!]);
        if (cat != null && val !== null) {
          const key = String(cat).trim();
          catMap.set(key, (catMap.get(key) ?? 0) + val);
        }
      });
      let maxVal = -1;
      let bestCat = "";
      catMap.forEach((v, k) => {
        if (v > maxVal) {
          maxVal = v;
          bestCat = k;
        }
      });
      if (bestCat) {
        topCatName = bestCat;
        topCatValue = maxVal;
      }
    }

    const card7 = {
      title: "Top Performing Category",
      value: topCatName,
      caption: `Volume: ${formatValue(topCatValue, currency1)}`,
      icon: Award,
      iconClass: "text-indigo-400 bg-indigo-500/10",
      captionClass: "text-muted-foreground",
    };

    // Card 8: Timeframe Parsed
    let dateRange = "No Dates";
    if (columnMapping.dateColumn && rowCount > 0) {
      const dates = rows
        .map((r) => parseRowDate(r[columnMapping.dateColumn!]))
        .filter((d): d is Date => d !== null)
        .sort((a, b) => a.getTime() - b.getTime());

      if (dates.length > 0) {
        const minD = dates[0].toISOString().split("T")[0];
        const maxD = dates[dates.length - 1].toISOString().split("T")[0];
        dateRange = `${minD} to ${maxD}`;
      }
    }

    const card8 = {
      title: "Timeframe Parsed",
      value: dateRange,
      caption: "Active timeline coverage",
      icon: Calendar,
      iconClass: "text-purple-400 bg-purple-500/10",
      captionClass: "text-muted-foreground",
    };

    return [card1, card2, card3, card4, card5, card6, card7, card8];
  }, [rows, columnMapping]);

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {kpiData.map((card, i) => {
        const Icon = card.icon;
        return (
          <div
            key={i}
            className="relative overflow-hidden rounded-xl border border-border/30 bg-card p-4 shadow-sm transition-all duration-200 hover:border-indigo-500/25 hover:shadow-indigo-500/5 hover:shadow-md"
          >
            <div className="flex items-start justify-between">
              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                {card.title}
              </span>
              <span className={`flex size-7 items-center justify-center rounded-lg ${card.iconClass}`}>
                <Icon className="size-4" />
              </span>
            </div>
            
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-2xl font-bold tracking-tight text-white truncate max-w-full">
                {card.value}
              </span>
              {card.isGrowth && (
                <span
                  className={`rounded px-1 py-0.5 text-[10px] font-bold ${
                    card.isPositive
                      ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                      : "bg-rose-500/10 text-rose-400 border border-rose-500/20"
                  }`}
                >
                  {card.badge}
                </span>
              )}
            </div>

            <p className={`mt-2 text-xs font-medium ${card.captionClass}`}>
              {card.caption}
            </p>
          </div>
        );
      })}
    </div>
  );
}
