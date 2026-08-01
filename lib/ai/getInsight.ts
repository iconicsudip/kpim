import "server-only";
import { callAI } from "./client";
import { buildSummaryPrompt, SYSTEM_PROMPT } from "./buildSummaryPrompt";
import type { DashboardDataSummary, InsightResult } from "./types";

export const FALLBACK_TEXT =
  "We couldn't generate an AI summary this time, but your dashboard data below is up to date.";

/**
 * The single internal function every AI summary in the app must go through.
 * Model name/endpoint are config values (env vars), never hardcoded - callAI
 * already tries the fallback list in order. Any failure across the whole
 * list degrades to a static fallback message instead of throwing - callers
 * can always render the dashboard.
 */
export async function getInsight(
  summary: DashboardDataSummary,
  { totalBudgetMs = 45000 }: { totalBudgetMs?: number } = {},
): Promise<InsightResult> {
  if (!process.env.AI_API_KEY || !process.env.AI_BASE_URL) {
    return { text: FALLBACK_TEXT, modelUsed: "none", isFallback: true };
  }

  const prompt = buildSummaryPrompt(summary);

  try {
    const { text, model } = await callAI(
      [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: prompt },
      ],
      { maxTokens: 200, temperature: 0.4, timeoutMs: totalBudgetMs },
    );
    return { text, modelUsed: model, isFallback: false };
  } catch (error) {
    console.error("[getInsight] all AI models failed", error);
    return { text: FALLBACK_TEXT, modelUsed: "none", isFallback: true };
  }
}
