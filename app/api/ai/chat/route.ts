import { z } from "zod";
import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { dataSources } from "@/lib/db/schema";
import { getOwnedDashboard } from "@/lib/dashboards";
import { requireActiveSubscription } from "@/lib/razorpay/subscription";
import { AppError, toErrorResponse } from "@/lib/errors";
import OpenAI from "openai";
import { buildDataSummary } from "@/lib/ai/buildDataSummary";
import type { ColumnMapping, CsvRow } from "@/lib/csv/types";

const bodySchema = z.object({
  dashboardId: z.string().uuid(),
  message: z.string().min(1),
  history: z.array(
    z.object({
      role: z.enum(["user", "assistant"]),
      content: z.string(),
    })
  ).optional(),
});

function getModelCandidates(): string[] {
  return [
    process.env.AI_MODEL_PRIMARY,
    process.env.AI_MODEL_FALLBACK_1,
    process.env.AI_MODEL_FALLBACK_2
  ].filter((m): m is string => Boolean(m));
}

let client: OpenAI | null = null;
function getClient(): OpenAI | null {
  if (!process.env.AI_API_KEY || !process.env.AI_BASE_URL) return null;
  if (!client) {
    client = new OpenAI({ apiKey: process.env.AI_API_KEY, baseURL: process.env.AI_BASE_URL, maxRetries: 0 });
  }
  return client;
}

export async function POST(request: Request) {
  try {
    const userId = await requireActiveSubscription();
    const { dashboardId, message, history = [] } = bodySchema.parse(await request.json());

    const dashboard = await getOwnedDashboard(userId, dashboardId);
    if (!dashboard) throw new AppError("Dashboard not found", 404);

    const [dataSource] = await db.select().from(dataSources).where(eq(dataSources.dashboardId, dashboardId));
    if (!dataSource) throw new AppError("Upload a CSV first.", 400);

    const rows = dataSource.rawData as CsvRow[];
    const mapping = dataSource.columnMapping as ColumnMapping;

    // Build data summary for LLM context
    const dataSummary = buildDataSummary(dashboard.name, rows, mapping);
    
    // Setup client
    const openai = getClient();
    const models = getModelCandidates();

    if (!openai || models.length === 0) {
      return NextResponse.json({
        response: "AI capability is not configured (missing keys or models in .env.local).",
      });
    }

    const systemPrompt = `You are a helpful data analyst assistant for the dashboard "${dashboard.name}".
Below is a structured summary of the dataset:
- Total rows: ${dataSummary.rowCount}
- Date column: ${mapping.dateColumn || "None"} (Range: ${dataSummary.dateRange?.start || "N/A"} to ${dataSummary.dateRange?.end || "N/A"})
- Category column: ${mapping.categoryColumn || "None"} (Top categories: ${JSON.stringify(dataSummary.topCategories || [])})
- Tracked numeric metrics: ${JSON.stringify(dataSummary.metrics || [])}

Here are the first few rows of data to understand the schema and format:
${JSON.stringify(rows.slice(0, 5), null, 2)}

Provide clear, precise business insights. Keep explanations brief, professional, and directly backed by the numbers listed above. If the user asks a question that cannot be answered with this dataset, politely explain why.`;

    const chatMessages: { role: "system" | "user" | "assistant"; content: string }[] = [
      { role: "system", content: systemPrompt },
      ...history.map(h => ({ role: h.role as "user" | "assistant", content: h.content })),
      { role: "user", content: message }
    ];

    let completionText = "";
    let success = false;

    for (const model of models) {
      try {
        const response = await openai.chat.completions.create({
          model,
          messages: chatMessages,
          max_tokens: 350,
          temperature: 0.5,
        });
        const txt = response.choices[0]?.message?.content?.trim();
        if (txt) {
          completionText = txt;
          success = true;
          break;
        }
      } catch (err) {
        console.error(`AI Chat model ${model} failed:`, err);
      }
    }

    if (!success) {
      completionText = "I encountered an error querying the AI. Please try again or check your API keys.";
    }

    return NextResponse.json({ response: completionText });
  } catch (error) {
    const { message, status } = toErrorResponse(error);
    return NextResponse.json({ error: message }, { status });
  }
}
