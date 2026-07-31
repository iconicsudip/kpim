// This type intentionally has no `rows` / raw-data field anywhere in its
// shape - it's the structural guarantee that getInsight() can never leak
// raw CSV rows into a prompt, only pre-aggregated stats.
export interface DashboardDataSummary {
  dashboardName: string;
  rowCount: number;
  dateRange?: { start: string; end: string };
  metrics: Array<{
    label: string;
    sum: number;
    average: number;
    min: number;
    max: number;
  }>;
  topCategories?: Array<{ category: string; value: number }>;
}

export interface InsightResult {
  text: string;
  modelUsed: string;
  isFallback: boolean;
}
