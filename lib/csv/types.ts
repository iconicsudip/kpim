export type ColumnType = "date" | "numeric" | "category" | "text";
export type DateFormat = "YYYY-MM-DD" | "DD/MM/YYYY" | "MM-DD-YYYY";

export interface ColumnDetectionResult {
  column: string;
  type: ColumnType;
  dateFormat?: DateFormat;
  confidence: number;
}

export interface ColumnMapping {
  dateColumn: string | null;
  valueColumns: string[];
  categoryColumn: string | null;
}

export type CsvRow = Record<string, string>;

export interface ParsedCsv {
  columns: string[];
  rows: CsvRow[];
  rowCount: number;
  truncated: boolean;
  errors: string[];
}

export const MAX_CSV_BYTES = 10 * 1024 * 1024; // 10MB, per spec
export const MAX_ROWS = 50_000; // sanity ceiling so a pathological file can't blow up memory/response size
