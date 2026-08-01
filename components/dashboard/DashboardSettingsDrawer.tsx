"use client";

import { useState } from "react";
import {
  Settings,
  ChevronRight,
  Type,
  Upload,
  Columns3,
  Share2,
  Trash2,
  X,
} from "lucide-react";
import { Drawer } from "antd";
import { Button } from "@/components/ui/button";
import { RenameDashboardForm } from "./RenameDashboardForm";
import { RemapColumnsForm } from "./RemapColumnsForm";
import { CsvUploadWizard } from "./CsvUploadWizard";
import { ShareDialog } from "./ShareDialog";
import { DeleteDashboardButton } from "./DeleteDashboardButton";
import { cn } from "@/lib/utils";
import type { ColumnMapping } from "@/lib/csv/types";

type Section = "rename" | "replace-data" | "column-mapping" | "share" | "danger";

function SectionItem({
  icon: Icon,
  label,
  description,
  onClick,
  danger,
}: {
  icon: React.ElementType;
  label: string;
  description: string;
  onClick: () => void;
  danger?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "w-full flex items-center gap-3 rounded-xl border px-4 py-3 text-left transition-all duration-150 group cursor-pointer",
        danger
          ? "border-destructive/20 bg-destructive/5 hover:bg-destructive/10 hover:border-destructive/40"
          : "border-border/30 bg-card/30 hover:bg-card/60 hover:border-indigo-500/30"
      )}
    >
      <div
        className={cn(
          "flex size-8 shrink-0 items-center justify-center rounded-lg",
          danger ? "bg-destructive/10 text-destructive" : "bg-indigo-500/10 text-indigo-400"
        )}
      >
        <Icon className="size-4" />
      </div>
      <div className="flex-1 min-w-0">
        <p className={cn("text-sm font-semibold", danger ? "text-destructive" : "text-white")}>{label}</p>
        <p className="text-[11px] text-muted-foreground mt-0.5 truncate">{description}</p>
      </div>
      <ChevronRight className={cn("size-4 shrink-0 transition-transform group-hover:translate-x-0.5", danger ? "text-destructive/50" : "text-muted-foreground/50")} />
    </button>
  );
}

