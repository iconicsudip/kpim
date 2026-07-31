import { z } from "zod";
import { NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import OpenAI from "openai";
import { db } from "@/lib/db";
import { charts, dataSources } from "@/lib/db/schema";
import { getOwnedDashboard } from "@/lib/dashboards";
import { requireActiveSubscription } from "@/lib/razorpay/subscription";
import { detectColumnTypes } from "@/lib/csv/detect";
import { regenerateSnapshot } from "@/lib/share/snapshot";
import { createChartSchema } from "@/lib/validation/schemas";
import { AppError, toErrorResponse } from "@/lib/errors";
import type { ChartConfig } from "@/lib/charts/types";
import type { CsvRow } from "@/lib/csv/types";

const bodySchema = z.object({ dashboardId: z.string().uuid(), prompt: z.string().min(1).max(500) });

function getModelCandidates(): string[] {
  return [process.env.AI_MODEL_PRIMARY, process.env.AI_MODEL_FALLBACK_1, process.env.AI_MODEL_FALLBACK_2].filter(
    (m): m is string => Boolean(m),
  );
}

let client: OpenAI | null = null;
function getClient(): OpenAI | null {
  if (!process.env.AI_API_KEY || !process.env.AI_BASE_URL) return null;
  if (!client) client = new OpenAI({ apiKey: process.env.AI_API_KEY, baseURL: process.env.AI_BASE_URL, maxRetries: 0 });
  return client;
}

// Strips ```json ... ``` / ``` ... ``` fences some models wrap JSON in
// despite being told not to.
function extractJson(text: string): string {
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  return (fenced ? fenced[1] : text).trim();
}

/**
 * Turns a natural-language request ("show revenue by month as a line
 * chart") into an actual chart on the dashboard. The model only ever sees
 * column names + detected types - never raw rows - and its output is
 * strictly re-validated (schema + "is this a real column") before
 * anything is written, since it's untrusted structured output.
 */
export async function POST(request: Request) {
  try {
    const userId = await requireActiveSubscription();
    const { dashboardId, prompt } = bodySchema.parse(await request.json());

    const dashboard = await getOwnedDashboard(userId, dashboardId);
    if (!dashboard) throw new AppError("Dashboard not found", 404);

    const [dataSource] = await db.select().from(dataSources).where(eq(dataSources.dashboardId, dashboardId));
    if (!dataSource) throw new AppError("Upload a CSV first.", 400);

    const rows = dataSource.rawData as CsvRow[];
    const columnNames = Object.keys(rows[0] ?? {});
    const detections = detectColumnTypes(rows, columnNames);

    const openai = getClient();
    const models = getModelCandidates();
    if (!openai || models.length === 0) {
      throw new AppError("AI isn't configured yet - add an AI_API_KEY to try this.", 500);
    }

    const systemPrompt =
      "You turn a business user's request into a chart config for a dashboard. " +
      "Respond with ONLY a single JSON object, no prose, no markdown fences, matching exactly this shape: " +
      `{"chartType": "line"|"bar"|"pie"|"number_card", "title": string, "dateColumn": string|null, "valueColumn": string|null, "categoryColumn": string|null, "aggregation": "sum"|"average"|"count"|null}. ` +
      "Only use column names from the list given, spelled exactly as given - never invent a column. " +
      "line needs dateColumn+valueColumn. bar/pie need categoryColumn+valueColumn. number_card needs valueColumn+aggregation.";

    const userPrompt =
      `Available columns: ${detections.map((d) => `${d.column} (${d.type})`).join(", ")}\n\n` +
      `Request: ${prompt}`;

    let parsed: unknown = null;
    for (const model of models) {
      try {
        const response = await openai.chat.completions.create(
          {
            model,
            messages: [
              { role: "system", content: systemPrompt },
              { role: "user", content: userPrompt },
            ],
            max_tokens: 200,
            temperature: 0.2,
          },
          { signal: AbortSignal.timeout(6000) },
        );
        const text = response.choices[0]?.message?.content?.trim();
        if (!text) continue;
        parsed = JSON.parse(extractJson(text));
        break;
      } catch (error) {
        console.error(`[suggest-chart] model "${model}" failed, trying next fallback`, error);
      }
    }

    if (!parsed) throw new AppError("Couldn't reach the AI to build that chart. Try again in a moment.", 502);

    const result = createChartSchema.safeParse(parsed);
    if (!result.success) {
      throw new AppError("Couldn't turn that into a chart - try naming a specific metric or column.", 422);
    }
    const body = result.data;

    const realColumns = new Set(columnNames);
    for (const col of [body.dateColumn, body.valueColumn, body.categoryColumn]) {
      if (col && !realColumns.has(col)) {
        throw new AppError(`AI picked a column ("${col}") that doesn't exist in this dataset. Try rephrasing.`, 422);
      }
    }
    if (!body.valueColumn) {
      throw new AppError("Couldn't figure out which number to chart - mention a specific metric.", 422);
    }

    const [last] = await db
      .select({ order: charts.order })
      .from(charts)
      .where(eq(charts.dashboardId, dashboardId))
      .orderBy(desc(charts.order))
      .limit(1);
    const nextOrder = (last?.order ?? -1) + 1;

    const config: ChartConfig = {
      isAutoGenerated: false,
      title: body.title,
      dateColumn: body.dateColumn ?? undefined,
      valueColumn: body.valueColumn,
      categoryColumn: body.categoryColumn ?? undefined,
      aggregation: body.aggregation ?? undefined,
    };

    const [chart] = await db
      .insert(charts)
      .values({ dashboardId, chartType: body.chartType, config, order: nextOrder })
      .returning();

    await regenerateSnapshot(dashboardId);

    return NextResponse.json({ chart });
  } catch (error) {
    const { message, status } = toErrorResponse(error);
    return NextResponse.json({ error: message }, { status });
  }
}
