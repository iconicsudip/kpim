import type { ChartData, ChartType } from "@/lib/charts/types";

export interface SnapshotChart {
  chartType: ChartType;
  title: string;
  data: ChartData;
}
