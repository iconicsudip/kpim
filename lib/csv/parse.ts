import Papa from "papaparse";
import { AppError } from "@/lib/errors";
import { MAX_ROWS, type CsvRow, type ParsedCsv } from "./types";

/** Authoritative CSV parse - used both for the browser preview and the server-side commit. Never throws on malformed input; throws AppError only when nothing usable came out at all. */
export function parseCsvText(text: string): ParsedCsv {
  const result = Papa.parse<CsvRow>(text, {
    header: true,
    skipEmptyLines: true,
    dynamicTyping: false,
    transformHeader: (h) => h.trim(),
  });

  const columns = result.meta.fields ?? [];
  if (columns.length === 0 || result.data.length === 0) {
    throw new AppError(
      "We couldn't read any rows from that file. Make sure it's a CSV with a header row.",
      422,
    );
  }

  const truncated = result.data.length > MAX_ROWS;
  const rows = truncated ? result.data.slice(0, MAX_ROWS) : result.data;

  // Row-level parse errors (ragged rows, bad quoting) are reported but never
  // block the upload - we keep whatever rows did parse cleanly.
  const errors = result.errors.slice(0, 20).map((e) => `Row ${e.row ?? "?"}: ${e.message}`);

  return { columns, rows, rowCount: rows.length, truncated, errors };
}
