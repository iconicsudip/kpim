"use client";

import { ArrowUp, ArrowDown, X } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ChartRenderer } from "@/components/charts/ChartRenderer";
import type { ChartData } from "@/lib/charts/types";

export function DashboardChartCard({
  title,
  data,
  isNumberCard,
  isFirst,
  isLast,
  onMoveUp,
  onMoveDown,
  onRemove,
}: {
  title: string;
  data: ChartData;
  isNumberCard: boolean;
  isFirst: boolean;
  isLast: boolean;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onRemove: () => void;
}) {
  return (
    <Card className={isNumberCard ? "" : "sm:col-span-2 xl:col-span-1"}>
      <CardHeader className="flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
        <div className="flex items-center gap-0.5">
          <Button variant="ghost" size="icon" className="size-6" onClick={onMoveUp} disabled={isFirst} aria-label="Move up">
            <ArrowUp className="size-3.5" />
          </Button>
          <Button variant="ghost" size="icon" className="size-6" onClick={onMoveDown} disabled={isLast} aria-label="Move down">
            <ArrowDown className="size-3.5" />
          </Button>
          <Button variant="ghost" size="icon" className="size-6 text-destructive" onClick={onRemove} aria-label="Remove chart">
            <X className="size-3.5" />
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <ChartRenderer data={data} />
      </CardContent>
    </Card>
  );
}
