"use client";

import { useMemo, useState } from "react";
import Papa from "papaparse";
import { Table2, Download } from "lucide-react";
import { Modal } from "antd";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table } from "antd";
import type { CsvRow } from "@/lib/csv/types";

const PAGE_SIZE = 50;

export function DataTableInspectorDialog({
  dashboardName,
  columns,
  rows,
}: {
  dashboardName: string;
  columns: string[];
  rows: CsvRow[];
}) {
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    if (!search.trim()) return rows;
    const needle = search.trim().toLowerCase();
    return rows.filter((row) => columns.some((col) => String(row[col] ?? "").toLowerCase().includes(needle)));
  }, [rows, columns, search]);

  const antdColumns = useMemo(() => {
    return columns.map((col) => ({
      title: col,
      dataIndex: col,
      key: col,
      render: (text: unknown) => (
        <span className="whitespace-nowrap">
          {(text as React.ReactNode) || <span className="text-muted-foreground italic">empty</span>}
        </span>
      ),
    }));
  }, [columns]);

  const antdDataSource = useMemo(() => {
    return filtered.map((row, i) => ({ ...row, key: i }));
  }, [filtered]);

  function exportCsv() {
    const csv = Papa.unparse(filtered);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${dashboardName || "data"}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <Button variant="outline" size="sm" onClick={() => setIsOpen(true)}>
        <Table2 className="size-4" />
        Data Table
      </Button>
              <Modal
          open={isOpen}
          onCancel={() => {
            setIsOpen(false);
            setSearch("");
          }}
          footer={null}
          width={896} // max-w-4xl
          centered
          className="!w-[95vw] sm:!w-[90vw] lg:!w-[896px]"
          styles={{
            container: { backgroundColor: "#090a16", border: "1px solid rgba(255,255,255,0.1)", padding: 0 },
            body: { maxHeight: "calc(100vh - 200px)", overflowY: "auto", overflowX: "hidden" }
          }}
          title={
            <div className="flex items-center gap-2 text-white px-6 pt-6 pb-2">
              <Table2 className="size-4.5 text-indigo-400" />
              <div>
                <div className="text-lg font-semibold">Data Table Inspector: {dashboardName}</div>
                <div className="text-muted-foreground text-xs font-normal mt-1">
                  {rows.length.toLocaleString()} total parsed rows · {columns.length} columns
                </div>
              </div>
            </div>
          }
        >
          <div className="px-6 pb-6 space-y-4 pt-4">
            <div className="flex items-center justify-between gap-3">
              <Input
                placeholder="Search data entries..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                }}
                className="max-w-xs"
              />
              <Button variant="outline" size="sm" onClick={exportCsv}>
                <Download className="size-4" />
                Export CSV
              </Button>
            </div>

            <div className="max-h-[50vh] overflow-auto rounded-md border border-border/40">
              <Table
                columns={antdColumns}
                dataSource={antdDataSource}
                pagination={{ pageSize: PAGE_SIZE, showSizeChanger: true }}
                size="small"
                scroll={{ x: "max-content" }}
              />
            </div>
          </div>
        </Modal>
          </>
  );
}
