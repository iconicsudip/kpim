"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Modal } from "antd";
import { CsvUploadWizard } from "@/components/dashboard/CsvUploadWizard";

export function NewDashboardButton({ 
  text = "New dashboard", 
  className 
}: { 
  text?: string;
  className?: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button className={className} onClick={() => setOpen(true)}>
        <Plus className="size-4" />
        {text}
      </Button>

      <Modal
        open={open}
        onCancel={() => setOpen(false)}
        footer={null}
        width={1024}
        centered
        className="!w-[95vw] sm:!w-[90vw] md:!w-[80vw]"
        styles={{
          container: { backgroundColor: "#090a16", border: "1px solid rgba(255,255,255,0.1)", padding: 0 },
          body: { maxHeight: "calc(100vh - 200px)", overflowY: "auto", overflowX: "hidden" }
        }}
        title={
          <div className="flex items-center gap-2 text-white px-6 pt-6 pb-2">
            <Plus className="size-4.5 text-indigo-400" />
            <div>
              <div className="text-lg font-semibold">Create Dashboard</div>
              <div className="text-muted-foreground text-xs font-normal mt-1">
                Upload a spreadsheet (.csv or .xlsx) to build a new live dashboard.
              </div>
            </div>
          </div>
        }
      >
        <div className="px-6 pb-6">
          <CsvUploadWizard />
        </div>
      </Modal>
    </>
  );
}
