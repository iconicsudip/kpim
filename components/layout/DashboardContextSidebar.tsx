"use client";

import { useState } from "react";
import { useParams, useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  Table2,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  Database,
  Plug,
} from "lucide-react";
import { SampleDatasetSelector } from "@/components/dashboard/SampleDatasetSelector";
import { DashboardSettingsDrawer } from "@/components/dashboard/DashboardSettingsDrawer";
import { cn } from "@/lib/utils";

// Floating right-side tooltip shown only when sidebar is collapsed
function SidebarTooltip({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="relative group/tip flex items-center">
      {children}
      {/* Tooltip pill */}
      <div
        className={cn(
          "pointer-events-none absolute left-full ml-3 z-50",
          "flex items-center whitespace-nowrap",
          "rounded-lg border border-indigo-500/20 bg-[#0d0f1e] px-2.5 py-1.5 shadow-lg shadow-black/30",
          "text-xs font-semibold text-white",
          // enter animation
          "opacity-0 translate-x-1 transition-all duration-150 ease-out",
          "group-hover/tip:opacity-100 group-hover/tip:translate-x-0"
        )}
      >
        {label}
        {/* left arrow */}
        <span className="absolute -left-1 top-1/2 -translate-y-1/2 size-2 rotate-45 rounded-sm border-l border-t border-indigo-500/20 bg-[#0d0f1e]" />
      </div>
    </div>
  );
}

export function DashboardContextSidebar({
  dashboards,
}: {
  dashboards: {
    id: string;
    name: string;
    shareEnabled: boolean;
    shareToken: string | null;
  }[];
}) {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);

  const dashboardId = params?.dashboardId as string | undefined;
  if (!dashboardId) return null;

  const activeDashboard = dashboards.find((d) => d.id === dashboardId);
  if (!activeDashboard) return null;

  const activeTab = searchParams.get("tab") || "dashboard";

  const navItems = [
    {
      label: "Data Table",
      icon: Table2,
      tab: "table",
      badge: (
        <span className="ml-auto rounded bg-rose-500/10 px-1.5 py-0.5 text-[10px] font-semibold text-rose-400">
          Raw
        </span>
      ),
    },
    {
      label: "AI Insights",
      icon: Sparkles,
      tab: "insights",
      badge: (
        <span className="ml-auto rounded bg-indigo-500/10 px-1.5 py-0.5 text-[10px] font-semibold text-indigo-400">
          AI
        </span>
      ),
    },
    {
      label: "Connectors",
      icon: Plug,
      tab: "connectors",
      badge: (
        <span className="ml-auto rounded bg-blue-500/10 px-1.5 py-0.5 text-[10px] font-semibold text-blue-400">
          2
        </span>
      ),
    },
  ];

  return (
    <aside
      className={cn(
        "relative flex h-svh shrink-0 flex-col border-r border-indigo-500/10 bg-[#0a0b18] transition-all duration-300 max-md:hidden",
        collapsed ? "w-14" : "w-52"
      )}
    >
      {/* Dashboard name header */}
      <div
        className={cn(
          "flex items-center gap-2 border-b border-border/20 px-3 py-4",
          collapsed ? "justify-center" : "justify-between"
        )}
      >
        {!collapsed && (
          <div className="min-w-0 flex items-center gap-2">
            <span className="flex size-6 shrink-0 items-center justify-center rounded-md bg-indigo-500/15 text-indigo-400">
              <Database className="size-3.5" />
            </span>
            <p className="truncate text-xs font-bold text-white">{activeDashboard.name}</p>
          </div>
        )}
        {collapsed && (
          <SidebarTooltip label={activeDashboard.name}>
            <span className="flex size-6 shrink-0 items-center justify-center rounded-md bg-indigo-500/15 text-indigo-400">
              <Database className="size-3.5" />
            </span>
          </SidebarTooltip>
        )}
      </div>

      {/* Sample Datasets */}
      {!collapsed && (
        <div className="border-b border-border/15 px-3 py-3">
          <p className="mb-2 text-[9px] font-bold uppercase tracking-wider text-muted-foreground/60">
            Sample Data
          </p>
          <SampleDatasetSelector dashboardId={dashboardId} />
        </div>
      )}

      {/* Dashboard-specific navigation */}
      <nav className="flex-1 space-y-0.5 px-2 py-3 overflow-y-auto">
        {!collapsed && (
          <p className="mb-1 px-1 text-[9px] font-bold uppercase tracking-wider text-muted-foreground/60">
            Views
          </p>
        )}
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.tab;
          const href = `/dashboard/${dashboardId}?tab=${item.tab}`;

          const linkClass = cn(
            "flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium transition-all duration-150",
            collapsed ? "justify-center px-0 w-full" : "",
            isActive
              ? "bg-indigo-500/10 text-white border border-indigo-500/20"
              : "text-muted-foreground hover:bg-muted/30 hover:text-foreground border border-transparent"
          );

          const iconEl = (
            <Icon
              className={cn(
                "size-4 shrink-0",
                isActive ? "text-indigo-400" : "text-muted-foreground"
              )}
            />
          );

          if (collapsed) {
            return (
              <SidebarTooltip key={item.tab} label={item.label}>
                <Link
                  href={href}
                  onClick={(e) => {
                    e.preventDefault();
                    router.push(href);
                    router.refresh();
                  }}
                  className={linkClass}
                >
                  {iconEl}
                </Link>
              </SidebarTooltip>
            );
          }

          return (
            <Link
              key={item.tab}
              href={href}
              onClick={(e) => {
                e.preventDefault();
                router.push(href);
                router.refresh();
              }}
              className={linkClass}
            >
              {iconEl}
              <span className="truncate flex-1">{item.label}</span>
              {item.badge}
            </Link>
          );
        })}
      </nav>

      {/* Settings */}
      {!collapsed && (
        <div className="border-t border-border/15 px-2 py-2">
          <DashboardSettingsDrawer
            dashboardId={dashboardId}
            dashboardName={activeDashboard.name}
            shareEnabled={activeDashboard.shareEnabled}
            shareToken={activeDashboard.shareToken}
            columns={[]}
            columnMapping={{ dateColumn: null, valueColumns: [], categoryColumn: null }}
            hasData={false}
            trigger="sidebar"
          />
        </div>
      )}

      {/* Collapse toggle */}
      <button
        type="button"
        onClick={() => setCollapsed((c) => !c)}
        className={cn(
          "absolute -right-3 top-1/2 -translate-y-1/2 z-10 flex size-6 items-center justify-center rounded-full border border-border/60 bg-[#0a0b18] text-muted-foreground shadow-md transition-colors hover:text-white hover:border-indigo-500/40 cursor-pointer"
        )}
        title={collapsed ? "Expand panel" : "Collapse panel"}
      >
        {collapsed ? (
          <ChevronRight className="size-3.5" />
        ) : (
          <ChevronLeft className="size-3.5" />
        )}
      </button>
    </aside>
  );
}
