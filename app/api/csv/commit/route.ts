import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { dataSources } from "@/lib/db/schema";
import { getOwnedDashboard } from "@/lib/dashboards";
import { requireActiveSubscription } from "@/lib/razorpay/subscription";
import { csvCommitSchema } from "@/lib/validation/schemas";
import { AppError, toErrorResponse } from "@/lib/errors";
import { parseCsvText } from "@/lib/csv/parse";
import { MAX_CSV_BYTES } from "@/lib/csv/types";
import { regenerateDefaultCharts } from "@/lib/charts/service";
import { generateAndStoreSummary } from "@/lib/ai/service";
import { regenerateSnapshot } from "@/lib/share/snapshot";

// The browser already parsed the CSV once for the live preview - that parse
// is a UX convenience only. This route re-parses the raw text authoritatively
// server-side and is the only place what gets persisted is decided.
export async function POST(request: Request) {
  try {
    const userId = await requireActiveSubscription();
    const body = csvCommitSchema.parse(await request.json());

    const dashboard = await getOwnedDashboard(userId, body.dashboardId);
    if (!dashboard) throw new AppError("Dashboard not found", 404);

    if (Buffer.byteLength(body.csvText, "utf8") > MAX_CSV_BYTES) {
      throw new AppError("File is larger than the 10MB limit.", 413);
    }

    const parsed = parseCsvText(body.csvText); // throws AppError(422) if unreadable

    const missingColumns = [
      body.columnMapping.dateColumn,
      ...body.columnMapping.valueColumns,
      body.columnMapping.categoryColumn,
    ].filter((col): col is string => col != null && !parsed.columns.includes(col));
    if (missingColumns.length) {
      throw new AppError(`Mapped column(s) not found in file: ${missingColumns.join(", ")}`, 422);
    }

    await db.delete(dataSources).where(eq(dataSources.dashboardId, body.dashboardId));
    await db.insert(dataSources).values({
      dashboardId: body.dashboardId,
      sourceType: body.sourceType ?? "csv",
      rawData: parsed.rows,
      columnMapping: body.columnMapping,
      rowCount: parsed.rowCount,
    });

    await regenerateDefaultCharts(body.dashboardId, body.columnMapping);

    const insight = await generateAndStoreSummary(body.dashboardId, dashboard.name, parsed.rows, body.columnMapping);

    await regenerateSnapshot(body.dashboardId);

    return NextResponse.json({
      rowCount: parsed.rowCount,
      truncated: parsed.truncated,
      parseWarnings: parsed.errors,
      insight,
    });
  } catch (error) {
    const { message, status } = toErrorResponse(error);
    return NextResponse.json({ error: message }, { status });
  }
}
