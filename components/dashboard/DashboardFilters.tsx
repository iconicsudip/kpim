"use client";

import { useMemo, useState, useEffect } from "react";
import { SlidersHorizontal, Plus, X, Sparkles, Check } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { CsvRow } from "@/lib/csv/types";
import { parseDateWithFormat, detectDateFormat } from "@/lib/csv/detect";

export type FilterOperator = 
  | "equals" 
  | "not_equals" 
  | "contains" 
  | "greater_than" 
  | "less_than"
  | "last_30d"
  | "last_90d"
  | "last_180d"
  | "last_1y"
  | "custom_date_range";

export interface CustomFilter {
  id: string;
  column: string;
  operator: FilterOperator;
  value: string;
  isAiSuggested?: boolean;
}

interface DashboardFiltersProps {
  rows: CsvRow[];
  columns: string[];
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

const DATE_OPERATORS = ["last_30d", "last_90d", "last_180d", "last_1y", "custom_date_range"];

export function DashboardFilters({
  rows,
  columns,
  categoryColumn,
  dateColumn,
  onFilterChange,
}: DashboardFiltersProps) {
  // Generate the initial AI suggested filters
  const initialFilters = useMemo(() => {
    const initial: CustomFilter[] = [];
    if (categoryColumn) {
      initial.push({
        id: `ai-category-filter-${categoryColumn}`,
        column: categoryColumn,
        operator: "equals",
        value: "",
        isAiSuggested: true,
      });
    }
    if (dateColumn) {
      initial.push({
        id: `ai-date-filter-${dateColumn}`,
        column: dateColumn,
        operator: "last_90d",
        value: "",
        isAiSuggested: true,
      });
    }
    return initial;
  }, [categoryColumn, dateColumn]);

  const [stagedFilters, setStagedFilters] = useState<CustomFilter[]>(initialFilters);
  const [appliedFilters, setAppliedFilters] = useState<CustomFilter[]>(initialFilters);

  // Pre-compute unique values for each column up to a limit for datalist dropdowns
  const uniqueValuesByColumn = useMemo(() => {
    const map: Record<string, string[]> = {};
    columns.forEach((col) => {
      const set = new Set<string>();
      rows.forEach((r) => {
        const val = r[col];
        if (val != null && String(val).trim() !== "") {
          set.add(String(val).trim());
        }
      });
      map[col] = Array.from(set).slice(0, 100).sort(); // Limit options for performance
    });
    return map;
  }, [rows, columns]);

  // Determine max date for relative date filters
  const maxDate = useMemo(() => {
    if (!dateColumn) return new Date();
    const rowDates = rows
      .map((r) => parseRowDate(r[dateColumn]))
      .filter((d): d is Date => d !== null)
      .sort((a, b) => a.getTime() - b.getTime());
    return rowDates[rowDates.length - 1] ?? new Date();
  }, [rows, dateColumn]);

  // Filter rows based on APPLIED filters
  const filteredRows = useMemo(() => {
    let result = [...rows];

    if (appliedFilters.length > 0) {
      result = result.filter((r) => {
        return appliedFilters.every((f) => {
          if (!f.column) return true;
          
          const rawVal = r[f.column];
          
          // Date operator logic
          if (DATE_OPERATORS.includes(f.operator)) {
            if (rawVal == null) return false;
            const d = parseRowDate(rawVal);
            if (!d) return false;
            
            if (f.operator === "custom_date_range") {
              const [startStr, endStr] = f.value.split("|");
              const startDate = startStr ? new Date(startStr) : null;
              const endDate = endStr ? new Date(endStr) : null;
              
              if (startDate && !isNaN(startDate.getTime()) && d < startDate) return false;
              if (endDate && !isNaN(endDate.getTime())) {
                // Set end date to end of day
                const endOfDay = new Date(endDate);
                endOfDay.setHours(23, 59, 59, 999);
                if (d > endOfDay) return false;
              }
              return true;
            }

            const cutoff = new Date(maxDate);
            if (f.operator === "last_30d") cutoff.setDate(cutoff.getDate() - 30);
            else if (f.operator === "last_90d") cutoff.setDate(cutoff.getDate() - 90);
            else if (f.operator === "last_180d") cutoff.setDate(cutoff.getDate() - 180);
            else if (f.operator === "last_1y") cutoff.setFullYear(cutoff.getFullYear() - 1);
            
            return d >= cutoff;
          }

          // Value-based operators logic
          if (!f.value) return true; // Ignore if no value provided for standard operators
          if (rawVal == null) return false;
          
          const valStr = String(rawVal).trim().toLowerCase();
          const targetStr = f.value.trim().toLowerCase();

          switch (f.operator) {
            case "equals":
              return valStr === targetStr;
            case "not_equals":
              return valStr !== targetStr;
            case "contains":
              return valStr.includes(targetStr);
            case "greater_than": {
              const numVal = parseFloat(valStr);
              const targetNum = parseFloat(targetStr);
              return !isNaN(numVal) && !isNaN(targetNum) && numVal > targetNum;
            }
            case "less_than": {
              const numVal = parseFloat(valStr);
              const targetNum = parseFloat(targetStr);
              return !isNaN(numVal) && !isNaN(targetNum) && numVal < targetNum;
            }
            default:
              return true;
          }
        });
      });
    }

    return result;
  }, [rows, maxDate, appliedFilters]);

  // Notify parent ONLY when appliedFilters changes
  useEffect(() => {
    onFilterChange(filteredRows);
  }, [filteredRows, onFilterChange]);

  const addCustomFilter = () => {
    setStagedFilters((prev) => [
      ...prev,
      {
        id: Math.random().toString(36).slice(2),
        column: columns[0] || "",
        operator: "equals",
        value: "",
      },
    ]);
  };

  const updateStagedFilter = (id: string, updates: Partial<CustomFilter>) => {
    setStagedFilters((prev) =>
      prev.map((f) => {
        if (f.id === id) {
          const updated = { ...f, ...updates };
          if (updates.operator && DATE_OPERATORS.includes(updates.operator)) {
            // Reset value when switching date operators, except when switching to custom date range
            updated.value = "";
          }
          return updated;
        }
        return f;
      })
    );
  };

  const removeStagedFilter = (id: string) => {
    setStagedFilters((prev) => prev.filter((f) => f.id !== id));
  };

  // Determine if there are unapplied changes
  const hasUnappliedChanges = useMemo(() => {
    const stringify = (arr: CustomFilter[]) =>
      JSON.stringify(
        arr.map((f) => ({ column: f.column, operator: f.operator, value: f.value }))
      );
    return stringify(stagedFilters) !== stringify(appliedFilters);
  }, [stagedFilters, appliedFilters]);

  const handleApply = () => {
    setAppliedFilters(stagedFilters);
  };

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-border/40 bg-card/30 p-3 shadow-sm backdrop-blur-md">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <span className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            <SlidersHorizontal className="size-3 text-indigo-400" />
            Filters:
          </span>

          <Button
            variant="outline"
            size="sm"
            onClick={addCustomFilter}
            className="h-8 gap-1.5 border-indigo-500/20 text-indigo-400 hover:bg-indigo-500/10 hover:text-white"
          >
            <Plus className="size-3" />
            Add Filter
          </Button>
          
          {hasUnappliedChanges && (
            <Button
              variant="default"
              size="sm"
              onClick={handleApply}
              className="h-8 gap-1.5 bg-indigo-600 hover:bg-indigo-500 text-white shadow-md shadow-indigo-500/20"
            >
              <Check className="size-3.5" />
              Apply Filters
            </Button>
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

      {/* Render Staged Filters */}
      {stagedFilters.length > 0 && (
        <div className="flex flex-col gap-2 pt-3 border-t border-border/30">
          {stagedFilters.map((f) => {
            const isDateOperator = DATE_OPERATORS.includes(f.operator);
            const datalistId = `datalist-${f.id}`;
            const availableOptions = uniqueValuesByColumn[f.column] || [];

            return (
              <div key={f.id} className="flex flex-wrap items-center gap-2">
                {f.isAiSuggested && (
                  <div className="flex items-center justify-center size-8 bg-indigo-500/10 rounded-lg border border-indigo-500/20 text-indigo-400" title="AI Suggested Filter">
                    <Sparkles className="size-3.5" />
                  </div>
                )}
                <Select
                  value={f.column}
                  onValueChange={(val) => val && updateStagedFilter(f.id, { column: val })}
                >
                  <SelectTrigger className="h-8 w-[160px] bg-card text-xs border-border/50 text-white rounded-lg">
                    <SelectValue placeholder="Select Column" />
                  </SelectTrigger>
                  <SelectContent>
                    {columns.map((c) => (
                      <SelectItem key={c} value={c}>
                        {c}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select
                  value={f.operator}
                  onValueChange={(val) => val && updateStagedFilter(f.id, { operator: val as FilterOperator })}
                >
                  <SelectTrigger className="h-8 w-[140px] bg-card text-xs border-border/50 text-white rounded-lg">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="equals">Equals</SelectItem>
                    <SelectItem value="not_equals">Not Equals</SelectItem>
                    <SelectItem value="contains">Contains</SelectItem>
                    <SelectItem value="greater_than">Greater Than</SelectItem>
                    <SelectItem value="less_than">Less Than</SelectItem>
                    <SelectItem value="last_30d">Last 30 Days</SelectItem>
                    <SelectItem value="last_90d">Last 90 Days</SelectItem>
                    <SelectItem value="last_180d">Last 6 Months</SelectItem>
                    <SelectItem value="last_1y">Last 12 Months</SelectItem>
                    <SelectItem value="custom_date_range">Custom Date Range</SelectItem>
                  </SelectContent>
                </Select>

                {!isDateOperator && (
                  <div className="relative">
                    <Input
                      list={datalistId}
                      value={f.value}
                      onChange={(e) => updateStagedFilter(f.id, { value: e.target.value })}
                      placeholder="Value..."
                      className="h-8 w-[200px] bg-card text-xs border-border/50 text-white rounded-lg placeholder:text-muted-foreground/50"
                    />
                    <datalist id={datalistId}>
                      {availableOptions.map((opt) => (
                        <option key={opt} value={opt} />
                      ))}
                    </datalist>
                  </div>
                )}
                
                {f.operator === "custom_date_range" && (
                  <div className="flex items-center gap-1.5">
                    <Input
                      type="date"
                      value={f.value.split("|")[0] || ""}
                      onChange={(e) => {
                        const currentEnd = f.value.split("|")[1] || "";
                        updateStagedFilter(f.id, { value: `${e.target.value}|${currentEnd}` });
                      }}
                      className="h-8 w-[130px] bg-card text-xs border-border/50 text-white rounded-lg css-invert-calendar-icon"
                    />
                    <span className="text-muted-foreground text-xs font-medium">to</span>
                    <Input
                      type="date"
                      value={f.value.split("|")[1] || ""}
                      onChange={(e) => {
                        const currentStart = f.value.split("|")[0] || "";
                        updateStagedFilter(f.id, { value: `${currentStart}|${e.target.value}` });
                      }}
                      className="h-8 w-[130px] bg-card text-xs border-border/50 text-white rounded-lg css-invert-calendar-icon"
                    />
                  </div>
                )}

                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => removeStagedFilter(f.id)}
                  className="size-8 text-muted-foreground hover:bg-destructive/15 hover:text-destructive shrink-0 ml-1"
                >
                  <X className="size-4" />
                </Button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
