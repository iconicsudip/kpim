import type { CsvRow } from "@/lib/csv/types";
import { aggregateNumberCard, aggregateTimeSeries, aggregateTopCategories } from "./aggregate";
import type { ChartConfig, ChartData, ChartType } from "./types";

/** Single place that turns a chart's stored config + the raw rows into renderable, aggregated data. Used by both the dashboard builder and the share-link snapshot. */
export function computeChartData(chartType: ChartType, config: ChartConfig, rows: CsvRow[]): ChartData | null {
  switch (chartType) {
    case "line": {
      if (!config.dateColumn || !config.valueColumn) return null;
      return { kind: "line", points: aggregateTimeSeries(rows, config.dateColumn, config.valueColumn) };
    }
    case "bar": {
      if (!config.categoryColumn || !config.valueColumn) return null;
      return { kind: "bar", points: aggregateTopCategories(rows, config.categoryColumn, config.valueColumn) };
    }
    case "pie": {
      if (!config.categoryColumn || !config.valueColumn) return null;
      return { kind: "pie", points: aggregateTopCategories(rows, config.categoryColumn, config.valueColumn, 6) };
    }
    case "number_card": {
      if (!config.valueColumn) return null;
      return {
        kind: "number_card",
        card: aggregateNumberCard(rows, config.valueColumn, config.aggregation ?? "sum", config.title),
      };
    }
    default:
      return null;
  }
}
