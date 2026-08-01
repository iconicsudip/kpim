import { z } from "zod";
import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { dataSources } from "@/lib/db/schema";
import { getOwnedDashboard } from "@/lib/dashboards";
import { requireAIAccess } from "@/lib/razorpay/subscription";
import { incrementAiUsage } from "@/lib/users";
import { AppError, toErrorResponse } from "@/lib/errors";
import { callAI, type ChatMessage } from "@/lib/ai/client";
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

export async function POST(request: Request) {
  try {
    const userId = await requireAIAccess();
    const { dashboardId, message, history = [] } = bodySchema.parse(await request.json());

    const dashboard = await getOwnedDashboard(userId, dashboardId);
    if (!dashboard) throw new AppError("Dashboard not found", 404);

    const [dataSource] = await db.select().from(dataSources).where(eq(dataSources.dashboardId, dashboardId));
    if (!dataSource) throw new AppError("Upload a CSV first.", 400);

    const rows = dataSource.rawData as CsvRow[];
    const mapping = dataSource.columnMapping as ColumnMapping;

    // Build data summary for LLM context
    const dataSummary = buildDataSummary(dashboard.name, rows, mapping);

    if (!process.env.AI_API_KEY || !process.env.AI_BASE_URL) {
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

    const chatMessages: ChatMessage[] = [
      { role: "system", content: systemPrompt },
      ...history.map(h => ({ role: h.role as "user" | "assistant", content: h.content })),
      { role: "user", content: message }
    ];

    let completionText: string;
    try {
      const { text } = await callAI(chatMessages, { maxTokens: 350, temperature: 0.5 });
      completionText = text;
      await incrementAiUsage(userId);
    } catch (err) {
      console.error("AI Chat failed:", err);
      completionText = "I encountered an error querying the AI. Please try again or check your API keys.";
    }

    return NextResponse.json({ response: completionText });
  } catch (error) {
    const { message, status } = toErrorResponse(error);
    return NextResponse.json({ error: message }, { status });
  }
}
