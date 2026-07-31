import { NextResponse } from "next/server";
import { z } from "zod";
import { AppError, toErrorResponse } from "@/lib/errors";
import { MAX_CSV_BYTES } from "@/lib/csv/types";

const bodySchema = z.object({ url: z.string().url() });

// Not a live sync (that's the real Phase 2 connector - OAuth + Sheets API,
// scheduled refresh). This is a lightweight stand-in: the sheet must be
// shared as "Anyone with the link can view", and we fetch a one-time CSV
// export of it server-side (avoids CORS - Google's export endpoint doesn't
// send permissive headers for browser-side fetches) and hand it to the
// exact same parse/detect/mapping pipeline a file upload goes through.
function extractSheetExportUrl(rawUrl: string): string {
  const idMatch = rawUrl.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
  if (!idMatch) {
    throw new AppError("That doesn't look like a Google Sheets link.", 422);
  }
  const gidMatch = rawUrl.match(/[#&?]gid=(\d+)/);
  const gid = gidMatch ? gidMatch[1] : "0";
  return `https://docs.google.com/spreadsheets/d/${idMatch[1]}/export?format=csv&gid=${gid}`;
}

export async function POST(request: Request) {
  try {
    const body = bodySchema.parse(await request.json());
    const exportUrl = extractSheetExportUrl(body.url);

    let response: Response;
    try {
      response = await fetch(exportUrl, { redirect: "follow" });
    } catch {
      throw new AppError("Could not reach Google Sheets. Check the link and try again.", 502);
    }

    const contentType = response.headers.get("content-type") ?? "";
    const text = await response.text();

    // An unshared/nonexistent sheet redirects to an HTML login or error
    // page instead of returning CSV, even with a 200 status.
    if (!response.ok || contentType.includes("text/html") || text.trimStart().startsWith("<")) {
      throw new AppError(
        "Could not read that sheet. Make sure it's shared as \"Anyone with the link can view.\"",
        422,
      );
    }
    if (Buffer.byteLength(text, "utf8") > MAX_CSV_BYTES) {
      throw new AppError("That sheet is larger than the 10MB limit.", 413);
    }

    return NextResponse.json({ csvText: text });
  } catch (error) {
    const { message, status } = toErrorResponse(error);
    return NextResponse.json({ error: message }, { status });
  }
}