export function DashboardSettingsDrawer({
  dashboardId,
  dashboardName,
  shareEnabled,
  shareToken,
  columns,
  columnMapping,
  hasData,
  trigger = "button",
  customTrigger,
  defaultSection,
}: {
  dashboardId: string;
  dashboardName: string;
  shareEnabled: boolean;
  shareToken: string | null;
  columns: string[];
  columnMapping: ColumnMapping;
  hasData: boolean;
  trigger?: "button" | "sidebar";
  customTrigger?: React.ReactElement;
  defaultSection?: Section;
}) {
  const [open, setOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<Section | null>(defaultSection ?? null);

  function goBack() {
    setActiveSection(null);
  }

  const triggerElement = customTrigger ? (
    <div onClick={() => setOpen(true)} className="cursor-pointer flex-shrink-0">
      {customTrigger}
    </div>
  ) : trigger === "sidebar" ? (
    <button
      onClick={() => setOpen(true)}
      className="flex w-full items-center gap-2.5 rounded-lg border border-transparent px-2.5 py-2 text-sm font-medium text-muted-foreground transition-all duration-150 hover:bg-muted/30 hover:text-foreground cursor-pointer"
      title="Dashboard Settings"
    >
      <Settings className="size-4 shrink-0 text-muted-foreground" />
      <span className="truncate">Settings</span>
    </button>
  ) : (
    <Button
      variant="ghost"
      size="sm"
      onClick={() => setOpen(true)}
      className="size-8 p-0 hover:bg-indigo-500/10 hover:text-indigo-400 cursor-pointer"
      title="Dashboard Settings"
    >
      <Settings className="size-4" />
    </Button>
  );

  return (
    <>
      {triggerElement}
              <Drawer
          open={open}
          onClose={() => {
            setOpen(false);
            setActiveSection(defaultSection ?? null);
          }}
          closeIcon={null}
          placement="right"
          size={activeSection === "replace-data" ? "large" : "default"}
          styles={{
            body: { padding: 0, display: "flex", flexDirection: "column" },
            mask: { backdropFilter: "blur(4px)" },
            wrapper: { borderLeft: "1px solid rgba(99, 102, 241, 0.15)" }
          }}
        >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border/15 px-5 py-4 shrink-0">
          {activeSection ? (
            <button
              type="button"
              onClick={goBack}
              className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-white transition-colors cursor-pointer"
            >
              <ChevronRight className="size-4 rotate-180" />
              Back
            </button>
          ) : (
            <div className="text-white flex items-center gap-2 text-base font-bold">
              <Settings className="size-4 text-indigo-400" />
              Dashboard Settings
            </div>
          )}
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="flex size-7 items-center justify-center rounded-lg text-muted-foreground hover:text-white hover:bg-muted/30 transition-colors cursor-pointer"
          >
            <X className="size-4" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto">
          {activeSection === null && (
            <div className="p-4 space-y-2.5">
              <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground px-1 pb-1">
                {dashboardName}
              </p>

              <SectionItem
                icon={Type}
                label="Rename Dashboard"
                description="Change the name of this dashboard"
                onClick={() => setActiveSection("rename")}
              />

              <SectionItem
                icon={Upload}
                label={hasData ? "Replace Data" : "Upload Data"}
                description={hasData ? "Upload a new CSV to refresh this dashboard" : "Upload a CSV file to populate charts"}
                onClick={() => setActiveSection("replace-data")}
              />

              {hasData && columns.length > 0 && (
                <SectionItem
                  icon={Columns3}
                  label="Column Mapping"
                  description="Remap columns without re-uploading"
                  onClick={() => setActiveSection("column-mapping")}
                />
              )}

              <SectionItem
                icon={Share2}
                label="Share Settings"
                description="Manage read-only public sharing"
                onClick={() => setActiveSection("share")}
              />

              <div className="pt-2 border-t border-border/15">
                <SectionItem
                  icon={Trash2}
                  label="Delete Dashboard"
                  description="Permanently remove this dashboard and its data"
                  onClick={() => setActiveSection("danger")}
                  danger
                />
              </div>
            </div>
          )}

          {activeSection === "rename" && (
            <div className="p-5 space-y-4">
              <div>
                <p className="text-sm font-bold text-white">Rename Dashboard</p>
                <p className="text-xs text-muted-foreground mt-0.5">Update the display name for this dashboard.</p>
              </div>
              <RenameDashboardForm dashboardId={dashboardId} initialName={dashboardName} />
            </div>
          )}

          {activeSection === "replace-data" && (
            <div className="p-5 space-y-4">
              <div>
                <p className="text-sm font-bold text-white">{hasData ? "Replace Data" : "Upload Data"}</p>
                <p className="text-xs text-muted-foreground mt-0.5">Upload a new CSV to refresh this dashboard.</p>
              </div>
              <CsvUploadWizard existingDashboardId={dashboardId} />
            </div>
          )}

          {activeSection === "column-mapping" && (
            <div className="p-5 space-y-4">
              <div>
                <p className="text-sm font-bold text-white">Column Mapping</p>
                <p className="text-xs text-muted-foreground mt-0.5">Remap columns without re-uploading.</p>
              </div>
              <RemapColumnsForm
                dashboardId={dashboardId}
                columns={columns}
                initialMapping={columnMapping}
              />
            </div>
          )}

          {activeSection === "share" && (
            <div className="p-5 space-y-4">
              <div>
                <p className="text-sm font-bold text-white">Share Settings</p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Anyone with the link can view a read-only snapshot — no login required.
                </p>
              </div>
              <ShareDialog
                dashboardId={dashboardId}
                shareEnabled={shareEnabled}
                shareToken={shareToken}
              />
            </div>
          )}

          {activeSection === "danger" && (
            <div className="p-5 space-y-4">
              <div>
                <p className="text-sm font-bold text-destructive">Danger Zone</p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  This will permanently delete the dashboard, all charts, and uploaded data. This cannot be undone.
                </p>
              </div>
              <DeleteDashboardButton dashboardId={dashboardId} />
            </div>
          )}
        </div>
      </Drawer>
        </>
  );
}
