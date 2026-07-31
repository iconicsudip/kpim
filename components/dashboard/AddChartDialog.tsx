"use client";

import { useState } from "react";
import { Plus, Loader2 } from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { ChartType } from "@/lib/charts/types";

const NONE = "__none__";

export function AddChartDialog({
  dashboardId,
  columns,
  onCreated,
}: {
  dashboardId: string;
  columns: string[];
  onCreated: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [chartType, setChartType] = useState<ChartType>("line");
  const [title, setTitle] = useState("");
  const [dateColumn, setDateColumn] = useState<string>(NONE);
  const [valueColumn, setValueColumn] = useState<string>(NONE);
  const [categoryColumn, setCategoryColumn] = useState<string>(NONE);
  const [aggregation, setAggregation] = useState<"sum" | "average" | "count">("sum");
  const [submitting, setSubmitting] = useState(false);

  function reset() {
    setChartType("line");
    setTitle("");
    setDateColumn(NONE);
    setValueColumn(NONE);
    setCategoryColumn(NONE);
    setAggregation("sum");
  }

  async function handleCreate() {
    if (!title.trim()) return toast.error("Give your chart a title.");
    if (valueColumn === NONE) return toast.error("Choose a value column.");
    if (chartType === "line" && dateColumn === NONE) return toast.error("Line charts need a date column.");
    if ((chartType === "bar" || chartType === "pie") && categoryColumn === NONE)
      return toast.error(`${chartType === "bar" ? "Bar" : "Pie"} charts need a category column.`);

    setSubmitting(true);
    try {
      const res = await fetch(`/api/dashboards/${dashboardId}/charts`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chartType,
          title,
          dateColumn: dateColumn === NONE ? null : dateColumn,
          valueColumn: valueColumn === NONE ? null : valueColumn,
          categoryColumn: categoryColumn === NONE ? null : categoryColumn,
          aggregation: chartType === "number_card" ? aggregation : null,
        }),
      });
      const body = await res.json();
      if (!res.ok) throw new Error(body.error ?? "Could not create chart.");
      toast.success("Chart added");
      reset();
      setOpen(false);
      onCreated();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button variant="outline">
            <Plus className="size-4" />
            Add chart
          </Button>
        }
      />
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add a chart</DialogTitle>
          <DialogDescription>Pick a chart type and which columns to plot.</DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Title</Label>
            <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Revenue by month" />
          </div>

          <div className="space-y-2">
            <Label>Chart type</Label>
            <Select value={chartType} onValueChange={(v) => v && setChartType(v as ChartType)}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="line">Line</SelectItem>
                <SelectItem value="bar">Bar</SelectItem>
                <SelectItem value="pie">Pie</SelectItem>
                <SelectItem value="number_card">Number card</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {chartType === "line" && (
            <div className="space-y-2">
              <Label>Date column</Label>
              <ColumnSelect value={dateColumn} onChange={setDateColumn} columns={columns} />
            </div>
          )}

          {(chartType === "bar" || chartType === "pie") && (
            <div className="space-y-2">
              <Label>Category column</Label>
              <ColumnSelect value={categoryColumn} onChange={setCategoryColumn} columns={columns} />
            </div>
          )}

          <div className="space-y-2">
            <Label>Value column</Label>
            <ColumnSelect value={valueColumn} onChange={setValueColumn} columns={columns} />
          </div>

          {chartType === "number_card" && (
            <div className="space-y-2">
              <Label>Aggregation</Label>
              <Select value={aggregation} onValueChange={(v) => v && setAggregation(v as typeof aggregation)}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="sum">Sum</SelectItem>
                  <SelectItem value="average">Average</SelectItem>
                  <SelectItem value="count">Count</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button onClick={handleCreate} disabled={submitting}>
            {submitting && <Loader2 className="size-4 animate-spin" />}
            Add chart
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function ColumnSelect({
  value,
  onChange,
  columns,
}: {
  value: string;
  onChange: (v: string) => void;
  columns: string[];
}) {
  return (
    <Select value={value} onValueChange={(v) => v && onChange(v)}>
      <SelectTrigger className="w-full">
        <SelectValue placeholder="Select a column" />
      </SelectTrigger>
      <SelectContent>
        {columns.map((col) => (
          <SelectItem key={col} value={col}>
            {col}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
