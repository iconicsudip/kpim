"use client";

import Link from "next/link";
import { useState } from "react";
import { usePathname, useRouter, useParams, useSearchParams } from "next/navigation";
import {
  LayoutDashboard,
  CreditCard,
  LogOut,
  Zap,
  Database,
  Plus,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import type { SubscriptionStatus } from "@/lib/db/schema";
import { cn } from "@/lib/utils";
import { Modal } from "antd";
import { CsvUploadWizard } from "@/components/dashboard/CsvUploadWizard";
import { BillingModal } from "@/components/billing/BillingModal";
import { UploadCsvModalButton } from "@/components/dashboard/UploadCsvModalButton";
import { SignOutButton } from "@clerk/nextjs";

function daysLeft(trialEndsAt: Date | null) {
  if (!trialEndsAt) return null;
  return Math.max(0, Math.ceil((trialEndsAt.getTime() - Date.now()) / (1000 * 60 * 60 * 24)));
}

export function AppSidebar({
  email,
  status,
  trialEndsAt,
  cancelAtPeriodEnd,
  currentPeriodEnd,
  aiUsageCount,
  dashboards,
}: {
  email: string;
  status: SubscriptionStatus;
  trialEndsAt: Date | null;
  cancelAtPeriodEnd: boolean;
  currentPeriodEnd: Date | null;
  aiUsageCount?: number;
  dashboards: {
    id: string;
    name: string;
    shareEnabled: boolean;
    shareToken: string | null;
  }[];
}) {
  const pathname = usePathname();
  const router = useRouter();
  const params = useParams();
  const searchParams = useSearchParams();

  const dashboardId = (params?.dashboardId as string) || (dashboards[0]?.id ?? null);
  const activeTab = searchParams.get("tab") || "dashboard";
  const left = daysLeft(trialEndsAt);
  const [isAddDashboardOpen, setIsAddDashboardOpen] = useState(false);

  const activeDashboard = dashboards.find((d) => d.id === dashboardId);
  const sidebarTitle = activeDashboard ? activeDashboard.name : "KPim";

  // Global Navigation Items
  const navItems = [
    {
      label: "Dashboards",
      icon: LayoutDashboard,
      href: dashboardId ? `/dashboard/${dashboardId}?tab=dashboard` : "/dashboard",
      active: pathname.startsWith("/dashboard") && activeTab === "dashboard",
    },
    {
      label: "Billing & Plans",
      icon: CreditCard,
      badge: left !== null ? (
        <span className="ml-auto rounded bg-amber-500/10 px-1.5 py-0.5 text-[10px] font-semibold text-amber-400">{left}d</span>
      ) : (
        <span className="ml-auto rounded bg-emerald-500/10 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-400">Active</span>
      ),
      href: null,
      active: false,
      isBilling: true,
    },
  ];

  return (
    <aside className="flex h-svh w-64 shrink-0 flex-col border-r border-border bg-sidebar max-md:hidden">
      {/* Header */}
      <div className="flex items-center gap-2.5 px-5 py-5 border-b border-border/50">
        <span className="flex size-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 text-white shadow-md">
          <Database className="size-5" />
        </span>
        <div className="min-w-0">
          <p className="truncate text-sm font-bold leading-tight text-white">KPim</p>
          <p className="truncate text-[11px] text-muted-foreground mt-0.5" title={email}>
            {sidebarTitle}
          </p>
        </div>
      </div>

      {/* Upload CSV button prominent at top */}
      <UploadCsvModalButton dashboardId={dashboardId || undefined} />

      <p className="px-5 pt-3 pb-1 text-[10px] font-bold tracking-wider text-muted-foreground uppercase">MAIN NAVIGATION</p>

      {/* Navigation */}
      <nav className="flex-1 space-y-0.5 px-3 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isDashboardItem = item.label === "Dashboards";

          const navLinkContent = (
            <>
              <Icon className={cn("size-4 shrink-0", item.active ? "text-indigo-400" : "text-muted-foreground")} />
              <span className="truncate">{item.label}</span>
              {item.badge}
            </>
          );

          const navItemClass = cn(
            "flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-all duration-200 w-full text-left",
            item.active
              ? "bg-indigo-500/10 text-white border border-indigo-500/20 shadow-sm"
              : "text-muted-foreground hover:bg-muted/40 hover:text-foreground border border-transparent"
          );

          return (
            <div key={item.label} className="space-y-0.5">
              {(item as { isBilling?: boolean }).isBilling ? (
                <BillingModal
                  trigger={
                    <button className={navItemClass}>
                      {navLinkContent}
                    </button>
                  }
                  status={status}
                  trialEndsAt={trialEndsAt}
                  cancelAtPeriodEnd={cancelAtPeriodEnd}
                  currentPeriodEnd={currentPeriodEnd}
                />
              ) : (
                <Link
                  href={item.href ?? "#"}
                  onClick={(e) => {
                    if (item.href?.startsWith("/dashboard")) {
                      e.preventDefault();
                      router.push(item.href);
                      router.refresh();
                    }
                  }}
                  className={navItemClass}
                >
                  {navLinkContent}
                </Link>
              )}

              {/* Nested Dashboards Tree */}
              {isDashboardItem && dashboards.length > 0 && (
                <div className="ml-5 mt-1 border-l border-border/50 pl-3 space-y-1">
                  {dashboards.map((d) => {
                    const active = d.id === dashboardId;
                    return (
                      <div
                        key={d.id}
                        className={cn(
                          "group/dash flex items-center justify-between rounded-md py-1 px-2 text-xs transition-colors",
                          active
                            ? "bg-indigo-500/10 text-white font-semibold border border-indigo-500/20"
                            : "text-muted-foreground hover:bg-muted/30 hover:text-foreground"
                        )}
                      >
                        <Link
                          href={`/dashboard/${d.id}?tab=${activeTab}`}
                          title={d.name}
                          onClick={(e) => {
                            e.preventDefault();
                            router.push(`/dashboard/${d.id}?tab=${activeTab}`);
                            router.refresh();
                          }}
                          className="flex min-w-0 flex-1 items-center gap-1.5 py-0.5"
                        >
                          <span className={cn("size-1.5 rounded-full shrink-0", active ? "bg-indigo-400" : "bg-muted-foreground/45")} />
                          <span className="truncate">{d.name}</span>
                        </Link>
                      </div>
                    );
                  })}
                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={() => setIsAddDashboardOpen(true)}
                      className="group flex w-full items-center gap-1.5 rounded-md px-2 py-1.5 text-xs text-muted-foreground transition-colors hover:bg-muted/30 hover:text-foreground cursor-pointer"
                    >
                      <span className="flex size-3 items-center justify-center rounded-[3px] border border-dashed border-muted-foreground/50 group-hover:border-foreground/50 transition-colors">
                        <Plus className="size-2.5" />
                      </span>
                      Add dashboard
                    </button>
                    <Modal
                      open={isAddDashboardOpen}
                      onCancel={() => setIsAddDashboardOpen(false)}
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
                            <div className="text-muted-foreground text-xs font-normal mt-1">Upload a spreadsheet (.csv or .xlsx) to build a new live dashboard.</div>
                          </div>
                        </div>
                      }
                    >
                      <div className="px-6 pb-6">
                        <CsvUploadWizard />
                      </div>
                    </Modal>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </nav>

      {/* Footer / Account / Trial */}
      <div className="space-y-3 border-t border-border p-4">
        {status === "trialing" && (
          <div className="space-y-2 rounded-lg border border-indigo-950/40 bg-indigo-950/10 p-3">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span className="flex items-center gap-1.5 text-indigo-400">
                <Zap className="size-3.5 text-amber-500 fill-amber-500" />
                Free Trial
              </span>
              <span className="text-muted-foreground text-[10px]">{left !== null ? `${left} days` : "0 days"}</span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-indigo-950/60">
              <div
                className="h-full rounded-full bg-indigo-500"
                style={{ width: `${left !== null ? Math.min(100, Math.max(4, (left / 3) * 100)) : 0}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[10px] text-muted-foreground">
              <span>
                {aiUsageCount ?? 0} / 50 AI uses
              </span>
              <BillingModal
                trigger={
                  <button className="font-semibold text-indigo-400 hover:underline text-[10px] cursor-pointer">
                    Upgrade
                  </button>
                }
                status={status}
                trialEndsAt={trialEndsAt}
                cancelAtPeriodEnd={cancelAtPeriodEnd}
                currentPeriodEnd={currentPeriodEnd}
              />
            </div>
          </div>
        )}

        {/* User Profile */}
        <div className="flex items-center gap-3 rounded-lg border border-border/50 bg-card/50 p-2 hover:bg-card transition-colors">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-md bg-indigo-500/10 text-indigo-400 font-bold uppercase shadow-sm border border-indigo-500/20">
            {email ? email[0] : "U"}
          </div>
          <div className="flex flex-col flex-1 overflow-hidden">
            <span className="truncate text-sm font-semibold text-foreground leading-tight">{email}</span>
            <span className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider mt-0.5">{status === "active" ? "Pro Member" : "Free Tier"}</span>
          </div>
        </div>

        <div className="mt-auto px-4 py-3">
          <SignOutButton>
            <Button variant="outline" className="w-full">
              <LogOut className="mr-2 size-4" />
              Sign Out
            </Button>
          </SignOutButton>
        </div>
      </div>
    </aside>
  );
}
