"use client";

import { Upload } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Modal } from "antd";
import { CsvUploadWizard } from "@/components/dashboard/CsvUploadWizard";

export function UploadCsvModalButton({ dashboardId }: { dashboardId?: string }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="px-4 pt-4 pb-2">
      <Button 
        className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-4.5 flex gap-2 justify-center rounded-lg shadow-sm shadow-indigo-500/20 cursor-pointer"
        onClick={() => setOpen(true)}
      >
        <Upload className="size-4 text-white" />
        Upload CSV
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
              <Upload className="size-4.5 text-indigo-400" />
              <div>
                <div className="text-lg font-semibold">Upload CSV Dataset</div>
                <div className="text-muted-foreground text-xs font-normal mt-1">Upload a spreadsheet (.csv or .xlsx) to build or refresh your dashboard.</div>
              </div>
            </div>
          }
        >
          <div className="px-6 pb-6">
            <CsvUploadWizard existingDashboardId={dashboardId} />
          </div>
        </Modal>
          </div>
  );
}
