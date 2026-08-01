import { NextResponse } from "next/server";
import ExcelJS from "exceljs";
import Papa from "papaparse";
import { AppError, toErrorResponse } from "@/lib/errors";
import { MAX_CSV_BYTES } from "@/lib/csv/types";

// .xlsx parsing happens here, server-side, rather than shipping a parser to
// the browser: the only actively-maintained npm build capable of reading
// untrusted .xlsx uploads without a known prototype-pollution/ReDoS CVE is
// exceljs, and it's a Node library (no browser bundle). Converts the first
// worksheet to CSV text and hands it to the exact same parse/detect/mapping
// pipeline a .csv upload goes through.
function cellToString(value: ExcelJS.CellValue): string {
  if (value == null) return "";
  if (value instanceof Date) return value.toISOString().slice(0, 10); // YYYY-MM-DD
  if (typeof value === "object") {
    if ("richText" in value) return value.richText.map((rt) => rt.text).join("");
    if ("result" in value) return cellToString(value.result ?? "");
    if ("text" in value) return value.text;
    if ("error" in value) return "";
    return "";
  }
  return String(value);
}

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");
    if (!(file instanceof File)) {
      throw new AppError("No file uploaded.", 400);
    }
    if (file.size > MAX_CSV_BYTES) {
      throw new AppError("That file is larger than the 10MB limit.", 413);
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const workbook = new ExcelJS.Workbook();
    try {
      // exceljs's bundled .d.ts declares its own ambient `Buffer` type that
      // conflicts with @types/node's - cast is a typings-only workaround,
      // same bytes at runtime.
      await workbook.xlsx.load(buffer as unknown as Parameters<typeof workbook.xlsx.load>[0]);
    } catch {
      throw new AppError("Could not read that file. Make sure it's a valid .xlsx spreadsheet.", 422);
    }

    const sheet = workbook.worksheets[0];
    if (!sheet || sheet.rowCount === 0) {
      throw new AppError("That spreadsheet doesn't have any data on its first sheet.", 422);
    }

    const colCount = sheet.columnCount;
    const rows: string[][] = [];
    sheet.eachRow((row) => {
      const values: string[] = [];
      for (let i = 1; i <= colCount; i++) {
        values.push(cellToString(row.getCell(i).value));
      }
      rows.push(values);
    });

    const csvText = Papa.unparse(rows);
    if (Buffer.byteLength(csvText, "utf8") > MAX_CSV_BYTES) {
      throw new AppError("That sheet is larger than the 10MB limit.", 413);
    }

    return NextResponse.json({ csvText });
  } catch (error) {
    const { message, status } = toErrorResponse(error);
    return NextResponse.json({ error: message }, { status });
  }
}
