"use client";

import { useMemo, useState, useEffect } from "react";
import { SlidersHorizontal } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { CsvRow } from "@/lib/csv/types";
import { parseDateWithFormat, detectDateFormat } from "@/lib/csv/detect";

interface DashboardFiltersProps {
  rows: CsvRow[];
  categoryColumn: string | null;
  dateColumn: string | null;
  onFilterChange: (filtered: CsvRow[]) => void;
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

export function DashboardFilters({
  rows,
  categoryColumn,
  dateColumn,
  onFilterChange,
}: DashboardFiltersProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedPeriod, setSelectedPeriod] = useState<string>("all");

  // Get unique categories
  const categories = useMemo(() => {
    if (!categoryColumn) return [];
    const set = new Set<string>();
    rows.forEach((r) => {
      const val = r[categoryColumn];
      if (val != null && String(val).trim() !== "") {
        set.add(String(val).trim());
      }
    });
    return Array.from(set).sort();
  }, [rows, categoryColumn]);

  // Determine date ranges for period filter
  const rowDates = useMemo(() => {
    if (!dateColumn) return [];
    return rows
      .map((r) => parseRowDate(r[dateColumn]))
      .filter((d): d is Date => d !== null)
      .sort((a, b) => a.getTime() - b.getTime());
  }, [rows, dateColumn]);

  const maxDate = useMemo(() => {
    return rowDates[rowDates.length - 1] ?? new Date();
  }, [rowDates]);

  // Filter rows based on selection
  const filteredRows = useMemo(() => {
    let result = [...rows];

    // 1. Filter by category
    if (categoryColumn && selectedCategory !== "all") {
      result = result.filter(
        (r) => String(r[categoryColumn] ?? "").trim() === selectedCategory
      );
    }

    // 2. Filter by period
    if (dateColumn && selectedPeriod !== "all") {
      const cutoffDate = new Date(maxDate);
      if (selectedPeriod === "30d") {
        cutoffDate.setDate(maxDate.getDate() - 30);
      } else if (selectedPeriod === "90d") {
        cutoffDate.setDate(maxDate.getDate() - 90);
      } else if (selectedPeriod === "180d") {
        cutoffDate.setDate(maxDate.getDate() - 180);
      } else if (selectedPeriod === "1y") {
        cutoffDate.setFullYear(maxDate.getFullYear() - 1);
      }

      result = result.filter((r) => {
        const d = parseRowDate(r[dateColumn]);
        return d !== null && d >= cutoffDate;
      });
    }

    return result;
  }, [rows, categoryColumn, dateColumn, selectedCategory, selectedPeriod, maxDate]);

  // Notify parent on change
  useEffect(() => {
    onFilterChange(filteredRows);
  }, [filteredRows, onFilterChange]);

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border/40 bg-card/30 p-3 shadow-sm backdrop-blur-md">
      <div className="flex flex-wrap items-center gap-3">
        <span className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
          <SlidersHorizontal className="size-3 text-indigo-400" />
          Filters:
        </span>

        {categoryColumn && (
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground">{categoryColumn}:</span>
            <Select value={selectedCategory} onValueChange={(v) => v && setSelectedCategory(v)}>
              <SelectTrigger className="h-8 w-[140px] bg-card text-xs border-border/50 text-white rounded-lg">
                <SelectValue placeholder="All" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                {categories.map((cat) => (
                  <SelectItem key={cat} value={cat}>
                    {cat}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}

        {dateColumn && (
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground">Period:</span>
            <Select value={selectedPeriod} onValueChange={(v) => v && setSelectedPeriod(v)}>
              <SelectTrigger className="h-8 w-[160px] bg-card text-xs border-border/50 text-white rounded-lg">
                <SelectValue placeholder="All Time" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Time ({rows.length} rows)</SelectItem>
                <SelectItem value="30d">Last 30 Days</SelectItem>
                <SelectItem value="90d">Last 90 Days</SelectItem>
                <SelectItem value="180d">Last 6 Months</SelectItem>
                <SelectItem value="1y">Last 12 Months</SelectItem>
              </SelectContent>
            </Select>
          </div>
        )}
      </div>

      <div className="flex items-center gap-2 text-xs font-medium text-indigo-300 bg-indigo-500/10 px-2.5 py-1 rounded-full border border-indigo-500/20">
        <span className="relative flex size-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75"></span>
          <span className="relative inline-flex size-2 rounded-full bg-emerald-500"></span>
        </span>
        Showing {filteredRows.length} of {rows.length} records
      </div>
    </div>
  );
}
