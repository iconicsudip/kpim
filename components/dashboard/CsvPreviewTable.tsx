import { Table } from "antd";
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

  const antdColumns = columns.map((col) => ({
    title: (
      <div className="flex items-center gap-1.5 whitespace-nowrap">
        {col}
        <Badge variant="outline" className="text-[10px] font-normal">
          {TYPE_LABEL[typeByColumn.get(col) ?? "text"]}
        </Badge>
      </div>
    ),
    dataIndex: col,
    key: col,
    render: (text: unknown) => (
      <span className="whitespace-nowrap text-muted-foreground">
        {(text as React.ReactNode) || <span className="italic">empty</span>}
      </span>
    ),
  }));

  const dataSource = preview.map((row, i) => ({ ...row, key: i }));

  return (
          <Table 
        columns={antdColumns} 
        dataSource={dataSource} 
        pagination={false} 
        size="small"
        scroll={{ x: "max-content" }}
        className="border border-white/10 rounded-md overflow-hidden"
      />
      );
}
