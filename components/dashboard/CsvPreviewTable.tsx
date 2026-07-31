import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import type { ColumnDetectionResult, CsvRow } from "@/lib/csv/types";

const TYPE_LABEL: Record<string, string> = {
  date: "Date",
  numeric: "Number",
  category: "Category",
  text: "Text",
};

export function CsvPreviewTable({
  columns,
  rows,
  detections,
}: {
  columns: string[];
  rows: CsvRow[];
  detections: ColumnDetectionResult[];
}) {
  const typeByColumn = new Map(detections.map((d) => [d.column, d.type]));
  const preview = rows.slice(0, 10);

  return (
    <div className="overflow-x-auto rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            {columns.map((col) => (
              <TableHead key={col} className="whitespace-nowrap">
                <div className="flex items-center gap-1.5">
                  {col}
                  <Badge variant="outline" className="text-[10px] font-normal">
                    {TYPE_LABEL[typeByColumn.get(col) ?? "text"]}
                  </Badge>
                </div>
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {preview.map((row, i) => (
            <TableRow key={i}>
              {columns.map((col) => (
                <TableCell key={col} className="whitespace-nowrap text-muted-foreground">
                  {row[col] || <span className="italic">empty</span>}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
