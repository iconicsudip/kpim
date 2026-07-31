import type { DashboardDataSummary } from "./types";

export const SYSTEM_PROMPT =
  "You are a business analyst. You write short, specific, plain-English insights for busy business owners. " +
  "Always cite at least one real number from the data provided. Never use generic filler like " +
  "'business is doing well' without a specific figure to back it up. Keep it to 2-3 sentences.";

export function buildSummaryPrompt(summary: DashboardDataSummary): string {
  const lines: string[] = [
    `Dashboard: ${summary.dashboardName}`,
    `Rows of data: ${summary.rowCount}`,
  ];

  if (summary.dateRange) {
    lines.push(`Date range: ${summary.dateRange.start} to ${summary.dateRange.end}`);
  }

  for (const m of summary.metrics) {
    lines.push(
      `Metric "${m.label}": total ${m.sum.toLocaleString()}, average ${m.average.toLocaleString()}, ` +
        `min ${m.min.toLocaleString()}, max ${m.max.toLocaleString()}`,
    );
  }

  if (summary.topCategories?.length) {
    const top = summary.topCategories
      .map((c) => `${c.category} (${c.value.toLocaleString()})`)
      .join(", ");
    lines.push(`Top categories: ${top}`);
  }

  return (
    `Given this summary of business data:\n${lines.join("\n")}\n\n` +
    "Write a 2-3 sentence plain-English insight a busy business owner would find useful. " +
    "Be specific with numbers. No generic filler."
  );
}
