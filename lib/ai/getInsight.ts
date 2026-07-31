import "server-only";
import OpenAI from "openai";
import { buildSummaryPrompt, SYSTEM_PROMPT } from "./buildSummaryPrompt";
import type { DashboardDataSummary, InsightResult } from "./types";

export const FALLBACK_TEXT =
  "We couldn't generate an AI summary this time, but your dashboard data below is up to date.";

function getModelCandidates(): string[] {
  return [process.env.AI_MODEL_PRIMARY, process.env.AI_MODEL_FALLBACK_1, process.env.AI_MODEL_FALLBACK_2].filter(
    (m): m is string => Boolean(m),
  );
}

let client: OpenAI | null = null;
function getClient(): OpenAI | null {
  if (!process.env.AI_API_KEY || !process.env.AI_BASE_URL) return null;
  if (!client) {
    // maxRetries: 0 - our own model-fallback loop below is the retry
    // strategy; the SDK's built-in retries would silently multiply how long
    // each aborted/slow attempt actually takes.
    client = new OpenAI({ apiKey: process.env.AI_API_KEY, baseURL: process.env.AI_BASE_URL, maxRetries: 0 });
  }
  return client;
}

/**
 * The single internal function every AI call in the app must go through.
 * Model name/endpoint are config values (env vars), never hardcoded, with a
 * fallback list so a deprecated/rate-limited model doesn't break prod. Any
 * failure across the whole list degrades to a static fallback message
 * instead of throwing - callers can always render the dashboard.
 */
export async function getInsight(
  summary: DashboardDataSummary,
  { totalBudgetMs = 4500 }: { totalBudgetMs?: number } = {},
): Promise<InsightResult> {
  const openai = getClient();
  const models = getModelCandidates();

  if (!openai || models.length === 0) {
    return { text: FALLBACK_TEXT, modelUsed: "none", isFallback: true };
  }

  const prompt = buildSummaryPrompt(summary);
  const start = Date.now();

  for (const model of models) {
    const remaining = totalBudgetMs - (Date.now() - start);
    if (remaining <= 300) break;

    try {
      const response = await openai.chat.completions.create(
        {
          model,
          messages: [
            { role: "system", content: SYSTEM_PROMPT },
            { role: "user", content: prompt },
          ],
          max_tokens: 200,
          temperature: 0.4,
        },
        { signal: AbortSignal.timeout(Math.min(remaining, 3000)) },
      );
      const text = response.choices[0]?.message?.content?.trim();
      if (text) return { text, modelUsed: model, isFallback: false };
    } catch (error) {
      console.error(`[getInsight] model "${model}" failed, trying next fallback`, error);
    }
  }

  return { text: FALLBACK_TEXT, modelUsed: "none", isFallback: true };
}
